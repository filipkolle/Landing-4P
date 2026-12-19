import { useEffect } from 'react';

/**
 * Bidirectional scroll-triggered motion & scroll progress hairline for Home.
 * Pure DOM class/style updates (zero React re-renders during scroll).
 */
export function useHomeMotion(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const els = Array.from(root.querySelectorAll('[data-rv]'));
    const bar = root.querySelector('.nh-sprog');

    // Reduced motion: reveal everything immediately with zero transitions.
    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
      root.classList.add('nh-h-in', 'nh-ready');
      return undefined;
    }

    // Set initial edge state based on position before activating hidden states.
    const vh = window.innerHeight || 800;
    els.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) {
        el.dataset.edge = 'bottom';
        el.classList.add('is-in');
      } else {
        el.dataset.edge = r.top < 0 ? 'top' : 'bottom';
      }
    });

    // Enable transition states after first frame to prevent flash of invisible content.
    root.classList.add('nh-ready');
    const rafHero = window.requestAnimationFrame(() => {
      root.classList.add('nh-h-in');
    });

    // Bidirectional IntersectionObserver: animates IN from whichever side it enters
    // and smoothly resets when scrolled completely out of view.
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

    // Hairline scroll progress bar (rAF-throttled, GPU scaleX only).
    let ticking = false;
    const updateProgress = () => {
      ticking = false;
      if (!bar) return;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      bar.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateProgress);
      }
    };
    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafHero);
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [rootRef]);
}
