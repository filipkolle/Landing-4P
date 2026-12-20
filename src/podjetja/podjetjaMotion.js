import { useEffect } from 'react';

/**
 * Bidirectional scroll-triggered motion choreography for /za-podjetja.
 * Mirrors src/home/homeMotion.js: pure DOM class/attribute updates,
 * zero React re-renders during scroll, GPU-only transforms/opacity/filter.
 */
export function usePodjetjaMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const els = Array.from(root.querySelectorAll('[data-rv]'));

    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
      root.classList.add('pj-h-in', 'pj-ready');
      return undefined;
    }

    const vh = window.innerHeight || 800;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      const inView = r.top < vh * 0.96 && r.bottom > 0;
      el.dataset.edge = inView ? 'bottom' : r.top < 0 ? 'top' : 'bottom';
      if (inView) el.classList.add('is-in');
    });

    root.classList.add('pj-ready');
    const rafHero = window.requestAnimationFrame(() => {
      root.classList.add('pj-h-in');
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting) {
            el.classList.add('is-in');
          } else {
            el.dataset.edge = entry.boundingClientRect.top < 0 ? 'top' : 'bottom';
            el.classList.remove('is-in');
          }
        });
      },
      {
        threshold: 0.05,
        rootMargin: '0px 0px -3% 0px',
      }
    );

    els.forEach((el) => io.observe(el));

    return () => {
      window.cancelAnimationFrame(rafHero);
      io.disconnect();
    };
  }, [rootRef]);
}
