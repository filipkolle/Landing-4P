import React, { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useHomeVals } from './homeLogic';
import { useHomeMotion } from './homeMotion';
import { startBubbles } from './bubbles';
import logoImg from '../assets/logo_full_v2.png';
import founderImg from '../assets/founder_home.jpg';
import './home.css';

// Domov: novi dizajn (prenesen iz Claude platna). Interaktivni deli
// (drsniki, demo telefona, vprašanja) so v homeLogic.js.
export default function Home() {
  const v = useHomeVals();
  const rootRef = useRef(null);
  useHomeMotion(rootRef);
  useEffect(() => startBubbles(document, window), []);
  useEffect(() => {
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.documentElement.style.backgroundColor = '#050A14';
    document.body.style.backgroundColor = '#050A14';
    return () => {
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, []);
  return (
<div id="vrh" ref={rootRef} className="nh" style={{ width: "100%", overflowX: "clip", background: "#050A14" }}><section style={{ position: "relative", background: "#0A1424" }}><div style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg,rgba(4,9,18,0) 52%,rgba(4,9,18,.85) 100%),linear-gradient(180deg,rgba(6,12,24,0) 38%,#050A14 96%),radial-gradient(1500px 900px at 30% 4%,rgba(120,172,222,.50),rgba(10,20,36,0) 68%),radial-gradient(1000px 650px at 58% 34%,rgba(78,134,181,.30),rgba(10,20,36,0) 72%),#0D1B30" }} />
<div style={{ position: "absolute", inset: "0", backgroundImage: "linear-gradient(rgba(214,234,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(214,234,255,.06) 1px,transparent 1px)", backgroundSize: "64px 64px", WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)", maskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)" }} />
<header className="nh-hdr" style={{ position: "relative", maxWidth: "1120px", margin: "0 auto", padding: "16px 24px 0" }}><div className="nh-glass" style={{ background: "rgba(8,20,38,.45)", borderRadius: "999px", padding: "8px 8px 8px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}><Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} style={{ display: "flex" }} aria-label="Domov"><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} />
</Link>
<Link to="/za-podjetja" className="nh-dl nh-hdr-biz" style={{ minHeight: "40px", fontSize: "14px" }}>Za podjetja<span className="nh-ar" style={{ width: "28px", height: "28px", borderRadius: "14px" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></Link>
<a href={v.downloadHref} className="nh-dl nh-hdr-dl" style={{ minHeight: "40px", fontSize: "14px", whiteSpace: "nowrap" }}>Prenesi aplikacijo<span className="nh-ar" style={{ width: "28px", height: "28px", borderRadius: "14px" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</div>
</header>
<div style={{ position: "relative", maxWidth: "1040px", margin: "0 auto", padding: "76px 24px 0", textAlign: "center" }} className="nh-s3"><h1 className="nh-h1k" style={{ fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.05", whiteSpace: "nowrap", fontSize: "clamp(32px,5.2vw,76px)" }}><span className="nh-hw1">Tvoj čas.</span> <span className="nh-hw2 nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.12em" }}>Tvoj denar.</span></h1>
<p className="nh-hsub" style={{ margin: "16px auto 0", fontSize: "clamp(16px,1.5vw,20px)", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.82)", maxWidth: "560px" }}>Delovni čas in osebne finance na enem mestu.</p>
<div id="prenos" className="nh-pd nh-hcta" style={{ display: "flex", justifyContent: "center", alignItems: "center", marginTop: "28px" }}>
<p className="nh-store-note">Na voljo v <a className="nh-store-lnk" href={v.stores[0].href}><svg viewBox="0 0 384 512" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.700-84.7-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z" /></svg><span>App Store</span></a> in <a className="nh-store-lnk" href={v.stores[1].href}><svg viewBox="0 0 512 512" width="14" height="14" aria-hidden="true"><path fill="#4caf50" d="M47.700 29.500C41 33.700 36 41 36 50.800v410.400c0 9.800 5 17.100 11.700 21.300L253 277 47.700 29.500z" /><path fill="#fbc02d" d="M336.800 378L253 277l83.800-101 64.900 36.800c18.500 10.500 18.500 27.600 0 38.100l-64.900 37.100z" /><path fill="#e53935" d="M47.700 482.500c6.300 4 14.900 4 24.300-1.300l264.800-150.900L253 277 47.700 482.500z" /><path fill="#2196f3" d="M72 30.800C62.600 25.500 54 25.500 47.700 29.500L253 277l83.800-101L72 30.800z" /></svg><span>Google Play</span></a> ali <Link to="/za-podjetja" className="nh-dl nh-dl-biz nh-dl-inline-biz"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" /></svg>Za podjetja<span className="nh-ar"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg></span></Link></p>
</div>
</div>
<div className="nh-pulse" style={{ position: "relative", padding: "56px 24px 168px" }}><div className="nh-pl"><div className="nh-plb"><svg className="nh-pls" viewBox="0 0 1000 300" role="img" aria-label="Animacija: vsaka delovna ura je en utrip, ki zaslužku doda 10 evrov. Števca časa in zaslužka rasteta brez konca." preserveAspectRatio="xMidYMid meet"><path className="nh-plt nh-plg" d="M20 150 L385 150 L433 150 L445.8 139 L458.6 150 L477.8 150 L487.4 164 L500.2 34 L513 200 L525.8 150 L551.4 131 L567.4 150 L577 150 L980 150" />
<path className="nh-plt nh-plw" pathLength="1" d="M20 150 L385 150 L433 150 L445.8 139 L458.6 150 L477.8 150 L487.4 164 L500.2 34 L513 200 L525.8 150 L551.4 131 L567.4 150 L577 150 L980 150" />
<path className="nh-plt nh-plm" pathLength="1" d="M20 150 L385 150 L433 150 L445.8 139 L458.6 150 L477.8 150 L487.4 164 L500.2 34 L513 200 L525.8 150 L551.4 131 L567.4 150 L577 150 L980 150" />
<circle className="nh-pld" cx="500.2" cy="34" r="7" />
<text className="nh-pllb" x="500.2" y="8">+10 €</text>
<g className="nh-plhd"><circle r="15" fill="#D6EAFF" opacity=".25" />
<circle r="5.5" fill="#fff" />
</g>
</svg>
<div className="nh-plr"><div><div className="nh-plk">Čas</div>
<div className="nh-plv nh-t" aria-hidden="true" />
</div>
<div><div className="nh-plk">Zaslužek</div>
<div className="nh-plv nh-m" aria-hidden="true" />
</div>
</div>
</div>
</div>
<div id="prenos-m" className="pm nh-hcta" style={{ flexWrap: "wrap", gap: "14px", justifyContent: "center", marginTop: "38px" }}><Link to="/za-podjetja" className="nh-dl nh-dl-biz"><span className="nh-dl-ico" aria-hidden="true"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" /></svg></span>Za podjetja<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></Link>
<a href={v.downloadHref} className="nh-dl"><span className="nh-dl-ico" aria-hidden="true">{v.isIOS ? (<svg viewBox="0 0 384 512" width="18" height="18" fill="#0A1424"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.700-84.7-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z" /></svg>) : v.isAndroid ? (<svg viewBox="0 0 512 512" width="19" height="19"><path fill="#4caf50" d="M47.700 29.500C41 33.700 36 41 36 50.800v410.400c0 9.800 5 17.100 11.700 21.300L253 277 47.700 29.500z" /><path fill="#fbc02d" d="M336.800 378L253 277l83.800-101 64.900 36.800c18.500 10.500 18.500 27.600 0 38.100l-64.900 37.100z" /><path fill="#e53935" d="M47.700 482.500c6.300 4 14.900 4 24.300-1.300l264.800-150.900L253 277 47.700 482.500z" /><path fill="#2196f3" d="M72 30.800C62.600 25.500 54 25.500 47.700 29.500L253 277l83.800-101L72 30.800z" /></svg>) : (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A1424" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>)}</span>Prenesi aplikacijo<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</div>
</div>
<div className="nh-hfd" style={{ position: "absolute", left: "0", right: "0", bottom: "-2px", height: "150px", background: "linear-gradient(180deg,rgba(5,10,20,0),rgba(5,10,20,.7) 55%,#050A14 100%)", pointerEvents: "none" }} />
<div className="nh-bbl" aria-hidden="true">
<div className="nh-bb nh-bb1"><div className="nh-bk">Delovne ure</div><div className="nh-bv1"><span className="nh-bn">124</span><span className="nh-bu">ur</span></div></div>
<div className="nh-bb nh-bb2"><div className="nh-bk">Zaslužek</div><div className="nh-bv2">+1.240 €</div></div>
<div className="nh-bb nh-bb3"><div className="nh-bk">Stroški</div><div className="nh-bv3">980 €</div></div>
<div className="nh-bbh"><i />Tapni kartice</div>
</div>
</section>
<section className="cfg" style={{ position: "relative", marginTop: "0" }}><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(900px 560px at 22% 42%,rgba(95,160,220,.15),rgba(5,10,20,0) 70%),radial-gradient(800px 500px at 85% 78%,rgba(78,134,181,.11),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 80px" }} className="nh-cfgw nh-s4"><h2 data-rv="mask-up" className="nh-cfgh" style={{ margin: "0", textAlign: "center", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Veš, kako porabljaš<br /><span className="nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>svoj čas in denar?</span></h2>
<p data-rv="rise" style={{ "--d": "90ms", margin: "16px auto 0", textAlign: "center", maxWidth: "520px", fontSize: "17px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.8)" }} className="nh-cfgp nh-s16">Premakni drsnike in poglej, kaj se zgodi s tvojim mesecem. Številke so primer za ponazoritev.</p>
<div style={{ marginTop: "40px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "16px" }} className="nh-cfgg nh-s12"><div data-rv="slide-l" className="nh-glass nh-cfgc nh-s6 nh-hover-card" style={{ "--d": "80ms", borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgt nh-s8">Tvoj čas</div>
<div className="nh-cfgb" style={{ marginTop: "22px" }}><div className="nh-cfgrow" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span className="nh-cfgn" style={{ fontSize: "16px", fontWeight: "700" }}>Kavarna</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgv nh-s9">{v.h1} h</span>
</div>
<input className="nh-rg" type="range" min="0" max="200" step="2" value={v.h1} onChange={v.setH1} aria-label="Ure v kavarni na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#8FBBE6 ${v.p1}%,rgba(255,255,255,.2) ${v.p1}%)` }} />
<div className="nh-cfgcap" style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>10 € na uro · zaslužek {v.e1} €</div>
</div>
<div className="nh-cfgb" style={{ marginTop: "24px" }}><div className="nh-cfgrow" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span className="nh-cfgn" style={{ fontSize: "16px", fontWeight: "700" }}>Projekt</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgv nh-s9">{v.h2} h</span>
</div>
<input className="nh-rg" type="range" min="0" max="100" step="1" value={v.h2} onChange={v.setH2} aria-label="Ure pri projektu na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#F2C230 ${v.p2}%,rgba(255,255,255,.2) ${v.p2}%)` }} />
<div className="nh-cfgcap" style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>15 € na uro · zaslužek {v.e2} €</div>
</div>
<div className="nh-cfgs" style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,.18)", display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "16px", fontWeight: "700" }}><span>Skupaj ta mesec</span>
<span style={{ fontSize: "20px", fontWeight: "800" }}>{v.ht} h</span>
</div>
</div>
<div data-rv="slide-r" className="nh-glass nh-cfgc nh-s6 nh-hover-card" style={{ "--d": "160ms", borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgt nh-s8">Tvoj denar</div>
<div className="nh-cfgb" style={{ marginTop: "22px" }}><div className="nh-cfgrow" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span className="nh-cfgn" style={{ fontSize: "16px", fontWeight: "700" }}>Nujni stroški</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgv nh-s9">{v.nn} €</span>
</div>
<input className="nh-rg" type="range" min="0" max="1500" step="10" value={v.n} onChange={v.setN} aria-label="Nujni stroški na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#F3A257 ${v.pn}%,rgba(255,255,255,.2) ${v.pn}%)` }} />
<div className="nh-cfgcap" style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Najemnina, hrana, računi</div>
</div>
<div className="nh-cfgb" style={{ marginTop: "24px" }}><div className="nh-cfgrow" style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span className="nh-cfgn" style={{ fontSize: "16px", fontWeight: "700" }}>Želje</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgv nh-s9">{v.ww} €</span>
</div>
<input className="nh-rg" type="range" min="0" max="1000" step="10" value={v.w} onChange={v.setW} aria-label="Stroški za želje na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#E5584A ${v.pw}%,rgba(255,255,255,.2) ${v.pw}%)` }} />
<div className="nh-cfgcap" style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Kino, kava zunaj, nakupi</div>
</div>
<div className="nh-cfgs" style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,.18)", display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "16px", fontWeight: "700" }}><span>Skupaj odhodki</span>
<span style={{ fontSize: "20px", fontWeight: "800" }}>{v.spent} €</span>
</div>
</div>
</div>
<div data-rv="card-up" style={{ "--d": "120ms", marginTop: "16px", borderRadius: "24px", padding: "26px", background: "rgba(8,20,38,.72)", border: "1px solid rgba(214,234,255,.22)" }} className="nh-cfgr nh-s6 nh-hover-card"><div className="nh-cfgnum" style={{ display: "flex", flexWrap: "wrap", gap: "20px 44px", alignItems: "flex-end" }}><div><div className="nh-cfgl" style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>Zaslužek</div>
<div style={{ fontSize: "26px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgn1 nh-s10">{v.earn} €</div>
</div>
<div><div className="nh-cfgl" style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>Odhodki</div>
<div style={{ fontSize: "26px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-cfgn1 nh-s10">{v.spent} €</div>
</div>
<div><div className="nh-cfgl" style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>PRIHRANEK</div>
<div style={{ fontSize: "48px", lineHeight: "1", fontWeight: "800", letterSpacing: "-.03em", color: v.leftColor }} className="nh-cfgn2 nh-s11">{v.left} €</div>
</div>
</div>
<div className="nh-cfgbar" style={{ position: "relative", marginTop: "22px" }}><div data-rv="bar-x" style={{ "--d": "260ms", display: "flex", height: "20px", borderRadius: "10px", overflow: "hidden", background: "rgba(255,255,255,.1)" }}><div style={{ width: `${v.sN}%`, background: "#F3A257" }} />
<div style={{ width: `${v.sW}%`, background: "#E5584A" }} />
<div style={{ width: `${v.sL}%`, background: "#2F8F55" }} />
</div>
{!!(v.deficit) && (<><div style={{ position: "absolute", top: "-6px", bottom: "-6px", left: `${v.mk}%`, width: "3px", borderRadius: "2px", background: "#fff" }} />
</>)}
</div>
<div className="nh-cfgleg" style={{ marginTop: "14px", display: "flex", flexWrap: "wrap", gap: "8px 24px", fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.85)" }}><span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#F3A257" }} />Nujno</span>
<span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#E5584A" }} />Želje</span>
<span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#2F8F55" }} />Ostane</span>
</div>
<p className="nh-cfgm" style={{ marginTop: "16px", fontSize: "16px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.88)" }}>{v.msg}</p>
</div>
</div>
</section>
<section className="nh-clarity" style={{ position: "relative" }}><div className="nh-cl-pin"><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(800px 520px at 80% 36%,rgba(78,134,181,.16),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 12% 70%,rgba(95,160,220,.10),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "96px 28px 96px" }} className="nh-s4 nh-cl-inner"><div className="nh-g3h"><h2 data-rv="mask-up" style={{ margin: "0", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Ko jasno vidiš,<br /><span className="nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>se bolj mirno odločaš.</span></h2>
<p data-rv="rise" style={{ "--d": "120ms", maxWidth: "420px", fontSize: "17px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)", paddingBottom: "4px" }} className="nh-s16 nh-cl-sub">Finance 4P ti pomaga razumeti, kam gre tvoj čas in kam tvoj denar. Iz številk, ki jih že beležiš.</p>
</div>
<div className="nh-g3 nh-s13" style={{ marginTop: "40px" }}><div className="nh-thr"><span className="nh-thr-fill" aria-hidden="true" /><span className="nh-thr-tip" aria-hidden="true" /></div>
<div className="nh-thn nh-thn-1" style={{ top: "70px" }} />
<div className="nh-thn nh-thn-2" style={{ top: "180px" }} />
<div className="nh-glass nh-s7 nh-hover-card nh-cl-left" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em", lineHeight: "1.15" }} className="nh-s8">Kje se tvoje ure najbolj splačajo</div>
<p style={{ marginTop: "12px", fontSize: "16px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)" }}>Vidiš ure po delovnih mestih in projektih. <strong style={{ fontWeight: "700", color: "#fff" }}>Primerjaš, katero delo ti na uro prinese več</strong>, in mu začneš posvečati več pozornosti.</p>
<div style={{ marginTop: "22px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "15.5px", fontWeight: "700" }}><span>Kavarna <span style={{ fontWeight: "500", color: "rgba(255,255,255,.7)" }}>· 96 h</span></span>
<span style={{ fontSize: "19px", fontWeight: "800" }}>10 €/h</span>
</div>
<div style={{ marginTop: "8px", height: "12px", borderRadius: "6px", background: "rgba(255,255,255,.12)" }}><div className="nh-cl-bar1" style={{ width: "67%", height: "100%", borderRadius: "6px", background: "linear-gradient(90deg,#3B6F9E 0%,#6DA8DB 58%,#A9D3F8 100%)" }} />
</div>
</div>
<div style={{ marginTop: "18px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "15.5px", fontWeight: "700" }}><span>Projekt <span style={{ fontWeight: "500", color: "rgba(255,255,255,.7)" }}>· 28 h</span></span>
<span style={{ fontSize: "19px", fontWeight: "800", color: "#F2C230" }}>15 €/h</span>
</div>
<div style={{ marginTop: "8px", height: "12px", borderRadius: "6px", background: "rgba(255,255,255,.12)" }}><div className="nh-cl-bar2" style={{ width: "100%", height: "100%", borderRadius: "6px", background: "linear-gradient(90deg,#D99B16 0%,#F2C230 58%,#FFE07A 100%)" }} />
</div>
</div>
<div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,.18)", fontSize: "15px", lineHeight: "1.5", fontWeight: "600", color: "rgba(255,255,255,.9)" }}>Projekt prinese 5 € več na uro.</div>
<div style={{ marginTop: "6px", fontSize: "12.5px", fontWeight: "500", color: "rgba(255,255,255,.6)" }} className="nh-s0">Številke so primer za ponazoritev.</div>
</div>
<div className="nh-glass nh-g3b nh-s7 nh-hover-card nh-cl-right" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em", lineHeight: "1.15" }} className="nh-s8">Nujni stroški ali želje</div>
<p style={{ marginTop: "12px", fontSize: "16px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)" }}>Pri vsakem odhodku vidiš, ali je <strong style={{ fontWeight: "700", color: "#fff" }}>nujen</strong> ali <strong style={{ fontWeight: "700", color: "#fff" }}>želja</strong>. Ko jasno vidiš, koliko gre za želje, je impulzivnih nakupov manj.</p>
<div style={{ marginTop: "22px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px 26px" }}><svg className="nh-cl-donut" viewBox="0 0 140 140" width="124" height="124" role="img" aria-label="62 odstotkov nujni stroški, 38 odstotkov želje"><circle cx="70" cy="70" r="54" fill="none" stroke="#F3A257" strokeWidth="20" strokeDasharray="211 339.3" transform="rotate(-90 70 70)" />
<circle cx="70" cy="70" r="54" fill="none" stroke="#E5584A" strokeWidth="20" strokeDasharray="126 339.3" strokeDashoffset="-213" transform="rotate(-90 70 70)" />
<text x="70" y="72" textAnchor="middle" fill="#fff" font-family="Inter,sans-serif" fontSize="22" font-weight="800">980 €</text>
<text x="70" y="90" textAnchor="middle" fill="rgba(255,255,255,.7)" font-family="Inter,sans-serif" fontSize="11" font-weight="600">odhodki</text>
</svg>
<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}><div><div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: "700" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#F3A257" }} />Nujno</div>
<div style={{ marginTop: "2px", fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }}>610 € <span style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.7)" }}>62 %</span></div>
</div>
<div><div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: "700" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#E5584A" }} />Želje</div>
<div style={{ marginTop: "2px", fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }}>370 € <span style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.7)" }}>38 %</span></div>
</div>
</div>
</div>
<div style={{ marginTop: "20px", fontSize: "12.5px", fontWeight: "500", color: "rgba(255,255,255,.6)" }} className="nh-s0">Številke so primer za ponazoritev.</div>
</div>
</div>
<div style={{ position: "relative", marginTop: "72px", textAlign: "center" }} className="nh-s14">
<div className="nh-cl-chips" style={{ position: "relative" }}><span style={{ "--cd": "0ms" }} className="nh-chip nh-cl-chip">Manj impulzivnih nakupov</span>
<span style={{ "--cd": "90ms" }} className="nh-chip nh-cl-chip">Čist pregled nad porabo</span>
<span style={{ "--cd": "180ms" }} className="nh-chip nh-cl-chip">Lažje življenjske odločitve</span>
</div>
<p className="nh-q1 nh-cl-quote nh-serif-g" style={{ margin: "40px auto 0", maxWidth: "660px", fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "clamp(24px,3vw,38px)", lineHeight: "1.18" }}>Vsak posameznik naj razume, kako porablja svoj čas in denar.</p>
</div>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px" }}><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(760px 540px at 24% 52%,rgba(95,160,220,.17),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 88% 20%,rgba(78,134,181,.10),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div className="nh-g4 nh-s5" style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 104px" }}><div style={{ position: "relative", width: "100%", maxWidth: "360px" }}><div style={{ position: "absolute", inset: "-48px", background: "radial-gradient(closest-side,rgba(143,187,230,.28),rgba(5,10,20,0))", pointerEvents: "none" }} />
<img data-rv="curtain" src={founderImg} alt="Filip, ustanovitelj Finance 4P" style={{ position: "relative", display: "block", width: "100%", aspectRatio: "448/550", objectFit: "cover", borderRadius: "28px", border: "1px solid rgba(214,234,255,.3)", boxShadow: "0 40px 90px rgba(2,6,14,.6)" }} />
<div style={{ position: "relative", marginTop: "16px", width: "100%", textAlign: "center" }}><div data-rv="signature" className="nh-sig" style={{ "--d": "260ms", fontFamily: "'Caveat',cursive", fontSize: "46px", lineHeight: "1", color: "#fff", transform: "rotate(-3deg)", transformOrigin: "left center", display: "inline-block", textAlign: "center" }}>Filip Kolle</div>
<div data-rv="rise" style={{ "--d": "420ms", marginTop: "4px", fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.72)", textAlign: "center" }}>Ustanovitelj Finance 4P</div>
</div>
</div>
<div><h2 data-rv="mask-up" style={{ margin: "0", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.5vw,48px)" }}>Izhajam iz<br /><span className="nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>svoje težave.</span></h2>
<div style={{ marginTop: "24px", maxWidth: "520px", fontSize: "16.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.86)" }} className="nh-s15"><p data-rv="rise" style={{ "--d": "80ms" }}>Že v srednji šoli sem spremljal vsebine o osebnih financah in se zavedal, kako pomembno je, da človek razume, kako upravlja svoj denar.</p>
<p data-rv="rise" style={{ "--d": "150ms", marginTop: "14px" }}>Vendar kljub temu, da sem preizkusil številne aplikacije, nikoli nisem uspel vzpostaviti navade rednega spremljanja osebnih financ. Zavedal sem se pomembnosti, vendar mi nobeno od obstoječih orodij ni zares ustrezalo.</p>
<p data-rv="rise" style={{ "--d": "220ms", marginTop: "14px" }}>Zato sem se odločil ustvariti Finance 4P, aplikacijo, ki je rešila problem, s katerim sem se soočal.</p>
<p data-rv="rise" style={{ "--d": "290ms", marginTop: "14px" }}>Danes jo uporabljam vsak dan. Ne samo, da imam popoln pregled nad svojimi prihodki in odhodki, ampak tudi nad tem, kako razporejam svoj čas in denar.</p>
</div>
<p data-rv="blur-quote" className="nh-serif-g" style={{ "--d": "240ms", marginTop: "24px", maxWidth: "520px", fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "clamp(24px,2.5vw,32px)", lineHeight: "1.2" }}>Zakaj ne bi ubil dve muhi na en mah?</p>
</div>
</div>
</section>
<section className="nh-as-sec" style={{ position: "relative", marginTop: "-30px" }}><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(820px 560px at 76% 52%,rgba(95,160,220,.16),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 10% 18%,rgba(78,134,181,.10),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 96px" }} className="nh-s4"><div className="nh-as-head"><h2 data-rv="mask-up" style={{ margin: "0", textAlign: "center", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Uporabljaj samo to,<br /><span className="nh-serif-g" style={{ fontFamily: "Instrument Serif,Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>kar potrebuješ.</span></h2>
<div data-rv="pill-pop" className="nh-glass nh-as-tgl" data-mode={v.zWOn === 'true' ? 'work' : 'p4'} role="group" aria-label="Izbira asistenta" style={{ "--d": "110ms", margin: "26px auto 0", width: "fit-content", maxWidth: "100%", borderRadius: "999px", padding: "5px" }}><span className="nh-as-thumb" aria-hidden="true" /><button className="nh-tg" onClick={v.zSetW} aria-pressed={v.zWOn}>Delovni asistent</button>
<button className="nh-tg" onClick={v.zSetP} aria-pressed={v.zPOn}>4P asistent</button>
</div>
<p key={v.zWOn} data-rv="rise" aria-live="polite" className="nh-as-desc nh-as-swap is-in" style={{ "--d": "180ms", margin: "16px auto 0", maxWidth: "480px", fontSize: "clamp(16px,1.5vw,18.5px)", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.78)", textAlign: "center" }}>{v.zAsDesc}</p>
</div>
<div className="nh-as-stage"><div data-rv="slide-l" className="nh-as-guide" style={{ "--d": "120ms" }}><div className="nh-as-live"><span className="nh-as-ldot" aria-hidden="true" /><span>Interaktivni demo</span><span className="nh-as-lsep">·</span><span className="nh-as-lsub">Preizkusi v živo</span></div>
<div key={`tip-${v.zWOn}`} className="nh-as-tipcard nh-glass nh-as-swap"><div className="nh-as-tiptop"><span className="nh-as-badge">{v.zBadge}</span><span className="nh-as-prog">{v.zTriedCount} / {v.zTriedTotal}</span></div>
<div className="nh-as-tiptxt" aria-live="polite">{v.zTip}</div>
<div className="nh-as-pbar"><span style={{ width: `${v.zTriedPct}%` }} /></div>
</div>
<div key={`steps-${v.zWOn}`} className="nh-as-steps nh-as-swap" role="list">{v.zSteps.map((st, _i0) => (<React.Fragment key={st.id}><button type="button" role="listitem" className={`nh-as-step${st.done ? ' is-done' : ''}${st.active ? ' is-active' : ''}`} onClick={st.tap}><span className="nh-as-snum" aria-hidden="true">{st.done ? (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>) : (_i0 + 1)}</span>
<span className="nh-as-stxt"><span className="nh-as-stit">{st.title}</span><span className="nh-as-ssub">{st.sub}</span></span>
<span className="nh-as-sarr" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8" /></svg></span>
</button>
</React.Fragment>))}
</div>
<div className={`nh-as-cue${v.zInteracted ? ' is-quiet' : ''}`} aria-hidden="true"><span>Lahko klikaš neposredno po zaslonu</span><svg width="34" height="16" viewBox="0 0 34 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 8h30M25 2l6 6-6 6" /></svg></div>
</div>
<div data-rv="phone-3d" className="nh-ph2w" style={{ "--d": "160ms", justifySelf: "center", position: "relative" }}><div className="nh-glow-breath" style={{ position: "absolute", inset: "-80px", background: "radial-gradient(closest-side,rgba(143,187,230,.26),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div className="nh-ph2 nh-ph2-live"><div className="nh-scr2"><div key={`scr-${v.zWOn}`} className="nh-ct nh-as-swap-scr">
{!!(v.zCas) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Delovni čas</div>
<div className="nh-mu">December</div>
</div>
<div style={{ display: "flex", gap: "8px", marginTop: "12px" }}><div className="nh-cd" style={{ flex: "1", padding: "10px 12px" }}><div className="nh-mu">Skupne ure</div>
<div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }}>{v.zAllH} h</div>
</div>
<div className="nh-cd" style={{ flex: "1", padding: "10px 12px" }}><div className="nh-mu">Skupni zaslužek</div>
<div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em", color: "#1E5E37" }}>{v.zEarn} €</div>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 12px 10px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ display: "flex", gap: "6px" }}>{v.zSrcChips.map((c, _i0) => (<React.Fragment key={_i0}><button className="nh-chp" onClick={c.tap} aria-pressed={c.pr} style={{ background: c.bg, color: c.fg, borderColor: c.bd }}><i style={{ background: c.c }} />{c.l}</button>
</React.Fragment>))}
</div>
<div style={{ fontSize: "12px", fontWeight: "800" }} className="nh-s1">{v.zCalH} h</div>
</div>
<div className="nh-cal"><span className="nh-wd">Po</span>
<span className="nh-wd">To</span>
<span className="nh-wd">Sr</span>
<span className="nh-wd">Če</span>
<span className="nh-wd">Pe</span>
<span className="nh-wd">So</span>
<span className="nh-wd">Ne</span>
{v.zWeek.map((d, _i0) => (<React.Fragment key={_i0}><button className={`nh-cl${d.hint ? ' is-hint' : ''}`} onClick={d.tap} aria-label={d.label} style={{ background: d.bg, color: d.fg, boxShadow: d.ol, visibility: d.vis }}><u style={{ background: d.dot, display: d.dd }} />
<span>{d.n}</span>
<b>{d.hl}</b>
</button>
</React.Fragment>))}
</div>
<div style={{ marginTop: "10px", display: "flex", gap: "12px", fontSize: "10px", fontWeight: "700", color: "#56708A" }}><span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: v.zLg1 }} />4 h</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: v.zLg2 }} />8 h</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "6px", height: "6px", borderRadius: "3px", background: v.zLgDot }} />tudi {v.zLgOther}</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "4px 12px" }}><div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Kavarna · 10 €/h</span>
<span style={{ color: "#1E5E37" }}>+{v.zEarnK} € ta mesec</span>
</div>
<div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderTop: "1px solid #EEF2F7", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Projekt · 15 €/h</span>
<span style={{ color: "#1E5E37" }}>{v.zProjH} h · +{v.zProjE} €</span>
</div>
</div>
<button className={`nh-cd nh-rpb${v.zHintRep ? ' is-hint' : ''}`} onClick={v.zOpenRep}><span><span style={{ display: "block", fontSize: "13px", fontWeight: "800" }} className="nh-s0">Poročilo ur in zaslužka</span>
<span className="nh-mu" style={{ display: "block" }}>Odpri in pošlji delodajalcu</span>
</span>
<span style={{ padding: "7px 12px", borderRadius: "999px", background: "#E4EEF8", color: "#35618A", fontSize: "11px", fontWeight: "800" }}>PDF</span>
</button>
</div>
</>)}
{!!(v.zUrn) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Urnik</div>
<div className="nh-seg"><button className="nh-sg" onClick={v.zUV5} style={{ background: v.zU5Bg, color: v.zU5Fg }}>5 dni</button>
<button className="nh-sg" onClick={v.zUVM} style={{ background: v.zUMBg, color: v.zUMFg }}>Mesec</button>
</div>
</div>
{!!(v.zU5) && (<><div><div style={{ display: "flex", alignItems: "center", gap: "2px", marginTop: "10px" }}><button className="nh-ar" onClick={v.zUPrev} aria-label="Prejšnji dnevi"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#13213A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" />
</svg>
</button>
<div style={{ flex: "1", minWidth: "0", display: "flex", gap: "4px" }}>{v.zUDays.map((c, _i0) => (<React.Fragment key={_i0}><button className="nh-dc" onClick={c.tap} aria-label={c.label} style={{ background: c.bg, color: c.fg }}><span className="nh-w">{c.wd}</span>
<span className="nh-n">{c.n}</span>
<span className="nh-h">{c.hl}</span>
<i style={{ display: c.dot }} />
</button>
</React.Fragment>))}
</div>
<button className="nh-ar" onClick={v.zUNext} aria-label="Naslednji dnevi"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#13213A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7" />
</svg>
</button>
</div>
<div style={{ marginTop: "12px", fontSize: "14px", fontWeight: "800" }}>{v.zUHead}</div>
{!!(v.zUAb) && (<><div className="nh-cd nh-s1" style={{ marginTop: "8px", padding: "10px 14px", background: "#FFF4E5", borderColor: "#F6D9AE", fontSize: "12px", fontWeight: "800", color: "#8A5A12" }}>Napovedana odsotnost</div>
</>)}
{!!(v.zUPl) && (<><div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div className="nh-mu">Načrtovana izmena</div>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginTop: "6px" }}><div><div style={{ fontSize: "13px", fontWeight: "800" }} className="nh-s0">Kavarna</div>
<div className="nh-mu">8:00 – 16:00</div>
</div>
<button className="nh-b1" onClick={v.zULog}>Zabeleži ure</button>
</div>
</div>
</>)}
{!!(v.zULg) && (<><div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div className="nh-mu">Zabeleženo delo</div>
<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "6px" }}><div><div style={{ fontSize: "13px", fontWeight: "800" }} className="nh-s0">Kavarna</div>
<div className="nh-mu">{v.zULgH} h</div>
</div>
<span className="nh-bd"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1E5E37" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" />
</svg>+{v.zULgE} €</span>
</div>
</div>
</>)}
{!!(v.zUEmpty) && (<><div className="nh-mu" style={{ marginTop: "10px" }}>Za ta dan ni izmen.</div>
</>)}
<div style={{ display: "flex", gap: "8px", marginTop: "10px" }}><button className="nh-b1" style={{ flex: "1" }} onClick={v.zUPlan}>Planiraj izmeno</button>
<button className="nh-b2" onClick={v.zUAbs}>{v.zUAbsL}</button>
</div>
</div>
</>)}
{!!(v.zUM) && (<><div className="nh-cd" style={{ marginTop: "10px", padding: "12px 12px 10px" }}><div style={{ display: "flex", justifyContent: "space-between" }}><div className="nh-mu">December 2026</div>
<div style={{ fontSize: "12px", fontWeight: "800" }} className="nh-s1">{v.zMonthH} h</div>
</div>
<div className="nh-cal"><span className="nh-wd">Po</span>
<span className="nh-wd">To</span>
<span className="nh-wd">Sr</span>
<span className="nh-wd">Če</span>
<span className="nh-wd">Pe</span>
<span className="nh-wd">So</span>
<span className="nh-wd">Ne</span>
{v.zUMon.map((d, _i0) => (<React.Fragment key={_i0}><button className="nh-cl" onClick={d.tap} aria-label={d.label} style={{ background: d.bg, color: d.fg, boxShadow: d.ol, visibility: d.vis }}><span>{d.n}</span>
<b>{d.hl}</b>
<u style={{ display: d.dot }} />
</button>
</React.Fragment>))}
</div>
<div style={{ marginTop: "10px", display: "flex", flexWrap: "wrap", gap: "6px 12px", fontSize: "10px", fontWeight: "700", color: "#56708A" }}><span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#4E86B5" }} />Zabeleženo</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#D6E6F5" }} />Načrtovano</span>
</div>
</div>
</>)}
</div>
</>)}
{!!(v.zAna) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Analitika</div>
<div className="nh-mu">Jul – Dec 2026</div>
</div>
<div className="nh-cd" style={{ marginTop: "12px", padding: "12px 14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><div className="nh-mu">Oddelane ure po mesecih</div>
<div style={{ fontSize: "12px", fontWeight: "800" }} className="nh-s1">{v.zAnaTH} h</div>
</div>
<div style={{ display: "flex", gap: "8px", alignItems: "flex-end", marginTop: "10px" }}>{v.zAnaBars.map((b, _i0) => (<React.Fragment key={_i0}><div style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: "4px" }}><span style={{ fontSize: "10px", fontWeight: "700", color: "#56708A" }}>{b.t}</span>
<div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "2px" }}><span style={{ display: "block", width: "100%", height: `${b.pb}px`, borderRadius: "6px 6px 2px 2px", background: "#F2C230" }} />
<span style={{ display: "block", width: "100%", height: `${b.kb}px`, borderRadius: "2px 2px 6px 6px", background: "#4E86B5" }} />
</div>
<span style={{ fontSize: "10px", fontWeight: "800", color: b.cur }}>{b.m}</span>
</div>
</React.Fragment>))}
</div>
<div style={{ marginTop: "10px", display: "flex", gap: "12px", fontSize: "10px", fontWeight: "700", color: "#56708A" }}><span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#4E86B5" }} />Kavarna</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "10px", height: "10px", borderRadius: "3px", background: "#F2C230" }} />Projekt</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.3fr", gap: "4px", paddingBottom: "6px", borderBottom: "1px solid #D5E0EC", fontSize: "10px", fontWeight: "800", color: "#56708A" }}><span>Mesec</span>
<span>Ure</span>
<span style={{ textAlign: "right" }}>Zaslužek</span>
</div>
{v.zAnaRows.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1.3fr", gap: "4px", padding: "7px 0", borderBottom: "1px solid #EEF2F7", fontSize: "12px", fontWeight: "600" }} className="nh-s1"><span>{r.m}</span>
<span>{r.h}</span>
<span style={{ textAlign: "right", fontWeight: "800", color: "#1E5E37" }}>{r.e}</span>
</div>
</React.Fragment>))}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0 2px" }}><span style={{ fontSize: "12px", fontWeight: "800" }} className="nh-s1">Skupaj</span>
<span style={{ fontSize: "15px", fontWeight: "800", color: "#1E5E37" }}>{v.zAnaTE} €</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div className="nh-mu">Po virih dohodka</div>
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700", marginTop: "8px" }} className="nh-s0"><span style={{ display: "flex", alignItems: "center", gap: "6px" }}><i style={{ width: "8px", height: "8px", borderRadius: "4px", background: "#4E86B5" }} />Kavarna</span>
<span>{v.zSrcKH} h · {v.zSrcKE} €</span>
</div>
<div style={{ marginTop: "6px", height: "8px", borderRadius: "4px", background: "#E4EEF8" }}><div style={{ width: `${v.zSrcKW}%`, height: "100%", borderRadius: "4px", background: "#4E86B5" }} />
</div>
<div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", fontWeight: "700", marginTop: "12px" }} className="nh-s0"><span style={{ display: "flex", alignItems: "center", gap: "6px" }}><i style={{ width: "8px", height: "8px", borderRadius: "4px", background: "#F2C230" }} />Projekt</span>
<span>{v.zSrcPH} h · {v.zSrcPE} €</span>
</div>
<div style={{ marginTop: "6px", height: "8px", borderRadius: "4px", background: "#E4EEF8" }}><div style={{ width: `${v.zSrcPW}%`, height: "100%", borderRadius: "4px", background: "#F2C230" }} />
</div>
</div>
</div>
</>)}
{!!(v.zDom) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Domov</div>
<div className="nh-mu">December</div>
</div>
<div style={{ display: "flex", gap: "8px", marginTop: "12px" }}><div className="nh-cd" style={{ flex: "1", padding: "10px 12px", background: "#DDF2E5", borderColor: "#BFE3CC" }}><div className="nh-mu" style={{ color: "#1E5E37" }}>Prihodki</div>
<div style={{ fontSize: "18px", fontWeight: "800", color: "#1E5E37" }}>+{v.zEarn} €</div>
</div>
<div className="nh-cd" style={{ flex: "1", padding: "10px 12px", background: "#FDECE9", borderColor: "#F4C9C3" }}><div className="nh-mu" style={{ color: "#8E2F26" }}>Odhodki</div>
<div style={{ fontSize: "18px", fontWeight: "800", color: "#8E2F26" }}>−{v.zSpent} €</div>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div className="nh-mu">Prihranek ta mesec</div>
<div style={{ fontSize: "30px", lineHeight: "1.15", fontWeight: "800", letterSpacing: "-.02em", color: v.zLeftColor }}>{v.zLeft} €</div>
<div style={{ display: "flex", height: "12px", borderRadius: "6px", overflow: "hidden", background: "#E4EEF8", marginTop: "10px" }}><div style={{ width: `${v.zSN}%`, background: "#F3A257" }} />
<div style={{ width: `${v.zSW}%`, background: "#E5584A" }} />
<div style={{ width: `${v.zSL}%`, background: "#2F8F55" }} />
</div>
<div style={{ marginTop: "8px", display: "flex", gap: "12px", fontSize: "10px", fontWeight: "700", color: "#56708A" }}><span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "8px", height: "8px", borderRadius: "4px", background: "#F3A257" }} />Nujno</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "8px", height: "8px", borderRadius: "4px", background: "#E5584A" }} />Želje</span>
<span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ width: "8px", height: "8px", borderRadius: "4px", background: "#2F8F55" }} />Ostane</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "2px 14px" }}>{v.zRecent.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 0", borderBottom: "1px solid #EEF2F7" }}><i style={{ flex: "none", width: "10px", height: "10px", borderRadius: "5px", background: r.dot }} />
<div style={{ flex: "1", minWidth: "0" }}><div style={{ fontSize: "13px", fontWeight: "700" }} className="nh-s0">{r.l}</div>
<div className="nh-mu">{r.sub}</div>
</div>
<div style={{ fontSize: "13px", fontWeight: "800", color: r.ac }} className="nh-s0">{r.a}</div>
</div>
</React.Fragment>))}
</div>
</div>
</>)}
{!!(v.zKat) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Kategorije</div>
<div className="nh-mu">December</div>
</div>
<div className="nh-cd" style={{ marginTop: "12px", padding: "12px 14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><div style={{ fontSize: "15px", fontWeight: "800" }}>Nujno</div>
<div style={{ fontSize: "18px", fontWeight: "800" }}>{v.zSumN} €</div>
</div>
<div style={{ marginTop: "8px", height: "8px", borderRadius: "4px", background: "#E4EEF8" }}><div style={{ width: `${v.zPN}%`, height: "100%", borderRadius: "4px", background: "#F3A257" }} />
</div>
{v.zLstN.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0 0", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>{r.l}</span>
<span>{r.a}</span>
</div>
</React.Fragment>))}
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><div style={{ fontSize: "15px", fontWeight: "800" }}>Želje</div>
<div style={{ fontSize: "18px", fontWeight: "800" }}>{v.zSumW} €</div>
</div>
<div style={{ marginTop: "8px", height: "8px", borderRadius: "4px", background: "#E4EEF8" }}><div style={{ width: `${v.zPW}%`, height: "100%", borderRadius: "4px", background: "#E5584A" }} />
</div>
{v.zLstW.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "flex", justifyContent: "space-between", padding: "8px 0 0", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>{r.l}</span>
<span>{r.a}</span>
</div>
</React.Fragment>))}
</div>
</div>
</>)}
{!!(v.zZgo) && (<><div><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Zgodovina</div>
<div className="nh-mu">December</div>
</div>
<div className="nh-cd" style={{ marginTop: "12px", padding: "2px 14px" }}>{v.zLedger.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "9px 0", borderBottom: "1px solid #EEF2F7" }}><i style={{ flex: "none", width: "10px", height: "10px", borderRadius: "5px", background: r.dot }} />
<div style={{ flex: "1", minWidth: "0" }}><div style={{ fontSize: "13px", fontWeight: "700" }} className="nh-s0">{r.l}</div>
<div className="nh-mu">{r.sub}</div>
</div>
<div style={{ fontSize: "13px", fontWeight: "800", color: r.ac }} className="nh-s0">{r.a}</div>
</div>
</React.Fragment>))}
</div>
</div>
</>)}
</div>
{!!(v.zFab) && (<><button className={`nh-fab${v.zHintFab ? ' is-hint' : ''}`} onClick={v.zOpen} aria-label="Dodaj vnos"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" />
</svg>
</button>
</>)}
<nav className="nh-tb" aria-label="Zavihki aplikacije">{v.zTabs.map((t, _i0) => (<React.Fragment key={_i0}><button className="nh-tab" onClick={t.go} style={{ background: t.bg, color: t.fg }}>{t.l}</button>
</React.Fragment>))}
</nav>
{!!(v.zSheet) && (<><div style={{ position: "absolute", inset: "0", background: "rgba(8,20,38,.5)", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}><div style={{ background: "#F3F6FA", borderRadius: "26px 26px 0 0", padding: "16px 14px 22px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "17px", fontWeight: "800" }}>Dodaj vnos</div>
<button className="nh-xb" onClick={v.zClose} aria-label="Zapri"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#13213A" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" />
</svg>
</button>
</div>
{v.zSheetOpts.map((o, _i0) => (<React.Fragment key={_i0}><button className="nh-so" onClick={o.tap}><i style={{ flex: "none", width: "10px", height: "10px", borderRadius: "5px", background: o.dot }} />
<span style={{ flex: "1" }}><span style={{ display: "block" }}>{o.l}</span>
<span className="nh-mu" style={{ display: "block" }}>{o.sub}</span>
</span>
<span>{o.v}</span>
</button>
</React.Fragment>))}
</div>
</div>
</>)}
{!!(v.zRep) && (<><div style={{ position: "absolute", inset: "0", zIndex: "6", background: "#F3F6FA", display: "flex", flexDirection: "column", paddingTop: "54px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0 14px 10px" }}><div style={{ fontSize: "20px", fontWeight: "800", letterSpacing: "-.02em" }}>Poročilo ur</div>
<button className="nh-xb" onClick={v.zCloseRep} aria-label="Zapri poročilo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#13213A" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" />
</svg>
</button>
</div>
<div className="nh-ct"><div style={{ background: "#fff", border: "1px solid #E3EAF2", borderRadius: "14px", padding: "14px 14px 10px", boxShadow: "0 3px 12px rgba(30,60,100,.07)" }}><div style={{ fontSize: "14px", fontWeight: "800" }}>Evidenca delovnega časa</div>
<div className="nh-mu">{v.zSrcName} · december 2026</div>
<div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr .8fr", gap: "4px", marginTop: "12px", paddingBottom: "6px", borderBottom: "1px solid #D5E0EC", fontSize: "10px", fontWeight: "800", color: "#56708A" }}><span>Datum</span>
<span>Prihod</span>
<span>Odhod</span>
<span style={{ textAlign: "right" }}>Ure</span>
</div>
{v.zDoc.map((r, _i0) => (<React.Fragment key={_i0}><div style={{ display: "grid", gridTemplateColumns: "1.5fr 1fr 1fr .8fr", gap: "4px", padding: "7px 0", borderBottom: "1px solid #EEF2F7", fontSize: "12px", fontWeight: "600" }} className="nh-s1"><span style={{ display: "flex", alignItems: "center", gap: "5px" }}><i style={{ flex: "none", width: "7px", height: "7px", borderRadius: "4px", background: r.c }} />{r.d}</span>
<span>{r.a}</span>
<span>{r.o}</span>
<span style={{ textAlign: "right", fontWeight: "800" }}>{r.h}</span>
</div>
</React.Fragment>))}
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "12px 0 4px" }}><span style={{ fontSize: "13px", fontWeight: "800" }} className="nh-s0">Skupaj ur</span>
<span style={{ fontSize: "20px", fontWeight: "800", color: "#1E5E37" }}>{v.zAllM} h</span>
</div>
</div>
</div>
<div style={{ padding: "10px 14px 22px", background: "rgba(255,255,255,.94)", borderTop: "1px solid #E3EAF2" }}>{!!(v.zSendTodo) && (<><button className="nh-snd" onClick={v.zSend}>Pošlji delodajalcu</button>
</>)}
{!!(v.zSendDone) && (<><div className="nh-snd" style={{ background: "#DDF2E5", color: "#1E5E37", cursor: "default" }}>Poslano delodajalcu</div>
</>)}
</div>
</div>
</>)}
</div>
</div>
</div>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px" }}><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(760px 600px at 76% 50%,rgba(95,160,220,.17),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 8% 85%,rgba(78,134,181,.09),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "96px 28px 108px" }} className="nh-s4"><div className="nh-secg" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "48px 48px", alignItems: "center" }}><div className="nh-secl"><h2 data-rv="mask-up" style={{ margin: "0", textAlign: "left", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Tvoji podatki<br /><span className="nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>ostanejo tvoji.</span></h2>
<p data-rv="rise" style={{ "--d": "90ms", margin: "16px 0 0", maxWidth: "440px", fontSize: "16.5px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.78)" }} className="nh-s15">Zasebnost in varnost sta del aplikacije od začetka.</p>
<div className="nh-secc" style={{ marginTop: "28px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: "12px" }}><div data-rv="card-up" className="nh-hover-card" style={{ "--d": "60ms", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6l7-3z" />
<path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Skladno z GDPR</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Podatke obdelujemo skladno z evropsko uredbo.</div>
</div>
<div data-rv="card-up" className="nh-hover-card" style={{ "--d": "140ms", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" />
<path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Samo tvoji podatki</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Vsak račun vidi samo svoje zapise.</div>
</div>
<div data-rv="card-up" className="nh-hover-card" style={{ "--d": "220ms", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Izbris, ko hočeš</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Račun in podatke trajno izbrišeš v nastavitvah.</div>
</div>
<div data-rv="card-up" className="nh-hover-card" style={{ "--d": "300ms", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" />
<path d="M8 11V8a4 4 0 0 1 8 0v3" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Varna prijava</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>E-pošta z geslom, Google ali Apple.</div>
</div>
</div>
</div>
<div data-rv="radar" className="nh-secr" style={{ "--d": "100ms", position: "relative", width: "100%", maxWidth: "380px", aspectRatio: "1", justifySelf: "center" }}><div className="nh-glow-breath" style={{ position: "absolute", inset: "-14%", background: "radial-gradient(closest-side,rgba(127,190,245,.3),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div className="nh-radar-dash" style={{ position: "absolute", inset: "12%", borderRadius: "50%", border: "1px dashed rgba(214,234,255,.24)" }} />
<div style={{ position: "absolute", inset: "28%", borderRadius: "50%", border: "1px solid rgba(214,234,255,.2)" }} />
<div style={{ position: "absolute", inset: "2%", borderRadius: "50%", border: "1px solid rgba(214,234,255,.08)" }} />
<svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: "0", width: "100%", height: "100%" }} aria-hidden="true"><g stroke="rgba(214,234,255,.22)" strokeWidth=".25" fill="none"><line x1="50" y1="12" x2="50" y2="50" />
<line x1="86.1" y1="38.3" x2="50" y2="50" />
<line x1="72.3" y1="80.7" x2="50" y2="50" />
<line x1="27.7" y1="80.7" x2="50" y2="50" />
<line x1="13.9" y1="38.3" x2="50" y2="50" />
</g>
</svg>
<div style={{ position: "absolute", left: "50%", top: "28%", width: "8px", height: "8px", margin: "-4px", borderRadius: "4px", background: "#D6EAFF", boxShadow: "0 0 14px 3px rgba(127,190,245,.7)" }} />
<div style={{ position: "absolute", left: "69%", top: "61%", width: "8px", height: "8px", margin: "-4px", borderRadius: "4px", background: "#D6EAFF", boxShadow: "0 0 14px 3px rgba(127,190,245,.7)" }} />
<div style={{ position: "absolute", left: "31%", top: "61%", width: "8px", height: "8px", margin: "-4px", borderRadius: "4px", background: "#D6EAFF", boxShadow: "0 0 14px 3px rgba(127,190,245,.7)" }} />
<div className="nh-glass nh-shield-core" style={{ position: "absolute", left: "50%", top: "50%", width: "30%", height: "30%", margin: "-15% 0 0 -15%", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(3,9,20,.6),inset 1px 1px 0 rgba(255,255,255,.4),0 0 70px rgba(127,190,245,.32)" }}><svg width="46%" height="46%" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6l7-3z" />
<path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
</svg>
</div>
<div data-rv="orb-pill" className="nh-glass nh-fl2" style={{ "--d": "220ms", left: "50%", top: "12%" }}><i style={{ background: "#8FBBE6" }} />Delovne ure</div>
<div data-rv="orb-pill" className="nh-glass nh-fl2" style={{ "--d": "300ms", left: "86%", top: "38.3%" }}><i style={{ background: "#7FE09A" }} />Zaslužek</div>
<div data-rv="orb-pill" className="nh-glass nh-fl2" style={{ "--d": "380ms", left: "72.3%", top: "80.7%" }}><i style={{ background: "#E5584A" }} />Odhodki</div>
<div data-rv="orb-pill" className="nh-glass nh-fl2" style={{ "--d": "460ms", left: "27.7%", top: "80.7%" }}><i style={{ background: "#D6EAFF" }} />Stanje</div>
<div data-rv="orb-pill" className="nh-glass nh-fl2" style={{ "--d": "540ms", left: "13.9%", top: "38.3%" }}><i style={{ background: "#F3A257" }} />Proračun</div>
</div>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px" }}><div aria-hidden="true" style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "radial-gradient(760px 560px at 18% 30%,rgba(95,160,220,.15),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 90% 80%,rgba(78,134,181,.09),rgba(5,10,20,0) 70%)", WebkitMaskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)", maskImage: "linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%)" }} /><div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 108px" }} className="nh-s4"><div className="nh-faqg" style={{ display: "flex", flexWrap: "wrap", gap: "40px 56px", alignItems: "flex-start" }}><div className="nh-faql" style={{ flex: "1 1 280px", maxWidth: "360px" }}><h2 data-rv="mask-up" style={{ margin: "0", textAlign: "left", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,48px)" }}>Pogosta<br /><span className="nh-serif-g" style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em" }}>vprašanja.</span></h2>
<p data-rv="rise" style={{ "--d": "90ms", margin: "16px 0 0", fontSize: "16.5px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.78)" }} className="nh-faqs nh-s15">Odgovori na najpogostejša vprašanja o aplikaciji.</p>
<p data-rv="rise" className="nh-faqc" style={{ "--d": "160ms", margin: "20px 0 0", fontSize: "14px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.6)" }}>Še vedno iščeš odgovor? Piši nam na <a href="mailto:info@finance4p.com" style={{ color: "#D6EAFF", fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "3px" }}>info@finance4p.com</a></p>
<div data-rv="pill-pop" className="nh-faqb" style={{ "--d": "220ms", display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "24px" }}><Link to="/za-podjetja" className="nh-dl nh-dl2 nh-dl-biz" style={{ minHeight: "46px", fontSize: "15px" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" /></svg>Za podjetja<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></Link>
<a href={v.downloadHref} className="nh-dl nh-dl2" style={{ minHeight: "46px", fontSize: "15px" }}>{v.isIOS ? (<svg viewBox="0 0 384 512" width="18" height="18" fill="#0A1424" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.700-84.7-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z" /></svg>) : v.isAndroid ? (<svg viewBox="0 0 512 512" width="19" height="19" aria-hidden="true"><path fill="#4caf50" d="M47.700 29.500C41 33.700 36 41 36 50.800v410.400c0 9.800 5 17.100 11.700 21.300L253 277 47.700 29.500z" /><path fill="#fbc02d" d="M336.800 378L253 277l83.800-101 64.900 36.800c18.500 10.500 18.500 27.600 0 38.100l-64.900 37.100z" /><path fill="#e53935" d="M47.700 482.500c6.300 4 14.900 4 24.300-1.300l264.800-150.900L253 277 47.700 482.500z" /><path fill="#2196f3" d="M72 30.800C62.600 25.500 54 25.500 47.700 29.500L253 277l83.800-101L72 30.800z" /></svg>) : (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A1424" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12" /><path d="m7 10 5 5 5-5" /><path d="M5 21h14" /></svg>)}Prenesi<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</div>
</div>
<div className="nh-faqr" style={{ flex: "2 1 520px", minWidth: "0", borderTop: "1px solid rgba(214,234,255,.16)" }}>{v.zFaq.map((q, _i0) => (<React.Fragment key={_i0}><div data-rv="faq-row" style={{ "--d": `${Math.min(_i0 * 45, 360)}ms`, borderBottom: "1px solid rgba(214,234,255,.16)" }}><button className="nh-fqb" onClick={q.tap} aria-expanded={q.ex}><span>{q.q}</span>
<span className="nh-fqc" style={{ background: q.cbg, color: q.cfg, transform: q.rot }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" />
</svg>
</span>
</button>
<div className="nh-fqa" style={{ gridTemplateRows: q.rows }}><div><p style={{ margin: "0", padding: "0 48px 20px 4px", fontSize: "15.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.78)", opacity: q.ao }}>{q.a}</p>
</div>
</div>
</div>
</React.Fragment>))}
</div>
</div>
</div>
</section>
<footer className="nh-ft" style={{ position: "relative", background: "#050A14" }}><div style={{ position: "absolute", left: "50%", top: "-160px", width: "900px", height: "360px", marginLeft: "-450px", background: "radial-gradient(closest-side,rgba(95,160,220,.12),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "60px 28px 0" }} className="nh-s4"><div className="nh-ftg" style={{ display: "flex", flexWrap: "wrap", gap: "36px 40px" }}><div data-rv="rise" style={{ "--d": "0ms", flex: "1.7 1 240px", maxWidth: "320px" }}><a href="#vrh" style={{ display: "inline-flex" }}><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} />
</a>
<p style={{ margin: "14px 0 0", fontSize: "14.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.66)" }}>Delovni čas in osebne finance na enem mestu.</p>
</div>
{/* <div data-rv="rise" style={{ "--d": "70ms", flex: "1 1 150px" }}><h4>Projekt</h4>
<div className="nh-lg"><Link to="/o-nas">O nas</Link>
</div>
</div> */}
<div data-rv="rise" style={{ "--d": "130ms", flex: "1 1 190px" }}><h4>Pravno</h4>
<div className="nh-lg"><Link to="/pogojiposlovanja">Pogoji poslovanja</Link>
<Link to="/politikazasebnosti">Politika zasebnosti</Link>
</div>
</div>
<div data-rv="rise" style={{ "--d": "190ms", flex: "1 1 190px" }}><h4>Kontakt</h4>
<div className="nh-lg"><a href="mailto:info@finance4p.com">info@finance4p.com</a>
<a href="tel:070736947">070 736 947</a>
</div>
</div>
<div data-rv="rise" style={{ "--d": "250ms", flex: "1 1 150px" }}><h4>Prenesi</h4>
<div className="nh-lg"><a href="https://apps.apple.com/si/app/finance-4p/id6762084663">App Store</a>
<a href="https://play.google.com/store/apps/details?id=com.finance4p.app&hl=en">Google Play</a>
</div>
</div>
</div>
<div data-rv="rise" style={{ "--d": "160ms", marginTop: "48px", borderTop: "1px solid rgba(214,234,255,.12)", padding: "20px 0", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px", fontSize: "13.5px", fontWeight: "500", color: "rgba(255,255,255,.55)" }} className="nh-s17"><span>© {new Date().getFullYear()} Finance 4P. Vse pravice pridržane.</span>
<span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "17px", color: "rgba(214,234,255,.7)" }} className="nh-s15">Tvoj čas. Tvoj denar.</span>
</div>
</div>
</footer>
</div>
  );
}
