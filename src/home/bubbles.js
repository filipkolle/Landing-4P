// Lebdeči mehurčki v hero sekciji: odbijanje od robov, med seboj in od kurzorja (brez klika).
export function startBubbles(doc, win) {
  const reduce = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return function () {};
  const stops = [];
  const init = (layer) => {
    if (layer.__bbOn) return;
    layer.__bbOn = true;
    const items = Array.from(layer.querySelectorAll('.nh-bb')).map((el) => {
      const cs = win.getComputedStyle(el);
      const W = layer.clientWidth, H = layer.clientHeight, w = el.offsetWidth, h = el.offsetHeight;
      const tx = parseFloat(cs.getPropertyValue('--btx')) || 20, ty = parseFloat(cs.getPropertyValue('--bty')) || 20;
      const vx0 = Math.max(20, (W - w) / tx) * (Math.random() < 0.5 ? -1 : 1);
      const vy0 = Math.max(20, (H - h) / ty) * (Math.random() < 0.5 ? -1 : 1);
      const it = { el, x: parseFloat(cs.left) || 0, y: parseFloat(cs.top) || 0, vx: vx0, vy: vy0, bx: Math.abs(vx0), by: Math.abs(vy0) };
      el.style.animation = 'none';
      el.style.left = it.x + 'px';
      el.style.top = it.y + 'px';
      return it;
    });
    let last = 0, raf = 0, lp = null;
    const onMove = (e) => {
      const r = layer.getBoundingClientRect();
      const sc = r.width / (layer.offsetWidth || 1) || 1;
      const px = (e.clientX - r.left) / sc, py = (e.clientY - r.top) / sc, now = e.timeStamp || win.performance.now();
      if (lp && now > lp.t) {
        const dt = (now - lp.t) / 1000;
        const pvx = (px - lp.x) / dt, pvy = (py - lp.y) / dt;
        const sp = Math.hypot(pvx, pvy);
        if (sp > 60) {
          items.forEach((it) => {
            const w = it.el.offsetWidth, h = it.el.offsetHeight, m = 16;
            if (px > it.x - m && px < it.x + w + m && py > it.y - m && py < it.y + h + m) {
              const k = Math.min(1, 1400 / sp);
              it.vx += pvx * k * 0.45;
              it.vy += pvy * k * 0.45;
              const cx = it.x + w / 2, cy = it.y + h / 2, dx = cx - px, dy = cy - py, d = Math.hypot(dx, dy) || 1;
              it.vx += (dx / d) * 140;
              it.vy += (dy / d) * 140;
              const s = Math.hypot(it.vx, it.vy);
              if (s > 1300) { it.vx *= 1300 / s; it.vy *= 1300 / s; }
            }
          });
        }
      }
      lp = { x: px, y: py, t: now };
    };
    const tick = (t) => {
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016);
      last = t;
      const W = layer.clientWidth, H = layer.clientHeight;
      items.forEach((it) => {
        const w = it.el.offsetWidth, h = it.el.offsetHeight;
        const s = Math.hypot(it.vx, it.vy), base = Math.hypot(it.bx, it.by);
        if (s > base) {
          const ns = base + (s - base) * Math.exp(-dt * 0.55);
          it.vx *= ns / s; it.vy *= ns / s;
        }
        it.x += it.vx * dt; it.y += it.vy * dt;
        if (it.x < 0) { it.x = 0; it.vx = Math.abs(it.vx); }
        if (it.x > W - w) { it.x = Math.max(0, W - w); it.vx = -Math.abs(it.vx); }
        if (it.y < 0) { it.y = 0; it.vy = Math.abs(it.vy); }
        if (it.y > H - h) { it.y = Math.max(0, H - h); it.vy = -Math.abs(it.vy); }
        it.el.style.left = it.x + 'px';
        it.el.style.top = it.y + 'px';
      });
      for (let i = 0; i < items.length; i++) {
        for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          const aw = a.el.offsetWidth, ah = a.el.offsetHeight, bw = b.el.offsetWidth, bh = b.el.offsetHeight;
          const ox = Math.min(a.x + aw, b.x + bw) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + ah, b.y + bh) - Math.max(a.y, b.y);
          if (ox > 0 && oy > 0) {
            if (ox < oy) {
              const dir = (a.x + aw / 2) < (b.x + bw / 2) ? -1 : 1;
              a.x += dir * ox / 2; b.x -= dir * ox / 2;
              const t = a.vx; a.vx = b.vx; b.vx = t;
              if (dir < 0) { a.vx = -Math.abs(a.vx); b.vx = Math.abs(b.vx); } else { a.vx = Math.abs(a.vx); b.vx = -Math.abs(b.vx); }
            } else {
              const dir = (a.y + ah / 2) < (b.y + bh / 2) ? -1 : 1;
              a.y += dir * oy / 2; b.y -= dir * oy / 2;
              const t = a.vy; a.vy = b.vy; b.vy = t;
              if (dir < 0) { a.vy = -Math.abs(a.vy); b.vy = Math.abs(b.vy); } else { a.vy = Math.abs(a.vy); b.vy = -Math.abs(b.vy); }
            }
            a.x = Math.min(Math.max(a.x, 0), W - aw); a.y = Math.min(Math.max(a.y, 0), H - ah);
            b.x = Math.min(Math.max(b.x, 0), W - bw); b.y = Math.min(Math.max(b.y, 0), H - bh);
            a.el.style.left = a.x + 'px'; a.el.style.top = a.y + 'px';
            b.el.style.left = b.x + 'px'; b.el.style.top = b.y + 'px';
          }
        }
      }
      raf = win.requestAnimationFrame(tick);
    };
    win.addEventListener('pointermove', onMove, { passive: true });
    raf = win.requestAnimationFrame(tick);
    stops.push(() => { win.cancelAnimationFrame(raf); win.removeEventListener('pointermove', onMove); layer.__bbOn = false; });
  };
  let tries = 0, timer = 0;
  const find = () => {
    doc.querySelectorAll('.nh-bbl').forEach(init);
    if (++tries < 8) timer = win.setTimeout(find, 400);
  };
  find();
  return function () { win.clearTimeout(timer); stops.forEach((f) => f()); };
}
