import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EVENTS } from '../data/events';
import './Events.css';

// Drawing sequence: spine pulls out of the rack and flies to the
// centre, the closed cover turns to face you, then flips open onto
// the spread. Closing runs the flight back into the gap.
const DRAW_MS = 1560;
const RETURN_MS = 880;

const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Where a book sits on the shelf, and how far its centre is from
// the centre of the screen — the flight path for drawing it out.
const measureBook = (bookRefs, index) => {
  const rect = bookRefs.current[index]?.getBoundingClientRect();
  if (!rect) return null;
  return {
    left: rect.left,
    top: rect.top,
    width: rect.width,
    height: rect.height,
    dx: window.innerWidth / 2 - (rect.left + rect.width / 2),
    dy: window.innerHeight / 2 - (rect.top + rect.height / 2),
  };
};

export default function Events() {
  const [selectedIndex, setSelectedIndex] = useState(null);
  // 'drawing' | 'open' | 'closing'
  const [stage, setStage] = useState(null);
  const [origin, setOrigin] = useState(null);
  const bookRefs = useRef([]);
  const closeRef = useRef(null);
  const timers = useRef([]);

  const selected = selectedIndex === null ? null : EVENTS[selectedIndex];

  const later = (fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const clearTimers = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
  };

  const openBook = (index) => {
    clearTimers();
    setOrigin(measureBook(bookRefs, index));
    setSelectedIndex(index);
    if (prefersReducedMotion()) {
      setStage('open');
      return;
    }
    setStage('drawing');
    later(() => setStage('open'), DRAW_MS);
  };

  const closeBook = () => {
    if (stage === 'closing' || selectedIndex === null) return;
    clearTimers();
    if (prefersReducedMotion()) {
      setSelectedIndex(null);
      setStage(null);
      bookRefs.current[selectedIndex]?.focus({ preventScroll: true });
      return;
    }
    // Re-measure: the gap may have moved if the page scrolled.
    setOrigin(measureBook(bookRefs, selectedIndex));
    setStage('closing');
    later(() => {
      setSelectedIndex(null);
      setStage(null);
      bookRefs.current[selectedIndex]?.focus({ preventScroll: true });
    }, RETURN_MS);
  };

  const stepBook = (delta) => {
    if (stage !== 'open') return;
    setSelectedIndex((current) =>
      current === null ? current : (current + delta + EVENTS.length) % EVENTS.length,
    );
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const onKeyDown = useEffectEvent((event) => {
    if (event.key === 'Escape') closeBook();
    if (event.key === 'ArrowRight') stepBook(1);
    if (event.key === 'ArrowLeft') stepBook(-1);
  });

  useEffect(() => {
    if (!selected) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (stage === 'open') closeRef.current?.focus({ preventScroll: true });

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, stage]);

  const spineVars = selected && {
    '--book-bg': selected.spine.bg,
    '--book-ink': selected.spine.ink,
    '--book-accent': selected.spine.accent,
  };

  return (
    <main className="library">
      <header className="library__header">
        <p className="library__eyebrow">Acumen IT 2026 · Event Schedule</p>
        <h1 className="library__title">The Event Library</h1>
        <p className="library__hint">Pull a book from the shelf to open it.</p>
      </header>

      <section
        className={`shelf${selected ? ' shelf--has-drawn' : ''}`}
        aria-label="Events on the shelf"
      >
        <div className="shelf__books">
          {EVENTS.map((event, index) => (
            <button
              key={event.id}
              ref={(node) => {
                bookRefs.current[index] = node;
              }}
              type="button"
              className={`book${index === selectedIndex ? ' book--drawn' : ''}`}
              style={{
                '--book-bg': event.spine.bg,
                '--book-ink': event.spine.ink,
                '--book-accent': event.spine.accent,
                '--book-height': `${event.height}px`,
                '--book-width': `${event.width}px`,
                '--book-delay': `${index * 45}ms`,
              }}
              onClick={() => openBook(index)}
              aria-haspopup="dialog"
              aria-label={`Open ${event.title}, ${event.dateLabel}`}
            >
              <span className="book__spine">
                <span className="book__number">{String(index + 1).padStart(2, '0')}</span>
                <span className="book__title">{event.title}</span>
                <span className="book__mark" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
        <div className="shelf__board" aria-hidden="true" />
        <p className="shelf__caption" aria-hidden="true">
          {EVENTS.length} volumes · April 16–19
        </p>
      </section>

      {selected && (
        <div
          className={`reader reader--${stage}`}
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.title} details`}
          onClick={closeBook}
        >
          {/* The spine itself, pulled out of the rack and flown to
              the centre (and back again on close). */}
          {origin && stage !== 'open' && (
            <div
              className="drawing-spine"
              aria-hidden="true"
              style={{
                ...spineVars,
                left: `${origin.left}px`,
                top: `${origin.top}px`,
                width: `${origin.width}px`,
                height: `${origin.height}px`,
                '--dx': `${origin.dx}px`,
                '--dy': `${origin.dy}px`,
              }}
            >
              <span className="book__spine">
                <span className="book__number">
                  {String(selectedIndex + 1).padStart(2, '0')}
                </span>
                <span className="book__title">{selected.title}</span>
                <span className="book__mark" />
              </span>
            </div>
          )}

          {/* The closed cover turning to face you, then flipping
              open onto the spread. */}
          {stage === 'drawing' && (
            <div className="drawing-cover" aria-hidden="true" style={spineVars}>
              <div className="drawing-cover__book">
                <div className="drawing-cover__flip">
                <div className="drawing-cover__front">
                  <span className="drawing-cover__eyebrow">Acumen IT 2026</span>
                  <span className="drawing-cover__title">{selected.title}</span>
                  <span className="drawing-cover__date">{selected.dateLabel}</span>
                </div>
                <div className="drawing-cover__back">
                  <span className="drawing-cover__back-fallback">{selected.title}</span>
                  <img
                    src={selected.poster}
                    alt=""
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                </div>
              </div>
            </div>
          )}

          <div className="open-book" onClick={(event) => event.stopPropagation()}>
            <div className="open-book__spread" key={selected.id}>
              <figure className="page page--poster" style={spineVars}>
                <div className="page__poster-frame">
                  <span className="page__poster-fallback" aria-hidden="true">
                    {selected.title}
                  </span>
                  <img
                    src={selected.poster}
                    alt={`${selected.title} poster`}
                    onError={(event) => {
                      event.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <figcaption>
                  {selected.title} · {selected.dateLabel}
                </figcaption>
              </figure>

              <article className="page page--text">
                <p className="page__chapter">
                  Chapter {String(selectedIndex + 1).padStart(2, '0')} of{' '}
                  {String(EVENTS.length).padStart(2, '0')}
                </p>
                <h2 className="page__title">{selected.title}</h2>
                <p className="page__description">{selected.description}</p>

                <dl className="page__meta">
                  <div>
                    <dt>Date &amp; time</dt>
                    <dd>{selected.dateLabel}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd>Vasavi College of Engineering</dd>
                  </div>
                </dl>

                <div className="page__actions">
                  <Link className="btn-primary" to="/register">
                    Register
                  </Link>
                  <button type="button" className="page__put-back" onClick={closeBook}>
                    Put it back
                  </button>
                </div>
              </article>
            </div>

            <button
              ref={closeRef}
              type="button"
              className="reader__close"
              onClick={closeBook}
              aria-label="Close book and return it to the shelf"
            >
              ×
            </button>

            <div className="reader__nav">
              <button type="button" onClick={() => stepBook(-1)} aria-label="Previous event">
                ← Prev
              </button>
              <span aria-hidden="true">
                {selectedIndex + 1} / {EVENTS.length}
              </span>
              <button type="button" onClick={() => stepBook(1)} aria-label="Next event">
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
