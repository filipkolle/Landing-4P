import React from 'react';
import { Link } from 'react-router-dom';
import { useHomeVals } from './homeLogic';
import logoImg from '../assets/logo_full_v2.png';
import founderImg from '../assets/founder_home.jpg';
import './home.css';

// Domov: novi dizajn (prenesen iz Claude platna). Interaktivni deli
// (drsniki, demo telefona, vprašanja) so v homeLogic.js.
export default function Home() {
  const v = useHomeVals();
  return (
<div id="vrh" className="nh" style={{ width: "100%", overflow: "hidden", background: "#050A14" }}><section style={{ position: "relative", background: "#0A1424" }}><div style={{ position: "absolute", inset: "0", background: "linear-gradient(90deg,rgba(4,9,18,0) 52%,rgba(4,9,18,.85) 100%),linear-gradient(180deg,rgba(6,12,24,0) 38%,#050A14 96%),radial-gradient(1500px 900px at 30% 4%,rgba(120,172,222,.50),rgba(10,20,36,0) 68%),radial-gradient(1000px 650px at 58% 34%,rgba(78,134,181,.30),rgba(10,20,36,0) 72%),#0D1B30" }} />
<div style={{ position: "absolute", inset: "0", backgroundImage: "linear-gradient(rgba(214,234,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(214,234,255,.06) 1px,transparent 1px)", backgroundSize: "64px 64px", WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)", maskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)" }} />
<header className="nh-hdr" style={{ position: "relative", maxWidth: "1120px", margin: "0 auto", padding: "16px 24px 0" }}><div className="nh-glass" style={{ background: "rgba(8,20,38,.45)", borderRadius: "999px", padding: "8px 8px 8px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}><Link to="/" style={{ display: "flex" }}><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} />
</Link>
<nav className="nh-navl" style={{ display: "flex", gap: "32px", fontSize: "15px", fontWeight: "600", color: "rgba(255,255,255,.9)" }}><Link to="/">Domov</Link><Link to="/o-nas">O nas</Link></nav>
<a href="#prenos" className="nh-dl" style={{ minHeight: "40px", fontSize: "14px" }}>Prenesi<span className="nh-ar" style={{ width: "28px", height: "28px", borderRadius: "14px" }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</div>
</header>
<div style={{ position: "relative", maxWidth: "1040px", margin: "0 auto", padding: "76px 24px 0", textAlign: "center" }} className="nh-s3"><h1 style={{ fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.05", whiteSpace: "nowrap", fontSize: "clamp(32px,5.2vw,76px)" }}>Tvoj čas. <span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.12em", color: "#D6EAFF" }}>Tvoj denar.</span></h1>
<p style={{ margin: "16px auto 0", fontSize: "clamp(16px,1.5vw,20px)", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.82)", maxWidth: "560px" }}>Delovni čas in osebne finance na enem mestu.</p>
<div id="prenos" style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "center", marginTop: "24px" }}>{v.stores.map((s, _i0) => (<React.Fragment key={_i0}><a href={s.href} className="nh-dl">{!!(s.apple) && (<><svg viewBox="0 0 384 512" width="20" height="20" fill="#0A1424" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.700-84.7-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z" />
</svg>
</>)}{!!(s.play) && (<><svg viewBox="0 0 512 512" width="22" height="22" aria-hidden="true"><path fill="#4caf50" d="M47.700 29.500C41 33.700 36 41 36 50.800v410.400c0 9.800 5 17.100 11.700 21.300L253 277 47.700 29.500z" />
<path fill="#fbc02d" d="M336.800 378L253 277l83.800-101 64.900 36.800c18.500 10.500 18.500 27.600 0 38.100l-64.900 37.100z" />
<path fill="#e53935" d="M47.700 482.500c6.300 4 14.900 4 24.300-1.300l264.800-150.900L253 277 47.700 482.500z" />
<path fill="#2196f3" d="M72 30.800C62.600 25.500 54 25.500 47.700 29.500L253 277l83.800-101L72 30.800z" />
</svg>
</>)} {s.label}<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</React.Fragment>))}
</div>
</div>
<div className="nh-wrapst" style={{ position: "relative", marginTop: "32px" }}><div className="nh-stage"><div className="nh-ph" style={{ left: "170px", top: "50px", transform: "rotate(-8deg) scale(1.22)", transformOrigin: "top center" }}><div className="nh-scr"><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Finance</div>
<div style={{ width: "32px", height: "32px", borderRadius: "16px", background: "#C9D9E8" }} />
</div>
<div style={{ display: "flex", gap: "6px", marginTop: "12px" }}><span style={{ padding: "7px 14px", borderRadius: "999px", background: "#13213A", color: "#fff", fontSize: "12px", fontWeight: "700" }} className="nh-s1">Pregled</span>
<span style={{ padding: "7px 14px", borderRadius: "999px", background: "#E4EEF8", color: "#35618A", fontSize: "12px", fontWeight: "700" }} className="nh-s1">Odhodki</span>
<span style={{ padding: "7px 14px", borderRadius: "999px", background: "#E4EEF8", color: "#35618A", fontSize: "12px", fontWeight: "700" }} className="nh-s1">Proračun</span>
</div>
<div className="nh-cd" style={{ marginTop: "12px", padding: "14px" }}><div className="nh-mu">Stanje</div>
<div style={{ fontSize: "32px", fontWeight: "800", letterSpacing: "-.02em" }}>2.150 €</div>
</div>
<div style={{ display: "flex", gap: "8px", marginTop: "8px" }}><div className="nh-cd" style={{ flex: "1", padding: "10px 12px", background: "#DDF2E5", borderColor: "#BFE3CC" }}><div className="nh-mu" style={{ color: "#1E5E37" }}>Prihodki</div>
<div style={{ fontSize: "17px", fontWeight: "800", color: "#1E5E37" }}>+1.240 €</div>
</div>
<div className="nh-cd" style={{ flex: "1", padding: "10px 12px", background: "#FDECE9", borderColor: "#F4C9C3" }}><div className="nh-mu" style={{ color: "#8E2F26" }}>Odhodki</div>
<div style={{ fontSize: "17px", fontWeight: "800", color: "#8E2F26" }}>−980 €</div>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px", display: "flex", alignItems: "center", gap: "14px" }}><svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true"><circle cx="40" cy="40" r="30" fill="none" stroke="#F3A257" strokeWidth="12" strokeDasharray="117 188.5" transform="rotate(-90 40 40)" />
<circle cx="40" cy="40" r="30" fill="none" stroke="#E5584A" strokeWidth="12" strokeDasharray="71.5 188.5" strokeDashoffset="-117" transform="rotate(-90 40 40)" />
</svg>
<div style={{ fontSize: "12px", fontWeight: "700", display: "flex", flexDirection: "column", gap: "6px" }} className="nh-s1"><span style={{ display: "flex", alignItems: "center", gap: "6px" }}><i style={{ width: "9px", height: "9px", borderRadius: "5px", background: "#F3A257" }} />Nujno 610 €</span>
<span style={{ display: "flex", alignItems: "center", gap: "6px" }}><i style={{ width: "9px", height: "9px", borderRadius: "5px", background: "#E5584A" }} />Želje 370 €</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "6px 14px" }}><div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #EEF2F7", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Najemnina</span>
<span>−400 €</span>
</div>
<div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Hrana</span>
<span>−14 €</span>
</div>
</div>
</div>
</div>
<div className="nh-ph" style={{ left: "590px", top: "26px", transform: "rotate(7deg) scale(1.22)", transformOrigin: "top center" }}><div className="nh-scr"><div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><div style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }}>Delovni čas</div>
<div className="nh-mu">December</div>
</div>
<div className="nh-cd" style={{ marginTop: "14px", padding: "14px", background: "linear-gradient(160deg,#4E86B5,#2B5378)", borderColor: "#35618A", color: "#fff" }}><div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", fontWeight: "700" }} className="nh-s1"><i style={{ width: "9px", height: "9px", borderRadius: "5px", background: "#7FE09A" }} />Jutri delaš</div>
<div style={{ fontSize: "38px", fontWeight: "800", letterSpacing: "-.02em", marginTop: "4px" }}>8:00 – 16:00</div>
<div style={{ marginTop: "8px", display: "inline-block", padding: "8px 18px", borderRadius: "999px", background: "#fff", color: "#13213A", fontSize: "12px", fontWeight: "800" }} className="nh-s1">Kavarna · 8 h</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "12px 14px" }}><div style={{ display: "flex", justifyContent: "space-between" }}><div className="nh-mu">Ta teden</div>
<div style={{ fontSize: "12px", fontWeight: "800" }} className="nh-s1">38 h</div>
</div>
<div style={{ display: "flex", alignItems: "flex-end", gap: "7px", height: "78px", marginTop: "10px" }}><span style={{ flex: "1", height: "80%", borderRadius: "6px", background: "#4E86B5" }} />
<span style={{ flex: "1", height: "100%", borderRadius: "6px", background: "#4E86B5" }} />
<span style={{ flex: "1", height: "70%", borderRadius: "6px", background: "#4E86B5" }} />
<span style={{ flex: "1", height: "90%", borderRadius: "6px", background: "#4E86B5" }} />
<span style={{ flex: "1", height: "55%", borderRadius: "6px", background: "#8FBBE6" }} />
<span style={{ flex: "1", height: "12%", borderRadius: "6px", background: "#C9D9E8" }} />
<span style={{ flex: "1", height: "12%", borderRadius: "6px", background: "#C9D9E8" }} />
</div>
<div style={{ display: "flex", gap: "7px", marginTop: "5px", fontSize: "10px", fontWeight: "700", color: "#56708A" }}><span style={{ flex: "1", textAlign: "center" }}>P</span>
<span style={{ flex: "1", textAlign: "center" }}>T</span>
<span style={{ flex: "1", textAlign: "center" }}>S</span>
<span style={{ flex: "1", textAlign: "center" }}>Č</span>
<span style={{ flex: "1", textAlign: "center" }}>P</span>
<span style={{ flex: "1", textAlign: "center" }}>S</span>
<span style={{ flex: "1", textAlign: "center" }}>N</span>
</div>
</div>
<div className="nh-cd" style={{ marginTop: "8px", padding: "6px 14px" }}><div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #EEF2F7", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Kavarna · 8 h</span>
<span style={{ color: "#1E5E37" }}>+80 €</span>
</div>
<div style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", fontSize: "13px", fontWeight: "700" }} className="nh-s0"><span>Projekt · 4 h</span>
<span style={{ color: "#1E5E37" }}>+60 €</span>
</div>
</div>
</div>
</div>
<div className="nh-fl nh-fa nh-glass" style={{ left: "-85px", top: "175px", width: "250px", padding: "18px 20px", transform: "rotate(-6deg)" }}><div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,.8)" }} className="nh-s0">Delovne ure</div>
<div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "4px" }}><span style={{ fontSize: "42px", lineHeight: "1.1", fontWeight: "800", letterSpacing: "-.02em" }}>124</span>
<span style={{ fontSize: "16px", fontWeight: "700" }}>ur</span>
</div>
</div>
<div className="nh-fl nh-fb nh-glass" style={{ right: "0", top: "20px", width: "210px", padding: "16px 20px", transform: "rotate(8deg)" }}><div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,.8)" }} className="nh-s0">Zaslužek</div>
<div style={{ fontSize: "34px", lineHeight: "1.15", fontWeight: "800", letterSpacing: "-.02em", marginTop: "4px", color: "#9BF0B2" }}>+1.240 €</div>
<div style={{ fontSize: "12px", fontWeight: "600", marginTop: "4px", color: "rgba(255,255,255,.75)" }} className="nh-s1">124 h × 10 €</div>
</div>
<div className="nh-fl nh-fc nh-glass" style={{ right: "-30px", top: "150px", width: "230px", padding: "16px 20px", transform: "rotate(-3deg)" }}><div style={{ fontSize: "13px", fontWeight: "600", color: "rgba(255,255,255,.8)" }} className="nh-s0">Stroški</div>
<div style={{ fontSize: "36px", lineHeight: "1.1", fontWeight: "800", letterSpacing: "-.02em", marginTop: "4px", color: "#FF7B6B" }}>980 €</div>
</div>
</div>
</div>
<div style={{ position: "absolute", left: "0", right: "0", bottom: "-2px", height: "200px", background: "linear-gradient(180deg,rgba(5,10,20,0),rgba(5,10,20,.72) 60%,#050A14 100%)", pointerEvents: "none" }} className="nh-s2" />
</section>
<section style={{ position: "relative", marginTop: "0", background: "radial-gradient(900px 560px at 22% 42%,rgba(95,160,220,.15),rgba(5,10,20,0) 70%),radial-gradient(800px 500px at 85% 78%,rgba(78,134,181,.11),rgba(5,10,20,0) 70%)" }}><div style={{ maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 80px" }} className="nh-s4"><h2 style={{ margin: "0", textAlign: "center", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(32px,4.2vw,56px)" }}>Veš, kako porabljaš<br /><span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>svoj čas in denar?</span></h2>
<p style={{ margin: "16px auto 0", textAlign: "center", maxWidth: "520px", fontSize: "17px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.8)" }} className="nh-s16">Premakni drsnike in poglej, kaj se zgodi s tvojim mesecem. Številke so primer za ponazoritev.</p>
<div style={{ marginTop: "40px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", gap: "16px" }} className="nh-s12"><div className="nh-glass nh-s6" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s8">Tvoj čas</div>
<div style={{ marginTop: "22px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: "16px", fontWeight: "700" }}>Kavarna</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s9">{v.h1} h</span>
</div>
<input className="nh-rg" type="range" min="0" max="200" step="2" value={v.h1} onChange={v.setH1} aria-label="Ure v kavarni na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#8FBBE6 ${v.p1}%,rgba(255,255,255,.2) ${v.p1}%)` }} />
<div style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>10 € na uro · zaslužek {v.e1} €</div>
</div>
<div style={{ marginTop: "24px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: "16px", fontWeight: "700" }}>Projekt</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s9">{v.h2} h</span>
</div>
<input className="nh-rg" type="range" min="0" max="100" step="1" value={v.h2} onChange={v.setH2} aria-label="Ure pri projektu na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#F2C230 ${v.p2}%,rgba(255,255,255,.2) ${v.p2}%)` }} />
<div style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>15 € na uro · zaslužek {v.e2} €</div>
</div>
<div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,.18)", display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "16px", fontWeight: "700" }}><span>Skupaj ta mesec</span>
<span style={{ fontSize: "20px", fontWeight: "800" }}>{v.ht} h</span>
</div>
</div>
<div className="nh-glass nh-s6" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s8">Tvoj denar</div>
<div style={{ marginTop: "22px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: "16px", fontWeight: "700" }}>Nujni stroški</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s9">{v.nn} €</span>
</div>
<input className="nh-rg" type="range" min="0" max="1500" step="10" value={v.n} onChange={v.setN} aria-label="Nujni stroški na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#F3A257 ${v.pn}%,rgba(255,255,255,.2) ${v.pn}%)` }} />
<div style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Najemnina, hrana, računi</div>
</div>
<div style={{ marginTop: "24px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><span style={{ fontSize: "16px", fontWeight: "700" }}>Želje</span>
<span style={{ fontSize: "24px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s9">{v.ww} €</span>
</div>
<input className="nh-rg" type="range" min="0" max="1000" step="10" value={v.w} onChange={v.setW} aria-label="Stroški za želje na mesec" style={{ marginTop: "12px", background: `linear-gradient(90deg,#E5584A ${v.pw}%,rgba(255,255,255,.2) ${v.pw}%)` }} />
<div style={{ marginTop: "10px", fontSize: "14px", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Kino, kava zunaj, nakupi</div>
</div>
<div style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid rgba(255,255,255,.18)", display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "16px", fontWeight: "700" }}><span>Skupaj odhodki</span>
<span style={{ fontSize: "20px", fontWeight: "800" }}>{v.spent} €</span>
</div>
</div>
</div>
<div style={{ marginTop: "16px", borderRadius: "24px", padding: "26px", background: "rgba(8,20,38,.72)", border: "1px solid rgba(214,234,255,.22)" }} className="nh-s6"><div style={{ display: "flex", flexWrap: "wrap", gap: "20px 44px", alignItems: "flex-end" }}><div><div style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>Zaslužek</div>
<div style={{ fontSize: "26px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s10">{v.earn} €</div>
</div>
<div><div style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>Odhodki</div>
<div style={{ fontSize: "26px", fontWeight: "800", letterSpacing: "-.02em" }} className="nh-s10">{v.spent} €</div>
</div>
<div><div style={{ fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.75)" }}>PRIHRANEK</div>
<div style={{ fontSize: "48px", lineHeight: "1", fontWeight: "800", letterSpacing: "-.03em", color: v.leftColor }} className="nh-s11">{v.left} €</div>
</div>
</div>
<div style={{ position: "relative", marginTop: "22px" }}><div style={{ display: "flex", height: "20px", borderRadius: "10px", overflow: "hidden", background: "rgba(255,255,255,.1)" }}><div style={{ width: `${v.sN}%`, background: "#F3A257" }} />
<div style={{ width: `${v.sW}%`, background: "#E5584A" }} />
<div style={{ width: `${v.sL}%`, background: "#2F8F55" }} />
</div>
{!!(v.deficit) && (<><div style={{ position: "absolute", top: "-6px", bottom: "-6px", left: `${v.mk}%`, width: "3px", borderRadius: "2px", background: "#fff" }} />
</>)}
</div>
<div style={{ marginTop: "14px", display: "flex", flexWrap: "wrap", gap: "8px 24px", fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.85)" }}><span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#F3A257" }} />Nujno</span>
<span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#E5584A" }} />Želje</span>
<span style={{ display: "flex", alignItems: "center", gap: "8px" }}><i style={{ width: "10px", height: "10px", borderRadius: "5px", background: "#2F8F55" }} />Ostane</span>
</div>
<p style={{ marginTop: "16px", fontSize: "16px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.88)" }}>{v.msg}</p>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-40px", background: "radial-gradient(800px 520px at 80% 36%,rgba(78,134,181,.16),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 12% 70%,rgba(95,160,220,.10),rgba(5,10,20,0) 70%)" }}><div style={{ maxWidth: "1020px", margin: "0 auto", padding: "96px 28px 96px" }} className="nh-s4"><div style={{ display: "flex", flexWrap: "wrap", gap: "20px 48px", alignItems: "flex-end", justifyContent: "space-between" }}><h2 style={{ margin: "0", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)", maxWidth: "540px" }}>Ko vidiš jasno,<br /><span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>odločaš mirneje.</span></h2>
<p style={{ maxWidth: "380px", fontSize: "17px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)" }} className="nh-s16">Finance 4P ti pomaga razumeti, kam gre tvoj čas in kam tvoj denar. Iz številk, ki jih že beležiš.</p>
</div>
<div className="nh-g3 nh-s13" style={{ marginTop: "56px" }}><div className="nh-thr" />
<div className="nh-thn" style={{ top: "70px" }} />
<div className="nh-thn" style={{ top: "180px" }} />
<div className="nh-glass nh-s7" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em", lineHeight: "1.15" }} className="nh-s8">Kje se tvoje ure najbolj splača</div>
<p style={{ marginTop: "12px", fontSize: "16px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)" }}>Vidiš ure po delovnih mestih in projektih. Primerjaš, katero delo ti na uro prinese več, in mu začneš posvečati več pozornosti.</p>
<div style={{ marginTop: "22px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "15.5px", fontWeight: "700" }}><span>Kavarna <span style={{ fontWeight: "500", color: "rgba(255,255,255,.7)" }}>· 96 h</span></span>
<span style={{ fontSize: "19px", fontWeight: "800" }}>10 €/h</span>
</div>
<div style={{ marginTop: "8px", height: "12px", borderRadius: "6px", background: "rgba(255,255,255,.12)" }}><div style={{ width: "67%", height: "100%", borderRadius: "6px", background: "#4E86B5" }} />
</div>
</div>
<div style={{ marginTop: "18px" }}><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontSize: "15.5px", fontWeight: "700" }}><span>Projekt <span style={{ fontWeight: "500", color: "rgba(255,255,255,.7)" }}>· 28 h</span></span>
<span style={{ fontSize: "19px", fontWeight: "800", color: "#F2C230" }}>15 €/h</span>
</div>
<div style={{ marginTop: "8px", height: "12px", borderRadius: "6px", background: "rgba(255,255,255,.12)" }}><div style={{ width: "100%", height: "100%", borderRadius: "6px", background: "#F2C230" }} />
</div>
</div>
<div style={{ marginTop: "20px", paddingTop: "14px", borderTop: "1px solid rgba(255,255,255,.18)", fontSize: "15px", lineHeight: "1.5", fontWeight: "600", color: "rgba(255,255,255,.9)" }}>Projekt prinese 5 € več na uro.</div>
<div style={{ marginTop: "6px", fontSize: "12.5px", fontWeight: "500", color: "rgba(255,255,255,.6)" }} className="nh-s0">Številke so primer za ponazoritev.</div>
</div>
<div className="nh-glass nh-g3b nh-s7" style={{ borderRadius: "24px", padding: "26px" }}><div style={{ fontSize: "22px", fontWeight: "800", letterSpacing: "-.02em", lineHeight: "1.15" }} className="nh-s8">Nujni stroški ali želje</div>
<p style={{ marginTop: "12px", fontSize: "16px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.82)" }}>Pri vsakem odhodku vidiš, ali je nujen ali želja. Ko jasno vidiš, koliko gre za želje, je impulzivnih nakupov manj.</p>
<div style={{ marginTop: "22px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "20px 26px" }}><svg viewBox="0 0 140 140" width="124" height="124" role="img" aria-label="62 odstotkov nujni stroški, 38 odstotkov želje"><circle cx="70" cy="70" r="54" fill="none" stroke="#F3A257" strokeWidth="20" strokeDasharray="211 339.3" transform="rotate(-90 70 70)" />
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
<div style={{ position: "relative", marginTop: "72px", textAlign: "center" }} className="nh-s14"><div className="nh-hl" />
<div style={{ position: "relative", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "12px 14px" }}><span className="nh-chip">Manj impulzivnih nakupov</span>
<span className="nh-chip">Čist pregled nad porabo</span>
<span className="nh-chip">Lažje življenjske odločitve</span>
</div>
<p style={{ margin: "40px auto 0", maxWidth: "660px", fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "clamp(24px,3vw,38px)", lineHeight: "1.18", color: "#D6EAFF" }}>Vsak posameznik naj razume, kako porablja svoj čas in denar.</p>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px", background: "radial-gradient(760px 540px at 24% 52%,rgba(95,160,220,.17),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 88% 20%,rgba(78,134,181,.10),rgba(5,10,20,0) 70%)" }}><div className="nh-g4 nh-s5" style={{ maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 104px" }}><div style={{ position: "relative", width: "100%", maxWidth: "360px" }}><div style={{ position: "absolute", inset: "-48px", background: "radial-gradient(closest-side,rgba(143,187,230,.28),rgba(5,10,20,0))", pointerEvents: "none" }} />
<img src={founderImg} alt="Filip, ustanovitelj Finance 4P" style={{ position: "relative", display: "block", width: "100%", aspectRatio: "448/550", objectFit: "cover", borderRadius: "28px", border: "1px solid rgba(214,234,255,.3)", boxShadow: "0 40px 90px rgba(2,6,14,.6)" }} />
<div style={{ position: "relative", marginTop: "16px", width: "100%", textAlign: "center" }}><div style={{ fontFamily: "'Caveat',cursive", fontSize: "46px", lineHeight: "1", color: "#fff", transform: "rotate(-3deg)", transformOrigin: "left center", display: "inline-block", textAlign: "center" }}>Filip Kolle</div>
<div style={{ marginTop: "4px", fontSize: "14px", fontWeight: "600", color: "rgba(255,255,255,.72)", textAlign: "center" }}>Ustanovitelj Finance 4P</div>
</div>
</div>
<div><h2 style={{ margin: "0", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.5vw,48px)" }}>Izhajam iz<br /><span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>svoje težave.</span></h2>
<div style={{ marginTop: "24px", maxWidth: "520px", fontSize: "16.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.86)" }} className="nh-s15"><p>Že v srednji šoli sem spremljal vsebine o osebnih financah in se zavedal, kako pomembno je, da človek razume, kako upravlja svoj denar.</p>
<p style={{ marginTop: "14px" }}>Vendar kljub temu, da sem preizkusil številne aplikacije, nikoli nisem uspel vzpostaviti navade rednega spremljanja osebnih financ. Zavedal sem se pomembnosti, vendar mi nobeno od obstoječih orodij ni zares ustrezalo.</p>
<p style={{ marginTop: "14px" }}>Zato sem se odločil ustvariti Finance 4P, aplikacijo, ki je rešila problem, s katerim sem se soočal.</p>
<p style={{ marginTop: "14px" }}>Danes jo uporabljam vsak dan. Ne samo, da imam popoln pregled nad svojimi prihodki in odhodki, ampak tudi nad tem, kako razporejam svoj čas in denar.</p>
</div>
<p style={{ marginTop: "24px", maxWidth: "520px", fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "clamp(24px,2.5vw,32px)", lineHeight: "1.2", color: "#D6EAFF" }}>Zakaj ne bi ubil dve muhi na en mah?</p>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px", background: "radial-gradient(820px 560px at 76% 52%,rgba(95,160,220,.16),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 10% 18%,rgba(78,134,181,.10),rgba(5,10,20,0) 70%)" }}><div style={{ maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 96px" }} className="nh-s4"><div className="nh-g5"><div><h2 style={{ margin: "0", textAlign: "left", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Uporabljaj samo to,<br /><span style={{ fontFamily: "Instrument Serif,Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>kar potrebuješ.</span></h2>
<div className="nh-glass" role="group" aria-label="Izbira asistenta" style={{ margin: "28px 0 0", width: "fit-content", maxWidth: "100%", borderRadius: "999px", padding: "5px", display: "flex", gap: "4px" }}><button className="nh-tg" onClick={v.zSetW} aria-pressed={v.zWOn} style={{ background: v.zWBg, color: v.zWFg }}>Delovni asistent</button>
<button className="nh-tg" onClick={v.zSetP} aria-pressed={v.zPOn} style={{ background: v.zPBg, color: v.zPFg }}>4P asistent</button>
</div>
<p aria-live="polite" style={{ margin: "20px 0 0", maxWidth: "430px", minHeight: "54px", fontSize: "clamp(16px,1.5vw,19px)", lineHeight: "1.4", fontWeight: "600", letterSpacing: "-.01em", color: "rgba(255,255,255,.88)" }}>{v.zAsDesc}</p>
</div>
<div style={{ justifySelf: "center", position: "relative" }}><div style={{ position: "absolute", inset: "-80px", background: "radial-gradient(closest-side,rgba(143,187,230,.26),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div className="nh-ph2"><div className="nh-scr2"><div className="nh-ct"><div className="nh-coach"><span className="nh-pd" aria-hidden="true" />
<div><div className="nh-cb">{v.zBadge}</div>
<div className="nh-cx" aria-live="polite">{v.zTip}</div>
</div>
</div>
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
{v.zWeek.map((d, _i0) => (<React.Fragment key={_i0}><button className="nh-cl" onClick={d.tap} aria-label={d.label} style={{ background: d.bg, color: d.fg, boxShadow: d.ol, visibility: d.vis }}><u style={{ background: d.dot, display: d.dd }} />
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
<button className="nh-cd nh-rpb" onClick={v.zOpenRep}><span><span style={{ display: "block", fontSize: "13px", fontWeight: "800" }} className="nh-s0">Poročilo ur in zaslužka</span>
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
{!!(v.zFab) && (<><button className="nh-fab" onClick={v.zOpen} aria-label="Dodaj vnos"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" />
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
<section style={{ position: "relative", marginTop: "-30px", background: "radial-gradient(760px 600px at 76% 50%,rgba(95,160,220,.17),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 8% 85%,rgba(78,134,181,.09),rgba(5,10,20,0) 70%)" }}><div style={{ maxWidth: "1020px", margin: "0 auto", padding: "96px 28px 108px" }} className="nh-s4"><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,380px),1fr))", gap: "48px 48px", alignItems: "center" }}><div><h2 style={{ margin: "0", textAlign: "left", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,52px)" }}>Tvoji podatki<br /><span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>ostanejo tvoji.</span></h2>
<p style={{ margin: "16px 0 0", maxWidth: "440px", fontSize: "16.5px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.78)" }} className="nh-s15">Zasebnost in varnost sta del aplikacije od začetka.</p>
<div style={{ marginTop: "28px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: "12px" }}><div style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6l7-3z" />
<path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Skladno z GDPR</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Podatke obdelujemo skladno z evropsko uredbo.</div>
</div>
<div style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" />
<path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Samo tvoji podatki</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Vsak račun vidi samo svoje zapise.</div>
</div>
<div style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Izbris, ko hočeš</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>Račun in podatke trajno izbrišeš v nastavitvah.</div>
</div>
<div style={{ padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,.06)", border: "1px solid rgba(214,234,255,.16)", boxShadow: "inset 1px 1px 0 rgba(255,255,255,.08)" }}><div style={{ width: "34px", height: "34px", borderRadius: "11px", background: "rgba(214,234,255,.1)", border: "1px solid rgba(214,234,255,.24)", display: "flex", alignItems: "center", justifyContent: "center" }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" />
<path d="M8 11V8a4 4 0 0 1 8 0v3" />
</svg>
</div>
<div style={{ marginTop: "10px", fontSize: "16px", fontWeight: "800", letterSpacing: "-.01em" }}>Varna prijava</div>
<div style={{ marginTop: "4px", fontSize: "13.5px", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.72)" }}>E-pošta z geslom, Google ali Apple.</div>
</div>
</div>
</div>
<div style={{ position: "relative", width: "100%", maxWidth: "380px", aspectRatio: "1", justifySelf: "center" }}><div style={{ position: "absolute", inset: "-14%", background: "radial-gradient(closest-side,rgba(127,190,245,.3),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div style={{ position: "absolute", inset: "12%", borderRadius: "50%", border: "1px dashed rgba(214,234,255,.24)" }} />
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
<div className="nh-glass" style={{ position: "absolute", left: "50%", top: "50%", width: "30%", height: "30%", margin: "-15% 0 0 -15%", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 24px 60px rgba(3,9,20,.6),inset 1px 1px 0 rgba(255,255,255,.4),0 0 70px rgba(127,190,245,.32)" }}><svg width="46%" height="46%" viewBox="0 0 24 24" fill="none" stroke="#D6EAFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-2.9 8.2-7 10-4.1-1.8-7-5.4-7-10V6l7-3z" />
<path d="M8.8 12.2l2.2 2.2 4.2-4.6" />
</svg>
</div>
<div className="nh-glass nh-fl2" style={{ left: "50%", top: "12%" }}><i style={{ background: "#8FBBE6" }} />Delovne ure</div>
<div className="nh-glass nh-fl2" style={{ left: "86%", top: "38.3%" }}><i style={{ background: "#7FE09A" }} />Zaslužek</div>
<div className="nh-glass nh-fl2" style={{ left: "72.3%", top: "80.7%" }}><i style={{ background: "#E5584A" }} />Odhodki</div>
<div className="nh-glass nh-fl2" style={{ left: "27.7%", top: "80.7%" }}><i style={{ background: "#D6EAFF" }} />Stanje</div>
<div className="nh-glass nh-fl2" style={{ left: "13.9%", top: "38.3%" }}><i style={{ background: "#F3A257" }} />Proračun</div>
</div>
</div>
</div>
</section>
<section style={{ position: "relative", marginTop: "-30px", background: "radial-gradient(760px 560px at 18% 30%,rgba(95,160,220,.15),rgba(5,10,20,0) 70%),radial-gradient(700px 460px at 90% 80%,rgba(78,134,181,.09),rgba(5,10,20,0) 70%)" }}><div style={{ maxWidth: "1020px", margin: "0 auto", padding: "88px 28px 108px" }} className="nh-s4"><div style={{ display: "flex", flexWrap: "wrap", gap: "40px 56px", alignItems: "flex-start" }}><div style={{ flex: "1 1 280px", maxWidth: "360px" }}><h2 style={{ margin: "0", textAlign: "left", fontWeight: "800", letterSpacing: "-.035em", lineHeight: "1.04", fontSize: "clamp(30px,3.8vw,48px)" }}>Pogosta<br /><span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontWeight: "400", letterSpacing: "-.02em", fontSize: "1.1em", color: "#D6EAFF" }}>vprašanja.</span></h2>
<p style={{ margin: "16px 0 0", fontSize: "16.5px", lineHeight: "1.55", fontWeight: "500", color: "rgba(255,255,255,.78)" }} className="nh-s15">Odgovori na najpogostejša vprašanja o aplikaciji.</p>
<p style={{ margin: "20px 0 0", fontSize: "14px", lineHeight: "1.5", fontWeight: "500", color: "rgba(255,255,255,.6)" }}>Še vedno iščeš odgovor? Piši nam na <a href="mailto:info@finance4p.com" style={{ color: "#D6EAFF", fontWeight: "700", textDecoration: "underline", textUnderlineOffset: "3px" }}>info@finance4p.com</a></p>
<div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "24px" }}>{v.stores.map((s, _i0) => (<React.Fragment key={_i0}><a href={s.href} className="nh-dl nh-dl2" style={{ minHeight: "46px", fontSize: "15px" }}>{!!(s.apple) && (<><svg viewBox="0 0 384 512" width="19" height="19" fill="#0A1424" aria-hidden="true"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.700-84.7-44.600-35.500-2.800-74.300 20.700-88.500 20.700-15 0-49.400-19.700-76.400-19.700C63.300 141.200 4 184.800 4 273.500q0 39.300 14.400 81.200c12.800 36.700 59 126.700 107.200 125.200 25.200-.6 43-17.900 75.800-17.900 31.800 0 48.300 17.900 76.400 17.900 48.600-.7 90.400-82.500 102.600-119.300-65.200-30.700-61.700-90-61.700-91.900zm-56.600-164.200c27.300-32.400 24.800-61.900 24-72.500-24.100 1.400-52 16.400-67.900 34.900-17.500 19.800-27.800 44.300-25.600 71.900 26.100 2 49.900-11.400 69.500-34.300z" />
</svg>
</>)}{!!(s.play) && (<><svg viewBox="0 0 512 512" width="21" height="21" aria-hidden="true"><path fill="#4caf50" d="M47.700 29.500C41 33.700 36 41 36 50.800v410.400c0 9.800 5 17.100 11.700 21.300L253 277 47.700 29.500z" />
<path fill="#fbc02d" d="M336.800 378L253 277l83.800-101 64.900 36.800c18.500 10.500 18.500 27.600 0 38.100l-64.900 37.100z" />
<path fill="#e53935" d="M47.700 482.500c6.300 4 14.900 4 24.300-1.300l264.800-150.900L253 277 47.700 482.500z" />
<path fill="#2196f3" d="M72 30.800C62.600 25.500 54 25.500 47.700 29.500L253 277l83.800-101L72 30.800z" />
</svg>
</>)} {s.label}<span className="nh-ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" />
</svg>
</span></a>
</React.Fragment>))}
</div>
</div>
<div style={{ flex: "2 1 520px", minWidth: "0", borderTop: "1px solid rgba(214,234,255,.16)" }}>{v.zFaq.map((q, _i0) => (<React.Fragment key={_i0}><div style={{ borderBottom: "1px solid rgba(214,234,255,.16)" }}><button className="nh-fqb" onClick={q.tap} aria-expanded={q.ex}><span>{q.q}</span>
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
<footer className="nh-ft" style={{ position: "relative", background: "#050A14", borderTop: "1px solid rgba(214,234,255,.12)", overflow: "hidden" }}><div style={{ position: "absolute", left: "50%", top: "-220px", width: "900px", height: "360px", marginLeft: "-450px", background: "radial-gradient(closest-side,rgba(95,160,220,.14),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "60px 28px 0" }} className="nh-s4"><div className="nh-ftg" style={{ display: "flex", flexWrap: "wrap", gap: "36px 40px" }}><div style={{ flex: "1.7 1 240px", maxWidth: "320px" }}><a href="#vrh" style={{ display: "inline-flex" }}><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} />
</a>
<p style={{ margin: "14px 0 0", fontSize: "14.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.66)" }}>Delovni čas in osebne finance na enem mestu.</p>
</div>
<div style={{ flex: "1 1 150px" }}><h4>Projekt</h4>
<div className="nh-lg"><Link to="/o-nas">O nas</Link>
</div>
</div>
<div style={{ flex: "1 1 190px" }}><h4>Pravno</h4>
<div className="nh-lg"><Link to="/pogojiposlovanja">Pogoji poslovanja</Link>
<Link to="/politikazasebnosti">Politika zasebnosti</Link>
</div>
</div>
<div style={{ flex: "1 1 190px" }}><h4>Kontakt</h4>
<div className="nh-lg"><a href="mailto:info@finance4p.com">info@finance4p.com</a>
<a href="tel:070736947">070 736 947</a>
</div>
</div>
<div style={{ flex: "1 1 150px" }}><h4>Prenesi</h4>
<div className="nh-lg"><a href="https://apps.apple.com/si/app/finance-4p/id6762084663">App Store</a>
<a href="https://play.google.com/store/apps/details?id=com.finance4p.app&hl=en">Google Play</a>
</div>
</div>
</div>
<div style={{ marginTop: "48px", borderTop: "1px solid rgba(214,234,255,.12)", padding: "20px 0", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px", fontSize: "13.5px", fontWeight: "500", color: "rgba(255,255,255,.55)" }} className="nh-s17"><span>© {new Date().getFullYear()} Finance 4P. Vse pravice pridržane.</span>
<span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "17px", color: "rgba(214,234,255,.7)" }} className="nh-s15">Tvoj čas. Tvoj denar.</span>
</div>
</div>
</footer>
</div>
  );
}
