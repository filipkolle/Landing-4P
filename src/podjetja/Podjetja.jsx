import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { startCompare } from './compare';
import { usePodjetjaMotion } from './podjetjaMotion';
import logoImg from '../assets/logo_full_v2.png';
import './podjetja.css';

// Za podjetja: nova stran (prenesena iz Claude platna). Hero z drsnikom
// »brez / z Finance 4P« in sekcije: pregled zaposlenih, poslovanje, urnik
// in vmesnik, prilagojen podjetju. Vsi selektorji so omejeni na .pj.
export default function Podjetja() {
  const rootRef = useRef(null);
  usePodjetjaMotion(rootRef);
  useEffect(() => startCompare(document), []);
  useEffect(() => {
    const prev = document.title;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    const prevBodyBg = document.body.style.backgroundColor;
    document.title = 'Za podjetja | Finance 4P';
    document.documentElement.style.backgroundColor = '#050A14';
    document.body.style.backgroundColor = '#050A14';
    return () => {
      document.title = prev;
      document.documentElement.style.backgroundColor = prevHtmlBg;
      document.body.style.backgroundColor = prevBodyBg;
    };
  }, []);
  return (
<div id="vrh" ref={rootRef} className="pj" style={{ width: "100%", overflow: "clip", background: "#050A14" }}>
<section style={{ position: "relative" }}>
<div style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "linear-gradient(90deg,rgba(4,9,18,0) 52%,rgba(4,9,18,.85) 100%),linear-gradient(180deg,rgba(6,12,24,0) 38%,#050A14 96%),radial-gradient(1500px 900px at 30% 4%,rgba(120,172,222,.50),rgba(10,20,36,0) 68%),radial-gradient(1000px 650px at 58% 34%,rgba(78,134,181,.30),rgba(10,20,36,0) 72%),#0D1B30" }}></div>
<div style={{ position: "absolute", inset: "0", pointerEvents: "none", backgroundImage: "linear-gradient(rgba(214,234,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(214,234,255,.06) 1px,transparent 1px)", backgroundSize: "64px 64px", WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)", maskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)" }}></div>
<header style={{ position: "relative", maxWidth: "1120px", margin: "0 auto", padding: "16px 24px 0" }}>
<div className="glass" style={{ background: "rgba(8,20,38,.45)", borderRadius: "999px", padding: "8px 8px 8px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
<Link to="/" style={{ display: "flex" }} aria-label="Domov"><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} /></Link>
<nav className="navl" style={{ display: "flex", gap: "28px", fontSize: "14.5px", fontWeight: "600", color: "rgba(255,255,255,.9)" }}><Link to="/">Domov</Link><a href="#vrh">Za podjetja</a><a href="/o-nas">O nas</a></nav>
<a href="#odpri" className="dl">Odpri dashboard<span className="ar"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a>
</div>
</header>
<div className="tx" style={{ position: "relative", maxWidth: "1040px", margin: "0 auto", padding: "76px 24px 0", textAlign: "center" }}>
<h1 className="hh"><span className="a">Tvoje podjetje.&nbsp;</span><span className="b"><em>Pod nadzorom.</em></span></h1>
<p className="sub" style={{ margin: "16px auto 0", fontSize: "clamp(16px,1.5vw,20px)", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.82)", maxWidth: "560px" }}>Urnik, delovne ure in stroški ekipe na enem mestu.</p>
<div id="odpri" style={{ display: "flex", justifyContent: "center", marginTop: "24px" }}><a href="/dashboard" className="dl">Odpri dashboard<span className="ar"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
</div>
<div className="pn"><div className="cmpS" id="cmpS">
<div className="kd"><div className="ks"><div><div className="kk">Ekipa</div><div className="kvv">5</div></div><div><div className="kk">Ure meseca</div><div className="kvv g">760 h</div></div><div><div className="kk">Strošek dela</div><div className="kvv r">9.120 €</div></div></div>
<div className="krs"><div className="kr" style={{ "--i": "0" }}><span className="ka">A</span><span className="kn">Ana</span><div className="kt"><div className="kb" style={{ "--w": "95.2" }}></div></div><span className="kv">160 h</span></div><div className="kr" style={{ "--i": "1" }}><span className="ka">L</span><span className="kn">Luka</span><div className="kt"><div className="kb" style={{ "--w": "90.5" }}></div></div><span className="kv">152 h</span></div><div className="kr" style={{ "--i": "2" }}><span className="ka">M</span><span className="kn">Maja</span><div className="kt"><div className="kb" style={{ "--w": "95.2" }}></div></div><span className="kv">160 h</span></div><div className="kr" style={{ "--i": "3" }}><span className="ka">T</span><span className="kn">Tim</span><div className="kt"><div className="kb" style={{ "--w": "100" }}></div></div><span className="kv">168 h</span></div><div className="kr" style={{ "--i": "4" }}><span className="ka">N</span><span className="kn">Nika</span><div className="kt"><div className="kb" style={{ "--w": "71.4" }}></div></div><span className="kv">120 h</span></div></div><div className="lab lr2 lab-logo"><img src={logoImg} alt="Finance 4P" /></div></div>
<div className="kc"><div className="cc sk2 c1" style={{ "--d": "0.9s", "--t": "3.2s", "--w": "226", "--r": "-4" }}>Kdo vse dela? Seznam je v zvezku.</div>
<div className="cc co c2" style={{ "--d": "0.4s", "--t": "3.6s", "--w": "220", "--r": "5" }}><small>Strošek dela</small><strong>? €</strong></div>
<div className="cc sk2 c3" style={{ "--d": "2.6s", "--t": "4.3s", "--w": "244", "--r": "4" }}>Urnik za naslednji teden še ni narejen</div>
<div className="cc pad c4" style={{ "--d": "3.0s", "--t": "4.6s", "--w": "236", "--r": "-5" }}><b>Ure, teden 3</b><u>Luka 8 h ?</u><u>Ana 7,5</u><u className="q">Maja … ?</u></div>
<div className="cc ch c5" style={{ "--d": "1.5s", "--t": "3.8s", "--w": "250", "--r": "-2" }}><small>Tim</small>Kdaj sem delal v petek?</div>
<div className="cc tg c6" style={{ "--d": "1.1s", "--t": "3.4s", "--w": "210", "--r": "-4" }}>Kdo dela jutri?</div>
<div className="cc tg c7" style={{ "--d": "1.9s", "--t": "3.9s", "--w": "230", "--r": "-3" }}>Ure se ne ujemajo</div>
</div>
<div className="kw"><span className="kl"></span></div>
<div className="kh" id="kh" role="slider" tabIndex="0" aria-label="Primerjava brez in z Finance 4P" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><div className="kg"><svg width="14" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M8 1L2 7l6 6" fill="none" stroke="#0A1424" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"></path></svg>Povleci</div><div className="kn2"><svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M8 1L2 7l6 6" fill="none" stroke="#0A1424" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path></svg><svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><path d="M2 1l6 6-6 6" fill="none" stroke="#0A1424" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"></path></svg></div></div>
</div></div>
</section>
<section className="pz" id="pregled"><div className="pzw">
<div className="pzh"><h2 data-rv="mask-up">Imej <em>popoln pregled</em> nad svojimi zaposlenimi.</h2>
<p data-rv="rise" style={{ "--d": "90ms" }}>Spremljaj njihov delovni čas in zaslužek, ter organiziraj delo brez odvečne komunikacije.</p></div>
<div className="pzl pzbeam"></div><div className="pzl pzgl1"></div><div className="pzl pzgl2"></div>
<div className="pzg">
<div data-rv="slide-l" style={{ "--d": "70ms" }} className="pzc pzc1 pj-hover-card"><div className="pzt"><h3>Delovni čas in zaslužek</h3><span>Ta mesec</span></div>
<div className="pzr" style={{ "--i": "0" }}><span className="pzi">A</span><div className="pzn"><b>Ana</b><i style={{ "--w": "95" }}></i></div><span>160 h</span><strong>1.920 €</strong></div><div className="pzr" style={{ "--i": "1" }}><span className="pzi">L</span><div className="pzn"><b>Luka</b><i style={{ "--w": "90" }}></i></div><span>152 h</span><strong>1.824 €</strong></div><div className="pzr" style={{ "--i": "2" }}><span className="pzi">M</span><div className="pzn"><b>Maja</b><i style={{ "--w": "95" }}></i></div><span>160 h</span><strong>1.920 €</strong></div><div className="pzr" style={{ "--i": "3" }}><span className="pzi">T</span><div className="pzn"><b>Tim</b><i style={{ "--w": "100" }}></i></div><span>168 h</span><strong>2.016 €</strong></div><div className="pzr" style={{ "--i": "4" }}><span className="pzi">N</span><div className="pzn"><b>Nika</b><i style={{ "--w": "71" }}></i></div><span>120 h</span><strong>1.440 €</strong></div>
<div className="pzs"><div><small>Skupaj ur</small><b className="g">760 h</b></div><div><small>Skupaj zaslužek</small><b className="r">9.120 €</b></div></div></div>
<div data-rv="slide-r" style={{ "--d": "150ms" }} className="pzc pzc-cal pj-hover-card"><div className="pzt"><h3>Urnik tedna</h3><span>14.–19. december</span></div>
<div className="pgh"><span></span><span>Pon<em>14</em></span><span>Tor<em>15</em></span><span>Sre<em>16</em></span><span>Čet<em>17</em></span><span>Pet<em>18</em></span><span>Sob<em>19</em></span></div>
<div className="pgr" style={{ "--r": "0" }}><div><u>A</u><b>Ana</b></div><i className="sa">8–16</i><i className="sa">8–16</i><i></i><i className="sa">8–16</i><i className="sa">8–16</i><i></i></div><div className="pgr" style={{ "--r": "1" }}><div><u>L</u><b>Luka</b></div><i className="sb">12–20</i><i className="sb">12–20</i><i className="sb">12–20</i><i></i><i className="sb">12–20</i><i className="sc">10–18</i></div><div className="pgr" style={{ "--r": "2" }}><div><u>M</u><b>Maja</b></div><i></i><i className="sa">8–16</i><i className="sa">8–16</i><i className="sa">8–16</i><i></i><i className="sc">10–18</i></div><div className="pgr" style={{ "--r": "3" }}><div><u>T</u><b>Tim</b></div><i className="sa">8–16</i><i></i><i className="sb">12–20</i><i className="sb">12–20</i><i className="sb">12–20</i><i></i></div><div className="pgr" style={{ "--r": "4" }}><div><u>N</u><b>Nika</b></div><i className="sb">12–20</i><i className="sb">12–20</i><i></i><i className="sa">8–16</i><i></i><i></i></div></div>
</div>
<div className="pzf" style={{ position: "relative", zIndex: "1", marginTop: "72px" }}>
<div data-rv="rise" style={{ "--d": "60ms" }}><h3>Delovni čas</h3><p>Ure vsakega zaposlenega so pregledno na enem mestu.</p></div>
<div data-rv="rise" style={{ "--d": "150ms" }}><h3>Zaslužek</h3><p>Zaslužek ekipe vidiš ob delovnem času, brez ročnega seštevanja.</p></div>
<div data-rv="rise" style={{ "--d": "240ms" }}><h3>Organizacija dela</h3><p>Urnik je skupen, zato ni treba spraševati, kdo dela kdaj.</p></div>
</div></div></section>
<section className="pq" id="poslovanje"><div className="pzl pqg1"></div><div className="pzl pqg2"></div>
<div className="pqw">
<div className="pqt"><h2 data-rv="mask-up"><span style={{ fontSize: "clamp(28px, 3.4vw, 46px)", letterSpacing: "-0.035em" }}>Enostavno<br /></span><em>poslovanje</em><br /></h2>
<p data-rv="rise" style={{ "--d": "90ms" }}>Vsak trenutek veš, koliko te stane delovna sila, <b>avtomatsko</b>, s tem ko vaši zaposleni beležijo delovne ure. Zato lahko delo bolje prilagajaš različnim obdobjem poslovanja.</p>
<p data-rv="blur-quote" style={{ "--d": "170ms" }} className="pqh">Namesto da se ukvarjaš z nepotrebno birokracijo, se lahko posvetiš bolj pomembnim odločitvam za uspešno poslovanje.</p>
<a data-rv="pill-pop" style={{ "--d": "260ms" }} href="mailto:info@finance4p.com" className="dl pqcta">Koliko vas stanejo zaposleni?<span className="ar"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
<div className="pqv">
<div data-rv="slide-r" style={{ "--d": "90ms" }} className="pzc pqc pj-hover-card"><div className="pzt"><h3>Strošek dela</h3><span>Po mesecih</span></div>
<b className="pqbig">9.120 €</b><span className="pqsub">december</span>
<div className="pqch"><div className="pqb" style={{ "--v": "61", "--bi": "0" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "58", "--bi": "1" }}><i></i><span>F</span></div><div className="pqb" style={{ "--v": "65", "--bi": "2" }}><i></i><span>M</span></div><div className="pqb" style={{ "--v": "70", "--bi": "3" }}><i></i><span>A</span></div><div className="pqb" style={{ "--v": "77", "--bi": "4" }}><i></i><span>M</span></div><div className="pqb" style={{ "--v": "89", "--bi": "5" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "95", "--bi": "6" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "92", "--bi": "7" }}><i></i><span>A</span></div><div className="pqb" style={{ "--v": "79", "--bi": "8" }}><i></i><span>S</span></div><div className="pqb" style={{ "--v": "72", "--bi": "9" }}><i></i><span>O</span></div><div className="pqb" style={{ "--v": "69", "--bi": "10" }}><i></i><span>N</span></div><div className="pqb on" style={{ "--v": "75", "--bi": "11" }}><i></i><span>D</span></div></div></div>
<div data-rv="card-up" style={{ "--d": "280ms" }} className="pzc pqe pj-hover-card"><div className="pqf"><span className="pqdoc"></span><div><b>Delovne ure zaposlenih</b><small>december · 5 zaposlenih · 760 h</small></div></div>
<div className="pqx"><span className="pqbtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A1424" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"></path></svg>Izvozi</span><span className="pqok"><i></i>Pripravljeno za računovodstvo</span></div></div>
</div></div></section>
<section className="ur" id="urnik"><div className="pzl urg1"></div><div className="pzl urg2"></div>
<div className="urw">
<div className="urt"><h2 data-rv="mask-up">Urnik za <em>zaposlene</em></h2>
<p data-rv="rise" style={{ "--d": "90ms" }}>Kreirate ga enostavno <b>v nekaj minutah</b>, zaposleni pa ga <b>avtomatsko vidijo</b> v svoji aplikaciji.</p>
<ul className="url">
<li data-rv="list-row" style={{ "--d": "140ms" }}><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Nič več »Kdo dela jutri?«</b><span>Vsak zaposleni sam vidi svoje izmene v aplikaciji.</span></div></li>
<li data-rv="list-row" style={{ "--d": "230ms" }}><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Brez urnikov v zvezkih in sporočilih</b><span>Urnik je na enem mestu, zato ga ni treba pošiljati po kanalih.</span></div></li>
<li data-rv="list-row" style={{ "--d": "320ms" }}><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Urnik je vedno pravočasno narejen</b><span>Za naslednji teden ga sestaviš v nekaj minutah.</span></div></li>
</ul></div>
<div className="uv">
<div data-rv="slide-l" style={{ "--d": "70ms" }} className="pzc ub pj-hover-card"><div className="pzt"><h3>Naslednji teden · pon, 21. 12.</h3></div>
<div className="ush"><h4>Jutranja izmena<small>8–16</small></h4><div className="uch"><span style={{ "--ci": "0" }}><u>A</u>Ana</span><span style={{ "--ci": "1" }}><u>T</u>Tim</span><span className="ad" style={{ "--ci": "2" }}>+ Dodaj</span></div></div>
<div className="ush m"><h4>Popoldanska izmena<small>12–20</small></h4><div className="uch"><span style={{ "--ci": "3" }}><u>L</u>Luka</span><span style={{ "--ci": "4" }}><u>N</u>Nika</span><span className="ad" style={{ "--ci": "5" }}>+ Dodaj</span></div></div>
<div className="ush"><h4>Prosto<small></small></h4><div className="uch"><span className="fr" style={{ "--ci": "6" }}><u>M</u>Maja</span></div></div></div>
<div data-rv="phone-3d" style={{ "--d": "200ms" }} className="uph-rv">
<div className="uph"><i className="ubtn" style={{ left: "-3px", top: "104px", height: "26px" }}></i><i className="ubtn" style={{ left: "-3px", top: "156px", height: "48px" }}></i><i className="ubtn" style={{ left: "-3px", top: "214px", height: "48px" }}></i><i className="ubtn r" style={{ top: "184px", height: "78px" }}></i>
<div className="uti"><div className="ubz"><div className="uscr"><span className="uis"></span>
<div className="usb" style={{ top: "-3px", position: "absolute", flexDirection: "row", gap: "20px", paddingTop: "2px", paddingBottom: "2px", paddingRight: "24px" }}><span>9:41</span><div data-locked="true"><svg width="18" height="12" viewBox="0 0 18 12" fill="#fff"><rect x="0" y="8" width="3" height="4" rx=".8"></rect><rect x="5" y="5.5" width="3" height="6.5" rx=".8"></rect><rect x="10" y="3" width="3" height="9" rx=".8"></rect><rect x="15" y="0" width="3" height="12" rx=".8"></rect></svg><svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4.2a10 10 0 0 1 14 0M4 7a6.4 6.4 0 0 1 9 0"></path><circle cx="8.5" cy="10" r="1.3" fill="#fff" stroke="none"></circle></svg><span className="ubat"></span></div></div>
<div className="uph1"><div><small>Dober dan, Ana</small><h5>Moj urnik</h5></div><u>A</u></div>
<div className="unx"><small>Naslednja izmena</small><b>8:00–16:00</b><span>Ponedeljek, 21. december</span></div>
<div className="udy"><div style={{ "--di": "0" }}><span>Pon</span><em>8–16</em></div><div style={{ "--di": "1" }}><span>Tor</span><em>8–16</em></div><div className="fr" style={{ "--di": "2" }}><span>Sre</span><em>Prosto</em></div><div style={{ "--di": "3" }}><span>Čet</span><em>8–16</em></div><div style={{ "--di": "4" }}><span>Pet</span><em>8–16</em></div></div>
<div className="utb"><div className="on"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M8 3v4M16 3v4M3.5 10h17"></path></svg>Urnik</div><div className=""><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path></svg>Ure</div><div className=""><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8.5" r="3.7"></circle><path d="M4.8 20c.8-3.6 3.5-5.4 7.2-5.4s6.4 1.8 7.2 5.4"></path></svg>Profil</div></div>
<span className="uhi"></span><span className="ugl"></span></div></div></div></div>
</div>
</div></div></section>
<section className="vm" id="prilagoditev"><div className="pzl vmg1"></div><div className="pzl vmg2"></div>
<div className="vmh"><h2 data-rv="mask-up"><span>Vmesnik, prilagojen</span><span><em>tvojemu podjetju.</em></span></h2>
<p data-rv="rise" style={{ "--d": "90ms" }}>Povej nam, kako deluje tvoje podjetje. Dashboard prilagodimo tvojim potrebam.</p></div>
<div className="vmw">
<input className="vrd" type="radio" name="vt" id="vt1" defaultChecked aria-label="Gostinstvo" /><input className="vrd" type="radio" name="vt" id="vt2" aria-label="Salon in storitve" /><input className="vrd" type="radio" name="vt" id="vt3" aria-label="Trgovina" />
<div className="vtabs"><label data-rv="slide-l" style={{ "--d": "60ms" }} className="vtb vtb1" htmlFor="vt1"><b>Gostinstvo</b><small>Ure po oddelkih</small></label><label data-rv="slide-l" style={{ "--d": "140ms" }} className="vtb vtb2" htmlFor="vt2"><b>Salon in storitve</b><small>Ure po storitvah</small></label><label data-rv="slide-l" style={{ "--d": "220ms" }} className="vtb vtb3" htmlFor="vt3"><b>Trgovina</b><small>Ure po poslovalnicah</small></label></div>
<div data-rv="slide-r" style={{ "--d": "150ms" }} className="vpns"><div className="pzc vp vp1 pj-hover-card"><div className="vph"><div className="vpt">Gostinstvo</div><div className="vpv">Pogled: oddelki</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">1.240 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">14.880 €</div></div><div><div className="vsk">Oddelki</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po oddelkih</div><div className="vrw"><div className="vrn">Kuhinja</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">520 h</div></div><div className="vrw"><div className="vrn">Strežba</div><div className="vrt"><div className="vrb" style={{ "--w": "92.3", "--i": "1" }}></div></div><div className="vrh">480 h</div></div><div className="vrw"><div className="vrn">Bar</div><div className="vrt"><div className="vrb" style={{ "--w": "46.2", "--i": "2" }}></div></div><div className="vrh">240 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Oddelki</i><i>Izmene</i><i>Strošek po oddelku</i></div></div><div className="pzc vp vp2 pj-hover-card"><div className="vph"><div className="vpt">Salon in storitve</div><div className="vpv">Pogled: storitve</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">620 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">8.060 €</div></div><div><div className="vsk">Storitve</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po storitvah</div><div className="vrw"><div className="vrn">Striženje</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">260 h</div></div><div className="vrw"><div className="vrn">Barvanje</div><div className="vrt"><div className="vrb" style={{ "--w": "84.6", "--i": "1" }}></div></div><div className="vrh">220 h</div></div><div className="vrw"><div className="vrn">Nega</div><div className="vrt"><div className="vrb" style={{ "--w": "53.8", "--i": "2" }}></div></div><div className="vrh">140 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Storitve</i><i>Termini</i><i>Strošek po storitvi</i></div></div><div className="pzc vp vp3 pj-hover-card"><div className="vph"><div className="vpt">Trgovina</div><div className="vpv">Pogled: poslovalnice</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">1.800 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">19.800 €</div></div><div><div className="vsk">Poslovalnice</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po poslovalnicah</div><div className="vrw"><div className="vrn">Center</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">720 h</div></div><div className="vrw"><div className="vrn">Vič</div><div className="vrt"><div className="vrb" style={{ "--w": "88.9", "--i": "1" }}></div></div><div className="vrh">640 h</div></div><div className="vrw"><div className="vrn">Šiška</div><div className="vrt"><div className="vrb" style={{ "--w": "61.1", "--i": "2" }}></div></div><div className="vrh">440 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Poslovalnice</i><i>Izmene</i><i>Strošek po poslovalnici</i></div></div></div></div>
<div className="vcta"><a data-rv="pill-pop" style={{ "--d": "180ms" }} href="mailto:info@finance4p.com" className="dl">Povej nam, kaj potrebuješ<span className="ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
</section>
<footer className="pj-ft" style={{ position: "relative" }}><div style={{ position: "absolute", left: "50%", top: "-160px", width: "900px", height: "360px", marginLeft: "-450px", background: "radial-gradient(closest-side,rgba(95,160,220,.12),rgba(5,10,20,0))", pointerEvents: "none" }} />
<div style={{ position: "relative", maxWidth: "1020px", margin: "0 auto", padding: "60px 28px 0" }} className="pj-ftw"><div className="pj-ftg" style={{ display: "flex", flexWrap: "wrap", gap: "36px 40px" }}><div data-rv="rise" style={{ "--d": "0ms", flex: "1.7 1 240px", maxWidth: "320px" }}><a href="#vrh" style={{ display: "inline-flex" }}><img src={logoImg} alt="Finance 4P" style={{ height: "32px" }} />
</a>
<p style={{ margin: "14px 0 0", fontSize: "14.5px", lineHeight: "1.6", fontWeight: "500", color: "rgba(255,255,255,.66)" }}>Delovni čas in osebne finance na enem mestu.</p>
</div>
<div data-rv="rise" style={{ "--d": "130ms", flex: "1 1 190px" }}><h4>Pravno</h4>
<div className="pj-lg"><Link to="/pogojiposlovanja">Pogoji poslovanja</Link>
<Link to="/politikazasebnosti">Politika zasebnosti</Link>
</div>
</div>
<div data-rv="rise" style={{ "--d": "190ms", flex: "1 1 190px" }}><h4>Kontakt</h4>
<div className="pj-lg"><a href="mailto:info@finance4p.com">info@finance4p.com</a>
<a href="tel:070736947">070 736 947</a>
</div>
</div>
<div data-rv="rise" style={{ "--d": "250ms", flex: "1 1 150px" }}><h4>Prenesi</h4>
<div className="pj-lg"><a href="https://apps.apple.com/si/app/finance-4p/id6762084663">App Store</a>
<a href="https://play.google.com/store/apps/details?id=com.finance4p.app&hl=en">Google Play</a>
</div>
</div>
</div>
<div data-rv="rise" style={{ "--d": "160ms", marginTop: "48px", borderTop: "1px solid rgba(214,234,255,.12)", padding: "20px 0", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "12px 24px", fontSize: "13.5px", fontWeight: "500", color: "rgba(255,255,255,.55)" }} className="pj-ftb"><span>© {new Date().getFullYear()} Finance 4P. Vse pravice pridržane.</span>
<span style={{ fontFamily: "'Instrument Serif',Georgia,serif", fontStyle: "italic", fontSize: "17px", color: "rgba(214,234,255,.7)" }}>Tvoj čas. Tvoj denar.</span>
</div>
</div>
</footer>
</div>
  );
}
