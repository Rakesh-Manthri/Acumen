import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import {
  PiArrowLeft, PiArrowRight, PiArrowUpRight, PiAtom, PiBookOpen,
  PiCalendarBlank, PiClock, PiCode, PiGlobe, PiRobot, PiShieldCheck,
  PiSparkle, PiSunHorizon, PiX,
} from 'react-icons/pi'
import './Events.css'

const events = [
  {
    title: 'Opening Ceremony', day: 16, time: '09:00 AM',
    photo: 'photo-1540575467063-178a50c2df87.jpg',
    description: 'Meet the people behind Acumen IT and get a first look at the four days ahead. Find out which challenges, talks and exhibitions you want to explore first.',
    color: '#8c3031', icon: PiSunHorizon,
  },
  {
    title: 'Code Genesis', day: 16, time: '12:00 PM',
    photo: 'photo-1550751827-4bd374c3f58b.jpg',
    description: 'Start with a problem and a blank editor. Work through the edge cases, test your logic and see how efficiently you can turn an idea into working code.',
    color: '#244d43', icon: PiCode,
  },
  {
    title: 'Cyber Defense', day: 17, time: '10:00 AM',
    photo: 'photo-1526374965328-7f61d4dc18c5.jpg',
    description: 'What does a security incident look like from the inside? Read the signs of suspicious activity and explore how defenders keep systems and data safe.',
    color: '#294363', icon: PiShieldCheck,
  },
  {
    title: 'AI Hackathon', day: 17, time: '02:00 PM',
    photo: 'photo-1677442136019-21780ecad995.jpg',
    description: 'Pick a problem that matters to you and build an AI prototype to tackle it. Try it on real examples and show what your model gets right and where it still needs work.',
    color: '#c78a33', icon: PiAtom,
  },
  {
    title: 'Web3 Summit', day: 18, time: '11:00 AM',
    photo: 'photo-1639762681485-074b7f938ba0.jpg',
    description: 'Who owns the data in a decentralized app? Explore how blockchains and smart contracts change the way people share information and build trust online.',
    color: '#503557', icon: PiGlobe,
  },
  {
    title: 'Robotics Expo', day: 19, time: '09:00 AM',
    photo: 'photo-1485827404703-89b55fcc595e.jpg',
    description: 'See student-built robots in motion. Meet their makers and discover how sensors, moving parts and a few lines of code come together to guide each machine.',
    color: '#276066', icon: PiRobot,
  },
  {
    title: 'Closing Gala', day: 19, time: '06:00 PM',
    photo: 'photo-1511578314322-379afb476865.jpg',
    description: 'Come back together for the final evening of Acumen IT. Celebrate the projects, the people and the unexpected moments that made these four days memorable.',
    color: '#a44429', icon: PiSparkle,
  },
]

function LibraryNav() {
  return (
    <nav className="library-nav" aria-label="Main">
      <Link className="library-brand" to="/">
        <PiBookOpen aria-hidden="true" /> Acumen IT
      </Link>
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/events">Events</NavLink>
      <NavLink className="library-register" to="/register">
        Register <PiArrowUpRight aria-hidden="true" />
      </NavLink>
    </nav>
  )
}

function EventBook({ event }) {
  const Icon = event.icon
  return (
    <div className="book-spread" style={{ '--cloth': event.color }}>
      <div className="book-poster" aria-hidden="true">
        <img src={`/events/${event.photo}`} alt="" />
        <span>Acumen IT 2026</span>
        <strong>{event.title}</strong>
      </div>
      <article className="book-details" aria-live="polite">
        <Icon aria-hidden="true" />
        <h2 id="event-name">{event.title}</h2>
        <div className="book-schedule">
          <span><PiCalendarBlank aria-hidden="true" /> April {event.day}, 2026</span>
          <span><PiClock aria-hidden="true" /> {event.time}</span>
        </div>
        <p>{event.description}</p>
      </article>
    </div>
  )
}

export default function Events() {
  const dialog = useRef(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  function openBook(index, spine) {
    const rect = spine.getBoundingClientRect()
    const reader = dialog.current
    reader.style.setProperty('--from-x', `${rect.left + rect.width / 2 - window.innerWidth / 2}px`)
    reader.style.setProperty('--from-y', `${rect.top + rect.height / 2 - window.innerHeight / 2}px`)
    setSelected(index)
    reader.showModal()
  }

  function browse(step) {
    setSelected(current => (current + step + events.length) % events.length)
  }

  return (
    <div className="event-library">
      <LibraryNav />
      <main>
        <header>
          <h1>Event <em>Library</em></h1>
          <p>Select a book to explore an event</p>
        </header>

        <div className="bookshelf">
          <div className="book-row">
            {events.map((event, index) => (
              <button
                className="book-spine"
                style={{ '--cloth': event.color }}
                aria-expanded={selected === index}
                key={event.title}
                aria-haspopup="dialog"
                onClick={e => openBook(index, e.currentTarget)}
              >
                <span>{event.title}</span>
                <event.icon aria-hidden="true" />
              </button>
            ))}
          </div>
          <div className="shelf-board" />
        </div>
      </main>

      <dialog
        className="book-reader"
        ref={dialog}
        aria-labelledby="event-name"
        onClose={() => setSelected(null)}
        onClick={e => {
          if (e.target === e.currentTarget) dialog.current.close()
        }}
        onKeyDown={e => {
          if (e.key === 'ArrowLeft') browse(-1)
          if (e.key === 'ArrowRight') browse(1)
        }}
      >
        <button className="reader-close" onClick={() => dialog.current.close()}>
          <PiX aria-hidden="true" /> Back to shelf
        </button>
        {selected !== null && <EventBook event={events[selected]} />}
        <div className="reader-controls">
          <button aria-label="Previous event" onClick={() => browse(-1)}><PiArrowLeft /></button>
          <span>{selected + 1} / {events.length}</span>
          <button aria-label="Next event" onClick={() => browse(1)}><PiArrowRight /></button>
        </div>
      </dialog>
    </div>
  )
}
