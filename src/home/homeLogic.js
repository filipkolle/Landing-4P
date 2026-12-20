import { useState } from 'react';

// Stanje interaktivnih delov strani Domov (drsniki, demo telefona, vprašanja).
const INITIAL = { h1: 96, h2: 28, n: 610, w: 370, as: 'work', tw: 'cas', tp: 'domov', hrs: [8, 8, 8, 8, 0, 0, 8, 8, 8, 8, 8, 0, 0, 8, 8].concat(Array(16).fill(0)), pm: false, fq: 0, src: 'k', hp: [0, 0, 0, 0, 4, 4, 0, 0, 0, 0, 0, 4, 4, 0, 4, 4, 4].concat(Array(14).fill(0)), ex: [], sheet: false, rep: false, sent: false, uv: '5', us: 18, uw: 16, pl: { 18: true, 21: true, 22: true }, os: {}, ab: {}, tried: {} };

function demo(S, set) {
    const mark = (key, patch = {}) => set((prev) => ({ ...patch, tried: { ...prev.tried, [key]: true } }));
    const tried = S.tried || {};
    const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    
    const DAYS = ['Pon', 'Tor', 'Sre', 'Čet', 'Pet', 'Sob', 'Ned'];
    const RATE = 10, BASEH = 72;
    const isW = S.as === 'work';
    const MD = S.hrs, hrs = MD.slice(13, 20), weekH = hrs.reduce((a, b) => a + b, 0), monthH = MD.reduce((a, b) => a + b, 0), earnK = monthH * RATE, MP = S.hp, PROJ_H = MP.reduce((a, b) => a + b, 0), PROJ_E = PROJ_H * 15, earnM = earnK + PROJ_E;
    const baseEx = [{ n: 'Najemnina', a: 400, t: 'n' }, { n: 'Hrana', a: 96, t: 'n' }, { n: 'Kava zunaj', a: 18, t: 'w' }];
    const allEx = [...S.ex].reverse().concat(baseEx);
    const sum = (t) => allEx.filter((x) => x.t === t).reduce((a, x) => a + x.a, 0);
    const sumN = sum('n'), sumW = sum('w'), spentM = sumN + sumW, leftM = earnM - spentM, def = leftM < 0;
    const sc = Math.max(earnM, spentM, 1), pc = (x) => Math.max(0, Math.min(100, x / sc * 100));
    const col = (t) => t === 'n' ? '#F3A257' : '#E5584A';
    const hrsWith = (i, v) => { const h = MD.slice(); h[i] = v; return h; };
    const isP = S.src === 'p', CAL = isP ? MP : MD, nx = (h) => (h === 0 ? 4 : h === 4 ? 8 : 0);
    const zWeek = Array.from({ length: 32 }, (_, k) => { if (k === 0) return { n: '', hl: '', bg: 'transparent', fg: '#13213A', ol: 'none', vis: 'hidden', label: '', dot: 'transparent', dd: 'none', hint: false, tap: () => {} }; const di = k - 1, h = CAL[di], oh = isP ? MD[di] : MP[di]; return { n: k, hl: h ? h + ' h' : '', bg: h === 8 ? (isP ? '#E0AE12' : '#4E86B5') : h === 4 ? (isP ? '#F7DE8A' : '#B5D0EA') : '#EEF3F9', fg: h === 8 && !isP ? '#fff' : '#13213A', ol: k === 18 ? 'inset 0 0 0 2px #13213A' : 'none', vis: 'visible', dot: isP ? '#4E86B5' : '#F2C230', dd: oh > 0 ? 'block' : 'none', hint: k === 16 && !tried.day, label: k + '. december, ' + (isP ? 'Projekt' : 'Kavarna') + ', ' + h + ' ur. Tapni za spremembo.', tap: () => mark('day', isP ? { hp: CAL.map((v, j) => (j === di ? nx(h) : v)) } : { hrs: hrsWith(di, nx(h)) }) }; });
    const zSrcChips = [{ l: 'Kavarna', on: !isP, c: '#4E86B5', tap: () => mark('src', { src: 'k' }) }, { l: 'Projekt', on: isP, c: '#F2C230', tap: () => mark('src', { src: 'p' }) }].map((c) => ({ l: c.l, c: c.c, bg: c.on ? '#13213A' : '#fff', fg: c.on ? '#fff' : '#13213A', bd: c.on ? '#13213A' : '#D5E0EC', pr: c.on ? 'true' : 'false', tap: c.tap }));
    const zCalH = CAL.reduce((a, b) => a + b, 0), zLg1 = isP ? '#F7DE8A' : '#B5D0EA', zLg2 = isP ? '#E0AE12' : '#4E86B5', zLgDot = isP ? '#4E86B5' : '#F2C230', zLgOther = isP ? 'Kavarna' : 'Projekt';
    const zShifts = [2, 3, 4].map((i) => ({ d: DAYS[i], time: '8:00 – 16:00', done: hrs[i] > 0, todo: hrs[i] === 0, tap: () => mark('urn', { hrs: hrsWith(13 + i, 8) }) }));
    const zWeeks = [{ l: 'T1', h: 24 }, { l: 'T2', h: 20 }, { l: 'T3', h: 28 }, { l: 'T4', h: weekH }].map((k, j) => ({ l: k.l, hl: k.h + ' h', bh: Math.max(6, k.h / 56 * 110), bg: j === 3 ? '#8FBBE6' : '#4E86B5' }));
    const work = [];
    hrs.forEach((h, i) => { if (h > 0) work.unshift({ l: 'Delovni čas · ' + DAYS[i], sub: 'Kavarna · ' + h + ' h', a: '+' + fmt(h * RATE) + ' €', ac: '#1E5E37', dot: '#2F8F55' }); });
    const exL = allEx.map((x) => ({ l: x.n, sub: x.t === 'n' ? 'Nujno' : 'Želje', a: '−' + x.a + ' €', ac: '#8E2F26', dot: col(x.t) }));
    const lst = (t) => allEx.filter((x) => x.t === t).map((x) => ({ l: x.n, a: x.a + ' €' }));
    const zSheetOpts = [
      { l: 'Delovni čas', sub: 'Beleži ure', v: '+8 h', dot: '#4E86B5', tap: () => { const k = hrs.indexOf(0); mark('add', { hrs: k >= 0 ? hrsWith(13 + k, 8) : MD, sheet: false }); } },
      { l: 'Hrana', sub: 'Odhodek · nujno', v: '−14 €', dot: col('n'), tap: () => mark('add', { ex: S.ex.concat([{ n: 'Hrana', a: 14, t: 'n' }]), sheet: false }) },
      { l: 'Kava zunaj', sub: 'Odhodek · želje', v: '−4 €', dot: col('w'), tap: () => mark('add', { ex: S.ex.concat([{ n: 'Kava zunaj', a: 4, t: 'w' }]), sheet: false }) },
      { l: 'Nakup', sub: 'Odhodek · želje', v: '−39 €', dot: col('w'), tap: () => mark('add', { ex: S.ex.concat([{ n: 'Nakup', a: 39, t: 'w' }]), sheet: false }) }
    ];
    const mk = (list, cur, key) => list.map(([k, l]) => ({
      l,
      bg: cur === k ? '#13213A' : 'transparent',
      fg: cur === k ? '#fff' : '#56708A',
      go: () => {
        const track = key === 'tw' && k === 'urnik' ? 'urn'
          : key === 'tw' && k === 'ana' ? 'ana'
          : key === 'tp' && k === 'kat' ? 'kat'
          : key === 'tp' && k === 'zgod' ? 'zgo'
          : key === 'tp' && k === 'cas' ? 'p4cas'
          : null;
        if (track) mark(track, { [key]: k, sheet: false, rep: false });
        else set({ [key]: k, sheet: false, rep: false });
      }
    }));
    const zTabs = isW ? mk([['cas', 'Delovni čas'], ['urnik', 'Urnik'], ['ana', 'Analitika']], S.tw, 'tw') : mk([['domov', 'Domov'], ['cas', 'Delovni čas'], ['kat', 'Kategorije'], ['zgod', 'Zgodovina']], S.tp, 'tp');
    const tipsW = { cas: monthH > 88 ? 'Ta mesec že ' + fmt(earnM) + ' € zaslužka. Poglej še Urnik.' : 'Tapni dan v mesecu: ure in zaslužek se takoj preračunajo.', urnik: 'Izberi dan in tapni Zabeleži ure: izmena postane delovni čas.', ana: 'Ure in zaslužek po mesecih, ločeno za Kavarno in Projekt.' };
    const tipsP = { domov: 'Tapni + spodaj desno in dodaj odhodek: takoj vidiš, koliko ti ostane.', cas: 'Isti vnos ur kot pri delovnem asistentu. Zaslužek gre samodejno med prihodke.', kat: 'Vsak odhodek je nujen ali želja. Tako vidiš, kam gre denar.', zgod: 'Ure in odhodki v enem seznamu, kot en pregled nad vsem.' };
    const zBadge = isW ? 'Delovni asistent · ure in zaslužek' : '4P asistent · ure in finance skupaj';
    const zTip = isW ? tipsW[S.tw] : tipsP[S.tp];
    const uw = Math.max(1, Math.min(27, S.uw)), us = S.us, uKey = (o, k, v) => Object.assign({}, o, { [k]: v });
    const lgH = (d) => MD[d - 1], isPl = (d) => !!S.pl[d], isOp = (d) => S.os[d] === 'open', dayTot = (d) => lgH(d) + (isPl(d) ? 8 : 0);
    const hlOf = (d) => S.ab[d] ? 'odsoten' : dayTot(d) ? dayTot(d) + ' h' : '';
    const zUDays = [0, 1, 2, 3, 4].map((j) => { const d = uw + j, sel = d === us; return { wd: DAYS[d % 7], n: d, hl: hlOf(d), dot: isOp(d) ? 'block' : 'none', bg: sel ? '#13213A' : '#fff', fg: sel ? '#fff' : '#13213A', label: DAYS[d % 7] + ' ' + d + '. december', tap: () => set({ us: d }) }; });
    const zUMon = Array.from({ length: 32 }, (_, k) => { if (k === 0) return { n: '', hl: '', bg: 'transparent', fg: '#13213A', ol: 'none', vis: 'hidden', dot: 'none', label: '', tap: () => {} }; const lg = lgH(k) > 0; return { n: k, hl: lg ? lgH(k) + ' h' : isPl(k) ? 'plan' : '', bg: lg ? '#4E86B5' : isPl(k) ? '#D6E6F5' : '#EEF3F9', fg: lg ? '#fff' : '#13213A', ol: k === us ? 'inset 0 0 0 2px #13213A' : 'none', vis: 'visible', dot: isOp(k) ? 'block' : 'none', label: k + '. december', tap: () => set({ us: k, uv: '5', uw: Math.max(1, Math.min(27, k - 2)) }) }; });
    const hasAny = isOp(us) || isPl(us) || lgH(us) > 0 || S.ab[us];
    const urn = {
      zU5: S.uv === '5', zUM: S.uv === 'm', zU5Bg: S.uv === '5' ? '#13213A' : 'transparent', zU5Fg: S.uv === '5' ? '#fff' : '#56708A', zUMBg: S.uv === 'm' ? '#13213A' : 'transparent', zUMFg: S.uv === 'm' ? '#fff' : '#56708A',
      zUV5: () => set({ uv: '5' }), zUVM: () => set({ uv: 'm' }), zUPrev: () => set({ uw: Math.max(1, uw - 3) }), zUNext: () => set({ uw: Math.min(27, uw + 3) }),
      zUDays, zUMon, zUHead: DAYS[us % 7] + ', ' + us + '. december' + (us === 18 ? ' · danes' : ''),
      zUAb: !!S.ab[us], zUOs: isOp(us), zUPl: isPl(us), zULg: lgH(us) > 0, zULgH: lgH(us), zULgE: fmt(lgH(us) * RATE), zUEmpty: !hasAny,
      zUDecl: () => set({ os: uKey(S.os, us, 'declined') }), zUJoin: () => set({ os: uKey(S.os, us, 'joined'), pl: uKey(S.pl, us, true) }),
      zULog: () => set({ hrs: hrsWith(us - 1, 8), pl: uKey(S.pl, us, false) }), zUPlan: () => set({ pl: uKey(S.pl, us, true) }),
      zUAbs: () => set({ ab: uKey(S.ab, us, !S.ab[us]) }), zUAbsL: S.ab[us] ? 'Prekliči odsotnost' : 'Sporoči odsotnost'
    };
    const hist = [['Jul', 64, 12], ['Avg', 80, 20], ['Sep', 88, 16], ['Okt', 96, 24], ['Nov', 84, 32], ['Dec', monthH, PROJ_H]], mxH = Math.max(130, ...hist.map((r) => r[1] + r[2]));
    const sumK = hist.reduce((a, r) => a + r[1], 0), sumP = hist.reduce((a, r) => a + r[2], 0), eK = sumK * RATE, eP = sumP * 15;
    const ana = {
      zAllH: monthH + PROJ_H, zEarnK: fmt(earnK), zProjH: PROJ_H, zProjE: fmt(PROJ_E),
      zAnaBars: hist.map(([m, k, p]) => ({ m, t: (k + p) + ' h', kb: k ? Math.max(3, k / mxH * 96) : 0, pb: p ? Math.max(3, p / mxH * 96) : 0, cur: m === 'Dec' ? '#13213A' : '#56708A' })),
      zAnaRows: hist.map(([m, k, p]) => ({ m, h: (k + p) + ' h', e: fmt(k * RATE + p * 15) + ' €' })),
      zSrcKH: sumK, zSrcKE: fmt(eK), zSrcPH: sumP, zSrcPE: fmt(eP), zSrcKW: eK / (eK + eP) * 100, zSrcPW: eP / (eK + eP) * 100, zAnaTH: sumK + sumP, zAnaTE: fmt(eK + eP)
    };
    const FAQ = [['Kako mi Finance 4P pomaga pri beleženju delovnih ur?', 'Finance 4P poenostavi beleženje delovnih ur tako, da na podlagi vnesenega časa avtomatično izračuna tvoje dohodke. Poleg tega generira poročila, ki jih lahko takoj posreduješ delodajalcu, s čimer prihraniš čas in imaš vedno popoln pregled nad opravljenim delom.'], ['Ali je aplikacija primerna za študentsko delo?', 'Absolutno. Finance 4P je idealna za študente, ki delajo preko napotnic. Omogoča natančno vodenje ur, izračun neto zaslužka in pregledno arhiviranje vseh opravljenih del, kar ti olajša nadzor nad izplačili.'], ['Kako lahko z aplikacijo optimiziram svoje mesečne stroške?', 'Z enostavnim in preglednim kategoriziranjem stroškov točno izveš, kam odteka tvoj denar. Aplikacija ti pomaga spremljati porabo v realnem času, zastaviti finančne cilje in poiskati priložnosti za varčevanje.'], ['Ali so moji podatki varni?', 'Da. Varnost vaših podatkov je naša prioriteta. Vse podatke šifriramo in smo popolnoma v skladu z GDPR uredbo.'], ['Koliko stane aplikacija?', 'Aplikacija Finance 4P je popolnoma brezplačna za vse uporabnike, saj si želimo omogočiti boljši finančni nadzor čim širšemu krogu ljudi.'], ['Koliko časa mi bo vzelo dnevno beleženje?', 'Zelo malo. Aplikacija je zasnovana tako, da vnos traja manj kot 10 sekund. Cilj je, da beleženje postane tvoja najlažja dnevna navada.'], ['Ali mi bo aplikacija dejansko pomagala prihraniti denar?', 'Aplikacija sama po sebi ne varčuje namesto tebe, ti pa omogoča jasen vpogled v tvoje potrošniške navade. Ko enkrat vidiš, kam točno polzi tvoj denar, lahko svoje navade prilagodiš in začneš načrtno varčevati za tisto, kar ti je zares pomembno.'], ['Ali lahko spremljam prihodke iz različnih virov?', 'Seveda. Finance 4P omogočajo poljubno kategorizacijo prihodkov, kar je idealno za vse, ki imajo več različnih virov zaslužka (npr. študentsko delo, s.p., redna zaposlitev).'], ['Ali je aplikacija primerna tudi za začetnike?', 'Absolutno. Brez kompliciranih računovodskih izrazov. Aplikacija te vodi korak za korakom, da dobiš takojšen občutek nadzora in varnosti.'], ['Zakaj bi uporabil Finance 4P namesto Excela ali beležke?', 'Ker je tvoj telefon vedno s tabo. Poleg tega Finance 4P avtomatsko generira analitike in grafikone, ki bi ti v Excelu vzeli ure ročnega dela.'], ['Na katerih napravah deluje aplikacija?', 'Finance 4P je na voljo za iOS (iPhone) in Android naprave. Podpiramo vse naprave z iOS 15+ in Android 8+.']];
    const zFaq = FAQ.map((f, i) => { const o = S.fq === i; return { q: f[0], a: f[1], rows: o ? '1fr' : '0fr', ex: o ? 'true' : 'false', cbg: o ? '#D6EAFF' : 'rgba(255,255,255,.06)', cfg: o ? '#0A1424' : '#D6EAFF', rot: o ? 'rotate(180deg)' : 'rotate(0deg)', ao: o ? 1 : 0, tap: () => set({ fq: o ? -1 : i }) }; });
    const zDoc = [];
    MD.forEach((h, i) => { const dl = DAYS[(i + 1) % 7] + ' ' + (i + 1) + '. 12.'; if (!isP && h > 0) zDoc.push({ d: dl, c: '#4E86B5', a: '8:00', o: h === 8 ? '16:00' : '12:00', h: h + ' h' }); if (isP && MP[i] > 0) zDoc.push({ d: dl, c: '#F2C230', a: '17:00', o: (17 + MP[i]) + ':00', h: MP[i] + ' h' }); });
    const copy = isW ? {
      zTitle: 'Beležiš ure. Zaslužek se izračuna sam.',
      zText: 'Za zaposlene in študente, ki želijo imeti delovni čas pod nadzorom. Vpišeš ure, aplikacija pa za vsak vir dohodka izračuna zaslužek.',
      zBullets: [{ t: 'Beleženje delovnih ur po dnevih' }, { t: 'Zaslužek za vsak vir dohodka posebej' }, { t: 'Urnik z izmenami, ki jih z enim klikom zabeležiš' }],
      zHint: 'Klikljiv koncept: tapni dneve in izmene. Številke so primer za ponazoritev.'
    } : {
      zTitle: 'Ure postanejo tvoje finance.',
      zText: 'Isto beleženje ur, a zaslužek se samodejno steče v tvoj denarni tok. Dodaš še odhodke in imaš popolno finančno sliko.',
      zBullets: [{ t: 'Vse, kar zna delovni asistent' }, { t: 'Odhodki, nujni stroški in želje na enem mestu' }, { t: 'Vidiš, koliko ti ostane ta mesec' }],
      zHint: 'Klikljiv koncept: tapni dneve, zavihke in gumb +. Številke so primer za ponazoritev.'
    };
    const zSteps = isW ? [
      {
        id: 'day',
        title: 'Tapni dan v koledarju',
        sub: 'Ure in zaslužek se takoj preračunajo',
        done: !!tried.day,
        active: S.tw === 'cas' && !S.rep,
        tap: () => mark('day', { tw: 'cas', rep: false, sheet: false, hrs: hrsWith(15, nx(MD[15])) }),
      },
      {
        id: 'src',
        title: 'Primerjaj Kavarna / Projekt',
        sub: 'Ločen izračun za vsak vir dohodka',
        done: !!tried.src,
        active: S.tw === 'cas' && !S.rep && isP,
        tap: () => mark('src', { tw: 'cas', rep: false, sheet: false, src: isP ? 'k' : 'p' }),
      },
      {
        id: 'urn',
        title: 'Odpri Urnik in zabeleži izmeno',
        sub: 'En klik spremeni plan v oddelane ure',
        done: !!tried.urn,
        active: S.tw === 'urnik',
        tap: () => mark('urn', { tw: 'urnik', rep: false, sheet: false }),
      },
      {
        id: 'rep',
        title: 'Odpri PDF poročilo ur',
        sub: 'Pripravljeno za pošiljanje delodajalcu',
        done: !!tried.rep,
        active: S.rep,
        tap: () => mark('rep', { tw: 'cas', rep: true, sent: false, sheet: false }),
      },
    ] : [
      {
        id: 'add',
        title: 'Tapni + in dodaj vnos',
        sub: 'Dodaj odhodek ali ure v 2 sekundah',
        done: !!tried.add,
        active: S.sheet,
        tap: () => mark('add', { tp: 'domov', sheet: true, rep: false }),
      },
      {
        id: 'kat',
        title: 'Preveri Kategorije',
        sub: 'Nujni stroški in želje na enem mestu',
        done: !!tried.kat,
        active: S.tp === 'kat',
        tap: () => mark('kat', { tp: 'kat', sheet: false, rep: false }),
      },
      {
        id: 'zgo',
        title: 'Preglej Zgodovino',
        sub: 'Vsi vnosi ur in odhodkov skupaj',
        done: !!tried.zgo,
        active: S.tp === 'zgod',
        tap: () => mark('zgo', { tp: 'zgod', sheet: false, rep: false }),
      },
      {
        id: 'p4cas',
        title: 'Beleži ure v 4P asistentu',
        sub: 'Zaslužek gre samodejno med prihodke',
        done: !!tried.p4cas,
        active: S.tp === 'cas',
        tap: () => mark('p4cas', { tp: 'cas', sheet: false, rep: false }),
      },
    ];
    const zTriedCount = zSteps.filter((st) => st.done).length;
    const zTriedTotal = zSteps.length;
    const zTriedPct = Math.round((zTriedCount / Math.max(1, zTriedTotal)) * 100);
    const zInteracted = Object.keys(tried).length > 0;
    const zHintRep = isW && S.tw === 'cas' && !S.rep && !tried.rep;
    const zHintFab = !isW && !S.sheet && !tried.add;
    return {
      ...copy, zBadge, zTip, zWeek, zShifts, zWeeks, zTabs, zSheetOpts,
      zSteps, zTriedCount, zTriedTotal, zTriedPct, zInteracted, zHintRep, zHintFab,
      zAsDesc: isW ? 'Beleži delovne ure in spremljaj zaslužek.' : 'Popoln pregled nad delom in osebnimi financami.',
      zWOn: isW ? 'true' : 'false', zPOn: isW ? 'false' : 'true',
      zWBg: isW ? '#fff' : 'transparent', zWFg: isW ? '#0A1424' : 'rgba(255,255,255,.9)',
      zPBg: isW ? 'transparent' : '#fff', zPFg: isW ? 'rgba(255,255,255,.9)' : '#0A1424',
      zSetW: () => set({ as: 'work', sheet: false, rep: false }), zSetP: () => set({ as: 'p4', sheet: false, rep: false }),
      zRep: S.rep, zSendTodo: !S.sent, zSendDone: S.sent, zDoc, ...urn, ...ana,
      zOpenRep: () => mark('rep', { rep: true, sent: false }), zCloseRep: () => set({ rep: false }), zSend: () => mark('rep', { sent: true }),
      zOpen: () => mark('add', { sheet: true }), zClose: () => set({ sheet: false }),
      zCas: isW ? S.tw === 'cas' : S.tp === 'cas', zUrn: isW && S.tw === 'urnik', zAna: isW && S.tw === 'ana',
      zDom: !isW && S.tp === 'domov', zKat: !isW && S.tp === 'kat', zZgo: !isW && S.tp === 'zgod',
      zFab: !isW && !S.sheet, zSheet: !isW && S.sheet,
      zFaq, zPm: () => set({ pm: !S.pm }), zPmB: S.pm ? 9 : 0, zPmPr: S.pm ? 'true' : 'false', zPmLabel: S.pm ? 'Zasebni način: vklopljen' : 'Zasebni način: izklopljen', zPmBg: S.pm ? '#13213A' : '#fff', zPmFg: S.pm ? '#fff' : '#13213A', zPmBd: S.pm ? '#13213A' : '#B9C9DA', zMonthH: monthH, zAllM: zCalH, zSrcName: isP ? 'Projekt' : 'Kavarna', zCalH, zSrcChips, zLg1, zLg2, zLgDot, zLgOther, zWeekH: weekH, zWeekE: fmt(weekH * RATE), zEarn: fmt(earnM), zSpent: fmt(spentM),
      zLeft: (def ? '−' : '+') + fmt(Math.abs(leftM)), zLeftColor: def ? '#8E2F26' : '#1E5E37',
      zSN: pc(sumN), zSW: pc(sumW), zSL: pc(Math.max(leftM, 0)),
      zSumN: fmt(sumN), zSumW: fmt(sumW), zPN: spentM ? sumN / spentM * 100 : 0, zPW: spentM ? sumW / spentM * 100 : 0,
      zLstN: lst('n'), zLstW: lst('w'),
      zRecent: exL.slice(0, 2).concat(work.slice(0, 1)), zLedger: work.concat([{ l: 'Projekt', sub: PROJ_H + ' h', a: '+' + fmt(PROJ_E) + ' €', ac: '#1E5E37', dot: '#2F8F55' }], exL)
    };
}

