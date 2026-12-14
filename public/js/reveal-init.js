/*
 * Runs in <head> before the page paints: marks the document so scroll-reveal
 * elements start hidden instead of flashing. If the app has not taken over
 * within 3 seconds (slow or failed script / content API), the marker is removed
 * again so the prerendered page is always readable.
 */
(function () {
  var root = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('js-reveal');
  setTimeout(function () {
    if (!root.classList.contains('reveal-ready')) root.classList.remove('js-reveal');
  }, 3000);
})();
