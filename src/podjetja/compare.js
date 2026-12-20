// Primerjalni drsnik v hero sekciji (brez / z Finance 4P)
export function startCompare(doc){
  const st=doc.getElementById('cmpS'),kh=doc.getElementById('kh');
  if(!st||!kh) return function(){};
  let down=false;
  const set=function(p){p=Math.max(0,Math.min(100,p));st.classList.add('used');st.style.setProperty('--p',String(p));st.dataset.p=String(p);kh.setAttribute('aria-valuenow',String(Math.round(p)))};
  const fromX=function(x){const r=st.getBoundingClientRect();set((x-r.left)/r.width*100)};
  const pd=function(e){down=true;try{st.setPointerCapture(e.pointerId)}catch{ /* pointer capture ni na voljo */ }fromX(e.clientX)};
  const pm=function(e){if(down)fromX(e.clientX)};
  const pu=function(){down=false};
  const kd=function(e){const c=+(st.dataset.p||50);if(e.key==='ArrowLeft'){set(c-5);e.preventDefault()}else if(e.key==='ArrowRight'){set(c+5);e.preventDefault()}};
  st.addEventListener('pointerdown',pd);st.addEventListener('pointermove',pm);st.addEventListener('pointerup',pu);st.addEventListener('pointercancel',pu);kh.addEventListener('keydown',kd);
  return function(){st.removeEventListener('pointerdown',pd);st.removeEventListener('pointermove',pm);st.removeEventListener('pointerup',pu);st.removeEventListener('pointercancel',pu);kh.removeEventListener('keydown',kd)};
}
