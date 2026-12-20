import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { startCompare } from './compare';
import logoImg from '../assets/logo_full_v2.png';
import './podjetja.css';

// Za podjetja: nova stran (prenesena iz Claude platna). Hero z drsnikom
// »brez / z Finance 4P« in sekcije: pregled zaposlenih, poslovanje, urnik
// in vmesnik, prilagojen podjetju. Vsi selektorji so omejeni na .pj.
export default function Podjetja() {
  useEffect(() => startCompare(document), []);
  useEffect(() => {
    const prev = document.title;
    document.title = 'Za podjetja | Finance 4P';
    return () => { document.title = prev; };
  }, []);
  return (
<div id="vrh" className="pj" style={{ width: "100%", overflowX: "clip", background: "#050A14" }}>
<section style={{ position: "relative" }}>
<div style={{ position: "absolute", inset: "0", pointerEvents: "none", background: "linear-gradient(90deg,rgba(4,9,18,0) 52%,rgba(4,9,18,.85) 100%),linear-gradient(180deg,rgba(6,12,24,0) 38%,#050A14 96%),radial-gradient(1500px 900px at 30% 4%,rgba(120,172,222,.50),rgba(10,20,36,0) 68%),radial-gradient(1000px 650px at 58% 34%,rgba(78,134,181,.30),rgba(10,20,36,0) 72%),#0D1B30" }}></div>
<div style={{ position: "absolute", inset: "0", pointerEvents: "none", backgroundImage: "linear-gradient(rgba(214,234,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(214,234,255,.06) 1px,transparent 1px)", backgroundSize: "64px 64px", WebkitMaskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)", maskImage: "radial-gradient(ellipse 75% 65% at 33% 28%,#000 15%,transparent 78%)" }}></div>
<header style={{ position: "relative", maxWidth: "1280px", margin: "0 auto", padding: "24px 24px 0" }}>
<div className="glass" style={{ background: "rgba(8,20,38,.45)", borderRadius: "999px", padding: "12px 12px 12px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px" }}>
<Link to="/" style={{ display: "flex" }} aria-label="Domov"><img src={logoImg} alt="Finance 4P" style={{ height: "40px" }} /></Link>
<nav className="navl" style={{ display: "flex", gap: "40px", fontSize: "16px", fontWeight: "600", color: "rgba(255,255,255,.9)" }}><Link to="/">Domov</Link><a href="#vrh">Za podjetja</a><a href="/o-nas">O nas</a></nav>
<a href="#odpri" className="dl">Odpri dashboard<span className="ar"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a>
</div>
</header>
<div className="tx" style={{ position: "relative", maxWidth: "1240px", margin: "0 auto", padding: "100px 24px 0", textAlign: "center" }}>
<h1 className="hh"><span className="a">Tvoje podjetje.&nbsp;</span><span className="b"><em>Pod nadzorom.</em></span></h1>
<p className="sub" style={{ margin: "26px auto 0", fontSize: "clamp(18px,2vw,24px)", lineHeight: "1.45", fontWeight: "500", color: "rgba(255,255,255,.82)", maxWidth: "640px" }}>Urnik, delovne ure in stroški ekipe na enem mestu.</p>
<div id="odpri" style={{ display: "flex", justifyContent: "center", marginTop: "28px" }}><a href="/dashboard" className="dl">Odpri dashboard<span className="ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
</div>
<div className="pn"><div className="cmpS" id="cmpS">
<div className="kd"><div className="ks"><div><div className="kk">Ekipa</div><div className="kvv">5</div></div><div><div className="kk">Ure meseca</div><div className="kvv g">760 h</div></div><div><div className="kk">Strošek dela</div><div className="kvv r">9.120 €</div></div></div>
<div className="krs"><div className="kr" style={{ "--i": "0" }}><span className="ka">A</span><span className="kn">Ana</span><div className="kt"><div className="kb" style={{ "--w": "95.2" }}></div></div><span className="kv">160 h</span></div><div className="kr" style={{ "--i": "1" }}><span className="ka">L</span><span className="kn">Luka</span><div className="kt"><div className="kb" style={{ "--w": "90.5" }}></div></div><span className="kv">152 h</span></div><div className="kr" style={{ "--i": "2" }}><span className="ka">M</span><span className="kn">Maja</span><div className="kt"><div className="kb" style={{ "--w": "95.2" }}></div></div><span className="kv">160 h</span></div><div className="kr" style={{ "--i": "3" }}><span className="ka">T</span><span className="kn">Tim</span><div className="kt"><div className="kb" style={{ "--w": "100" }}></div></div><span className="kv">168 h</span></div><div className="kr" style={{ "--i": "4" }}><span className="ka">N</span><span className="kn">Nika</span><div className="kt"><div className="kb" style={{ "--w": "71.4" }}></div></div><span className="kv">120 h</span></div></div><div className="lab lr2"><i style={{ background: "#9BF0B2" }}></i>Z Finance 4P</div></div>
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
<div className="pzh"><h2>Imej <em>popoln pregled</em> nad svojimi zaposlenimi.</h2>
<p>Spremljaj njihov delovni čas in zaslužek, ter organiziraj delo brez odvečne komunikacije.</p></div>
<div className="pzl pzbeam"></div><div className="pzl pzgl1"></div><div className="pzl pzgl2"></div>
<div className="pzg">
<div className="pzc pzc1"><div className="pzt"><h3>Delovni čas in zaslužek</h3><span>Ta mesec</span></div>
<div className="pzr"><span className="pzi">A</span><div className="pzn"><b>Ana</b><i style={{ "--w": "95" }}></i></div><span>160 h</span><strong>1.920 €</strong></div><div className="pzr"><span className="pzi">L</span><div className="pzn"><b>Luka</b><i style={{ "--w": "90" }}></i></div><span>152 h</span><strong>1.824 €</strong></div><div className="pzr"><span className="pzi">M</span><div className="pzn"><b>Maja</b><i style={{ "--w": "95" }}></i></div><span>160 h</span><strong>1.920 €</strong></div><div className="pzr"><span className="pzi">T</span><div className="pzn"><b>Tim</b><i style={{ "--w": "100" }}></i></div><span>168 h</span><strong>2.016 €</strong></div><div className="pzr"><span className="pzi">N</span><div className="pzn"><b>Nika</b><i style={{ "--w": "71" }}></i></div><span>120 h</span><strong>1.440 €</strong></div>
<div className="pzs"><div><small>Skupaj ur</small><b className="g">760 h</b></div><div><small>Skupaj zaslužek</small><b className="r">9.120 €</b></div></div></div>
<div className="pzc"><div className="pzt"><h3>Urnik tedna</h3><span>14.–19. december</span></div>
<div className="pgh"><span></span><span>Pon<em>14</em></span><span>Tor<em>15</em></span><span>Sre<em>16</em></span><span>Čet<em>17</em></span><span>Pet<em>18</em></span><span>Sob<em>19</em></span></div>
<div className="pgr"><div><u>A</u><b>Ana</b></div><i className="sa">8–16</i><i className="sa">8–16</i><i></i><i className="sa">8–16</i><i className="sa">8–16</i><i></i></div><div className="pgr"><div><u>L</u><b>Luka</b></div><i className="sb">12–20</i><i className="sb">12–20</i><i className="sb">12–20</i><i></i><i className="sb">12–20</i><i className="sc">10–18</i></div><div className="pgr"><div><u>M</u><b>Maja</b></div><i></i><i className="sa">8–16</i><i className="sa">8–16</i><i className="sa">8–16</i><i></i><i className="sc">10–18</i></div><div className="pgr"><div><u>T</u><b>Tim</b></div><i className="sa">8–16</i><i></i><i className="sb">12–20</i><i className="sb">12–20</i><i className="sb">12–20</i><i></i></div><div className="pgr"><div><u>N</u><b>Nika</b></div><i className="sb">12–20</i><i className="sb">12–20</i><i></i><i className="sa">8–16</i><i></i><i></i></div></div>
</div>
<div className="pzf" style={{ position: "relative", zIndex: "1", marginTop: "100px" }}>
<div><h3>Delovni čas</h3><p>Ure vsakega zaposlenega so pregledno na enem mestu.</p></div>
<div><h3>Zaslužek</h3><p>Zaslužek ekipe vidiš ob delovnem času, brez ročnega seštevanja.</p></div>
<div><h3>Organizacija dela</h3><p>Urnik je skupen, zato ni treba spraševati, kdo dela kdaj.</p></div>
</div></div></section>
<section className="pq" id="poslovanje"><div className="pzl pqg1"></div><div className="pzl pqg2"></div>
<div className="pqw">
<div className="pqt"><h2><span style={{ fontSize: "clamp(28px, 3.5vw, 50px)", letterSpacing: "-0.035em" }}>Enostavno<br /></span><em>poslovanje</em><br /></h2>
<p>Vsak trenutek veš, koliko te stane delovna sila, <b>avtomatsko</b>, s tem ko vaši zaposleni beležijo delovne ure. Zato lahko delo bolje prilagajaš različnim obdobjem poslovanja.</p>
<p className="pqh">Namesto da se ukvarjaš z nepotrebno birokracijo, se lahko posvetiš bolj pomembnim odločitvam za uspešno poslovanje.</p>
<a href="mailto:info@finance4p.com" className="dl pqcta">Koliko vas stanejo zaposleni?<span className="ar"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
<div className="pqv">
<div className="pzc pqc"><div className="pzt"><h3>Strošek dela</h3><span>Po mesecih</span></div>
<b className="pqbig">9.120 €</b><span className="pqsub">december</span>
<div className="pqch"><div className="pqb" style={{ "--v": "61" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "58" }}><i></i><span>F</span></div><div className="pqb" style={{ "--v": "65" }}><i></i><span>M</span></div><div className="pqb" style={{ "--v": "70" }}><i></i><span>A</span></div><div className="pqb" style={{ "--v": "77" }}><i></i><span>M</span></div><div className="pqb" style={{ "--v": "89" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "95" }}><i></i><span>J</span></div><div className="pqb" style={{ "--v": "92" }}><i></i><span>A</span></div><div className="pqb" style={{ "--v": "79" }}><i></i><span>S</span></div><div className="pqb" style={{ "--v": "72" }}><i></i><span>O</span></div><div className="pqb" style={{ "--v": "69" }}><i></i><span>N</span></div><div className="pqb on" style={{ "--v": "75" }}><i></i><span>D</span></div></div></div>
<div className="pzc pqe"><div className="pqf"><span className="pqdoc"></span><div><b>Delovne ure zaposlenih</b><small>december · 5 zaposlenih · 760 h</small></div></div>
<div className="pqx"><span className="pqbtn"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0A1424" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"></path></svg>Izvozi</span><span className="pqok"><i></i>Pripravljeno za računovodstvo</span></div></div>
</div></div></section>
<section className="ur" id="urnik"><div className="pzl urg1"></div><div className="pzl urg2"></div>
<div className="urw">
<div className="urt"><h2>Urnik za <em>zaposlene</em></h2>
<p>Kreirate ga enostavno <b>v nekaj minutah</b>, zaposleni pa ga <b>avtomatsko vidijo</b> v svoji aplikaciji.</p>
<ul className="url">
<li><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Nič več »Kdo dela jutri?«</b><span>Vsak zaposleni sam vidi svoje izmene v aplikaciji.</span></div></li>
<li><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Brez urnikov v zvezkih in sporočilih</b><span>Urnik je na enem mestu, zato ga ni treba pošiljati po kanalih.</span></div></li>
<li><i><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#07101F" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg></i><div><b>Urnik je vedno pravočasno narejen</b><span>Za naslednji teden ga sestaviš v nekaj minutah.</span></div></li>
</ul></div>
<div className="uv">
<div className="pzc ub"><div className="pzt"><h3>Naslednji teden · pon, 21. 12.</h3></div>
<div className="ush"><h4>Jutranja izmena<small>8–16</small></h4><div className="uch"><span><u>A</u>Ana</span><span><u>T</u>Tim</span><span className="ad">+ Dodaj</span></div></div>
<div className="ush m"><h4>Popoldanska izmena<small>12–20</small></h4><div className="uch"><span><u>L</u>Luka</span><span><u>N</u>Nika</span><span className="ad">+ Dodaj</span></div></div>
<div className="ush"><h4>Prosto<small></small></h4><div className="uch"><span className="fr"><u>M</u>Maja</span></div></div></div>
<div className="uph"><i className="ubtn" style={{ left: "-3px", top: "104px", height: "26px" }}></i><i className="ubtn" style={{ left: "-3px", top: "156px", height: "48px" }}></i><i className="ubtn" style={{ left: "-3px", top: "214px", height: "48px" }}></i><i className="ubtn r" style={{ top: "184px", height: "78px" }}></i>
<div className="uti"><div className="ubz"><div className="uscr"><span className="uis"></span>
<div className="usb" style={{ top: "-3px", position: "absolute", flexDirection: "row", gap: "20px", paddingTop: "2px", paddingBottom: "2px", paddingRight: "24px" }}><span>9:41</span><div data-locked="true"><svg width="18" height="12" viewBox="0 0 18 12" fill="#fff"><rect x="0" y="8" width="3" height="4" rx=".8"></rect><rect x="5" y="5.5" width="3" height="6.5" rx=".8"></rect><rect x="10" y="3" width="3" height="9" rx=".8"></rect><rect x="15" y="0" width="3" height="12" rx=".8"></rect></svg><svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4.2a10 10 0 0 1 14 0M4 7a6.4 6.4 0 0 1 9 0"></path><circle cx="8.5" cy="10" r="1.3" fill="#fff" stroke="none"></circle></svg><span className="ubat"></span></div></div>
<div className="uph1"><div><small>Dober dan, Ana</small><h5>Moj urnik</h5></div><u>A</u></div>
<div className="unx"><small>Naslednja izmena</small><b>8:00–16:00</b><span>Ponedeljek, 21. december</span></div>
<div className="udy"><div><span>Pon</span><em>8–16</em></div><div><span>Tor</span><em>8–16</em></div><div className="fr"><span>Sre</span><em>Prosto</em></div><div><span>Čet</span><em>8–16</em></div><div><span>Pet</span><em>8–16</em></div></div>
<div className="utb"><div className="on"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"></rect><path d="M8 3v4M16 3v4M3.5 10h17"></path></svg>Urnik</div><div className=""><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8.5"></circle><path d="M12 7.5V12l3 2"></path></svg>Ure</div><div className=""><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8.5" r="3.7"></circle><path d="M4.8 20c.8-3.6 3.5-5.4 7.2-5.4s6.4 1.8 7.2 5.4"></path></svg>Profil</div></div>
<span className="uhi"></span><span className="ugl"></span></div></div></div></div>
</div></div></section>
<section className="vm" id="prilagoditev"><div className="pzl vmg1"></div><div className="pzl vmg2"></div>
<div className="vmh"><h2><span>Vmesnik, prilagojen</span><span><em>tvojemu podjetju.</em></span></h2>
<p>Povej nam, kako deluje tvoje podjetje. Dashboard prilagodimo tvojim potrebam.</p></div>
<div className="vmw">
<input className="vrd" type="radio" name="vt" id="vt1" defaultChecked aria-label="Gostinstvo" /><input className="vrd" type="radio" name="vt" id="vt2" aria-label="Salon in storitve" /><input className="vrd" type="radio" name="vt" id="vt3" aria-label="Trgovina" />
<div className="vtabs"><label className="vtb vtb1" htmlFor="vt1"><b>Gostinstvo</b><small>Ure po oddelkih</small></label><label className="vtb vtb2" htmlFor="vt2"><b>Salon in storitve</b><small>Ure po storitvah</small></label><label className="vtb vtb3" htmlFor="vt3"><b>Trgovina</b><small>Ure po poslovalnicah</small></label></div>
<div className="vpns"><div className="pzc vp vp1"><div className="vph"><div className="vpt">Gostinstvo</div><div className="vpv">Pogled: oddelki</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">1.240 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">14.880 €</div></div><div><div className="vsk">Oddelki</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po oddelkih</div><div className="vrw"><div className="vrn">Kuhinja</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">520 h</div></div><div className="vrw"><div className="vrn">Strežba</div><div className="vrt"><div className="vrb" style={{ "--w": "92.3", "--i": "1" }}></div></div><div className="vrh">480 h</div></div><div className="vrw"><div className="vrn">Bar</div><div className="vrt"><div className="vrb" style={{ "--w": "46.2", "--i": "2" }}></div></div><div className="vrh">240 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Oddelki</i><i>Izmene</i><i>Strošek po oddelku</i></div></div><div className="pzc vp vp2"><div className="vph"><div className="vpt">Salon in storitve</div><div className="vpv">Pogled: storitve</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">620 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">8.060 €</div></div><div><div className="vsk">Storitve</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po storitvah</div><div className="vrw"><div className="vrn">Striženje</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">260 h</div></div><div className="vrw"><div className="vrn">Barvanje</div><div className="vrt"><div className="vrb" style={{ "--w": "84.6", "--i": "1" }}></div></div><div className="vrh">220 h</div></div><div className="vrw"><div className="vrn">Nega</div><div className="vrt"><div className="vrb" style={{ "--w": "53.8", "--i": "2" }}></div></div><div className="vrh">140 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Storitve</i><i>Termini</i><i>Strošek po storitvi</i></div></div><div className="pzc vp vp3"><div className="vph"><div className="vpt">Trgovina</div><div className="vpv">Pogled: poslovalnice</div></div><div className="vps"><div><div className="vsk">Ure meseca</div><div className="vsv g">1.800 h</div></div><div><div className="vsk">Strošek dela</div><div className="vsv r">19.800 €</div></div><div><div className="vsk">Poslovalnice</div><div className="vsv b">3</div></div></div><div className="vlh">Ure po poslovalnicah</div><div className="vrw"><div className="vrn">Center</div><div className="vrt"><div className="vrb" style={{ "--w": "100", "--i": "0" }}></div></div><div className="vrh">720 h</div></div><div className="vrw"><div className="vrn">Vič</div><div className="vrt"><div className="vrb" style={{ "--w": "88.9", "--i": "1" }}></div></div><div className="vrh">640 h</div></div><div className="vrw"><div className="vrn">Šiška</div><div className="vrt"><div className="vrb" style={{ "--w": "61.1", "--i": "2" }}></div></div><div className="vrh">440 h</div></div><div className="vchs"><span>Prilagojeno:</span><i>Poslovalnice</i><i>Izmene</i><i>Strošek po poslovalnici</i></div></div></div></div>
<div className="vcta"><a href="mailto:info@finance4p.com" className="dl">Povej nam, kaj potrebuješ<span className="ar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"></path></svg></span></a></div>
</section>
</div>
  );
}
