import { useEffect, useLayoutEffect } from 'react';

// Layout effect in the browser; plain effect during the build-time prerender (no DOM there)
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Adds `is-visible` to every `[data-reveal]` element as it scrolls into view.
 * Elements are only hidden once `js-reveal` is on <html>, so the page still
 * shows everything if this never runs. Pass `ready` once content is rendered.
 */
export default function useReveal(ready: boolean) {
  // Layout effect: hide elements before the first paint of the content, so
  // anything already on screen fades in once instead of flashing.
  useIsoLayoutEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');

    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    root.classList.add('js-reveal', 'reveal-ready');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [ready]);
}
