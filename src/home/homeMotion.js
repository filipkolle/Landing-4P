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
    const clarity = root.querySelector('.nh-clarity');
    const g3 = clarity ? clarity.querySelector('.nh-g3') : null;
    const thr = clarity ? clarity.querySelector('.nh-thr') : null;
    const n1 = clarity ? clarity.querySelector('.nh-thn-1') : null;
    const n2 = clarity ? clarity.querySelector('.nh-thn-2') : null;

    // Reduced motion: reveal everything immediately with zero transitions.
    if (reduced) {
      els.forEach((el) => el.classList.add('is-in'));
      if (clarity) {
        clarity.style.setProperty('--cp', '1');
        clarity.classList.add('cp-1', 'cp-2', 'cp-3');
      }
      root.classList.add('nh-h-in', 'nh-ready');
      return undefined;
    }

    // Map each reveal element to an untransformed anchor element so transforms/clip-paths
    // can never collapse IntersectionObserver bounds to 0px.
    const ZERO_BOX_TYPES = new Set(['bar-x', 'draw-y', 'node', 'signature']);
    const anchorToEls = new Map();
    els.forEach((el) => {
      const anchor = ZERO_BOX_TYPES.has(el.dataset.rv) && el.parentElement ? el.parentElement : el;
      const list = anchorToEls.get(anchor);
      if (list) list.push(el);
      else anchorToEls.set(anchor, [el]);
    });

    // Set initial edge state based on position before activating hidden states.
    const vh = window.innerHeight || 800;
    anchorToEls.forEach((group, anchor) => {
      const r = anchor.getBoundingClientRect();
      const inView = r.top < vh * 0.96 && r.bottom > 0;
      const edge = inView ? 'bottom' : r.top < 0 ? 'top' : 'bottom';
      group.forEach((el) => {
        el.dataset.edge = edge;
        if (inView) el.classList.add('is-in');
      });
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
          const group = anchorToEls.get(entry.target);
          if (!group) return;
          if (entry.isIntersecting) {
            group.forEach((el) => el.classList.add('is-in'));
          } else {
            const edge = entry.boundingClientRect.top < 0 ? 'top' : 'bottom';
            group.forEach((el) => {
              el.dataset.edge = edge;
              el.classList.remove('is-in');
            });
          }
        });
      },
      {
        threshold: 0.04,
        rootMargin: '0px 0px -2% 0px',
      }
    );

    anchorToEls.forEach((_, anchor) => io.observe(anchor));

    // Hairline scroll progress bar + Clarity section scroll-linked timeline (rAF-throttled, GPU only).
    let ticking = false;
    const updateScroll = () => {
      ticking = false;
      const vhNow = window.innerHeight || 800;
      if (bar) {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - vhNow);
        const p = Math.max(0, Math.min(1, window.scrollY / max));
        bar.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (clarity && g3) {
        const isMobile = window.innerWidth <= 900;
        let f1 = 0.16;
        let f2 = 0.44;
        if (!isMobile && thr && thr.offsetHeight > 0 && n1 && n2) {
          f1 = Math.max(0.08, Math.min(0.45, (n1.offsetTop + n1.offsetHeight / 2 - thr.offsetTop) / thr.offsetHeight));
          f2 = Math.max(f1 + 0.14, Math.min(0.75, (n2.offsetTop + n2.offsetHeight / 2 - thr.offsetTop) / thr.offsetHeight));
        }

        let raw = 0;
        let r1 = 0.16;
        let r2 = 0.56;
        let r3 = 0.86;
        if (!isMobile) {
          // Desktop pinned sticky runway: progress runs 0 -> 1 strictly while pinned
          const cr = clarity.getBoundingClientRect();
          const scrollable = Math.max(1, clarity.offsetHeight - vhNow);
          raw = Math.max(0, Math.min(1, -cr.top / scrollable));
          r1 = 0.18;
          r2 = 0.50;
          r3 = 0.74;
        } else {
          // Mobile unpinned natural flow
          const gr = g3.getBoundingClientRect();
          const startY = vhNow * 0.80;
          const totalScroll = Math.max(260, vhNow * 0.56 + gr.height * 0.52);
          raw = Math.max(0, Math.min(1, (startY - gr.top) / totalScroll));
        }

        // Piecewise curve: line tip stays locked to Dot 1, Dot 2, and end of thread
        let cp = 0;
        if (raw <= r1) {
          cp = (raw / r1) * f1;
        } else if (raw <= r2) {
          cp = f1 + ((raw - r1) / (r2 - r1)) * (f2 - f1);
        } else if (raw <= r3) {
          cp = f2 + ((raw - r2) / (r3 - r2)) * (1 - f2);
        } else {
          cp = 1;
        }

        clarity.style.setProperty('--cp', cp.toFixed(4));
        clarity.classList.toggle('cp-1', raw >= r1);
        clarity.classList.toggle('cp-2', raw >= r2);
        clarity.classList.toggle('cp-3', raw >= r3);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateScroll);
      }
    };
    updateScroll();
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
