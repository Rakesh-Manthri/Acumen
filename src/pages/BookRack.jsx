import { useEffect, useRef, useState } from 'react'
import { PiArrowLeft, PiArrowRight, PiPauseFill, PiPlayFill } from 'react-icons/pi'
import './BookRack.css'

// Space the seven volumes so that the two rear titles show through the gaps.
const stops = [0, 37, 86, 161, 199, 274, 323]

function BookModel({ event, angle, front, open, onOpen }) {
  // Counter-rotate each book on its pivot to keep the spine facing the reader.
  const radians = angle * Math.PI / 180
  const yaw = -22 * Math.sin(radians)
  return (
    <div
      className="rack-slot"
      style={{
        '--orbit': `${angle}deg`,
        '--scale': front ? 1.06 : .92 + .08 * Math.cos(radians),
        '--pivot': `${yaw - angle}deg`,
        '--cloth': event.color,
        '--foil': event.foil,
      }}
    >
      <div className="rack-pivot">
        <button
          className="book-model"
          tabIndex={front ? 0 : -1}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={e => onOpen(e.currentTarget)}
        >
          <span className="book-spine">
            <span>{event.title}</span>
            <event.icon aria-hidden="true" />
          </span>
          <span className="book-cover left" aria-hidden="true"><event.icon /></span>
          <span className="book-cover right" aria-hidden="true"><event.icon /></span>
          <span className="book-pages" aria-hidden="true" />
          <span className="book-edge" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default function BookRack({ events, onOpen, selected }) {
  const [turn, setTurn] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [hovered, setHovered] = useState(false)
  const gesture = useRef(null)
  const stage = useRef(null)
  const count = events.length
  const current = ((turn % count) + count) % count

  useEffect(() => {
    if (!playing || hovered || selected !== null) return
    const timer = setInterval(() => {
      if (!document.hidden) setTurn(t => t + 1)
    }, 6500)
    return () => clearInterval(timer)
  }, [playing, hovered, selected])

  useEffect(() => {
    if (stage.current.contains(document.activeElement)) {
      stage.current.querySelector('[tabindex="0"]').focus({ preventScroll: true })
    }
  }, [current])

  function rotate(step) {
    setPlaying(false)
    setTurn(t => t + step)
  }

  function endDrag(e) {
    const start = gesture.current
    if (!start || e.pointerId !== start.id) return
    const distance = e.clientX - start.x
    if (Math.abs(distance) > 28) {
      start.swiped = true
      rotate(distance < 0 ? 1 : -1)
    }
  }

  return (
    <section
      className="book-rack"
      aria-label="Event books"
      aria-roledescription="carousel"
      onKeyDown={e => {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
          e.preventDefault()
          rotate(e.key === 'ArrowLeft' ? -1 : 1)
        }
      }}
    >
      <div
        className="rack-stage"
        ref={stage}
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={e => {
          if (!e.isPrimary) return
          e.target.setPointerCapture(e.pointerId)
          gesture.current = { x: e.clientX, id: e.pointerId }
        }}
        onPointerUp={endDrag}
        onPointerCancel={() => { gesture.current = null }}
        onFocus={() => setPlaying(false)}
        onClickCapture={e => {
          if (e.detail && gesture.current?.swiped) e.stopPropagation()
        }}
      >
        <div className="rack-base" />
        <div className="rack-ring">
          {events.map((event, index) => {
            // Unwrapped angles keep the last-to-first transition moving forward.
            const position = index - turn
            const lap = Math.floor(position / count)
            const slot = position - lap * count
            const angle = 360 * lap + (count === stops.length ? stops[slot] : 360 * slot / count)
            return (
              <BookModel
                key={event.title}
                event={event}
                angle={angle}
                front={index === current}
                open={index === selected}
                onOpen={book => {
                  setPlaying(false)
                  onOpen(index, book)
                }}
              />
            )
          })}
        </div>
      </div>
      <div className="rack-controls">
        <button aria-label="Rotate left" onClick={() => rotate(-1)}><PiArrowLeft /></button>
        <div className="rack-dots" aria-hidden="true">
          {events.map((event, index) => <span key={event.title} className={index === current ? 'current' : ''} />)}
        </div>
        <button aria-label="Rotate right" onClick={() => rotate(1)}><PiArrowRight /></button>
        <button
          className="rack-play"
          aria-label={playing ? 'Pause rotation' : 'Start rotation'}
          onClick={() => setPlaying(value => !value)}
        >
          {playing ? <PiPauseFill /> : <PiPlayFill />}
        </button>
      </div>
    </section>
  )
}