function build(S, set) {
    
    const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const e1 = S.h1 * 10, e2 = S.h2 * 15, earn = e1 + e2, spent = S.n + S.w, left = earn - spent, deficit = left < 0;
    const scale = Math.max(earn, spent, 1);
    const pc = (x) => Math.max(0, Math.min(100, x / scale * 100));
    const val = (e) => Number(e && e.target ? e.target.value : e);
    const calc = {
      h1: S.h1, h2: S.h2, n: S.n, w: S.w, nn: fmt(S.n), ww: fmt(S.w),
      p1: S.h1 / 2, p2: S.h2, pn: S.n / 15, pw: S.w / 10,
      e1: fmt(e1), e2: fmt(e2), ht: S.h1 + S.h2, earn: fmt(earn), spent: fmt(spent),
      left: (deficit ? '\u2212' : '+') + fmt(Math.abs(left)), leftColor: deficit ? '#F4A39A' : '#7FE09A', deficit,
      sN: pc(S.n), sW: pc(S.w), sL: pc(Math.max(left, 0)), mk: pc(earn),
      msg: deficit ? 'Primanjkuje ti ' + fmt(-left) + ' €. Zmanjšaj želje ali dodaj ure in poglej, kako se spremeni slika.' : 'Ta mesec ti ostane ' + fmt(left) + ' €, ki jih lahko porabiš ali prihraniš.',
      setH1: (e) => set({ h1: val(e) }), setH2: (e) => set({ h2: val(e) }),
      setN: (e) => set({ n: val(e) }), setW: (e) => set({ w: val(e) })
    };
    const stores = [
      { href: 'https://apps.apple.com/si/app/finance-4p/id6762084663', apple: true, play: false, label: 'Prenesi za iPhone' },
      { href: 'https://play.google.com/store/apps/details?id=com.finance4p.app&hl=en', apple: false, play: true, label: 'Prenesi za Android' }
    ];
    let downloadHref = '#prenos';
    let isIOS = false;
    let isAndroid = false;
    if (typeof navigator !== 'undefined') {
      const ua = navigator.userAgent || '';
      isIOS = (/iPad|iPhone|iPod/.test(ua) && !window.MSStream) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      isAndroid = /android/i.test(ua);
      if (isIOS) downloadHref = stores[0].href;
      else if (isAndroid) downloadHref = stores[1].href;
    }
    return { stores, downloadHref, isIOS, isAndroid, ...calc, ...demo(S, set) };
}

export function useHomeVals() {
  const [S, setS] = useState(INITIAL);
  const set = (o) => setS((prev) => ({ ...prev, ...(typeof o === 'function' ? o(prev) : o) }));
  return build(S, set);
}
