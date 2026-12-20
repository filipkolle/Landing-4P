import React, { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar, Globe, ChevronRight } from 'lucide-react';
import logoImg from '../assets/logo_full_v2.png';

const TermsOfService = () => {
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
            <span>Pogoji poslovanja</span>
          </div>
        </div>

        <header className="legal-header">
          <div className="legal-badge">
            <FileText size={16} />
            <span>Pravni dokument • Finance 4P</span>
          </div>
          <h1 className="legal-title">Splošni pogoji poslovanja</h1>
          <p className="legal-subtitle">Finance 4P • Aplikacija • finance4p.com • 4P dashboard</p>

          <div className="legal-meta-tags">
            <div className="legal-meta-item">
              <Calendar size={16} />
              <span>Datum uveljavitve: <strong>1. december 2026</strong></span>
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
        <p className="legal-p">Ti Splošni pogoji poslovanja (v nadaljevanju: <strong>Pogoji</strong>) so pravno zavezujoč sporazum med vami kot uporabnikom (v nadaljevanju: <strong>Uporabnik</strong>) in ponudnikom Finance 4P (v nadaljevanju: <strong>Ponudnik</strong>). Urejajo dostop do mobilne aplikacije Finance 4P, spletne strani <a href="https://finance4p.com" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com</a> in delodajalskega vmesnika 4P Dashboard ter vse z njimi povezane storitve.</p>
        <p className="legal-p">Z namestitvijo, registracijo ali kakršno koli uporabo storitev Finance 4P Uporabnik potrjuje, da je te Pogoje prebral, jih razume in se z njimi strinja. Pogoji skupaj s Politiko zasebnosti predstavljajo celoten sporazum med Ponudnikom in Uporabnikom.</p>
        <p className="legal-p">Če se s Pogoji ne strinjate, aplikacije ne nameščajte oziroma jo odstranite in prenehajte uporabljati naše spletne storitve.</p>
        <h2 className="legal-h2">KDO LAHKO UPORABLJA FINANCE 4P</h2>
        <p className="legal-p">Storitve lahko uporabljate, če:</p>
        <ul className="legal-list">
          <li>ste stari <strong>16 let ali več</strong>; mlajše osebe jih lahko uporabljajo le s predhodno privolitvijo staršev ali zakonitih zastopnikov,</li>
          <li>se strinjate s temi Pogoji in s Politiko zasebnosti,</li>
          <li>ste poslovno sposobni za sklenitev tega sporazuma (pri delodajalcih: ste pooblaščeni za zastopanje podjetja),</li>
          <li>vaš račun predhodno ni bil deaktiviran zaradi kršitve Pogojev.</li>
        </ul>
        <p className="legal-p">Če ste starš ali zakoniti skrbnik in ugotovite, da vaš otrok, mlajši od 16 let, uporablja Finance 4P brez vaše privolitve, nas kontaktirajte na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>. Račun bomo izbrisali.</p>
        <h2 className="legal-h2">PODATKI O PONUDNIKU</h2>
        <p className="legal-p">V skladu z Zakonom o elektronskem poslovanju na trgu (ZEPT):</p>
        <ul className="legal-list">
          <li>Ime in priimek: <strong>Filip Kolle</strong></li>
          <li>Kraj stalnega bivališča: Ljubljana, Slovenija</li>
          <li>Ponudnik ni zavezanec za DDV.</li>
          <li>E-naslov: <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></li>
          <li>Telefon: +386 70 736 947 (ponedeljek–petek, 10:00–20:00)</li>
        </ul>
        <h2 className="legal-h2">OPIS STORITEV</h2>
        <h3 className="legal-h3">Mobilna aplikacija Finance 4P</h3>
        <p className="legal-p">Finance 4P je osebni digitalni dnevnik in analitično orodje za posameznike, ki združuje spremljanje delovnega časa in osebnih financ. Deluje na podlagi ročnih vnosov Uporabnika. Ponuja:</p>
        <ul className="legal-list">
          <li>beleženje delovnega časa in izračun predvidenega zaslužka,</li>
          <li>beleženje prihodkov, odhodkov, sredstev in obveznosti po kategorijah,</li>
          <li>skupno porabo z drugimi uporabniki,</li>
          <li>izmene, odsotnosti in naloge, ki jih prejmete od delodajalca ali jih načrtujete sami,</li>
          <li>neobvezno sinhronizacijo z Google ali Apple koledarjem,</li>
          <li>informativna PDF poročila in pregled finančne analitike.</li>
        </ul>
        <h3 className="legal-h3">Spletna stran finance4p.com</h3>
        <p className="legal-p">Informativna spletna stran za predstavitev aplikacije. Omogoča prijavo z e-poštnim naslovom za obvestila o novostih ter dostop do teh Pogojev in Politike zasebnosti.</p>
        <h3 className="legal-h3">Delodajalski vmesnik 4P Dashboard (finance4p.com/dashboard)</h3>
        <p className="legal-p">Ločen spletni vmesnik za delodajalce. Omogoča pregled delovnih ur in izračun obveznosti do zaposlenih na podlagi podatkov, ki jih zaposleni delodajalcu odobri z dostopno kodo, ter vodenje podatkov, ki jih delodajalec vnese sam (urnik, odprte izmene, naloge, odsotnosti, ročno dodani zaposleni). Delodajalec lahko urnik objavi tudi kot povezavo za naročnino na koledar (iCal).</p>
        <p className="legal-p">Dashboard je trenutno v fazi brezplačne bete. Ponudnik si pridržuje pravico do uvedbe plačljivih nivojev (glejte razdelek »Cena in plačilni pogoji«).</p>
        <p className="legal-p"><strong>Pomembno:</strong> storitve Finance 4P so informativne narave in temeljijo na vnosih uporabnikov. Vsi izračuni, grafi in PDF izvozi služijo pregledu; pred pomembnimi finančnimi, davčnimi ali pravnimi odločitvami se posvetujte s pooblaščenim strokovnjakom.</p>
        <h2 className="legal-h2">NARAVA STORITVE IN IZKLJUČITEV GARANCIJ</h2>
        <p className="legal-p">Storitve se zagotavljajo »KOT SO« in »KOT SO RAZPOLOŽLJIVE«, brez izrecnih ali implicitnih garancij. Finance 4P je produkt v razvoju in nekatere funkcionalnosti morda ne delujejo natanko tako, kot je načrtovano. Uporabnik uporablja storitve na lastno odgovornost.</p>
        <p className="legal-p">Ponudnik izključuje garancije glede ustreznosti za določen namen, točnosti izračunov, razpoložljivosti storitve in nekršitve pravic ter ne jamči za:</p>
        <ul className="legal-list">
          <li>brezhibno ali neprekinjeno delovanje aplikacije, spletne strani ali dashboarda,</li>
          <li>točnost izračunov, ki temeljijo na vnosih uporabnikov,</li>
          <li>ohranitev podatkov pri gostujoči (demo) uporabi,</li>
          <li>razpoložljivost in delovanje tretjih ponudnikov (Supabase, Vercel, Google, Apple, Brevo, Capgo).</li>
        </ul>
        <p className="legal-p">Ponudnik lahko katero koli funkcionalnost ali storitev kadar koli spremeni, prekine ali ukine. Za bistvene spremembe velja obvestilo po razdelku »Spremembe storitev in Pogojev«.</p>
        <h2 className="legal-h2">PRAVILA UPORABE</h2>
        <h3 className="legal-h3">Dovoljena uporaba</h3>
        <p className="legal-p">Storitve uporabljate za zakonite namene in v skladu z veljavnimi predpisi. Prepovedano je:</p>
        <ul className="legal-list">
          <li>goljufivo, zlorabljajoče ali nezakonito ravnanje,</li>
          <li>pranje denarja ali financiranje prepovedanih dejavnosti,</li>
          <li>vnašanje lažnih ali zavajajočih podatkov z namenom, da bi bil oškodovan nekdo drug,</li>
          <li>poskusi nepooblaščenega dostopa do sistemov Ponudnika ali računov drugih uporabnikov, vključno z avtomatiziranim zbiranjem podatkov in obremenjevanjem sistemov,</li>
          <li>obratno inženirstvo, dekompilacija ali razstavljanje aplikacije,</li>
          <li>komercialno izkoriščanje storitev brez pisnega soglasja Ponudnika.</li>
        </ul>
        <h3 className="legal-h3">Točnost podatkov</h3>
        <p className="legal-p">Pri registraciji in uporabi posredujte točne in ažurne podatke. Lažni ali zavajajoči podatki so razlog za deaktivacijo računa. Za točnost podatkov, ki jih vnese Uporabnik, Ponudnik ne odgovarja.</p>
        <h3 className="legal-h3">Vsebina, vidna drugim</h3>
        <p className="legal-p">Opombe, imena, naslovi in drugi vnosi, ki jih vidijo drugi (delodajalec, člani skupne porabe), ne smejo vsebovati:</p>
        <ul className="legal-list">
          <li>osebnih podatkov tretjih oseb brez njihove privolitve,</li>
          <li>podatkov o zdravstvenem stanju (delodajalec naj pri odsotnostih ne vnaša diagnoz ali zdravstvenih podrobnosti),</li>
          <li>žaljive, klevetniške, nasilne ali sovražne vsebine,</li>
          <li>nezakonite vsebine ali vsebine, ki krši pravice tretjih,</li>
          <li>lažnih ali zavajajočih trditev.</li>
        </ul>
        <p className="legal-p">Ponudnik lahko vsebino, ki krši ta pravila, odstrani brez predhodnega obvestila. Nadzora vsebine ni dolžan izvajati.</p>
        <h2 className="legal-h2">RAČUNI IN VARNOST</h2>
        <h3 className="legal-h3">Račun uporabnika aplikacije</h3>
        <p className="legal-p">Za uporabo aplikacije se registrirate z Google ali Apple prijavo oziroma z e-naslovom in geslom. Uporabnik je odgovoren za varovanje dostopa do računa in naprave, za vse dejavnosti pod svojim računom in za takojšnjo prijavo suma zlorabe na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>. Ponudnik ne odgovarja za nepooblaščen dostop, ki je posledica malomarnosti Uporabnika.</p>
        <h3 className="legal-h3">Račun delodajalca</h3>
        <p className="legal-p">Delodajalec ustvari ločen račun na <a href="https://finance4p.com/dashboard" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com/dashboard</a> in posreduje točne podatke. Ker dashboard vsebuje osebne podatke zaposlenih, delodajalec zagotovi močno geslo, omeji dostop na pooblaščene osebe, takoj prijavi sum zlorabe in ravna skladno z zakonodajo o varstvu osebnih podatkov.</p>
        <h3 className="legal-h3">Obvestila</h3>
        <p className="legal-p">Ponudnik lahko na e-naslov računa pošilja obvestila o storitvi (varnost, spremembe Pogojev, izbris zaradi neaktivnosti). Za e-poštna obvestila o novostih (npr. prek obrazca na spletni strani) se lahko kadar koli odjavite prek povezave v sporočilu ali na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>.</p>
        <h2 className="legal-h2">SKUPNA PORABA</h2>
        <p className="legal-p">Funkcija omogoča, da z drugimi uporabniki vodite skupne stroške in poravnave. Vsak član odgovarja za svoje vnose, člani skupine pa vidijo vnose v skupini. Poravnave v aplikaciji so evidenčne; denarnih nakazil med člani Ponudnik ne izvaja ali posreduje, morebitne spore med člani rešujejo člani sami. Po izbrisu računa lahko vnosi ostanejo pri skupini, kot je opisano v Politiki zasebnosti.</p>
        <h2 className="legal-h2">POVEZAVE S KOLEDARJI</h2>
        <p className="legal-p">Sinhronizacija z Google ali Apple koledarjem je neobvezna in jo vklopite z lastnim dovoljenjem; prekinete jo lahko kadar koli v aplikaciji ali pri ponudniku koledarja. Ponudnik ne odgovarja za razpoložljivost in delovanje koledarskih storitev tretjih ponudnikov. Povezava za naročnino na koledar (iCal), ki jo ustvari delodajalec, je dostopna vsakomur, ki jo ima; delodajalec je odgovoren, s kom jo deli, in jo lahko kadar koli ponastavi v dashboardu.</p>
        <h2 className="legal-h2">DELODAJALSKI VMESNIK: POSEBNI POGOJI</h2>
        <h3 className="legal-h3">Dostop in privolitev zaposlenega</h3>
        <p className="legal-p">Delodajalec dostopa do podatkov zaposlenega z veljavno dostopno kodo, ki jo zaposleni prostovoljno posreduje. Vnašanje kod brez vednosti zaposlenega, s silo ali z zavajanjem je kršitev teh Pogojev in zakonodaje.</p>
        <h3 className="legal-h3">Podatki, dostopni delodajalcu</h3>
        <p className="legal-p">Po vnosu kode delodajalec vidi podatke, vezane na delovno razmerje z njim: delovne ure po dnevih, dogovorjeno urno postavko, opombe zaposlenega pri vnosih, izmene, odsotnosti in znesek za izplačilo za tega delodajalca. Osebnih financ zaposlenega, drugih virov dohodka in drugih delodajalcev ne vidi.</p>
        <h3 className="legal-h3">Preklic dostopa</h3>
        <p className="legal-p">Zaposleni lahko kadar koli prekliče dostop delodajalca v aplikaciji. Po preklicu delodajalec novih podatkov ne vidi več in ne more več dostopati do podatkov v dashboardu. Podatki, ki jih je delodajalec že izvozil ali ima v svoji evidenci, ostanejo pri njem v skladu z zakonodajo. Ponudnik preklica na zahtevo delodajalca ne more razveljaviti.</p>
        <h3 className="legal-h3">Obveznosti delodajalca</h3>
        <p className="legal-p">Delodajalec podatke zaposlenega:</p>
        <ul className="legal-list">
          <li>uporablja za evidenco dela, izračun in izplačilo plačila ter za urnik in organizacijo dela,</li>
          <li>varuje pred nepooblaščenim dostopom,</li>
          <li>obdeluje skladno z GDPR in ZVOP-2 (ima pravno podlago, zaposlene ustrezno obvesti, izpolnjuje njihove pravice).</li>
        </ul>
        <p className="legal-p">Delodajalcu je prepovedano:</p>
        <ul className="legal-list">
          <li>vnašanje dostopne kode brez prostovoljne privolitve zaposlenega,</li>
          <li>uporaba podatkov za druge namene kot za delovno razmerje (zlasti profiliranje, oglaševanje ali nadzor, ki ni potreben za delo),</li>
          <li>posredovanje podatkov tretjim osebam brez pravne podlage ali privolitve,</li>
          <li>prizadevanje za dostop po preklicu kode.</li>
        </ul>
        <p className="legal-p">Kršitev je razlog za takojšnjo trajno deaktivacijo računa delodajalca in lahko podlaga za prijavo pristojnim organom.</p>
        <h3 className="legal-h3">Vloge in obdelava podatkov</h3>
        <p className="legal-p">Za podatke, ki jih delodajalec prejme z dostopno kodo, je po vpogledu ali izvozu samostojni upravljavec v smislu čl. 4(7) GDPR in sam odgovarja za njihovo varno hrambo, omejitev dostopa, skladnost in izbris, ko jih ne potrebuje več. Izvozi (PDF, CSV) so informativni in niso uradne obračunske listine.</p>
        <p className="legal-p">Za podatke, ki jih delodajalec v dashboard vnese sam (ročno dodani zaposleni, urnik, naloge, odsotnosti, prednastavitve), je delodajalec upravljavec, Ponudnik pa obdelovalec. Ta razdelek je pogodba o obdelavi po čl. 28 GDPR:</p>
        <ul className="legal-list">
          <li>Ponudnik podatke obdeluje samo za zagotavljanje dashboarda, po dokumentiranih navodilih delodajalca (vnosi in nastavitve v dashboardu) in po potrebi za varnost in odpravljanje napak.</li>
          <li>Osebe pri Ponudniku, ki imajo dostop do podatkov, so zavezane k zaupnosti.</li>
          <li>Ponudnik izvaja ustrezne tehnične in organizacijske varnostne ukrepe in delodajalcu pomaga pri uveljavljanju pravic posameznikov in pri obveščanju o kršitvah varstva podatkov.</li>
          <li>Podobdelovalci so navedeni v Politiki zasebnosti; Ponudnik jih lahko zamenja ali doda, delodajalca pa o pomembnih spremembah obvesti in ta ima možnost ugovora.</li>
          <li>Po prenehanju računa Ponudnik podatke izbriše po postopku iz Politike zasebnosti, razen kjer zakon zahteva hrambo. Delodajalec lahko podatke pred tem izvozi.</li>
          <li>Na zahtevo delodajalca Ponudnik zagotovi informacije, potrebne za dokazovanje skladnosti.</li>
        </ul>
        <p className="legal-p">Delodajalec je odgovoren za zakonitost podatkov, ki jih vnaša, in za obveščanje zaposlenih.</p>
        <h3 className="legal-h3">Status dashboarda in cene</h3>
        <p className="legal-p">Dashboard je trenutno v fazi brezplačne bete. Pred uvedbo plačljivih nivojev Ponudnik delodajalce obvesti vsaj 30 dni vnaprej po e-pošti, jasno navede cene, pogoje in vsebino vsakega nivoja pred plačilom ter omogoči nadaljevanje brezplačne uporabe v obsegu, ki ga plačljivi model ne zajame.</p>
        <h2 className="legal-h2">PREKINITEV DOSTOPA IN PRENEHANJE RAČUNA</h2>
        <h3 className="legal-h3">Prekinitev s strani Ponudnika</h3>
        <p className="legal-p">Ponudnik lahko začasno ali trajno prekine dostop katerega koli Uporabnika, kadar koli in po lastni presoji, zlasti ob kršitvi Pogojev ali Politike zasebnosti, sumu zlorabe ali goljufije, lažnih podatkih, ugotovitvi, da je Uporabnik mlajši od 16 let brez privolitve staršev, ali sumljivi dejavnosti na računu. O deaktivaciji Uporabnika praviloma obvesti po e-pošti, razen kadar to ni mogoče ali bi ovirala preprečevanje zlorabe.</p>
        <h3 className="legal-h3">Prenehanje s strani Uporabnika</h3>
        <p className="legal-p">Uporabnik aplikacije račun izbriše v nastavitvah aplikacije, delodajalec pa v nastavitvah dashboarda. Ob izbrisu se dostopi delodajalcev do podatkov zaposlenega prekličejo, podatke pa Ponudnik izbriše po Politiki zasebnosti (kaj ostane pri delodajalcu ali skupini, je tam navedeno).</p>
        <h3 className="legal-h3">Samodejni izbris zaradi neaktivnosti</h3>
        <p className="legal-p">Račun, ki 24 mesecev ni bil aktiven, Ponudnik trajno izbriše skupaj s podatki. Pred tem Uporabnika obvesti na e-naslov računa 30, 14 in 3 dni pred izbrisom. Če se Uporabnik v tem času prijavi ali uporabi račun, se postopek prekine. Podrobnosti so v Politiki zasebnosti.</p>
        <h2 className="legal-h2">INTELEKTUALNA LASTNINA IN LICENCA</h2>
        <p className="legal-p">Aplikacija, spletna stran in dashboard, vključno s programsko kodo, vmesnikom, logotipi, besedili in drugimi elementi, so intelektualna lastnina Ponudnika in zaščiteni z zakonodajo o avtorskih pravicah.</p>
        <p className="legal-p">Ponudnik Uporabniku podeljuje omejeno, neizključno, neprenosljivo in odpoklicljivo licenco za uporabo storitev v skladu s temi Pogoji (za Uporabnike aplikacije osebno in nekomercialno, za delodajalce za poslovanje z lastnimi zaposlenimi). Brez pisnega soglasja Ponudnika je prepovedano:</p>
        <ul className="legal-list">
          <li>kopiranje ali distribucija aplikacije ali njenih delov,</li>
          <li>razstavljanje, dekompilacija ali obratno inženirstvo,</li>
          <li>prodaja, sublicenciranje ali prenos licence,</li>
          <li>komercialna uporaba aplikacije ali njenih elementov zunaj dovoljenega namena.</li>
        </ul>
        <p className="legal-p">Vsebina, ki jo Uporabnik vnese, ostane njegova. Ponudniku podeljuje pravico, da jo hrani in prikazuje v obsegu, ki je potreben za delovanje storitev.</p>
        <h2 className="legal-h2">OMEJITEV ODGOVORNOSTI</h2>
        <h3 className="legal-h3">Izključitev odgovornosti</h3>
        <p className="legal-p">Ponudnik ne odgovarja za:</p>
        <ul className="legal-list">
          <li>napake v izračunih, ki so posledica napačnih ali nepopolnih vnosov Uporabnika,</li>
          <li>izgubo podatkov pri gostujoči (demo) uporabi,</li>
          <li>začasno ali trajno nedosegljivost katere koli storitve,</li>
          <li>motnje pri tretjih ponudnikih (Supabase, Vercel, Google, Apple, Brevo, Capgo),</li>
          <li>ravnanje delodajalca s podatki, ki jih je prejel, izvozil ali vnesel sam,</li>
          <li>škodo zaposlenemu zaradi zlorabe dostopne kode ali podatkov s strani delodajalca,</li>
          <li>škodo zaradi nepravilnih ali neažurnih vnosov v skupni porabi, urnikih ali koledarjih,</li>
          <li>finančne, davčne in druge odločitve, sprejete na podlagi informacij v aplikaciji.</li>
        </ul>
        <p className="legal-p">Ponudnik v nobenem primeru ne odgovarja za posredno, naključno, posledično, posebno ali kazensko škodo (vključno z izgubljenim dobičkom, izgubljenimi podatki, izpadom poslovanja ali nepremoženjsko škodo), ki izhaja iz uporabe ali nezmožnosti uporabe storitev, ne glede na to, ali je bil o možnosti take škode obveščen.</p>
        <p className="legal-p">Ponudnik ne izključuje odgovornosti za škodo, povzročeno z naklepom ali hudo malomarnostjo. Omejitev velja v največjem obsegu, ki ga dovoljuje zakonodaja (ZVPot-1, Direktiva 2019/770/EU); pravice potrošnikov, ki jih ni mogoče izključiti, ostajajo nespremenjene.</p>
        <h3 className="legal-h3">Odgovornost za vsebino</h3>
        <p className="legal-p">Ponudnik ne preverja točnosti, zakonitosti ali primernosti vsebine, ki jo vnašajo uporabniki. Vsak Uporabnik je odgovoren za vsebino, ki jo vnese ali posreduje.</p>
        <h2 className="legal-h2">POVRAČILO ŠKODE</h2>
        <p className="legal-p">Uporabnik se zavezuje, da bo Ponudnika varoval pred zahtevki tretjih oseb ter povrnil škodo, stroške in utemeljene odvetniške stroške, ki izhajajo iz uporabe storitev v nasprotju s Pogoji, iz vsebine, ki jo je vnesel, kršitve zakonodaje ali pravic tretjih oseb ter, pri delodajalcu, iz zlorabe dostopa do podatkov zaposlenega. Ta določba velja v obsegu, ki ga dovoljuje zakonodaja, in ne posega v pravice potrošnika, ki jih ni mogoče izključiti.</p>
        <h2 className="legal-h2">PDF POROČILA IN IZVOZI</h2>
        <p className="legal-p">Poročila, ki jih ustvari aplikacija, in izvozi iz dashboarda (PDF, CSV) so informativne narave in v celoti temeljijo na vnosih. Niso certificirana računovodska dokumentacija in jih je pred predložitvijo davčnemu organu, delodajalcu ali računovodstvu treba preveriti.</p>
        <h2 className="legal-h2">CENA IN PLAČILNI POGOJI</h2>
        <p className="legal-p">Aplikacija je v trenutni različici brezplačna, dashboard pa je v fazi bete brezplačen. Ponudnik si pridržuje pravico do uvedbe plačljivih funkcionalnosti za aplikacijo ali plačljivih nivojev za dashboard. Ob uvedbi se zavezuje:</p>
        <ul className="legal-list">
          <li>obvestiti Uporabnike vsaj 30 dni vnaprej v aplikaciji in/ali po e-pošti,</li>
          <li>jasno navesti cene, pogoje in vsebino pred kakršnim koli plačilom,</li>
          <li>obstoječe brezplačne funkcionalnosti ohraniti brezplačne ali Uporabniku omogočiti izhod,</li>
          <li>plačila izvajati prek App Store, Google Play ali overjenega ponudnika plačilnih storitev.</li>
        </ul>
        <p className="legal-p">Pred uvedbo plačil bomo Pogoje in Politiko zasebnosti ustrezno posodobili.</p>
        <h2 className="legal-h2">VARSTVO OSEBNIH PODATKOV</h2>
        <p className="legal-p">Ponudnik osebne podatke obdeluje v skladu z GDPR in ZVOP-2. Podrobnosti, vključno z zunanjimi obdelovalci, so v Politiki zasebnosti, ki je sestavni del teh Pogojev in je dostopna v aplikaciji in na spletni strani. Vloge Ponudnika in delodajalca pri podatkih zaposlenih opredeljuje razdelek »Delodajalski vmesnik: posebni pogoji«. Ponudnik ima za delovanje, podporo in varnost storitev tehnični dostop do podatkov, kot je opisano v Politiki zasebnosti.</p>
        <h2 className="legal-h2">PIŠKOTKI IN ANALITIKA</h2>
        <p className="legal-p">Spletna stran <a href="https://finance4p.com" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com</a> in dashboard uporabljata piškotke. Nujni piškotki zagotavljajo delovanje in ne zahtevajo privolitve. Analitični piškotki (Google Analytics) se na spletni strani nastavijo samo po vaši izrecni privolitvi prek obvestila ob prvem obisku, ki jo lahko kadar koli umaknete. Podrobnosti so v Politiki zasebnosti.</p>
        <h2 className="legal-h2">SPREMEMBE STORITEV IN POGOJEV</h2>
        <p className="legal-p">Ponudnik lahko spremeni, dopolni ali ukine posamezne funkcionalnosti. O bistvenih spremembah storitev obvesti Uporabnike vsaj 30 dni vnaprej.</p>
        <p className="legal-p">Pogoje lahko Ponudnik posodobi. O pomembnih spremembah obvesti prek obvestila v aplikaciji oziroma dashboardu in po e-pošti vsaj 30 dni pred uveljavitvijo. Če se s spremembami ne strinjate, lahko pred uveljavitvijo brezplačno izbrišete račun in prenehate uporabljati storitve. Nadaljnja uporaba po uveljavitvi pomeni strinjanje z novimi Pogoji.</p>
        <p className="legal-p">Ti Pogoji so vedno dostopni v aplikaciji (Nastavitve → Pogoji poslovanja) in na spletni strani <a href="https://finance4p.com" target="_blank" rel="noopener noreferrer" className="legal-link">finance4p.com</a>. Starejše različice vam na zahtevo pošljemo na <a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a>.</p>
        <h2 className="legal-h2">PRENOS POSLA</h2>
        <p className="legal-p">Ob združitvi, prevzemu, prodaji sredstev ali drugem prenosu posla Ponudnika se Pogoji ter pravice in obveznosti iz njih prenesejo na pravnega naslednika. Ponudnik o tem obvesti Uporabnike v aplikaciji ali po e-pošti. Uporabnik ima v tem primeru pravico izbrisati račun, če se z novimi pogoji ne strinja.</p>
        <h2 className="legal-h2">VIŠJA SILA</h2>
        <p className="legal-p">Ponudnik ne odgovarja za neizpolnitev ali zamudo, ki je posledica okoliščin zunaj njegovega razumnega nadzora, vključno z naravnimi nesrečami, epidemijami, ukrepi organov, izpadi tretjih ponudnikov (Supabase, Vercel, Apple, Google, Brevo), kibernetskimi napadi ali splošnimi internetnimi izpadi. Uporabnike bo o tem obvestil v razumnem roku.</p>
        <h2 className="legal-h2">REŠEVANJE SPOROV</h2>
        <p className="legal-p">Za Pogoje in spore iz njih velja pravo Republike Slovenije. Pred pravnim ukrepom Uporabnik spor najprej pisno naslovi na <strong><a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></strong>; Ponudnik se zavezuje odgovoriti v 30 dneh.</p>
        <p className="legal-p">Ponudnik ne priznava nobenega izvajalca izvensodnega reševanja potrošniških sporov kot pristojnega za reševanje sporov iz teh Pogojev. Potrošnik lahko vedno uveljavlja svoje pravice tudi pri pristojnem sodišču.</p>
        <p className="legal-p">Za spore, ki jih ni mogoče rešiti sporazumno, je pristojno sodišče v Ljubljani, razen kjer zakon za potrošnike določa drugače.</p>
        <h2 className="legal-h2">SPLOŠNE DOLOČBE</h2>
        <p className="legal-p"><strong>Delna neveljavnost:</strong> če je katera določba neveljavna ali neizvršljiva, se nadomesti z veljavno, ki čim bolj ustreza prvotnemu namenu; ostale določbe ostanejo veljavne.</p>
        <p className="legal-p"><strong>Neuveljavljanje pravic:</strong> opustitev uveljavljanja pravice v posameznem primeru ne pomeni trajne odpovedi pravici.</p>
        <p className="legal-p"><strong>Celoten sporazum:</strong> Pogoji skupaj s Politiko zasebnosti so celoten sporazum glede uporabe storitev in nadomestijo prejšnje dogovore o isti temi.</p>
        <p className="legal-p"><strong>Jezik:</strong> Pogoji so sestavljeni v slovenskem jeziku in merodajna je slovenska različica.</p>
        <h2 className="legal-h2">KONTAKT</h2>
        <p className="legal-p">Za vprašanja, pritožbe ali uveljavljanje pravic:</p>
        <ul className="legal-list">
          <li>E-naslov: <strong><a href="mailto:info@finance4p.com" className="legal-link">info@finance4p.com</a></strong></li>
          <li>Telefon: +386 70 736 947 (ponedeljek–petek, 10:00–20:00)</li>
          <li>Ponudnik: Filip Kolle, Ljubljana, Slovenija</li>
        </ul>
        <p className="legal-p">Pogoji so pripravljeni v skladu s slovensko in evropsko zakonodajo (ZVPot-1, ZEPT, Direktiva 2019/770/EU, GDPR). Finance 4P ni certificirana računovodska programska oprema in ne nadomešča strokovnega finančnega ali pravnega svetovanja.</p>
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

export default TermsOfService;
