import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { gsap } from 'gsap'

function sampleLogo() {
  const canvas = document.createElement('canvas')
  canvas.width = 1600
  canvas.height = 400
  const ctx = canvas.getContext('2d')
  ctx.font = '900 180px "Plus Jakarta Sans", sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('ACUMEN IT', 800, 200)

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const points = []
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      if (data[(y * canvas.width + x) * 4 + 3] > 128) points.push(x - 800, 200 - y, 0)
    }
  }
  return new Float32Array(points)
}

export default function LogoScene({ onFailure }) {
  const mountRef = useRef(null)

  useEffect(() => {
    const mount = mountRef.current
    let cancelled = false
    let dispose

    async function init() {
      await document.fonts.ready
      if (cancelled) return

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      mount.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000)
      camera.position.z = 30
      const height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z
      const logo = sampleLogo()
      const spiral = new Float32Array(logo.length)
      for (let i = 0; i < spiral.length; i += 3) {
        const angle = i / 3 * 0.02
        const radius = 0.1 * angle + Math.random() * 20
        spiral[i] = Math.cos(angle) * radius
        spiral[i + 1] = (Math.random() - 0.5) * 80
        spiral[i + 2] = Math.sin(angle) * radius
      }

      const positions = new THREE.BufferAttribute(spiral.slice(), 3)
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', positions)
      const material = new THREE.PointsMaterial({ color: 0x000000, transparent: true, opacity: 0.9 })
      const points = new THREE.Points(geometry, material)
      scene.add(points)

      // Only the intro, changes in scroll position and resizes need new frames.
      const intro = { progress: 0 }
      let scroll = Math.min(window.scrollY / 450, 1)
      function draw() {
        const scale = height * camera.aspect * (0.8 - 0.66 * scroll) / 1600
        const t = intro.progress
        for (let i = 0; i < logo.length; i++) {
          positions.array[i] = spiral[i] * (1 - t) + logo[i] * scale * t
        }
        positions.needsUpdate = true
        points.position.y = height * (0.08 + 0.34 * scroll) * t
        points.rotation.y = Math.PI * 4 * t
        material.size = 0.12 - scroll * 0.04
        renderer.render(scene, camera)
      }
      function onScroll() {
        const next = Math.min(window.scrollY / 450, 1)
        if (next === scroll) return
        scroll = next
        draw()
      }
      function resize() {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
        draw()
      }

      const tween = gsap.to(intro, { progress: 1, duration: 4, ease: 'power4.inOut', onUpdate: draw })
      const handleLoss = () => onFailure(true)
      renderer.domElement.addEventListener('webglcontextlost', handleLoss)
      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', resize)
      dispose = () => {
        tween.kill()
        window.removeEventListener('scroll', onScroll)
        window.removeEventListener('resize', resize)
        renderer.domElement.removeEventListener('webglcontextlost', handleLoss)
        geometry.dispose()
        material.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
      resize()
    }

    init().catch(() => {
      if (!cancelled) onFailure(true)
    })
    return () => {
      cancelled = true
      dispose?.()
    }
  }, [onFailure])

  return <div ref={mountRef} style={{ position: 'fixed', inset: 0, zIndex: 1000, pointerEvents: 'none' }} />
}
