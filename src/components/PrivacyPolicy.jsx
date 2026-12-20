import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Calendar, Globe, ChevronRight } from 'lucide-react';
import logoImg from '../assets/logo_full_v2.png';

const PrivacyPolicy = () => {
  const navigate = useNavigate();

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
    <div id="vrh" className="legal-page-wrapper">
      <div className="legal-bg-glow" aria-hidden="true" />
      <div className="legal-bg-grid" aria-hidden="true" />

      <header className="legal-site-hdr">
        <div className="legal-site-hdr-pill">
          <Link to="/" aria-label="Domov" style={{ display: 'flex' }}>
            <img src={logoImg} alt="Finance 4P" style={{ height: '32px' }} />
          </Link>
          <button onClick={() => navigate('/')} className="legal-hdr-btn">
            Nazaj domov
            <span className="legal-hdr-ar">
              <ArrowLeft size={14} strokeWidth={2.5} />
            </span>
          </button>
        </div>
      </header>

      <main className="legal-main-container">
        <div className="legal-top-nav">
          <button onClick={() => navigate('/')} className="legal-back-btn">
            <ArrowLeft size={18} />
            <span>Nazaj na začetno stran</span>
          </button>
          <div className="legal-breadcrumb">
            <Link to="/">Domov</Link>
            <ChevronRight size={14} />
            <span>Politika zasebnosti</span>
          </div>
        </div>

        <header className="legal-header">
          <div className="legal-badge">
            <ShieldCheck size={16} />
            <span>Pravni dokument • Finance 4P</span>
          </div>
          <h1 className="legal-title">Politika zasebnosti</h1>
          <p className="legal-subtitle">Aplikacija Finance 4P • finance4p.com • 4P dashboard</p>

          <div className="legal-meta-tags">
            <div className="legal-meta-item">
              <Calendar size={16} />
              <span>Datum zadnje posodobitve: <strong>1. december 2026</strong></span>
            </div>
            <div className="legal-meta-item">
              <Globe size={16} />
              <span>Veljavno pravo: <strong>Republika Slovenija, Evropska unija</strong></span>
            </div>
          </div>
        </header>

        <div className="legal-divider" />

        <article className="legal-content">
        <h2 className="legal-h2">Dobrodošli pri Finance 4P.</h2>
        <p className="legal-p">Vaša pravica do zasebnosti in digitalne varnosti je zelo pomembna. Ta Politika zasebnosti opisuje, katere osebne podatke zbiramo, zakaj jih zbiramo, kako jih varujemo in katere pravice imate v zvezi z njimi. Preberite jo pozorno, s tem boste natanko vedeli, kako ravnamo z vašimi podatki.</p>
        <p className="legal-p">Ta dokument velja za vse digitalne platforme in produkte Finance 4P:</p>
        <ul className="legal-list">
          <li>spletna stran <a href="https://finance4p.com" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com</a>,</li>
          <li>mobilna aplikacija Finance 4P (iOS in Android),</li>
          <li>spletna platforma 4P Dashboard (<a href="https://finance4p.com/dashboard" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com/dashboard</a>).</li>
        </ul>
        <p className="legal-p">Če se s to Politiko zasebnosti v celoti ne strinjate, vas prosimo, da ne uporabljate nobene od naših digitalnih storitev.</p>
        <p className="legal-p">Za vprašanja o zasebnosti nas kadar koli kontaktirajte na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>. Na vašo zahtevo bomo odgovorili v 30 dneh.</p>
        <h3 className="legal-h3">Kratek pregled storitev</h3>
        <h3 className="legal-h3">Aplikacija Finance 4P</h3>
        <p className="legal-p">Finance 4P je osebno finančno orodje in evidenca delovnega časa za posameznike. Omogoča sledenje prihodkom in odhodkom, beleženje delovnih ur, spremljanje delovnega časa, izračun zaslužka in pregled finančne analitike.</p>
        <p className="legal-p"><strong>Ustvarjanje računa:</strong> Za dostop do aplikacije se registrirate prek Google Sign-In, Apple ID ali z e-naslovom in geslom. Ob registraciji prejmemo vaše ime in e-poštni naslov. Te podatke uporabljamo za upravljanje vašega računa, stik z vami, če je to potrebno (npr. varnostna obvestila ali podpora), ter da vas lahko najdejo osebe, ki z vami delijo delovno razmerje (npr. delodajalec prek 4P Dashboarda).</p>
        <h3 className="legal-h3">Finance 4P Dashboard</h3>
        <p className="legal-p">Finance 4P Dashboard je ločen spletni vmesnik, namenjen delodajalcem. Omogoča pregled delovnih ur zaposlenih in izračun obveznosti za izplačilo, na podlagi podatkov, ki jih zaposleni prostovoljno odobri z enkratno dostopno kodo, in podatkov, ki jih delodajalec vnese sam (npr. urnik, ročno dodani zaposleni, naloge, odsotnosti).</p>
        <p className="legal-p"><strong>Ustvarjanje računa:</strong> Delodajalec se registrira neposredno na spletni strani <a href="https://finance4p.com/dashboard" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com/dashboard</a>. Ob registraciji zbiramo ime in priimek ali naziv podjetja ter e-poštni naslov. Te podatke uporabljamo za upravljanje računa, stik v primeru potreb (npr. tehnična podpora ali varnostna obvestila), ter da ga zaposleni lahko identificira, ko mu posreduje dostopno kodo.</p>
        <h3 className="legal-h3">Varstvo otrok</h3>
        <p className="legal-p">Naše storitve so namenjene osebam, <strong>starim 16 let ali več</strong>. Mlajše osebe jih lahko uporabljajo le s predhodno privolitvijo staršev ali zakonitih zastopnikov, zavestno pa ne zbiramo osebnih podatkov oseb, mlajših od 16 let, brez ustrezne privolitve. Če ste starš ali zakoniti skrbnik in ugotovite, da vaš otrok, mlajši od 16 let, uporablja katerikoli produkt Finance 4P brez vaše privolitve, nas prosimo nemudoma kontaktirajte na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>. Račun bomo takoj izbrisali skupaj z vsemi podatki.</p>
        <p className="legal-p">Upravljavec osebnih podatkov (v nadaljevanju: <strong>Upravljavec</strong> ali <strong>Ponudnik</strong>) je:</p>
        <ul className="legal-list">
          <li><strong>Filip Kolle</strong>, fizična oseba, Ljubljana, Slovenija</li>
          <li>E-naslov za zasebnost in uveljavljanje pravic: <strong><a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></strong></li>
          <li>Telefon: +386 70 736 947 (ponedeljek–petek, 10:00–20:00)</li>
        </ul>
        <p className="legal-p">Na vašo zahtevo odgovorimo brez nepotrebnega odlašanja, najkasneje v enem mesecu (30 dneh) od prejema.</p>
        <p className="legal-p">Pri Finance 4P se podatki včasih pretakajo med več osebami (vi, vaš delodajalec, člani skupine). Zato je pomembno vedeti, kdo za kateri del odgovarja:</p>
        <ul className="legal-list">
          <li><strong>Vaš račun, vaši osebni finančni podatki, uporaba aplikacije:</strong> o njih odloča Ponudnik (Filip Kolle), ki je upravljavec.</li>
          <li><strong>Podatki o delu, ki jih z dostopno kodo odobrite delodajalcu:</strong> po prejemu v dashboardu o njih odloča delodajalec za svoje namene (evidenca dela, izplačilo). Do vpogleda smo mi upravljavec (hramba, prenos). Po vpogledu in izvozu je delodajalec samostojni upravljavec.</li>
          <li><strong>Podatki zaposlenih, ki jih delodajalec sam vnese v dashboard</strong> (ročno dodani zaposleni, urnik, naloge, odsotnosti): o njih odloča delodajalec, mi pa smo obdelovalec po njegovih navodilih (razdelek »Delodajalci: vloge in odgovornosti«).</li>
          <li><strong>Vnosi v skupni porabi:</strong> vsak član odloča o svojih vnosih, mi pa smo upravljavec (hramba in prikaz članom skupine).</li>
        </ul>
        <h2 className="legal-h2">KATERE PODATKE ZBIRAMO</h2>
        <h3 className="legal-h3">Račun in prijava</h3>
        <ul className="legal-list">
          <li><strong>Prijava:</strong> prek Google, Apple ali z e-naslovom in geslom. Ob prijavi z Googlom ali Applom prejmemo ime in e-naslov, ki ju delite z nami. Pri prijavi z geslom geslo shranimo le v zgoščeni (hashirani) obliki, ki je ne moremo prebrati.</li>
          <li><strong>Profil:</strong> ime, neobvezen poklicni naziv in neobvezna <strong>profilna slika</strong>. Sliko pred shranitvijo na napravi pomanjšamo in jo hranimo v vašem profilu na naših strežnikih.</li>
          <li><strong>Nastavitve in stanje računa:</strong> npr. tema, način aplikacije, ali ste končali uvodni vodič, katere funkcije imate odklenjene.</li>
        </ul>
        <h3 className="legal-h3">Finančni podatki in delovni čas (osebna evidenca)</h3>
        <p className="legal-p">To so podatki, ki jih sami vnesete ali izberete v aplikaciji: prihodki in odhodki, kategorije in mesečni limiti proračuna, naročnine in fiksni stroški, načrt porabe, sredstva in obveznosti (neto vrednost), stanje denarja in usklajevanja stanja, viri dohodka z urnimi postavkami in plačilnimi dnevi, delovne ure, izmene in urnik, odsotnosti, oznake o izplačilu ter izračuni, ki iz tega izhajajo. Vi odločate, kaj vnesete, in vnosov ne preverjamo. Obdelujemo jih izključno za delovanje aplikacije, ne za oglaševanje in ne za prodajo.</p>
        <h3 className="legal-h3">Tehnični dostop Ponudnika do vaših vnosov</h3>
        <p className="legal-p">Podatki so shranjeni v bazi, ki jo upravlja Ponudnik. Ponudnik ima zato <strong>tehnični dostop</strong> do vnesenih finančnih podatkov, vendar le v obsegu, ki je potreben za delovanje storitve, tehnično podporo, odpravljanje napak, varnost in izpolnjevanje zakonskih obveznosti. Vaših finančnih vnosov ne analiziramo v komercialne namene, jih ne prodajamo in do njih ne dostopamo brez utemeljenega razloga.</p>
        <h3 className="legal-h3">Skupna poraba in nameni porabe</h3>
        <p className="legal-p">Če ustvarite skupino skupne porabe ali se ji pridružite (s povabilom ali kodo), vidijo vsi člani skupine: ime skupine, seznam članov z imeni, vnesene stroške (naslov, znesek, datum, kategorija, kdo je plačal, kako se razdeli) in poravnave med člani. Podobno velja za namene porabe, ki jih delite s kodo. <strong>Vnašajte samo podatke, ki ste jih upravičeni deliti, in ne vpisujte podatkov tretjih oseb brez njihove vednosti.</strong></p>
        <h3 className="legal-h3">Povezava z delodajalcem (dostopna koda)</h3>
        <p className="legal-p">Aplikacija ustvari vašo osebno kodo za povezavo. Ko jo posredujete delodajalcu, ali ko vi vnesete kodo delodajalca, odobrite povezavo in delitev omejenega nabora podatkov. Brez vaše odobritve delodajalec do vaših podatkov ne more dostopati.</p>
        <p className="legal-p"><strong>Kaj delodajalec vidi:</strong></p>
        <ul className="legal-list">
          <li>vaše ime in delovno mesto oziroma sektor, v katerega ste vključeni,</li>
          <li>delovne ure po dnevih, opravljene pri tem delodajalcu, in dogovorjeno urno postavko za ta vir dohodka,</li>
          <li>opombe, ki jih sami vpišete k vnosom delovnega časa,</li>
          <li>znesek za izplačilo na podlagi vnesenih ur (samo za tega delodajalca),</li>
          <li>izmene in urnik, odprte izmene in vaše prijave nanje, naloge ter odsotnosti (dopust, bolniška, drugo, z morebitno opombo), ki jih vpišete vi ali delodajalec.</li>
        </ul>
        <p className="legal-p"><strong>Česa delodajalec ne vidi:</strong> vašega skupnega zaslužka, drugih virov dohodka, odhodkov, naročnin, sredstev, obveznosti ali drugih osebnih financ.</p>
        <h3 className="legal-h3">Odsotnosti in zdravje</h3>
        <p className="legal-p">Vrsta odsotnosti »bolniška« lahko pomeni podatek o zdravju, ki je po GDPR posebna vrsta podatkov. <strong>Ne zahtevamo in ne potrebujemo vzroka ali diagnoze.</strong> Prosimo vas, da v opombe ne vpisujete zdravstvenih podrobnosti. Z vpisom odsotnosti, ki je vidna delodajalcu, izrecno privolite v to, da jo ta vidi.</p>
        <p className="legal-p">Povezavo lahko kadar koli prekinete v aplikaciji. Delodajalec takrat izgubi dostop do vaših prihodnjih vnosov. Preklica ne moremo razveljaviti na zahtevo delodajalca. Kaj ostane pri delodajalcu, je opisano v razdelku »Izbris računa in kaj po izbrisu ostane«.</p>
        <h3 className="legal-h3">Sinhronizacija koledarja (neobvezno)</h3>
        <ul className="legal-list">
          <li><strong>Apple koledar (iPhone):</strong> na vaše dovoljenje aplikacija dostopa do koledarja v napravi in v njem vodi koledar »Finance 4P« z vašimi izmenami. Dogodek vsebuje naslov (npr. »Izmena · ime delovnega mesta«), čas, lokacijo in opombo. Teh podatkov iz koledarja ne prejemamo na svoje strežnike.</li>
          <li><strong>Google koledar:</strong> če povezavo vklopite, prek Google prijave podelite dostop do koledarja (obseg »calendar«). Za dolgotrajno povezavo shranimo <strong>osvežitveni žeton (refresh token)</strong> v vaših nastavitvah na naših strežnikih. Osvežitveni žeton ostaja le na strežniku; strežniška funkcija z njim pridobi kratkotrajni dostopni žeton, ki se lahko za čas svoje veljavnosti (približno eno uro) začasno hrani v vaši napravi. Dostop uporabljamo samo za ustvarjanje, posodabljanje, brisanje in preverjanje izmen Finance 4P v vašem koledarju. Vsebine drugih vaših dogodkov ne shranjujemo na naših strežnikih.</li>
          <li>Povezavo prekinete v nastavitvah aplikacije ali v svojem Google računu (varnost, dostop tretjih aplikacij). Žeton ob prekinitvi povezave, preklicu dostopa ali izbrisu računa izbrišemo.</li>
        </ul>
        <p className="legal-p">Uporaba informacij, prejetih iz Google API-jev, je skladna s Pravilnikom o uporabi podatkov Google API Services, vključno z zahtevami o omejeni uporabi (Limited Use). Podatkov iz Google koledarja ne prodajamo, ne uporabljamo za oglaševanje in jih ne prenašamo tretjim osebam, razen kadar je to nujno za delovanje funkcije ali zahtevano z zakonom.</p>
        <h3 className="legal-h3">PDF poročila in izvozi</h3>
        <p className="legal-p">PDF poročila nastanejo na vaši napravi iz vaših vnosov. Shranite ali delite jih z izbiro v sistemu naprave. Ko poročilo delite ali pošljete naprej, za to datoteko odgovarjate vi.</p>
        <h3 className="legal-h3">Povratne informacije</h3>
        <p className="legal-p">Če nam pošljete povratno informacijo, shranimo besedilo sporočila in, če ste prijavljeni, oznako vašega računa. Besedilo preberemo zaradi podpore in izboljšav. <strong>Ne pišite občutljivih podatkov.</strong></p>
        <h3 className="legal-h3">Podatki delodajalcev v dashboardu</h3>
        <ul className="legal-list">
          <li><strong>Račun delodajalca:</strong> ime in priimek ali naziv podjetja, e-naslov, geslo (zgoščeno) ali prijava z Googlom, osebna koda delodajalca za povezavo z zaposlenimi.</li>
          <li><strong>Podatki o zaposlenih, ki jih delodajalec sam vnese:</strong> ročno dodani zaposleni (ime, e-naslov, telefon, naziv delovnega mesta, vrsta plačila, urna postavka ali neto plača, status, opombe), izmene, odprte izmene, prednastavitve izmen, naloge, odsotnosti in ročno vneseni delovni časi.</li>
          <li><strong>Povezava za naročnino na koledar (iCal):</strong> delodajalec lahko ustvari povezavo, s katero se urnik prikaže v Google ali Apple koledarju. Povezava vsebuje skrivni žeton in <strong>vsak, ki jo ima, lahko vidi vsebino urnika</strong> (izmene, ki lahko vključujejo imena zaposlenih). Delodajalec naj je ne deli.</li>
          <li><strong>Uvoz koledarja:</strong> delodajalec lahko uvozi dogodke iz Google koledarja (samo za branje) ali iz datoteke .ics, da jih vidi ob urniku. Izvoz urnika (.ics) poteka v njegovo napravo.</li>
        </ul>
        <h3 className="legal-h3">Samodejno zbrani podatki</h3>
        <ul className="legal-list">
          <li><strong>Tehnični podatki:</strong> IP naslov, vrsta naprave, operacijski sistem, različica aplikacije in tehnični dnevniki strežnikov. Namen: delovanje, varnost, odpravljanje napak, preprečevanje zlorab.</li>
          <li><strong>Statistika uporabe (lastna, brez Googla):</strong> ko aplikacijo odprete ali odprete glavni zaslon, zabeležimo dogodek (»odprtje aplikacije«, »ogled zaslona«, v dashboardu »odprtje dashboarda«) skupaj z oznako računa, časom, platformo in različico aplikacije. <strong>Ne beležimo zneskov, imen, opomb, kategorij ali vsebine vnosov.</strong> Dogodki so povezani z vašim računom prek psevdonimne oznake, zato jih ne štejemo za anonimne. Uporabljamo jih v agregirani obliki (število aktivnih uporabnikov, uporaba zaslonov, zadrževanje). Podatkov ne delimo s tretjimi osebami.</li>
          <li><strong>Posodobitve aplikacije:</strong> manjše posodobitve spletnega dela aplikacije prenašamo brez nove različice v trgovini (storitev Capgo). Ob preverjanju posodobitev se lahko prenesejo tehnični podatki: naključni identifikator aplikacije in naprave, različica, platforma in IP naslov. Finančni podatki se ne prenašajo.</li>
        </ul>
        <h3 className="legal-h3">Spletna stran finance4p.com</h3>
        <ul className="legal-list">
          <li><strong>Prijava na obvestila:</strong> če se prijavite na seznam za novosti, zbiramo e-naslov in vašo izbiro glede trženjskih sporočil. Podatke hrani Brevo SAS.</li>
          <li><strong>Piškotki in analitika:</strong> analitiko Google Analytics in druge neobvezne piškotke vklopimo <strong>samo po vaši privolitvi</strong> prek pasice za piškotke (razdelek »Piškotki in lokalno shranjevanje«).</li>
        </ul>
        <h3 className="legal-h3">Podatki v vaši napravi</h3>
        <p className="legal-p">Aplikacija za hitrejše delovanje in delovanje brez povezave shranjuje v napravi sejo in kopijo vaših podatkov (lokalni pomnilnik in nastavitve naprave) ter nastavitve, kot so tema ali stanje koledarske sinhronizacije. Zato <strong>zaklenite napravo</strong> in jo zaščitite z geslom ali biometrijo. Med te podatke sodijo prijavna seja in kratkotrajni dostopni žetoni, ki jih za delovanje potrebujemo; šteje se, da so nujno potrebni za zagotavljanje storitve, ki ste jo zahtevali. Dolgotrajnih žetonov Google računa v napravi ne hranimo. V spletni nadzorni plošči se seja in nastavitve hranijo v lokalnem pomnilniku brskalnika; na skupnem ali javnem računalniku se po uporabi odjavite. Povezavo za naročnino na koledar (iCal) lahko kadar koli ponastavite, s čimer stara povezava preneha delovati. V predstavitvenem (demo) načinu se vsi podatki hranijo samo v napravi.</p>
        <h2 className="legal-h2">ZA KAJ IN NA KATERI PRAVNI PODLAGI OBDELUJEMO PODATKE</h2>
        <ul className="legal-list">
          <li><strong>Ustvarjanje in vzdrževanje računa, delovanje aplikacije in dashboarda, shranjevanje in prikaz vaših vnosov, PDF poročila:</strong> izvajanje pogodbe (čl. 6(1)(b) GDPR). Podatki: račun, profil, finančni podatki, delovni čas.</li>
          <li><strong>Deljenje podatkov o delu z delodajalcem prek dostopne kode:</strong> vaša privolitev (čl. 6(1)(a)), ki jo umaknete s prekinitvijo povezave. Podatki iz razdelka »Povezava z delodajalcem (dostopna koda)«.</li>
          <li><strong>Odsotnosti, ki so vidne delodajalcu (vključno z »bolniško«):</strong> vaša izrecna privolitev (čl. 9(2)(a)); pri vnosu delodajalca njegova lastna pravna podlaga. Podatki: vrsta in obdobje odsotnosti, opomba.</li>
          <li><strong>Skupna poraba in nameni porabe:</strong> izvajanje pogodbe (čl. 6(1)(b)). Podatki: skupine, člani, vnosi, poravnave.</li>
          <li><strong>Sinhronizacija koledarja:</strong> vaša privolitev (dovoljenje v napravi ali Googlu). Podatki: izmene, žeton za Google koledar.</li>
          <li><strong>Statistika uporabe in izboljšave aplikacije:</strong> zakoniti interes (čl. 6(1)(f)), da razumemo uporabo in izboljšamo storitev. Ugovarjate lahko (razdelek »Vaše pravice«). Podatki iz razdelka »Samodejno zbrani podatki«.</li>
          <li><strong>Varnost, preprečevanje zlorab, odpravljanje napak, tehnična podpora, nadzor dostopov:</strong> zakoniti interes (čl. 6(1)(f)). Podatki: IP in tehnični podatki, dnevniki, podatki o računu.</li>
          <li><strong>Povratne informacije in podpora:</strong> zakoniti interes in vaša pobuda. Podatki: besedilo sporočila, oznaka računa.</li>
          <li><strong>Obvestila po e-pošti (spletna stran):</strong> vaša privolitev. Podatki: e-naslov, izbira glede trženja.</li>
          <li><strong>Analitični piškotki na spletni strani:</strong> vaša privolitev (čl. 6(1)(a), ZEKom-2). Piškotki iz razdelka »Piškotki in lokalno shranjevanje«.</li>
          <li><strong>Obravnava zahtevkov po GDPR, varovanje pravnih zahtevkov, zakonske obveznosti:</strong> zakonska obveznost in zakoniti interes (čl. 6(1)(c) in (f)). Podatki: zahtevek, podatki za preverjanje identitete.</li>
        </ul>
        <p className="legal-p">Zakoniti interes smo ocenili s presojo uravnoteženosti: gre za omejene tehnične podatke, ki so nujni za varno delovanje in izboljšave, in ne prevlada nad vašimi pravicami. Privolitev lahko kadar koli umaknete, kar ne vpliva na zakonitost obdelave pred umikom.</p>
        <h2 className="legal-h2">DOSTOP PONUDNIKA DO PODATKOV</h2>
        <p className="legal-p">Ponudnik za upravljanje storitve uporablja interno skrbniško orodje, ki je namenjeno pregledu uporabe, podpori in obravnavi zahtevkov po GDPR. Dostop imajo samo pooblaščene osebe, uporaba pa se beleži. Ponudnik ima kot upravitelj baze podatkov tehnični dostop do podatkov, kot je navedeno v razdelku »Finančni podatki in delovni čas (osebna evidenca)«. Takšen dostop uporabimo le za podporo, odpravljanje napak, varnost, zakonske obveznosti ali izvajanje vaših zahtevkov.</p>
        <h2 className="legal-h2">KDO VIDI KAJ</h2>
        <ul className="legal-list">
          <li><strong>Osebne finance</strong> (prihodki, odhodki, proračuni, sredstva, obveznosti, naročnine): vidite jih samo vi. Delodajalec in člani skupine jih ne vidijo. Ponudnik ima le tehnični dostop (razdelek »Finančni podatki in delovni čas (osebna evidenca)«).</li>
          <li><strong>Delovne ure, postavka, opombe in znesek za izplačilo pri tem delodajalcu:</strong> vidite jih vi in ta delodajalec. Člani skupine jih ne vidijo. Ponudnik ima le tehnični dostop.</li>
          <li><strong>Izmene, odprte izmene, naloge, odsotnosti z delodajalcem:</strong> vidite jih vi in ta delodajalec. Člani skupine jih ne vidijo. Ponudnik ima le tehnični dostop.</li>
          <li><strong>Vnosi in poravnave skupne porabe:</strong> vidite jih vi in člani te skupine. Delodajalec jih ne vidi. Ponudnik ima le tehnični dostop.</li>
          <li><strong>Ime (in e-naslov za prijavo):</strong> vidite ga vi. Delodajalec in člani skupine vidijo vaše ime. Ponudnik vidi ime in e-naslov.</li>
          <li><strong>Dogodki uporabe (odprtje, zasloni):</strong> vidi jih samo Ponudnik.</li>
        </ul>
        <h2 className="legal-h2">DELODAJALCI: VLOGE IN ODGOVORNOSTI</h2>
        <h3 className="legal-h3">Kdaj je delodajalec samostojni upravljavec</h3>
        <p className="legal-p">Ko delodajalec prek dashboarda prejme vaše podatke o delu ali jih izvozi (PDF, CSV, ICS), jih obdeluje za svoje namene (evidenca dela, obračun, izplačilo) in je zanje <strong>samostojni upravljavec</strong> po čl. 4(7) GDPR. Ponudnik ne odgovarja za ravnanje delodajalca s podatki po tem, ko jih prejme ali izvozi iz sistema.</p>
        <h3 className="legal-h3">Kdaj smo mi obdelovalec delodajalca</h3>
        <p className="legal-p">Za podatke, ki jih delodajalec sam vnese v dashboard (npr. ročno dodani zaposleni, urnik, naloge, odsotnosti), smo <strong>obdelovalec</strong> po čl. 28 GDPR:</p>
        <ul className="legal-list">
          <li>podatke obdelujemo samo po dokumentiranih navodilih delodajalca, izraženih z uporabo funkcij dashboarda, ter za zagotavljanje in varovanje storitve,</li>
          <li>zagotovimo zaupnost in ukrepe iz razdelka »Varnost« ter podatke obdelujemo le, dokler ima delodajalec račun,</li>
          <li>uporabljamo podobdelovalce iz razdelka »Zunanji obdelovalci in prenosi izven EU« in pomagamo delodajalcu pri zahtevkih posameznikov in ob kršitvah varnosti,</li>
          <li>po prenehanju računa podatke izbrišemo ali vrnemo, razen če zakon zahteva hrambo.</li>
        </ul>
        <h3 className="legal-h3">Zaveze delodajalca</h3>
        <p className="legal-p">Delodajalec ob registraciji in uporabi dashboarda jamči in se zavezuje, da bo:</p>
        <ul className="legal-list">
          <li>imel pravno podlago za obdelavo podatkov zaposlenih in jih o tem obveščal,</li>
          <li>dostopne kode vnašal samo z vednostjo in privolitvijo zaposlenega, podatke pa uporabljal samo za evidenco dela in izplačilo,</li>
          <li>v dashboard ne vnašal nepotrebnih podatkov, zlasti ne zdravstvenih (vzroka bolniške odsotnosti, diagnoz) ali drugih posebnih vrst podatkov,</li>
          <li>skrbel za varnost prijave, izvozov in povezave za naročnino na koledar ter odgovarjal na zahtevke zaposlenih,</li>
          <li>Ponudnika odškodoval za škodo, ki bi nastala zaradi kršitve teh zavez (podrobneje v Splošnih pogojih poslovanja).</li>
        </ul>
        <p className="legal-p">Ponudnik lahko dostop delodajalca začasno ali trajno onemogoči, če sumi na zlorabo ali kršitev teh zavez.</p>
        <h2 className="legal-h2">IZBRIS RAČUNA IN KAJ PO IZBRISU OSTANE</h2>
        <p className="legal-p">Račun izbrišete sami v nastavitvah aplikacije (zaposleni) oziroma dashboarda (delodajalec). Povezave z delodajalci se takoj prekinejo. Vaši osebni in finančni podatki, povezani z računom (profil, vnosi, nastavitve, koda za povezavo, koledarski žeton), se trajno odstranijo iz naših podatkovnih baz v <strong>30 dneh</strong>.</p>
        <h3 className="legal-h3">Kaj lahko ostane tudi po izbrisu</h3>
        <ul className="legal-list">
          <li><strong>Evidenca delodajalca:</strong> delovne ure, izmene in ime, ki jih je delodajalec že prejel in jih potrebuje za svojo evidenco dela, obračun in morebitne zakonske obveznosti, ostanejo v dashboardu delodajalca. Povezava z vašim računom se prekine. Za te podatke odgovarja delodajalec. Zahtevke naslovite nanj. Če ni odziva, nam pišite.</li>
          <li><strong>Skupna poraba:</strong> skupine, vnosi in poravnave, ki jih vidijo drugi člani, lahko ostanejo drugim članom. Na vašo zahtevo (<a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>) vaše ime v skupini v 30 dneh nadomestimo z nevtralno oznako ali vnose izbrišemo, če to ne škoduje upravičenim interesom drugih članov.</li>
          <li><strong>Podatki, ki jih moramo hraniti po zakonu</strong> (npr. v prihodnosti podatki o plačilih po ZGD-1) in podatki, potrebni za varovanje pravnih zahtevkov.</li>
          <li><strong>Varnostne kopije:</strong> izbrisani podatki se iz njih prepišejo v rednem ciklu, najkasneje v 30 dneh po izbrisu iz glavne baze.</li>
          <li><strong>Izvozi in kopije</strong>, ki ste jih naredili ali jih je naredil delodajalec (PDF, CSV, ICS, dogodki v vašem koledarju).</li>
        </ul>
        <p className="legal-p">Če delodajalec izbriše svoj račun, takoj izgubi dostop do podatkov zaposlenih. Podatke, ki jih je predhodno izvozil, hrani na lastno odgovornost.</p>
        <h2 className="legal-h2">ZUNANJI OBDELOVALCI IN PRENOSI IZVEN EU</h2>
        <p className="legal-p">Podatkov ne prodajamo. Posredujemo jih samo obdelovalcem, ki so nujni za delovanje storitev, na podlagi pogodb o obdelavi (čl. 28 GDPR):</p>
        <ul className="legal-list">
          <li><strong>Supabase Inc.:</strong> baza podatkov, avtentikacija, strežniške funkcije. Zahodna Evropa (London, VB). Sklep o ustreznosti za VB in SCC.</li>
          <li><strong>Vercel Inc.:</strong> gostovanje spletne strani in dashboarda. EU/ZDA. SCC in EU-ZDA okvir za varstvo podatkov, kjer velja.</li>
          <li><strong>Google LLC:</strong> prijava z Googlom, Google koledar (če ga povežete), Google Analytics na spletni strani (le s privolitvijo). ZDA. EU-ZDA okvir za varstvo podatkov in SCC.</li>
          <li><strong>Google Fonts in jsDelivr:</strong> nalaganje pisav in knjižnic na spletni strani in v dashboardu. Ponudnika ob nalaganju prejmeta vaš IP naslov. ZDA.</li>
          <li><strong>Apple Inc.:</strong> prijava z Apple ID, trgovina App Store. Apple obdeluje po svoji politiki zasebnosti.</li>
          <li><strong>Brevo SAS:</strong> e-poštna obvestila po prijavi na spletni strani. EU (Francija).</li>
          <li><strong>Cookiebot (Usercentrics A/S):</strong> upravljanje privolitev za piškotke na spletni strani. EU (Danska).</li>
          <li><strong>Capgo:</strong> dostava posodobitev spletnega dela aplikacije. Po pogodbi o obdelavi. Podlaga prenosa: SCC, kjer je potrebno.</li>
        </ul>
        <p className="legal-p">V pripravi so plačljivi paketi (Stripe, RevenueCat, plačila prek App Store in Google Play). Pred uvedbo bomo to politiko posodobili in vas obvestili.</p>
        <p className="legal-p">Kjer podatki zapustijo EU/EGP, uporabljamo sklepe o ustreznosti, standardne pogodbene klavzule (čl. 46 GDPR) in dodatne ukrepe. Podatke lahko razkrijemo organom, kadar to zahteva zakon (npr. sodna odločba), omejeno na nujni obseg.</p>
        <h2 className="legal-h2">ROKI HRAMBE</h2>
        <ul className="legal-list">
          <li><strong>Račun, profil in finančni podatki v aplikaciji:</strong> do izbrisa računa (nato 30 dni, razdelek »Izbris računa in kaj po izbrisu ostane«) ali do samodejnega izbrisa zaradi neaktivnosti (razdelek »Samodejni izbris neaktivnih računov«).</li>
          <li><strong>Podatki, vidni delodajalcu v dashboardu:</strong> dokler ne prekinete povezave. Po prekinitvi nov vpogled ni mogoč; že prejeti podatki so v evidenci delodajalca (razdelek »Izbris računa in kaj po izbrisu ostane«).</li>
          <li><strong>Račun delodajalca in podatki, ki jih je vnesel:</strong> do izbrisa računa ali do samodejnega izbrisa zaradi neaktivnosti (razdelek »Samodejni izbris neaktivnih računov«).</li>
          <li><strong>Google koledar, osvežitveni žeton:</strong> do prekinitve povezave, preklica dostopa ali izbrisa računa.</li>
          <li><strong>Skupna poraba:</strong> dokler obstaja skupina. Po izbrisu računa po razdelku »Izbris računa in kaj po izbrisu ostane«.</li>
          <li><strong>Dogodki uporabe (razdelek »Samodejno zbrani podatki«):</strong> največ 24 mesecev.</li>
          <li><strong>Tehnični dnevniki (IP, napake):</strong> največ 90 dni.</li>
          <li><strong>Povratne informacije:</strong> do 24 mesecev od oddaje ali do izbrisa računa, kar nastopi prej.</li>
          <li><strong>Dnevnik dostopov skrbnikov:</strong> do 3 leta.</li>
          <li><strong>Evidenca zahtevkov po GDPR in privolitev:</strong> do 3 leta po zaključku zahtevka oziroma do zastaranja morebitnih zahtevkov.</li>
          <li><strong>E-naslov za obvestila (Brevo):</strong> do odjave, največ 3 leta od zadnje interakcije.</li>
          <li><strong>Podatki o plačilih (ko bodo uvedeni):</strong> 10 let (ZGD-1).</li>
          <li><strong>Piškotki Google Analytics:</strong> _ga 2 leti, _gid 24 ur, _gat 1 minuta (le s privolitvijo).</li>
        </ul>
        <h3 className="legal-h3">Samodejni izbris neaktivnih računov</h3>
        <p className="legal-p">Račun uporabnika aplikacije in račun delodajalca, ki 24 mesecev ni bil aktiven, samodejno trajno izbrišemo skupaj s pripadajočimi podatki. Račun štejemo za aktiven, če v tem času obstaja vsaj ena prijava ali osvežitev seje, vnos ali sprememba podatkov, dogodek uporabe aplikacije ali nadzorne plošče ali dejanje v povezavi z delodajalcem oziroma zaposlenim.</p>
        <p className="legal-p">Pred izbrisom vas na e-poštni naslov računa obvestimo trikrat: 30 dni, 14 dni in 3 dni pred izbrisom. Obvestilo vsebuje datum izbrisa. Če se v tem času prijavite ali kako drugače uporabite račun, se postopek prekine in 24-mesečni rok začne teči znova. Če nobenega od obvestil ni mogoče poslati, računa ne izbrišemo. Delodajalcev z odobreno povezavo z zaposlenim, ki je še aktiven, ne izbrišemo.</p>
        <p className="legal-p">Po izbrisu hranimo le zapis o izbrisu brez osebnih podatkov (psevdonimni identifikator, datumi obvestil in izbrisa) za dokazovanje skladnosti, 3 leta. Za podatke, ki po izbrisu ostanejo po razdelku »Izbris računa in kaj po izbrisu ostane«, velja ta razdelek enako kot pri izbrisu na vašo zahtevo.</p>
        <h2 className="legal-h2">PIŠKOTKI IN LOKALNO SHRANJEVANJE</h2>
        <p className="legal-p"><strong>Spletna stran <a href="https://finance4p.com" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com</a>:</strong> ob prvem obisku prikažemo pasico za privolitev (Cookiebot). Nujni piškotki delujejo brez privolitve. Analitični piškotki Google Analytics (_ga, _gid, _gat) se nastavijo samo, če privolite. Privolitev lahko kadar koli umaknete v nastavitvah piškotkov na spletni strani. IP naslov se v Google Analytics anonimizira.</p>
        <p className="legal-p"><strong>Dashboard in aplikacija:</strong> za prijavo in delovanje uporabljamo lokalni pomnilnik brskalnika oziroma naprave (seja, nastavitve, predpomnilnik). To je nujno za delovanje storitve.</p>
        <h2 className="legal-h2">VARNOST</h2>
        <ul className="legal-list">
          <li>šifrirane povezave (HTTPS/TLS) med napravo, spletom in strežniki,</li>
          <li>dostop do baze je omejen z varnostnimi pravili na ravni vrstic (Row Level Security): uporabnik dostopa do svojih podatkov, delodajalec pa samo do podatkov povezanih zaposlenih,</li>
          <li>gesla so shranjena zgoščeno, strežniške skrivnosti niso v aplikaciji,</li>
          <li>infrastruktura Supabase (SOC 2 Type II).</li>
        </ul>
        <p className="legal-p">Nobena metoda prenosa ali hrambe ni povsem varna. Če sumite na nepooblaščen dostop, nam takoj pišite. Ob kršitvi varnosti, ki ogroža vaše pravice, obvestimo Informacijskega pooblaščenca v 72 urah od odkritja, prizadete uporabnike pa brez nepotrebnega odlašanja, kot zahteva čl. 34 GDPR (e-pošta ali obvestilo v aplikaciji).</p>
        <h2 className="legal-h2">VAŠE PRAVICE</h2>
        <ul className="legal-list">
          <li><strong>dostop</strong> (čl. 15), <strong>popravek</strong> (čl. 16), <strong>izbris</strong> (čl. 17), <strong>omejitev obdelave</strong> (čl. 18),</li>
          <li><strong>prenosljivost</strong> (čl. 20): podatke v strojno berljivi obliki,</li>
          <li><strong>ugovor</strong> (čl. 21): zoper obdelavo na podlagi zakonitega interesa (npr. statistika uporabe) in zoper neposredno trženje,</li>
          <li><strong>umik privolitve</strong> kadar koli, brez vpliva na prejšnjo obdelavo.</li>
        </ul>
        <p className="legal-p">Večino podatkov urejate ali brišete neposredno v aplikaciji. Za drugo pišite na <strong><a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></strong>. Identiteto preverimo le, če imamo utemeljen dvom, da zahtevek vlaga oseba, na katero se podatki nanašajo (npr. z odgovorom s prijavljenega e-naslova). Zahtevke obravnavamo brezplačno, razen kadar so očitno neutemeljeni ali pretirani. Če gre za podatke, ki jih ima delodajalec ali član skupine, vam povemo, na koga se obrnite.</p>
        <p className="legal-p">Odločitev o vas ne sprejemamo izključno s samodejno obdelavo in vaših podatkov ne uporabljamo za samodejno odločanje, ki bi imelo za vas pravne ali podobno pomembne posledice. Pooblaščene osebe za varstvo podatkov nimamo imenovane, ker nismo zavezani. Za vsa vprašanja o varstvu podatkov smo vam na voljo na <strong><a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></strong>.</p>
        <h2 className="legal-h2">VAŠE ODGOVORNOSTI IN OMEJITVE</h2>
        <ul className="legal-list">
          <li>Odgovarjate za točnost in zakonitost podatkov, ki jih vnesete, in za pravico do deljenja podatkov drugih oseb.</li>
          <li>Za varovanje računa, naprave, dostopnih kod in izvozov ste odgovorni sami. Kodo delite samo z delodajalcem, ki mu zaupate.</li>
          <li>Informacije in izračuni v aplikaciji so informativni in niso finančno, davčno ali pravno svetovanje.</li>
          <li>Ponudnik ne odgovarja za ravnanje delodajalcev, članov skupin in tretjih ponudnikov (Apple, Google) s podatki zunaj naše kontrole. Odgovornost Ponudnika ureja Splošni pogoji poslovanja in velja do obsega, ki ga dopušča zakon. Zakonskih pravic potrošnika ta politika ne omejuje.</li>
        </ul>
        <h2 className="legal-h2">PRITOŽBA NADZORNEMU ORGANU</h2>
        <p className="legal-p">Če menite, da obdelava krši predpise o varstvu osebnih podatkov, lahko vložite pritožbo pri: <strong>Informacijski pooblaščenec Republike Slovenije</strong>, Dunajska cesta 22, 1000 Ljubljana, <a href="mailto:gp.ip@ip-rs.si" className="legal-link">gp.ip@ip-rs.si</a>, <a href="https://www.ip-rs.si" target="_blank" rel="noopener noreferrer" className="legal-link">www.ip-rs.si</a>. Pred tem vas vabimo, da nas kontaktirate, ker večino vprašanj rešimo hitro.</p>
        <h2 className="legal-h2">SPREMEMBE POLITIKE</h2>
        <p className="legal-p">Politiko lahko posodobimo, zlasti ob novih funkcijah ali ponudnikih. O pomembnih spremembah vas obvestimo v aplikaciji oziroma dashboardu ob prvem odprtju po posodobitvi in po e-pošti <strong>vsaj 30 dni pred uveljavitvijo</strong>. Prejšnje različice so na zahtevo na voljo na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>. Če se s spremembami ne strinjate, lahko račun pred uveljavitvijo izbrišete.</p>
        <h2 className="legal-h2">KONTAKT</h2>
        <p className="legal-p">Filip Kolle, Ljubljana, Slovenija • <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a> • +386 70 736 947 • ponedeljek–petek, 10:00–20:00.</p>
        <p className="legal-p">Ta politika je pripravljena v skladu z GDPR in ZVOP-2. Finance 4P ni certificirana računovodska programska oprema in ne nadomešča strokovnega finančnega ali pravnega svetovanja.</p>
        </article>
      </main>

      <footer className="legal-ft">
        <div className="legal-ft-glow" aria-hidden="true" />
        <div className="legal-ft-inner">
          <div className="legal-ft-grid">
            <div className="legal-ft-brand">
              <a href="#vrh" style={{ display: 'inline-flex' }}>
                <img src={logoImg} alt="Finance 4P" style={{ height: '32px' }} />
              </a>
              <p>Delovni čas in osebne finance na enem mestu.</p>
            </div>
            <div>
              <h4>Pravno</h4>
              <div className="legal-ft-links">
                <Link to="/pogojiposlovanja">Pogoji poslovanja</Link>
                <Link to="/politikazasebnosti">Politika zasebnosti</Link>
              </div>
            </div>
            <div>
              <h4>Kontakt</h4>
              <div className="legal-ft-links">
                <a href="mailto:info@finance4p.com">info@finance4p.com</a>
                <a href="tel:070736947">070 736 947</a>
              </div>
            </div>
            <div>
              <h4>Prenesi</h4>
              <div className="legal-ft-links">
                <a href="https://apps.apple.com/si/app/finance-4p/id6762084663">App Store</a>
                <a href="https://play.google.com/store/apps/details?id=com.finance4p.app&hl=en">Google Play</a>
              </div>
            </div>
          </div>
          <div className="legal-ft-bot">
            <span>© {new Date().getFullYear()} Finance 4P. Vse pravice pridržane.</span>
            <span className="legal-ft-tag">Tvoj čas. Tvoj denar.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicy;
