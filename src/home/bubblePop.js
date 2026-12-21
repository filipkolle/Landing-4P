// Mobilni hero: tap na kartico jo poči in prišteje njeno vrednost v števca Čas in Zaslužek.
export function setupPop(layer, items, win, doc, reduce) {
  const plvT = doc.querySelector('.nh-plv.nh-t'), plvM = doc.querySelector('.nh-plv.nh-m');
  const hint = layer.querySelector('.nh-bbh');
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const kindOf = (el) => (el.classList.contains('nh-bb1') ? 'h' : el.classList.contains('nh-bb2') ? 'e' : 'c');
  const COL = { h: '#BFE0FF', e: '#9BF0B2', c: '#FF7B6B' };
  const RATE = 5;
  const st = { uh: 0, um: 0, B: 0 };
  const timers = [];
  const after = (fn, ms) => { const id = win.setTimeout(fn, ms); timers.push(id); return id; };
  const readB = () => {
    if (!plvT) return 0;
    const v = parseInt(win.getComputedStyle(plvT).getPropertyValue('--h'), 10);
    return isNaN(v) ? 0 : v;
  };
  const setTxt = (el, txt) => {
    if (!el || el.textContent === txt) return;
    el.textContent = txt;
    if (!reduce && el.animate) el.animate([{ transform: 'scale(1.1)', filter: 'brightness(1.5)' }, { transform: 'scale(1)', filter: 'none' }], { duration: 420, easing: 'ease-out' });
  };
  const val = (k) => (st.b0 && st.b0[k] != null ? Math.max(0, st.B - st.b0[k]) : 0);
  const sync = () => {
    const B = readB();
    st.B = B;
    st.b0 = st.b0 || {};
    ['h', 'e', 'c'].forEach((k) => { if (st.b0[k] == null) st.b0[k] = B; });
    const hv = val('h'), ev = val('e'), cv = val('c');
    setTxt(layer.querySelector('.nh-bb1 .nh-bn'), String(hv));
    setTxt(layer.querySelector('.nh-bb2 .nh-bv2'), '+' + fmt(ev * 10) + ' €');
    setTxt(layer.querySelector('.nh-bb2 .nh-bs'), ev + ' h × 10 €');
    setTxt(layer.querySelector('.nh-bb3 .nh-bv3'), fmt(RATE * cv) + ' €');
  };
  const tickId = win.setInterval(sync, 250);
  const rel = (el) => {
    const r = el.getBoundingClientRect(), lr = layer.getBoundingClientRect(), sc = lr.width / (layer.offsetWidth || 1) || 1;
    return { x: (r.left - lr.left) / sc, y: (r.top - lr.top) / sc, w: r.width / sc, h: r.height / sc };
  };
  const bump = (el, color) => {
    if (!el || reduce || !el.animate) return;
    el.style.transformOrigin = 'right center';
    el.animate([{ transform: 'scale(1)', color }, { transform: 'scale(1.28)', color, offset: 0.35 }, { transform: 'scale(1)' }], { duration: 480, easing: 'ease-out' });
  };
  const setUser = () => {
    if (plvT) plvT.style.setProperty('--uh', String(st.uh));
    if (plvM) plvM.style.setProperty('--um', String(st.um));
  };
  const fly = (txt, color, from, target, delay, apply, flash) => {
    const done = () => { apply(); setUser(); bump(target, flash || color); };
    if (reduce || !target) { after(done, delay + 60); return; }
    const s = doc.createElement('div');
    s.className = 'nh-bbf'; s.textContent = txt; s.style.color = color;
    s.style.left = from.x + 'px'; s.style.top = from.y + 'px'; s.style.opacity = '0';
    layer.appendChild(s);
    const to = rel(target), dx = to.x + to.w / 2 - from.x, dy = to.y + to.h / 2 - from.y;
    const T = (x, y, k) => 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) scale(' + k + ')';
    const an = s.animate([
      { transform: T(0, 0, 0.6), opacity: 0 },
      { transform: T(0, -20, 1.15), opacity: 1, offset: 0.3 },
      { transform: T(dx, dy, 0.6), opacity: 1, offset: 0.92 },
      { transform: T(dx, dy, 0.4), opacity: 0 }
    ], { duration: 950, delay, easing: 'ease-in-out', fill: 'both' });
    an.onfinish = () => { s.remove(); done(); };
  };
  const respawn = (it) => {
    const W = layer.clientWidth, H = layer.clientHeight, w = it.el.offsetWidth, h = it.el.offsetHeight;
    if (!reduce) {
      let best = null;
      for (let k = 0; k < 12; k++) {
        const x = Math.random() * Math.max(1, W - w), y = Math.random() * Math.max(1, (H - h) * 0.85);
        const free = items.every((o) => o === it || o.dead || Math.abs(o.x + o.el.offsetWidth / 2 - (x + w / 2)) > (o.el.offsetWidth + w) / 2 + 8 || Math.abs(o.y + o.el.offsetHeight / 2 - (y + h / 2)) > (o.el.offsetHeight + h) / 2 + 8);
        if (!best) best = { x, y };
        if (free) { best = { x, y }; break; }
      }
      it.x = best.x; it.y = best.y;
      const a = Math.random() * Math.PI * 2, sp = Math.hypot(it.bx, it.by) || 40;
      it.vx = Math.cos(a) * sp; it.vy = Math.sin(a) * sp;
      it.el.style.left = it.x + 'px'; it.el.style.top = it.y + 'px';
    }
    if (it.anim) { it.anim.cancel(); it.anim = null; }
    it.el.style.pointerEvents = '';
    if (it.el.animate) it.el.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: reduce ? 200 : 420, easing: 'cubic-bezier(.2,1.3,.4,1)' });
    it.dead = false;
  };
  const pop = (it) => {
    if (it.dead) return;
    it.dead = true;
    const el = it.el, kind = kindOf(el), color = COL[kind];
    const r = rel(el), from = { x: r.x + r.w / 2, y: r.y + r.h / 2 };
    el.style.pointerEvents = 'none';
    if (hint) hint.style.opacity = '0';
    if (el.animate) {
      it.anim = el.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.16)', opacity: 1, offset: 0.3 }, { transform: 'scale(.3)', opacity: 0 }], { duration: reduce ? 120 : 340, easing: 'ease-out', fill: 'forwards' });
    } else el.style.opacity = '0';
    if (!reduce && layer.animate !== undefined) {
      const ring = doc.createElement('div');
      ring.className = 'nh-bbr'; ring.style.color = color; ring.style.left = from.x + 'px'; ring.style.top = from.y + 'px';
      layer.appendChild(ring);
      ring.animate([{ transform: 'scale(.4)', opacity: 0.9 }, { transform: 'scale(2.6)', opacity: 0 }], { duration: 520, easing: 'ease-out' }).onfinish = () => ring.remove();
      for (let k = 0; k < 14; k++) {
        const p = doc.createElement('div');
        p.className = 'nh-bbp'; p.style.background = color; p.style.left = from.x + 'px'; p.style.top = from.y + 'px';
        layer.appendChild(p);
        const ang = (k / 14) * Math.PI * 2 + Math.random() * 0.4, d = 36 + Math.random() * 46;
        p.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(ang) * d + 'px,' + Math.sin(ang) * d + 'px) scale(.2)', opacity: 0 }], { duration: 480 + Math.random() * 200, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
      }
    }
    const v = val(kind);
    st.b0[kind] = st.B;
    if (kind === 'h') {
      fly('+' + v + ' h', '#BFE0FF', from, plvT, 0, () => { st.uh += v; }, '#BFE0FF');
      fly('+' + fmt(v * 10) + ' €', '#9BF0B2', from, plvM, 140, () => { st.um += v * 10; });
    } else if (kind === 'e') {
      fly('+' + fmt(v * 10) + ' €', '#9BF0B2', from, plvM, 0, () => { st.um += v * 10; });
    } else {
      const cost = RATE * v;
      fly('−' + fmt(cost) + ' €', '#FF7B6B', from, plvM, 0, () => {
        const have = Math.max(0, st.B * 10 + st.um);
        st.um -= Math.min(cost, have);
      }, '#FF7B6B');
    }
    after(() => respawn(it), 2400 + Math.random() * 1600);
  };
  const offs = items.map((it) => {
    const fn = () => pop(it);
    it.el.addEventListener('click', fn);
    return () => it.el.removeEventListener('click', fn);
  });
  sync();
  return function () {
    win.clearInterval(tickId);
    timers.forEach((id) => win.clearTimeout(id));
    offs.forEach((f) => f());
  };
}
