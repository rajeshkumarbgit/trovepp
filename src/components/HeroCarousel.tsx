import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent, WheelEvent } from 'react';
import PhotoBanner from './PhotoBanner';
import type { PhotoHero } from '../types/content';

/** Matches the dark-green wall on the left of the "wall" photos */
const WALL = 'bg-[#1d2e27]';
const SWIPE_MIN = 40; // px a swipe must travel to change slide

/**
 * Home banner carousel. Slides change on a timer, and can be swiped with a
 * finger, dragged with a mouse, scrolled sideways on a trackpad, or moved with
 * the arrow buttons, dots and arrow keys. The timer pauses on hover, keyboard
 * focus, a hidden tab, the pause button and reduced-motion settings.
 *
 * Slide positions are set through the DOM (not a style attribute) because the
 * site's CSP blocks inline styles in the prerendered HTML.
 */
export default function HeroCarousel({
  slides,
  interval,
  id,
}: {
  slides: PhotoHero[];
  interval: number;
  /** id of the first slide's h1 */
  id: string;
}) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true); // the pause/play button
  const [hovered, setHovered] = useState(false); // mouse over the banner
  const [focused, setFocused] = useState(false); // keyboard focus inside
  const [dragging, setDragging] = useState(false);
  const [hidden, setHidden] = useState(false); // tab in the background
  const [reduced, setReduced] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; dx: number; horizontal: boolean | null } | null>(null);
  const wheelLock = useRef(0);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  const place = useCallback(
    (offsetPx = 0) => {
      const track = trackRef.current;
      if (track) track.style.transform = `translate3d(calc(${-index * 100}% + ${offsetPx}px),0,0)`;
    },
    [index],
  );

  useEffect(() => place(), [place]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    rootRef.current?.style.setProperty('--hero-interval', `${interval}ms`);
    return () => {
      mq.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [interval]);

  const running = count > 1 && playing && !hovered && !focused && !dragging && !hidden && !reduced;

  // Timer: restarts on every slide change, so a manual move gets a full interval
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go(index + 1), interval);
    return () => window.clearTimeout(t);
  }, [running, index, interval, go]);

  // Hide off-screen slides from screen readers and the tab order
  useEffect(() => {
    trackRef.current?.querySelectorAll<HTMLElement>('[data-slide]').forEach((el, i) => {
      el.toggleAttribute('inert', i !== index);
    });
  }, [index]);

  /* ---- Swipe / drag ---- */
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (count < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, horizontal: null };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.horizontal === null && Math.abs(dx) + Math.abs(dy) > 8) {
      d.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!d.horizontal) {
        drag.current = null; // a vertical move: leave it to page scrolling
        return;
      }
      e.currentTarget.setPointerCapture(e.pointerId);
      trackRef.current?.classList.add('is-dragging');
      setDragging(true);
    }
    if (d.horizontal) {
      // Resist at the ends so it's clear there is nothing further
      const atEnd = (index === 0 && dx > 0) || (index === count - 1 && dx < 0);
      d.dx = atEnd ? dx / 3 : dx;
      place(d.dx);
    }
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>, cancelled = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.horizontal) return;
    trackRef.current?.classList.remove('is-dragging');
    setDragging(false);
    const far = Math.abs(d.dx) > SWIPE_MIN;
    if (!cancelled && far && d.dx < 0 && index < count - 1) go(index + 1);
    else if (!cancelled && far && d.dx > 0 && index > 0) go(index - 1);
    else place();
  };

  /* ---- Trackpad sideways scroll ---- */
  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    if (count < 2 || Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 12) return;
    const now = Date.now();
    if (now < wheelLock.current) return;
    wheelLock.current = now + 700; // one slide per gesture
    go(index + (e.deltaX > 0 ? 1 : -1));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative"
      // Mouse only: touch taps fire enter but never leave, which would stop the timer for good
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(':focus-visible'))}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
      onKeyDown={onKeyDown}
    >
      <div
        className="hero-viewport overflow-hidden"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endDrag(e)}
        onPointerCancel={(e) => endDrag(e, true)}
        onWheel={onWheel}
      >
        <div ref={trackRef} className="hero-track flex" aria-live={running ? 'off' : 'polite'}>
          {slides.map((slide, i) => (
            <div
              key={slide.image.src}
              data-slide
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="w-full shrink-0 [&>div]:h-full"
            >
              <PhotoBanner
                hero={slide}
                id={i === 0 ? id : undefined}
                level={i === 0 ? 'h1' : 'h2'}
                reveal={i === 0}
                variant={slide.variant ?? 'panel'}
                wallColour={slide.variant === 'wall' ? WALL : 'bg-brand-green'}
              />
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        // Below lg: a white bar under the banner. lg and up: a white box on the photo's bottom-right corner.
        <div className="flex items-center gap-4 bg-white px-5 py-3 sm:px-10 lg:absolute lg:bottom-0 lg:right-0 lg:px-6 lg:py-4">
          <span className="font-display text-sm font-semibold tabular-nums tracking-[0.15em] text-brand-green" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
            <span className="text-brand-bronze"> / {String(count).padStart(2, '0')}</span>
          </span>

          <div className="flex flex-1 gap-2 lg:flex-none">
            {slides.map((slide, i) => (
              <button
                key={slide.image.src}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1}: ${slide.lines.join(' ')}`}
                aria-current={i === index ? 'true' : undefined}
                className="group flex h-8 flex-1 items-center lg:w-14 lg:flex-none"
              >
                <span className="relative block h-[3px] w-full overflow-hidden bg-brand-green/15 group-hover:bg-brand-green/30">
                  {i === index && (
                    <span
                      key={`${index}-${running}`}
                      className={`absolute inset-0 origin-left bg-brand-sand ${running ? 'hero-progress' : ''}`}
                    />
                  )}
                  {i < index && <span className="absolute inset-0 bg-brand-green/40" />}
                </span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="hero-ctrl">
              <span aria-hidden="true">←</span>
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="hero-ctrl">
              <span aria-hidden="true">→</span>
            </button>
            {!reduced && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}
                className="hero-ctrl"
              >
                {playing ? (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <rect x="3" y="2" width="3.5" height="12" />
                    <rect x="9.5" y="2" width="3.5" height="12" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                    <path d="M4 2l10 6-10 6z" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
