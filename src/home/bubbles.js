// Kartice v hero sekciji (Delovne ure, Zaslužek, Stroški):
// na začetku mirujejo v urejeni vrsti pod grafom in se začnejo premikati
// ter odbijati šele, ko se jih dotakne kurzor (ali zadene druga premikajoča kartica).
import { setupPop } from './bubblePop';

export function startBubbles(doc, win) {
  const stops = [];
  const init = (layer) => {
    if (layer.__bbOn) return;
    layer.__bbOn = true;
    const reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hero = layer.closest('section') || layer.parentElement;
    const mobile = win.innerWidth <= 700;

    const items = Array.from(layer.querySelectorAll('.nh-bb')).map((el) => {
      const cs = win.getComputedStyle(el);
      const tx = parseFloat(cs.getPropertyValue('--btx')) || 22;
      const ty = parseFloat(cs.getPropertyValue('--bty')) || 20;
      el.style.animation = 'none';
      return { el, x: 0, y: 0, vx: 0, vy: 0, tx, ty, bx: 45, by: 36, active: false };
    });

    const placeResting = (forceAll = false) => {
      const W = layer.clientWidth;
      const H = layer.clientHeight;
      if (!W || !H) return;
      const isMobile = win.innerWidth <= 700;
      const gap = isMobile ? 10 : 28;
      const lr = layer.getBoundingClientRect();
      const sc = lr.width / (layer.offsetWidth || 1) || 1;

      // Anchor below mobile download buttons if visible, otherwise below the waveform graph.
      let anchorEl = hero ? hero.querySelector('.nh-pls') : null;
      if (isMobile && hero) {
        const pm = hero.querySelector('#prenos-m');
        if (pm && pm.offsetHeight > 0) anchorEl = pm;
      }
      let topY = H - (isMobile ? 92 : 146);
      if (anchorEl) {
        const ar = anchorEl.getBoundingClientRect();
        topY = (ar.bottom - lr.top) / sc + (isMobile ? 14 : -14);
      }

      const widths = items.map((it) => it.el.offsetWidth || 0);
      const maxH = Math.max(...items.map((it) => it.el.offsetHeight || 0), 0);
      const totalW = widths.reduce((sum, w) => sum + w, 0) + gap * Math.max(0, items.length - 1);
      const scaleFit = totalW > W - 20 ? (W - 20) / totalW : 1;
      const effGap = gap * scaleFit;
      const rowW = widths.reduce((sum, w) => sum + w, 0) + effGap * Math.max(0, items.length - 1);
      let curX = Math.max(8, (W - rowW) / 2);

      items.forEach((it) => {
        const w = it.el.offsetWidth || 0;
        const h = it.el.offsetHeight || 0;
        it.bx = Math.max(38, (W - w) / it.tx);
        it.by = Math.max(28, (H - h) / it.ty);
        if (forceAll || !it.active) {
          const centeredY = topY + (maxH - h) / 2;
          it.x = Math.min(Math.max(curX, 6), Math.max(6, W - w - 6));
          it.y = Math.min(Math.max(centeredY, 0), Math.max(0, H - h - (isMobile ? 10 : 20)));
          it.el.style.left = it.x + 'px';
          it.el.style.top = it.y + 'px';
        }
        curX += w + effGap;
      });
    };

    placeResting(true);
    if (mobile) {
      // Mobilno: kartice mirno plavajo (brez odbijanja), s tapom jih poči.
      items.forEach((it) => {
        it.dead = false;
        if (!reduce) {
          it.active = true;
          const a = Math.random() * Math.PI * 2;
          const sp = Math.max(24, Math.hypot(it.bx, it.by) * 0.55);
          it.vx = Math.cos(a) * sp;
          it.vy = Math.sin(a) * sp;
        }
      });
      stops.push(setupPop(layer, items, win, doc, reduce));
    }
    // Re-align once fonts/layout settle if cards are still resting.
    const settleTimer = win.setTimeout(() => placeResting(false), 250);
    const onResize = () => placeResting(false);
    win.addEventListener('resize', onResize, { passive: true });

    if (reduce) {
      stops.push(() => {
        win.clearTimeout(settleTimer);
        win.removeEventListener('resize', onResize);
        layer.__bbOn = false;
      });
      return;
    }

    let last = 0;
    let raf = 0;
    let lp = null;

    const launchItem = (it, px, py, pvx, pvy, sp) => {
      const w = it.el.offsetWidth;
      const h = it.el.offsetHeight;
      const cx = it.x + w / 2;
      const cy = it.y + h / 2;
      const dx = cx - px;
      const dy = cy - py;
      const d = Math.hypot(dx, dy) || 1;
      const wasActive = it.active;
      it.active = true;
      it.el.classList.add('is-live');

      if (sp > 60) {
        const k = Math.min(1, 1400 / sp);
        it.vx += pvx * k * 0.45;
        it.vy += pvy * k * 0.45;
      }
      it.vx += (dx / d) * (wasActive ? 140 : 190);
      it.vy += (dy / d) * (wasActive ? 140 : 170);

      // Ensure a lively minimum kick even on a slow hover touch.
      const minSp = Math.max(95, Math.hypot(it.bx, it.by) * 1.4);
      const s = Math.hypot(it.vx, it.vy) || 1;
      if (!wasActive && s < minSp) {
        it.vx = (dx / d) * minSp;
        it.vy = (dy / d) * minSp;
      } else if (s > 1300) {
        it.vx *= 1300 / s;
        it.vy *= 1300 / s;
      }
    };

    const onMove = (e) => {
      const r = layer.getBoundingClientRect();
      const sc = r.width / (layer.offsetWidth || 1) || 1;
      const px = (e.clientX - r.left) / sc;
      const py = (e.clientY - r.top) / sc;
      const now = e.timeStamp || win.performance.now();
      let pvx = 0;
      let pvy = 0;
      let sp = 0;
      if (lp && now > lp.t) {
        const dt = (now - lp.t) / 1000;
        pvx = (px - lp.x) / dt;
        pvy = (py - lp.y) / dt;
        sp = Math.hypot(pvx, pvy);
      }
      items.forEach((it) => {
        const w = it.el.offsetWidth;
        const h = it.el.offsetHeight;
        const m = it.active ? 14 : 6;
        if (px > it.x - m && px < it.x + w + m && py > it.y - m && py < it.y + h + m) {
          if (!it.active || sp > 60) {
            launchItem(it, px, py, pvx, pvy, sp);
          }
        }
      });
      lp = { x: px, y: py, t: now };
    };

    const tick = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const W = layer.clientWidth;
      const H = layer.clientHeight;
      let anyActive = false;

      items.forEach((it) => {
        if (it.dead || !it.active) return;
        anyActive = true;
        const w = it.el.offsetWidth;
        const h = it.el.offsetHeight;
        const s = Math.hypot(it.vx, it.vy);
        const base = Math.hypot(it.bx, it.by);
        if (s > base) {
          const ns = base + (s - base) * Math.exp(-dt * 0.55);
          it.vx *= ns / s;
          it.vy *= ns / s;
        }
        it.x += it.vx * dt;
        it.y += it.vy * dt;
        if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); }
        if (it.x > W - w) { it.x = Math.max(0, W - w); it.vx = -Math.abs(it.vx); }
        if (it.y < 0) { it.y = 0; it.vy = Math.abs(it.vy); }
        if (it.y > H - h) { it.y = Math.max(0, H - h); it.vy = -Math.abs(it.vy); }
        it.el.style.left = it.x + 'px';
        it.el.style.top = it.y + 'px';
      });

      if (anyActive && !mobile) {
        for (let i = 0; i < items.length; i++) {
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i];
            const b = items[j];
            if (!a.active && !b.active) continue;
            const aw = a.el.offsetWidth;
            const ah = a.el.offsetHeight;
            const bw = b.el.offsetWidth;
            const bh = b.el.offsetHeight;
            const ox = Math.min(a.x + aw, b.x + bw) - Math.max(a.x, b.x);
            const oy = Math.min(a.y + ah, b.y + bh) - Math.max(a.y, b.y);
            if (ox > 0 && oy > 0) {
              // Moving card wakes up a resting card on collision.
              a.active = true;
              b.active = true;
              a.el.classList.add('is-live');
              b.el.classList.add('is-live');
              if (ox < oy) {
                const dir = (a.x + aw / 2) < (b.x + bw / 2) ? -1 : 1;
                a.x += dir * ox / 2;
                b.x -= dir * ox / 2;
                const tmp = a.vx; a.vx = b.vx; b.vx = tmp;
                if (dir < 0) { a.vx = -Math.abs(a.vx); b.vx = Math.abs(b.vx); }
                else { a.vx = Math.abs(a.vx); b.vx = -Math.abs(b.vx); }
              } else {
                const dir = (a.y + ah / 2) < (b.y + bh / 2) ? -1 : 1;
                a.y += dir * oy / 2;
                b.y -= dir * oy / 2;
                const tmp = a.vy; a.vy = b.vy; b.vy = tmp;
                if (dir < 0) { a.vy = -Math.abs(a.vy); b.vy = Math.abs(b.vy); }
                else { a.vy = Math.abs(a.vy); b.vy = -Math.abs(b.vy); }
              }
              a.x = Math.min(Math.max(a.x, 0), W - aw);
              a.y = Math.min(Math.max(a.y, 0), H - ah);
              b.x = Math.min(Math.max(b.x, 0), W - bw);
              b.y = Math.min(Math.max(b.y, 0), H - bh);
              a.el.style.left = a.x + 'px';
              a.el.style.top = a.y + 'px';
              b.el.style.left = b.x + 'px';
              b.el.style.top = b.y + 'px';
            }
          }
        }
      }

      raf = win.requestAnimationFrame(tick);
    };

    if (!mobile) win.addEventListener('pointermove', onMove, { passive: true });
    raf = win.requestAnimationFrame(tick);
    stops.push(() => {
      win.clearTimeout(settleTimer);
      win.cancelAnimationFrame(raf);
      win.removeEventListener('pointermove', onMove);
      win.removeEventListener('resize', onResize);
      layer.__bbOn = false;
    });
  };

  let tries = 0;
  let timer = 0;
  const find = () => {
    doc.querySelectorAll('.nh-bbl').forEach(init);
    if (++tries < 8) timer = win.setTimeout(find, 400);
  };
  find();
  return function () {
    win.clearTimeout(timer);
    stops.forEach((f) => f());
  };
}
