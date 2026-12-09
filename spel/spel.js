/* One in a million (arbetsnamn Ljusår) – prototyp. Vanilla JS, KaTeX, math.js. Rättningen görs av fragor/kontroll.js (LjusarKontroll). */
(function () {
  'use strict';

  // ---------- Konstanter ----------
  const BANKER = ['berakna', 'trigonometri', 'derivata', 'integraler', 'komplexa-tal'];
  const DAGENS_NIVAER = ['E', 'E', 'E', 'C', 'C', 'C', 'A'];
  // Svarstid (Tage 9 dec: mer tid, särskilt för derivata och integraler).
  const DAGENS_TIDER = [60, 60, 75, 90, 100, 110, 150];
  const FRI_TID = { E: 60, C: 90, A: 150 };
  const EXTRA_TID = 30;   // extra sekunder för funktionssvar och kapitel 2 och 3
  const NIVAER = ['Gatlykta', 'Rymdskrot', 'Stjärnbild', 'Nebulosa', 'Pulsar', 'En på miljonen'];
  const POANG = { 'Gatlykta': 10, 'Rymdskrot': 15, 'Stjärnbild': 30, 'Nebulosa': 60, 'Pulsar': 85, 'En på miljonen': 100 };
  // Poäng efter snabbhet (Tage 9 dec): andel av tiden som gått när rätt svar skickas.
  const TIDSSTEG = [[0.20, 'En på miljonen'], [0.35, 'Pulsar'], [0.50, 'Nebulosa'], [0.65, 'Stjärnbild'], [0.80, 'Rymdskrot'], [Infinity, 'Gatlykta']];
  function nivaForTid(sek, tid) { const a = sek / tid; return TIDSSTEG.find(([g]) => a <= g)[1]; }
  function tidsgrans(n, tid) { const k = TIDSSTEG.findIndex(x => x[1] === n); return k < 0 || !isFinite(TIDSSTEG[k][0]) ? null : Math.floor(TIDSSTEG[k][0] * tid); }
  const SYMBOL = { 'Gatlykta': '🟡', 'Rymdskrot': '⚪', 'Stjärnbild': '🔵', 'Nebulosa': '🟣', 'Pulsar': '🟢', 'En på miljonen': '🌟' };
  // Andel av NP-poängen per avsnitt (12 prov, utan fördjupning), från speldesignen.
  const VIKT = { '3.1': 15, '3.2': 12, '2.3': 11, '1.2': 9, '4.1': 9, '1.3': 7, '2.1': 7, '2.2': 6, '4.4': 6, '1.4': 5, '1.1': 4, '2.4': 4, '4.3': 4, '4.2': 3 };
  const KAPITEL = { '1': 'Trigonometri', '2': 'Derivata', '3': 'Integraler', '4': 'Komplexa tal' };
  const MILSTOLPAR = [[300, 'Månen'], [1200, 'Mars'], [2500, 'Saturnus'], [4500, 'Oorts moln'], [7000, 'Proxima Centauri']];
  const MANADER = ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
  const LAGRING = 'ljusar.v1';
  const VERSION = '9 dec 12:00';   // syns längst ned på startsidan, så att man ser om sidan är uppdaterad

  // ---------- Tillstånd ----------
  let fragor = [];            // alla giltiga frågor
  let anvanderExempel = false;
  let pass = null;            // pågående pass
  let timer = null;
  let minne = null;           // reserv om localStorage saknas
  const app = () => document.getElementById('app');

  // ---------- Lagring ----------
  function las() {
    if (minne) return JSON.parse(JSON.stringify(minne));
    try { return Object.assign({ resor: {}, forsok: [], namn: '' }, JSON.parse(localStorage.getItem(LAGRING) || '{}')); }
    catch (e) { return { resor: {}, forsok: [], namn: '' }; }
  }
  function spara(d) { try { localStorage.setItem(LAGRING, JSON.stringify(d)); } catch (e) { minne = d; } }

  // ---------- Hjälp ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tusen = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  function idag() { return datumStr(new Date()); }
  function datumStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function snyggtDatum(s) { const [, m, d] = s.split('-').map(Number); return d + ' ' + MANADER[m - 1]; }
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function slump(seed) { let a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function renderaMatte(el) {
    if (window.renderMathInElement) renderMathInElement(el, { delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }], throwOnError: false });
  }
  function tex(s, display) { try { return katex.renderToString(s, { throwOnError: false, displayMode: !!display }); } catch (e) { return esc(s); } }
  function namnLista(q) { const n = q.svar && q.svar.namn; return Array.isArray(n) ? n : [n || 'x']; }
  function nivaKlass(n) { return 'n-' + String(n).replace(/ /g, '-'); }

  // ---------- Inmatning: spelarens text -> math.js-text ----------
  // LaTeX från spelaren (t.ex. kopierat): \sqrt{2}, \frac{a}{b}, \pi, \cdot, \left( ... -> vanlig text.
  function franLatex(s) {
    if (!/[\\{}$]/.test(s)) return s;
    s = s.replace(/\$/g, '').replace(/\\(left|right|displaystyle|,|;|!|:|quad)/g, ' ')
      .replace(/\\(?:text|mathrm|operatorname)\{([^{}]*)\}/g, '$1')
      .replace(/\^\s*\{?\s*\\circ\s*\}?/g, '°').replace(/\\circ/g, '°')
      .replace(/\\pi/g, 'π').replace(/\\(cdot|times)/g, '*').replace(/\\div/g, '/')
      .replace(/\\(arcsin|arccos|arctan|sin|cos|tan|ln|log|arg)\b/g, '$1 ');
    for (let k = 0; k < 10; k++) {
      const f = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))').replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)');
      if (f === s) break; s = f;
    }
    return s.replace(/\\sqrt/g, 'sqrt').replace(/\{/g, '(').replace(/\}/g, ')').replace(/\\/g, ' ');
  }
  function normalisera(s, variabel) {
    s = franLatex(String(s).trim()).trim();
    if (!/,\s*[a-zA-Z]\s*=/.test(s)) s = s.replace(/^[a-zA-Z]'*\s*(\([^()=]*\))?\s*=(?!=)\s*/, '');
    s = s
      .replace(/[−–]/g, '-').replace(/[·×⋅]/g, '*').replace(/÷/g, '/')
      .replace(/π/g, ' pi ').replace(/√/g, 'sqrt').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\bln\b/g, 'log').replace(/\barc(sin|cos|tan)\b/g, 'a$1');
    s = s.replace(/(^|[^a-z])i\s*(?=sin|cos|tan|sqrt|log|e\^|pi\b|\d)/g, '$1i*');
    // e^iπ/4, e^-iπ/3, e^2x -> e^(iπ/4), e^(-iπ/3), e^(2x): exponent utan parentes läses som man menar.
    s = s.replace(/e\s*\^\s*(-?\s*[0-9.]*\s*(?:i\s*\*?\s*pi|pi\s*\*?\s*i|i)\s*(?:\/\s*[0-9]+)?)(?![\w(])/g, (m, e) => 'e^(' + e.trim() + ')')
      .replace(/e\s*\^\s*(-?[0-9.]+\s*[a-z])(?![\w(^])/g, 'e^($1)');
    // sqrt3, sqrt 3, sqrt2i -> sqrt(3), sqrt(2)i ; sqrt x -> sqrt(x)
    s = s.replace(/sqrt\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)').replace(/sqrt\s*([a-z])(?![a-z(])/g, 'sqrt($1)');
    // sin 2x, sin^2 x, sin²(x), cosx -> sin(2x), sin(x)^2, ...
    let ut = '', i = 0;
    const fn = /^(sin|cos|tan|log)/;
    while (i < s.length) {
      const m = s.slice(i).match(fn);
      const foreg = i > 0 ? s[i - 1] : '';
      if (m && !/[a-z]/i.test(foreg)) {
        let j = i + m[1].length, pot = '';
        const p = s.slice(j).match(/^\s*\^\s*(\d+)/);
        if (p) { pot = p[1]; j += p[0].length; }
        while (s[j] === ' ') j++;
        let arg;
        if (s[j] === '(') {
          let djup = 0, k = j;
          for (; k < s.length; k++) { if (s[k] === '(') djup++; else if (s[k] === ')') { djup--; if (djup === 0) break; } }
          arg = s.slice(j + 1, k); j = k + 1;
          arg = normalisera(arg);
        } else {
          const a = s.slice(j).match(/^(\d*\.?\d*)\s*\*?\s*pi\s*(?:\/\s*\d+)?/) || s.slice(j).match(/^(\d*\.?\d*)\s*(pi|[a-z])?/);
          arg = a ? (/pi/.test(a[0]) && /\//.test(a[0]) ? a[0].trim() : a[1] + (a[2] || '')) : '';
          j += a ? a[0].length : 0;
        }
        ut += m[1] + '(' + arg + ')' + (pot ? '^' + pot : '');
        i = j;
      } else { ut += s[i]; i++; }
    }
    // x(x-3) -> x*(x-3), (x-1)(x-3) fungerar redan i math.js
    if (variabel) ut = ut.replace(new RegExp('(^|[^a-zA-Z])' + variabel + '\\s*\\(', 'g'), '$1' + variabel + '*(');
    ut = ut.replace(/(^|[^a-zA-Z])i\s*\(/g, '$1i*(');
    // Ihopskrivna faktorer: pix, 2pii, pi(x-1), ex^2, xx -> pi*x, 2pi*i, pi*(x-1), e*x^2, x*x
    ut = ut.replace(/(^|[^a-zA-Z])pi\s*(?=[a-z(]|\d)/g, '$1pi*').replace(/(^|[^a-zA-Z])e(?=[a-df-wyz]|x(?!p))/g, '$1e*');
    if (variabel) { const r = new RegExp('(^|[^a-zA-Z])(' + variabel + '{2,})(?![a-zA-Z(])', 'g'); ut = ut.replace(r, (m, f, v) => f + v.split('').join('*')); }
    // √3/4 i och √8/2(1-i) betyder (√3/4)·i och (√8/2)·(1-i), som på papper.
    ut = ut.replace(/\/\s*(\d+(?:\.\d+)?)\s*(?=i(?![a-z])|\()/g, '/$1*');
    return ut.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').trim();
  }
  // kontroll.js normaliserar själv (π, √, decimalkomma, sin 2x ...). Vi skickar råtexten.
  function norm(s) { const K = window.LjusarKontroll; return K && K.normalisera ? K.normalisera(s) : normalisera(s); }
  function svarsvarde(q, falt) {
    const namn = namnLista(q);
    const v = q.svar.typ === 'funktion' ? (q.svar.variabel || 'x') : null;
    if (namn.length === 1) return normalisera(falt[0], v);
    const o = {}; namn.forEach((n, k) => { o[n] = normalisera(falt[k], v); }); return o;
  }
  function svarsvisning(q, falt) {
    const namn = namnLista(q);
    return namn.length === 1 ? falt[0].trim() : namn.map((n, k) => n + ' = ' + falt[k].trim()).join(', ');
  }

  // ---------- Frågebanken ----------
  async function laddaBanker() {
    const K = window.LjusarKontroll;
    const giltig = q => {
      if (!q || !q.id || !q.niva || !q.svar || !q.kontroll) return false;
      if (K && K.validera) { try { const r = K.validera(q); if (r === false || (r && r.ok === false) || (Array.isArray(r) && r.length)) return false; } catch (e) { return false; } }
      return true;
    };
    const lista = [];
    const status = [];
    // Enfilsversionen (ljusar.html) har bankerna inbakade och behöver ingen webbserver.
    if (window.LJUSAR_BANKER) {
      for (const [b, d] of Object.entries(window.LJUSAR_BANKER)) {
        const alla = d.fragor || [], ok = alla.filter(giltig);
        ok.forEach(q => lista.push(q)); status.push([b, ok.length + ' av ' + alla.length]);
      }
    }
    for (const b of (window.LJUSAR_BANKER ? [] : BANKER)) {
      try {
        const r = await fetch('fragor/' + b + '.json', { cache: 'no-cache' });
        if (!r.ok) { status.push([b, 'saknas']); continue; }
        const d = await r.json();
        const alla = d.fragor || [];
        const ok = alla.filter(giltig);
        ok.forEach(q => lista.push(q));
        status.push([b, ok.length + ' av ' + alla.length]);
      } catch (e) { status.push([b, 'kunde inte läsas']); }
    }
    if (lista.length < 7 && !window.LJUSAR_BANKER) {
      try {
        const r = await fetch('spel/exempel.json', { cache: 'no-cache' });
        const d = await r.json();
        d.fragor.filter(giltig).forEach(q => { if (!lista.some(x => x.id === q.id)) lista.push(q); });
        anvanderExempel = true;
      } catch (e) { /* inga exempel */ }
    }
    lista.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
    fragor = lista;
    window.LJUSAR_STATUS = status;
  }

  // Väljer ett pass: E,E,E,C,C,C,A, viktat efter NP-andel, högst en fråga per avsnitt när det går.
  function valjPass(seedStr, filter) {
    const r = slump(hash(seedStr));
    const pool = fragor.filter(q => !filter || filter(q));
    const valda = [], avsnitt = new Set();
    // Tage 9 dec: frågor med ett bestämt svar (uppgiftstyp "berakna") går först; "ge ett exempel"-frågor fyller bara luckor.
    const berakna = pool.filter(q => q.uppgiftstyp === 'berakna');
    for (const niva of DAGENS_NIVAER) {
      const ej = q => !valda.includes(q);
      let kb = berakna.filter(q => ej(q) && q.niva === niva && !avsnitt.has(q.avsnitt));
      if (!kb.length) kb = berakna.filter(q => ej(q) && q.niva === niva);
      if (kb.length) { valda.push(viktat(kb)); avsnitt.add(valda[valda.length - 1].avsnitt); continue; }
      let kand = pool.filter(q => ej(q) && q.niva === niva && !avsnitt.has(q.avsnitt));
      if (!kand.length) kand = pool.filter(q => ej(q) && q.niva === niva);
      if (!kand.length) kand = pool.filter(ej);
      if (!kand.length) break;
      valda.push(viktat(kand)); avsnitt.add(valda[valda.length - 1].avsnitt);
    }
    function viktat(kand) {
      const vikter = kand.map(q => VIKT[q.avsnitt] || 3);
      let t = r() * vikter.reduce((a, b) => a + b, 0), k = 0;
      while (t >= vikter[k] && k < kand.length - 1) { t -= vikter[k]; k++; }
      return kand[k];
    }
    // Sortera E -> C -> A så att svårigheten växer.
    const ordning = { E: 0, C: 1, A: 2 };
    return valda.sort((a, b) => ordning[a.niva] - ordning[b.niva]);
  }

  // ---------- Startskärm ----------
  function visaStart() {
    stoppaTimer(); pass = null; liveLamna();
    setStrecka('');
    const d = las();
    const dag = idag();
    const resa = d.resor[dag];
    const klarIdag = resa && resa.klar;
    const avsnittIBank = [...new Set(fragor.map(q => q.avsnitt))].sort();
    Scen.visaMatare(false); Scen.satHojd(0);
    app().innerHTML = `
      <section class="hjalte">
        <div class="overrad">Matte 4 · nationella provet</div>
        <h1>One in a million</h1>
        <p>Sju frågor om dagen. Ju snabbare du svarar rätt, desto högre stiger raketen.</p>
        <div class="ramp"><div class="glod"></div>${Scen.raket(64, false)}<div class="rampfot"></div><div class="rok"></div></div>
      </section>
      <button class="primar lyft" id="dagens">${klarIdag ? `Dagens resa klar: ${tusen(resa.ljusar)} ljusår` : 'Lyft!'}
        <span>${klarIdag ? 'Se resultat och genomgång' : 'Dagens resa · ' + snyggtDatum(dag) + ' · samma 7 frågor för alla'}</span></button>
      <div class="lagen">
        <button class="lage" id="fri"><b>Fri flygning</b><span>Välj kapitel eller avsnitt.</span></button>
        <button class="lage" id="startlive"><b>Uppskjutning</b><span>Live med gruppen, tre tankar var.</span></button>
        <button class="lage" id="grupp"><b>${window.Grupp && Grupp.las() ? esc(Grupp.las().gruppnamn) : 'Grupp'}</b><span>${window.Grupp && Grupp.las() ? 'Kod ' + esc(Grupp.las().kod) + ' · topplistor' : 'Skapa eller gå med, upp till 6.'}</span></button>
        <button class="lage" id="logg"><b>Loggboken</b><span>Missade dagar.</span></button>
        <button class="lage" id="stat"><b>Min statistik</b><span>Svaga avsnitt.</span></button>
        <button class="lage" id="fbstart"><b>Formelbladet</b><span>Skolverkets, sökbart.</span></button>
      </div>
      <div class="kort liten dimmad">
        <b>Så funkar det.</b> Skriv ett svar och tryck Enter. Hur snabbt du svarar rätt avgör nivån (andel av frågans tid: under 20 %, 35 %, 50 %, 65 %, 80 %, resten), och poäng × 10 blir ljusår:
        <div class="nivarad">${NIVAER.map(n => `<span class="nivachip">${Scen.ikon(n, 26)}<span class="${nivaKlass(n)}">${n}</span><b>${POANG[n]}</b></span>`).join('')}</div> Fel svar ger bara "Inte godkänt", och du får försöka igen tills tiden tar slut. Fastnar du trycker du Ge upp.
        Svara exakt (t.ex. <code>sqrt(3)/2</code>, inte 0.866). Grader i 1.1–1.3, radianer från 1.4. Formelbladet får du öppna när som helst.
        <br><br>Frågebank: ${fragor.length} frågor i avsnitt ${avsnittIBank.join(', ') || '–'}${anvanderExempel ? ' (exempelfrågor tills de riktiga bankerna är klara)' : ''}.
        <br>Version ${VERSION}.
      </div>`;
    document.getElementById('dagens').onclick = () => klarIdag ? visaSlut(d.resor[dag], 'dagens') : startaDagens(dag);
    document.getElementById('fri').onclick = visaFriVal;
    document.getElementById('logg').onclick = visaLoggbok;
    document.getElementById('stat').onclick = visaStatistik;
    document.getElementById('fbstart').onclick = oppnaFormelblad;
    document.getElementById('grupp').onclick = visaGrupp;
    document.getElementById('startlive').onclick = () => Grupp.las() ? visaLobby() : visaGrupp();
    if (window.Grupp && Grupp.las()) Grupp.tomKo().catch(() => {});
  }

  // ---------- Starta pass ----------
  function startaDagens(dag, lage) {
    const d = las();
    let resa = d.resor[dag];
    if (!resa) {
      const valda = valjPass('ljusar-' + dag);
      if (!valda.length) { alertRuta('Frågebanken är tom än så länge.'); return; }
      resa = { datum: dag, lage: lage || 'dagens', ids: valda.map(q => q.id), svar: [], klar: false, ljusar: 0 };
      d.resor[dag] = resa; spara(d);
    }
    // Frågor som påbörjats men inte avslutats (t.ex. sidan laddades om) räknas som missade.
    pass = { typ: resa.lage || 'dagens', datum: dag, fragor: resa.ids.map(id => fragor.find(q => q.id === id)).filter(Boolean), svar: resa.svar.slice(), index: resa.svar.length };
    if (resa.pagaende != null && resa.pagaende === pass.index) {
      pass.svar.push({ id: resa.ids[pass.index], godkand: false, poang: 0, niva: null, text: '', tidKvar: 0 });
      pass.index++;
      sparaResa();
    }
    nastaFraga();
  }
  function startaFri(filterLista) {
    const filter = q => !filterLista.length || filterLista.some(f => q.avsnitt === f || q.avsnitt.startsWith(f + '.'));
    const valda = valjPass('fri-' + Date.now() + Math.random(), filter);
    if (!valda.length) { alertRuta('Inga frågor i det urvalet än.'); return; }
    pass = { typ: 'fri', datum: idag(), fragor: valda, svar: [], index: 0, filter: filterLista };
    nastaFraga();
  }

  function sparaResa(pagaende) {
    if (pass.typ === 'fri' || pass.typ === 'live') return;
    const d = las();
    const r = d.resor[pass.datum];
    r.svar = pass.svar;
    r.ljusar = pass.svar.reduce((s, x) => s + (x.poang || 0), 0) * 10;
    r.pagaende = pagaende == null ? null : pagaende;
    if (pass.svar.length >= pass.fragor.length) r.klar = true;
    spara(d);
  }

  // ---------- Frågeskärm ----------
  function tidFor(q, i) {
    const bas = pass.typ === 'fri' || pass.typ === 'live' ? (FRI_TID[q.niva] || 90) : (DAGENS_TIDER[i] || FRI_TID[q.niva] || 90);
    const tungt = q.svar.typ === 'funktion' || /^[23]\./.test(q.avsnitt);
    return bas + (tungt ? EXTRA_TID : 0);
  }
  function setStrecka(t) { document.getElementById('sträcka').textContent = t; }
  function totalLjusar() { return pass.svar.reduce((s, x) => s + (x.poang || 0), 0) * 10; }

  function nastaFraga() {
    stoppaTimer();
    if (pass.typ === 'live') { if (!live || live.runda !== pass.index) return; }
    else if (pass.index >= pass.fragor.length) return avslutaPass();
    const q = pass.fragor[pass.index];
    const i = pass.index;
    const tid = tidFor(q, i);
    sparaResa(i);
    setStrecka(tusen(totalLjusar()) + ' ljusår');
    Scen.visaMatare(false); Scen.satHojd(totalLjusar());
    const namn = namnLista(q);
    const etikett = n => q.svar.etikett ? q.svar.etikett + (/=\s*$/.test(q.svar.etikett) ? '' : ' =') : q.svar.typ === 'funktion' ? (q.svar.namn || 'f') + '(' + (q.svar.variabel || 'x') + ') =' : n + ' =';
    const ttyp = q.svar.typ;
    const knappar = ['π', '√(', '^', '(', ')', '/', ...(ttyp === 'komplext' ? ['i', 'e^(', 'cos(', 'sin(', 'arg'] : []),
      ...(ttyp === 'funktion' ? [q.svar.variabel || 'x', 'e^(', 'sin(', 'cos(', 'ln('] : []),
      ...(ttyp === 'tal' && q.enhet === 'grader' ? ['°', '-'] : []), ...(ttyp === 'tal' && q.enhet !== 'grader' ? ['-', 'e', 'ln('] : []), '⌫'];
    app().innerHTML = `
      ${Scen.band(totalLjusar(), false, true)}
      ${pass.typ === 'live' ? liveStatusrad() : ''}
      <div class="prickar"${pass.typ === 'live' ? ' hidden' : ''}>${pass.fragor.map((x, k) => { const sv = pass.svar[k]; return `<span class="prick${k === i ? ' nu' : ''}${sv ? (sv.godkand ? '' : ' miss') : ''}" style="${sv && sv.godkand ? 'background:' + Scen.FARG[sv.niva] : ''}"></span>`; }).join('')}</div>
      <div class="fragehuvud"><span><span class="avsnitt">${esc(q.avsnitt)}</span> ${pass.typ === 'live' ? 'Runda ' + (i + 1) : 'Fråga ' + (i + 1) + ' av ' + pass.fragor.length} · ${esc(q.niva)}-nivå${q.enhet === 'grader' ? ' · grader' : q.enhet === 'radianer' ? ' · radianer' : ''}</span>
      <span class="klocka" id="klocka">${tid}</span></div>
      <div class="tidsstapel"><div id="stapel" style="width:100%"></div></div>
      <div class="fragekort"><div class="fragetext" id="fragetext">${esc(q.fraga)}</div>
      ${q.formkrav ? `<div class="formkrav">Svara i ${esc(q.formkrav)}.</div>` : ''}</div>
      <form id="svarform" autocomplete="off">
        ${namn.map((n, k) => `<div class="falt"><label for="f${k}">${tex(etikett(n).replace('=', '='))}</label><input id="f${k}" inputmode="text" autocapitalize="off" spellcheck="false" enterkeyhint="send"></div>`).join('')}
        <div class="forhandsvisning" id="forhand"></div>
        <div class="knappar">${knappar.map(k => `<button type="button" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
        <div class="besked" id="besked"></div>
        <div class="svarsrad"><button class="primar skicka" type="submit">Skicka svar</button><button class="geupp" type="button" id="geupp">Ge upp</button></div>
      </form>`;
    renderaMatte(document.getElementById('fragetext'));
    const falt = namn.map((n, k) => document.getElementById('f' + k));
    let aktivt = falt[0];
    falt.forEach(f => { f.addEventListener('focus', () => { aktivt = f; }); f.addEventListener('input', () => forhandsvisa(q, falt)); });
    app().querySelectorAll('.knappar button').forEach(b => b.addEventListener('mousedown', e => e.preventDefault()));
    app().querySelectorAll('.knappar button').forEach(b => b.onclick = () => {
      const k = b.dataset.k;
      const f = aktivt, s = f.selectionStart ?? f.value.length, e = f.selectionEnd ?? s;
      if (k === '⌫') { const a = s === e ? Math.max(0, s - 1) : s; f.value = f.value.slice(0, a) + f.value.slice(e); f.setSelectionRange(a, a); }
      else { const t = k === 'arg' ? 'arg(' : k; f.value = f.value.slice(0, s) + t + f.value.slice(e); f.setSelectionRange(s + t.length, s + t.length); }
      f.focus(); forhandsvisa(q, falt);
    });
    document.getElementById('svarform').onsubmit = ev => { ev.preventDefault(); skicka(q, falt); };
    document.getElementById('geupp').onclick = () => { if (pass.lastFraga) return; stoppaTimer(); registrera(q, { godkand: false, poang: 0, niva: null, text: falt.map(f => f.value).join(' | '), tidKvar: Math.round((pass.slut - Date.now()) / 1000), gavUpp: true }); };
    if (window.matchMedia('(pointer:fine)').matches) falt[0].focus();
    // Klocka
    const slut = Date.now() + tid * 1000;
    pass.slut = slut; pass.tid = tid; pass.lastFraga = false; pass.nuNiva = null;
    Scen.tandSteg('En på miljonen'); pass.nuNiva = 'En på miljonen'; document.getElementById('stapel').style.background = Scen.FARG['En på miljonen'];
    timer = setInterval(() => {
      const kvar = Math.max(0, (slut - Date.now()) / 1000);
      const kl = document.getElementById('klocka'); if (!kl) return;
      kl.textContent = Math.ceil(kvar);
      kl.classList.toggle('bradskande', kvar <= 10);
      const nv = nivaForTid(tid - kvar, tid);
      if (nv !== pass.nuNiva) { pass.nuNiva = nv; Scen.tandSteg(nv); document.getElementById('stapel').style.background = Scen.FARG[nv]; }
      document.getElementById('stapel').style.width = (100 * kvar / tid) + '%';
      if (kvar <= 0) { stoppaTimer(); registrera(q, { godkand: false, poang: 0, niva: null, text: falt.map(f => f.value).join(' | '), tidKvar: 0, slutTid: true }); }
    }, 200);
  }
  function stoppaTimer() { if (timer) { clearInterval(timer); timer = null; } }

  function forhandsvisa(q, falt) {
    const el = document.getElementById('forhand');
    const delar = falt.map((f, k) => {
      if (!f.value.trim()) return '';
      try { return (falt.length > 1 ? namnLista(q)[k] + ' = ' : '') + math.parse(norm(normalisera(f.value, q.svar.typ === "funktion" ? (q.svar.variabel || "x") : null))).toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/\\mathrm\{log\}/g, '\\ln'); }
      catch (e) { return null; }
    });
    if (delar.some(x => x === null)) { el.textContent = '…'; return; }
    el.innerHTML = delar.filter(Boolean).map(t => tex(t)).join(', &nbsp; ');
  }

  function skicka(q, falt) {
    if (pass.lastFraga) return;
    if (falt.some(f => !f.value.trim())) { visaBesked(namnLista(q).length > 1 ? 'Fyll i alla fält.' : 'Skriv ett svar.'); return; }
    const varden = falt.map(f => f.value);
    const text = svarsvisning(q, varden);
    let r;
    try { r = window.LjusarKontroll.ratta(q, svarsvarde(q, varden)); }
    catch (e) { console.error(e); r = { godkand: false, meddelande: 'Inte godkänt' }; }
    if (r && r.godkand) {
      stoppaTimer();
      const sek = Math.max(0, (Date.now() - (pass.slut - pass.tid * 1000)) / 1000);
      const niva = nivaForTid(sek, pass.tid);
      registrera(q, { godkand: true, klass: r.klass || null, niva, poang: POANG[niva], text, sek: Math.round(sek), tid: pass.tid, tidKvar: Math.round((pass.slut - Date.now()) / 1000) });
    } else {
      visaBesked((r && (r.meddelande || r.besked)) || 'Inte godkänt');
      const form = document.getElementById('svarform');
      form.classList.remove('skaka'); void form.offsetWidth; form.classList.add('skaka');
      falt[falt.length - 1].select();
      if (pass.typ !== 'fri' || true) loggaForsok(q, text, false, null, null, 0);
    }
  }
  function visaBesked(t) { const b = document.getElementById('besked'); if (b) { b.textContent = t; b.className = 'besked fel'; } }

  function loggaForsok(q, text, godkand, klass, niva, poang) {
    const d = las();
    d.forsok.push({ id: q.id, avsnitt: q.avsnitt, niva: q.niva, datum: idag(), lage: pass.typ, text, godkand, klass, svarsniva: niva, poang, t: Date.now() });
    if (d.forsok.length > 3000) d.forsok = d.forsok.slice(-3000);
    spara(d);
  }

  function registrera(q, svar) {
    pass.lastFraga = true;
    svar.id = q.id;
    pass.svar.push(svar);
    pass.index++;
    if (svar.godkand) loggaForsok(q, svar.text, true, svar.klass, svar.niva, svar.poang);
    else loggaForsok(q, svar.text, false, null, null, 0);
    sparaResa(null);
    setStrecka(tusen(totalLjusar()) + ' ljusår');
    const fore = totalLjusar() - (svar.poang || 0) * 10;
    app().innerHTML = Scen.band(fore, true) + (svar.godkand
      ? `<div class="nivabesked"><div class="stor-ikon">${Scen.ikon(svar.niva, 96)}</div><div class="namn ${nivaKlass(svar.niva)}">${esc(svar.niva)}</div><div class="poang">+${tusen(svar.poang * 10)} ljusår · ${svar.sek} s</div></div>`
      : `<div class="nivabesked"><div class="stor-ikon miss">×</div><div class="namn n-miss">${svar.gavUpp ? 'Du gav upp' : 'Tiden är slut'}</div><div class="poang">Raketen står still</div></div>`);
    setTimeout(() => Scen.lyft(fore, totalLjusar()), 150);
    if (pass.typ === 'live') { live.beskedTill = Date.now() + 1800; liveRapportera(svar); setTimeout(liveVanta, 1800); return; }
    setTimeout(nastaFraga, 2000);
  }

  // ---------- Slutskärm ----------
  function avslutaPass() {
    stoppaTimer();
    const res = { datum: pass.datum, lage: pass.typ, ids: pass.fragor.map(q => q.id), svar: pass.svar, ljusar: totalLjusar(), klar: true, filter: pass.filter };
    if (pass.typ !== 'fri') sparaResa(null);
    visaSlut(res, pass.typ);
    if (pass.typ !== 'fri' && window.Grupp && Grupp.las()) Grupp.skickaResultat(res).then(() => laddaGrupplista(res.datum)).catch(() => {});
  }

  function visaSlut(res, typ) {
    setStrecka(tusen(res.ljusar) + ' ljusår');
    const frs = res.ids.map(id => fragor.find(q => q.id === id));
    const max = res.ids.length * 1000;
    const pos = v => Math.min(100, 100 * v / 7000);
    const symboler = res.svar.map(s => s.godkand ? SYMBOL[s.niva] || '🟡' : '⬛').join('');
    const rubrik = typ === 'fri' ? 'Fri flygning' : typ === 'logg' ? 'Loggboken' : 'Dagens resa';
    const delaText = `One in a million ${snyggtDatum(res.datum)}${typ === 'fri' ? ' (fri flygning)' : ''}: ${tusen(res.ljusar)} ljusår\n${symboler}`;
    Scen.visaMatare(false); Scen.satHojd(res.ljusar);
    const nastaMil = MILSTOLPAR.find(([v]) => v > res.ljusar);
    const passerad = MILSTOLPAR.filter(([v]) => v <= res.ljusar).pop();
    app().innerHTML = `
      <div class="overrad">${esc(rubrik)} · ${snyggtDatum(res.datum)}</div>
      <div class="totalt">${tusen(res.ljusar)} <span>ljusår</span></div>
      <div class="dimmad">${passerad ? 'Förbi ' + passerad[1] + '. ' : ''}${nastaMil ? `${tusen(nastaMil[0] - res.ljusar)} ljusår kvar till ${nastaMil[1]}.` : 'Du nådde hela vägen.'} Max ${tusen(max)}.</div>
      <div class="grafkort">${Scen.resultatgraf(res.svar)}</div>
      <table class="resultat">${frs.map((q, i) => {
        const s = res.svar[i] || {};
        return `<tr><td><span class="avsnitt">${esc(q ? q.avsnitt : '?')}</span> ${q ? esc(q.niva) : ''}</td>
          <td class="${s.godkand ? nivaKlass(s.niva) : 'n-miss'}"><span class="radikon">${s.godkand ? Scen.ikon(s.niva, 22) : ''}</span>${s.godkand ? esc(s.niva) : s.gavUpp ? 'Gav upp' : 'Missad'}</td>
          <td>${s.godkand && s.sek != null ? s.sek + ' s' : ''}</td><td>${s.godkand ? '+' + tusen(s.poang * 10) : '0'}</td></tr>`;
      }).join('')}</table>
      ${typ !== 'fri' && window.Grupp && Grupp.las() ? `<h2>${esc(Grupp.las().gruppnamn)}, ${snyggtDatum(res.datum)}</h2><div class="kort" id="grupplista"><span class="dimmad">Hämtar topplistan…</span></div>` : ''}
      <h2>Dela med gruppen</h2>
      <div class="dela" id="delatext">${esc(delaText)}</div>
      <div class="rad" style="margin-top:8px">
        <button id="kopiera">Kopiera</button>
        <button class="primar" id="genomga">Genomgång</button>
        ${typ === 'fri' ? '<button id="igen">Ny fri flygning</button>' : ''}
        <button id="tillstart">Till start</button>
      </div>`;
    document.getElementById('kopiera').onclick = async () => {
      const k = document.getElementById('kopiera');
      try { await navigator.clipboard.writeText(delaText); k.textContent = 'Kopierat ✓'; }
      catch (e) { k.textContent = 'Markera texten och kopiera'; const r = document.createRange(); r.selectNodeContents(document.getElementById('delatext')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
    };
    document.getElementById('genomga').onclick = () => visaGenomgang(res, typ, 0);
    document.getElementById('tillstart').onclick = visaStart;
    const ig = document.getElementById('igen'); if (ig) ig.onclick = () => startaFri(res.filter || []);
    if (document.getElementById('grupplista')) { Grupp.tomKo().catch(() => {}).then(() => laddaGrupplista(res.datum)); autoUppdatera('grupplista', () => laddaGrupplista(res.datum)); }
  }

  // ---------- Grupp och topplista ----------
  function listaHtml(rader, vecka) {
    if (!rader.length) return '<p class="dimmad">Inga resultat än.</p>';
    return `<ol class="topplista">${rader.map((r, k) => `<li class="${r.jag ? 'jag' : ''}"><span class="plats">${k + 1}</span><span class="tnamn">${esc(r.namn)}</span>
      ${vecka ? `<span class="dimmad liten">${r.dagar} ${r.dagar === 1 ? 'resa' : 'resor'}</span>` : `<span class="tikoner">${(r.nivaer || []).map(n => n ? Scen.ikon(n, 16) : '<span class="tmiss">×</span>').join('')}</span>`}
      <b>${tusen(r.ljusar)}</b></li>`).join('')}</ol>`;
  }
  async function laddaGrupplista(datum) {
    const el = document.getElementById('grupplista'); if (!el) return;
    try {
      const t = await Grupp.topplista(datum);
      if (!document.getElementById('grupplista')) return;
      el.innerHTML = listaHtml(t.idag, false) + (t.idag.length < t.medlemmar.length ? `<p class="dimmad liten">Väntar på ${t.medlemmar.length - t.idag.length} till.</p>` : '');
    } catch (e) { el.innerHTML = `<span class="dimmad">${esc(Grupp.natfel(e))}</span>`; }
  }
  function visaGrupp() {
    if (!window.Grupp) return;
    const g = Grupp.las();
    if (!Grupp.konf()) { app().innerHTML = `<h2>Grupp och topplista</h2><div class="kort">Gruppen är inte inställd än (Supabase saknas i spel/config.js).</div><button id="tillstart">Till start</button>`; document.getElementById('tillstart').onclick = visaStart; return; }
    if (!g) {
      app().innerHTML = `<h2>Grupp och topplista</h2>
        <p class="dimmad">Spela Dagens resa och jämför med kompisarna. Upp till 6 spelare. Ingen inloggning, gruppen sparas i den här webbläsaren.</p>
        <form class="kort" id="gamed"><b>Gå med i en grupp</b>
          <div class="falt"><label for="gkod">Kod</label><input id="gkod" maxlength="6" autocapitalize="characters" placeholder="ABC123" required></div>
          <div class="falt"><label for="gnamn1">Ditt namn</label><input id="gnamn1" maxlength="24" required></div>
          <button class="primar skicka" type="submit">Gå med</button></form>
        <form class="kort" id="skapa"><b>Skapa en ny grupp</b>
          <div class="falt"><label for="ggrupp">Gruppnamn</label><input id="ggrupp" maxlength="40" placeholder="Matte 4-gänget"></div>
          <div class="falt"><label for="gnamn2">Ditt namn</label><input id="gnamn2" maxlength="24" required></div>
          <button class="skicka" type="submit">Skapa grupp</button></form>
        <div class="besked fel" id="gfel"></div>
        <button id="tillstart">Till start</button>`;
      const fel = t => { document.getElementById('gfel').textContent = t; };
      const kor = async (f) => { fel(''); try { await f(); const d = las(); const r = d.resor[idag()]; if (r && r.klar) await Grupp.skickaResultat(r).catch(() => {}); visaGrupp(); } catch (e) { fel(Grupp.natfel(e)); } };
      document.getElementById('gamed').onsubmit = e => { e.preventDefault(); kor(() => Grupp.gaMed(document.getElementById('gkod').value, document.getElementById('gnamn1').value)); };
      document.getElementById('skapa').onsubmit = e => { e.preventDefault(); kor(() => Grupp.skapaGrupp(document.getElementById('ggrupp').value, document.getElementById('gnamn2').value)); };
      document.getElementById('tillstart').onclick = visaStart;
      return;
    }
    const delaKod = `Gå med i ${g.gruppnamn} i One in a million! Koden är ${g.kod}.`;
    app().innerHTML = `<div class="overrad">Grupp</div><h2 style="margin-top:2px">${esc(g.gruppnamn)}</h2>
      <div class="kort gruppkod"><span class="dimmad liten">Gruppkod</span><div class="kod">${esc(g.kod)}</div><button id="kopkod" class="liten">Kopiera inbjudan</button>
        <div class="dimmad liten" id="medl">Du heter ${esc(g.namn)}.</div></div>
      <h2>I dag, ${snyggtDatum(idag())}</h2><div class="kort" id="tidag"><span class="dimmad">Hämtar…</span></div>
      <h2>Veckan</h2><div class="kort" id="tvecka"><span class="dimmad">Hämtar…</span></div>
      <button class="primar lyft" id="tilllive">Uppskjutning: spela live<span>Samma frågor samtidigt, tre bränsletankar var</span></button>
      <div class="rad"><button id="tillstart">Till start</button><button id="lamna">Lämna gruppen på den här enheten</button></div>`;
    document.getElementById('tillstart').onclick = visaStart;
    document.getElementById('tilllive').onclick = visaLobby;
    document.getElementById('lamna').onclick = () => { const b = document.getElementById('lamna'); if (b.dataset.saker) { Grupp.lamna(); visaGrupp(); } else { b.dataset.saker = '1'; b.textContent = 'Tryck igen för att lämna'; } };
    document.getElementById('kopkod').onclick = async () => { const b = document.getElementById('kopkod'); try { await navigator.clipboard.writeText(delaKod); b.textContent = 'Kopierat ✓'; } catch (e) { b.textContent = delaKod; } };
    const uppdatera = () => Grupp.topplista(idag()).then(t => {
      if (!document.getElementById('tidag')) return;
      document.getElementById('tidag').innerHTML = listaHtml(t.idag, false);
      document.getElementById('tvecka').innerHTML = listaHtml(t.vecka, true);
      document.getElementById('medl').textContent = `Du heter ${g.namn}. Medlemmar: ${t.medlemmar.join(', ')} (${t.medlemmar.length} av 6).`;
    }).catch(e => { const el = document.getElementById('tidag'); if (el) { el.textContent = Grupp.natfel(e); document.getElementById('tvecka').textContent = ''; } });
    Grupp.tomKo().catch(() => {}).then(uppdatera);
    autoUppdatera('tidag', uppdatera);
  }
  // Hämtar om var 8:e sekund så länge elementet finns kvar på skärmen.
  let autoTimer = null;
  function autoUppdatera(elId, f) {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => { if (!document.getElementById(elId)) { clearInterval(autoTimer); return; } if (!document.hidden) f(); }, 8000);
  }

  // ---------- Genomgång ----------
  function varde(text, q) {
    try {
      const s = norm(normalisera(String(text)));
      const v = math.evaluate(s);
      return typeof v === 'number' ? { re: v, im: 0 } : (v && v.re !== undefined ? { re: v.re, im: v.im } : null);
    } catch (e) { return null; }
  }
  function stjarnkarta(q, s) {
    const namn = namnLista(q);
    if (namn.length !== 1 || !(q.svar.typ === 'komplext' || (q.svar.typ === 'tal' && (q.enhet === 'grader' || q.enhet === 'radianer')))) return '';
    const pkt = [];
    (q.klasser || []).forEach(k => { const ex = Array.isArray(k.exempel) ? k.exempel[0] : k.exempel; const v = ex != null && varde(ex, q); if (v) pkt.push({ v, niva: k.niva, mitt: false }); });
    if (s && s.godkand) { const v = varde(s.text, q); if (v) pkt.push({ v, niva: s.niva, mitt: true }); }
    if (!pkt.length) return '';
    const farg0 = n => getComputedStyle(document.documentElement).getPropertyValue({ 'Gatlykta': '--gatlykta', 'Rymdskrot': '--rymdskrot', 'Stjärnbild': '--stjarnbild', 'Nebulosa': '--nebulosa', 'Pulsar': '--pulsar', 'En på miljonen': '--miljon' }[n] || '--dim');
    let inner = '';
    if (q.svar.typ === 'tal') {
      // Enhetscirkeln: vinkeln som punkt, varvantal syns i radien (fler varv = längre ut).
      inner += '<circle cx="0" cy="0" r="80" fill="none" stroke="#2c3570"/><line x1="-100" y1="0" x2="100" y2="0" stroke="#2c3570"/><line x1="0" y1="-100" x2="0" y2="100" stroke="#2c3570"/>';
      pkt.forEach(p => {
        const rad = q.enhet === 'grader' ? p.v.re * Math.PI / 180 : p.v.re;
        const varv = Math.min(4, Math.abs(Math.floor(rad / (2 * Math.PI) + 1e-9)));
        const r = 80 + varv * 4;
        const x = r * Math.cos(rad), y = -r * Math.sin(rad);
        inner += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${p.mitt ? 7 : 5}" fill="${p.mitt ? 'none' : '#7ab8ff'}" stroke="${p.mitt ? '#fff' : 'none'}" stroke-width="2.5"/>`;
      });
    } else {
      const m = Math.max(1, ...pkt.map(p => Math.max(Math.abs(p.v.re), Math.abs(p.v.im)))) * 1.15;
      const sk = 90 / m;
      inner += '<line x1="-100" y1="0" x2="100" y2="0" stroke="#2c3570"/><line x1="0" y1="-100" x2="0" y2="100" stroke="#2c3570"/><text x="92" y="-4" fill="#a3a9d6" font-size="10">Re</text><text x="4" y="-92" fill="#a3a9d6" font-size="10">Im</text>';
      pkt.forEach(p => { inner += `<circle cx="${(p.v.re * sk).toFixed(1)}" cy="${(-p.v.im * sk).toFixed(1)}" r="${p.mitt ? 7 : 5}" fill="${p.mitt ? 'none' : '#7ab8ff'}" stroke="${p.mitt ? '#fff' : 'none'}" stroke-width="2.5"/>`; });
    }
    return `<svg class="karta" viewBox="-110 -110 220 220">${inner}</svg><div class="liten dimmad" style="text-align:center">Prickarna är exempel på rätta svar. Ringen är ditt svar.</div>`;
  }
  function visaGenomgang(res, typ, i) {
    const q = fragor.find(x => x.id === res.ids[i]);
    const s = res.svar[i] || {};
    if (!q) { app().innerHTML = '<p>Frågan finns inte längre i banken.</p>'; return; }
    const ex = k => Array.isArray(k.exempel) ? k.exempel : (k.exempel ? [k.exempel] : []);
    app().innerHTML = `
      <div class="fragehuvud"><span><span class="avsnitt">${esc(q.avsnitt)}</span> Genomgång ${i + 1} av ${res.ids.length} · ${esc(q.niva)}-nivå</span></div>
      <div class="fragetext" id="gt">${esc(q.fraga)}</div>
      <div class="kort">Ditt svar: ${s.godkand ? `<b>${tex(safeTex(s.text))}</b> på ${s.sek != null ? s.sek + ' s' : '?'}${s.tid ? ' av ' + s.tid + ' s' : ''} → <span class="${nivaKlass(s.niva)}">${esc(s.niva)}</span> (+${s.poang * 10} ljusår)` : '<span class="n-miss">' + (s.gavUpp ? 'du gav upp' : 'inget godkänt svar') + '</span>'}</div>
      ${stjarnkarta(q, s)}
      ${(q.klasser || []).length ? `<h2>Rätta svar som godtas</h2>
      <ul class="klasslista">${q.klasser.map(k => `<li class="${s.godkand && s.klass === k.nyckel ? 'traff' : ''}"><span>${esc(k.beskrivning || k.nyckel)}${ex(k).length ? '<br><span class="dimmad liten">t.ex. ' + ex(k).map(e => tex(safeTex(e))).join(', ') + '</span>' : ''}</span>${s.godkand && s.klass === k.nyckel ? '<span class="dimmad liten">ditt svar</span>' : ''}</li>`).join('')}</ul>` : ''}
      <h2>Allmän lösning</h2><div class="kort" id="al">${esc(q.allman_losning || '–')}</div>
      <h2>Formelbladet</h2><div class="kort fbtext">${esc(q.formelblad || '–')}</div>
      <div class="rad">
        <button id="forra" ${i === 0 ? 'disabled' : ''}>← Förra</button>
        <button id="nasta" class="primar">${i === res.ids.length - 1 ? 'Klar' : 'Nästa →'}</button>
      </div>`;
    renderaMatte(document.getElementById('gt')); renderaMatte(document.getElementById('al')); app().querySelectorAll('.klasslista li > span:first-child, .fbtext').forEach(renderaMatte);
    document.getElementById('forra').onclick = () => visaGenomgang(res, typ, i - 1);
    document.getElementById('nasta').onclick = () => i === res.ids.length - 1 ? visaSlut(res, typ) : visaGenomgang(res, typ, i + 1);
    window.scrollTo(0, 0);
  }
  function safeTex(text) {
    try { return math.parse(norm(normalisera(String(text).replace(/^[a-z]\s*(\([a-z]\))?\s*=\s*/i, '')))).toTex({ parenthesis: 'auto', implicit: 'hide' }).replace(/\\mathrm\{log\}/g, '\\ln'); }
    catch (e) { return '\\text{' + String(text).replace(/[{}\\]/g, '') + '}'; }
  }

  // ---------- Fri flygning ----------
  function visaFriVal() {
    const avsnitt = [...new Set(fragor.map(q => q.avsnitt))].sort();
    const kap = [...new Set(avsnitt.map(a => a.split('.')[0]))];
    const valda = new Set();
    app().innerHTML = `
      <h2>Fri flygning</h2>
      <p class="dimmad">Välj vad du vill träna. Inget val = allt. Tid: E 60 s, C 90 s, A 150 s, plus 30 s för derivata, integraler och funktionssvar.</p>
      ${kap.map(k => `<div class="kort"><div class="rad"><button class="chip" data-v="${k}">${k} ${esc(KAPITEL[k] || '')}</button></div>
        <div class="rad" style="margin-top:8px">${avsnitt.filter(a => a.split('.')[0] === k).map(a => `<button class="chip" data-v="${a}">${a} <span class="dimmad">(${fragor.filter(q => q.avsnitt === a).length})</span></button>`).join('')}</div></div>`).join('')}
      <button class="primar skicka" id="startafri">Starta 7 frågor</button>`;
    app().querySelectorAll('.chip').forEach(b => b.onclick = () => { const v = b.dataset.v; valda.has(v) ? valda.delete(v) : valda.add(v); b.classList.toggle('vald'); });
    document.getElementById('startafri').onclick = () => startaFri([...valda]);
  }

  // ---------- Loggboken ----------
  function visaLoggbok() {
    const d = las();
    const dagar = [];
    for (let k = 1; k <= 14; k++) { const t = new Date(); t.setDate(t.getDate() - k); dagar.push(datumStr(t)); }
    app().innerHTML = `<h2>Loggboken</h2><p class="dimmad">Tidigare dagars resor. Samma frågor som alla fick den dagen.</p>
      ${dagar.map(dag => { const r = d.resor[dag]; return `<button class="lage ${r && r.klar ? 'klar' : ''}" data-d="${dag}"><b>${snyggtDatum(dag)} ${r && r.klar ? '✓' : ''}</b><span>${r && r.klar ? tusen(r.ljusar) + ' ljusår' : 'Inte spelad'}</span></button>`; }).join('')}`;
    app().querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const dag = b.dataset.d; const r = las().resor[dag]; r && r.klar ? visaSlut(r, 'logg') : startaDagens(dag, 'logg'); });
  }

  // ---------- Statistik ----------
  function visaStatistik() {
    const d = las();
    const per = {};
    // Bara slutresultat per fråga (godkänt svar eller tiden slut), inte varje felaktigt försök.
    const slutsvar = [];
    Object.values(d.resor).forEach(r => (r.svar || []).forEach(s => { const q = fragor.find(x => x.id === s.id); if (q) slutsvar.push({ avsnitt: q.avsnitt, poang: s.poang || 0, godkand: s.godkand }); }));
    d.forsok.filter(f => f.lage === 'fri' && f.godkand).forEach(f => slutsvar.push({ avsnitt: f.avsnitt, poang: f.poang, godkand: true }));
    slutsvar.forEach(s => { const p = per[s.avsnitt] = per[s.avsnitt] || { n: 0, sum: 0, ok: 0 }; p.n++; p.sum += s.poang; if (s.godkand) p.ok++; });
    const rader = Object.keys(per).sort().map(a => { const p = per[a]; return `<tr><td><span class="avsnitt">${a}</span></td><td>${p.ok}/${p.n} godkända</td><td>snitt ${Math.round(p.sum / p.n)} p</td></tr>`; });
    app().innerHTML = `<h2>Min statistik</h2>
      ${rader.length ? `<table class="resultat">${rader.join('')}</table>` : '<p class="dimmad">Spela en resa först.</p>'}
      <p class="dimmad liten">Fri flygning räknar bara godkända svar. Missade frågor i fri flygning syns inte här än.</p>
      <button id="tillstart">Till start</button>`;
    document.getElementById('tillstart').onclick = visaStart;
  }

  function alertRuta(t) { app().insertAdjacentHTML('afterbegin', `<div class="kort" style="border-color:var(--fel)">${esc(t)}</div>`); }


  // ---------- Uppskjutning: spela live med gruppen (Supabase Realtime) ----------
  // Alla i lobbyn får samma frågor samtidigt. Den som inte får ett svar godkänt i tid (eller ger upp) tappar en
  // bränsletank. Tre tankar var. Sist kvar i omloppsbana vinner; vid lika vinner flest ljusår.
  const TANKAR = 3, LIVE_MAX = 20, PAUS_MS = 3500;
  let live = null;
  let sbKlient = null;
  function supabaseKlient() {
    if (sbKlient) return sbKlient;
    const k = window.Grupp && Grupp.konf();
    if (!k || !window.supabase) return null;
    sbKlient = window.supabase.createClient(k.url, k.nyckel, { auth: { persistSession: false } });
    return sbKlient;
  }
  function valjLive(seed, n) {
    const r = slump(hash(seed)), ordning = ['E', 'E', 'C', 'E', 'C', 'A', 'C', 'C', 'A', 'A'];
    const valda = [], senaste = [];
    for (let k = 0; k < n; k++) {
      const niva = ordning[Math.min(k, ordning.length - 1)] || 'A';
      const ej = q => !valda.includes(q);
      const bf = fragor.filter(q => q.uppgiftstyp === 'berakna');
      let kand = bf.filter(q => ej(q) && q.niva === niva && !senaste.includes(q.avsnitt));
      if (!kand.length) kand = bf.filter(q => ej(q) && q.niva === niva);
      if (!kand.length) kand = fragor.filter(q => ej(q) && q.niva === niva && !senaste.includes(q.avsnitt));
      if (!kand.length) kand = fragor.filter(q => ej(q) && q.niva === niva);
      if (!kand.length) kand = fragor.filter(ej);
      if (!kand.length) break;
      const v = kand.map(q => VIKT[q.avsnitt] || 3);
      let t = r() * v.reduce((a, b) => a + b, 0), j = 0;
      while (t >= v[j] && j < kand.length - 1) { t -= v[j]; j++; }
      valda.push(kand[j]); senaste.push(kand[j].avsnitt); if (senaste.length > 3) senaste.shift();
    }
    return valda;
  }

  function liveLamna() {
    if (live && live.kanal) { try { live.kanal.unsubscribe(); } catch (e) { /* inget */ } }
    clearTimeout(live && live.timer);
    live = null;
  }
  function visaLobby() {
    const g = Grupp.las();
    const sb = supabaseKlient();
    if (!g || !sb) { alertRuta('Uppskjutning kräver en grupp och fungerar bara på spelets webbadress.'); return; }
    stoppaTimer(); pass = null; Scen.visaMatare(false); Scen.satHojd(0);
    liveLamna();
    live = { status: 'ansluter', kod: g.kod, jag: g.spelareId, namn: g.namn, narvaro: {}, fas: 'lobby', deltagare: [], svar: {}, tankar: {}, ljusar: {}, runda: -1 };
    const kanal = sb.channel('live-' + g.kod, { config: { broadcast: { self: true }, presence: { key: g.spelareId } } });
    live.kanal = kanal;
    kanal.on('presence', { event: 'sync' }, () => { if (!live) return; live.narvaro = {}; Object.entries(kanal.presenceState()).forEach(([id, l]) => { live.narvaro[id] = (l[0] && l[0].namn) || '?'; }); if (live.fas === 'lobby') ritaLobby(); })
      .on('broadcast', { event: 'msg' }, ({ payload }) => liveMeddelande(payload))
      .subscribe((st, err) => {
        if (!live) return;
        if (st === 'SUBSCRIBED') { live.status = 'ansluten'; kanal.track({ namn: g.namn, t: Date.now() }); }
        else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT' || st === 'CLOSED') { live.status = 'fel'; live.felText = (err && err.message) || st; console.error('Realtime', st, err); }
        if (live.fas === 'lobby') ritaLobby();
      });
    ritaLobby();
  }
  function ritaLobby() {
    if (!live) return;
    const namn = Object.entries(live.narvaro);
    app().innerHTML = `<div class="overrad">Uppskjutning · ${esc(Grupp.las().gruppnamn)}</div>
      <h2 style="margin-top:2px">Startrampen</h2>
      <p class="dimmad">Alla som är här när du trycker Starta får samma frågor samtidigt. Den som missar en fråga, eller ger upp, tappar en bränsletank. Tre tankar var. Sist kvar i omloppsbana vinner.</p>
      <div class="kort"><b>På rampen just nu (${namn.length})</b>
        <ul class="lobby">${namn.map(([id, n]) => `<li>${Scen.raket(14, false)} ${esc(n)}${id === live.jag ? ' <span class="dimmad">(du)</span>' : ''}</li>`).join('') || '<li class="dimmad">Ansluter…</li>'}</ul></div>
      <button class="primar lyft" id="livestart" ${namn.length < 1 ? 'disabled' : ''}>Starta uppskjutning<span>${namn.length < 2 ? 'Vänta på kompisarna, eller testa ensam' : namn.length + ' raketer på rampen'}</span></button>
      <div class="liten ${live.status === 'fel' ? 'besked fel' : 'dimmad'}" id="lobbyfel">${live.status === 'ansluten' ? '● Ansluten till live-servern' : live.status === 'fel' ? 'Kunde inte ansluta till live-servern (' + esc(live.felText || '') + '). Tryck Tillbaka och försök igen.' : 'Ansluter till live-servern…'}</div>
      <button id="lobbytillbaka">Tillbaka</button>`;
    document.getElementById('lobbytillbaka').onclick = () => { liveLamna(); visaGrupp(); };
    document.getElementById('livestart').onclick = () => {
      const deltagare = Object.keys(live.narvaro).sort();
      const namnMap = Object.fromEntries(Object.entries(live.narvaro));
      const seed = 'live-' + Date.now() + '-' + Math.random();
      live.kanal.send({ type: 'broadcast', event: 'msg', payload: { typ: 'start', seed, deltagare, namn: namnMap, fran: live.jag } });
    };
  }
  function liveMeddelande(m) {
    if (!live || !m) return;
    if (m.typ === 'start') {
      if (live.fas !== 'lobby' || !m.deltagare.includes(live.jag)) return;
      live.fas = 'spel'; live.deltagare = m.deltagare; live.namn = m.namn;
      m.deltagare.forEach(id => { live.tankar[id] = TANKAR; live.ljusar[id] = 0; });
      const lista = valjLive(m.seed, LIVE_MAX);
      pass = { typ: 'live', datum: idag(), fragor: lista, svar: [], index: 0 };
      liveNedrakning(3);
    } else if (m.typ === 'svar') {
      if (!live.deltagare.includes(m.id)) return;
      (live.svar[m.runda] = live.svar[m.runda] || {})[m.id] = m;
      if (m.runda === live.runda) { liveKollaRunda(); if (live.vantar) liveVanta(); }
    }
  }
  function liveNedrakning(n) {
    if (!live) return;
    app().innerHTML = Scen.band(0, true) + `<div class="nivabesked"><div class="namn">${n > 0 ? n : 'Lyft!'}</div><div class="poang">${live.deltagare.map(id => esc(live.namn[id] || '?')).join(' · ')}</div></div>`;
    if (n > 0) setTimeout(() => liveNedrakning(n - 1), 900); else setTimeout(() => liveNyRunda(0), 700);
  }
  const levande = () => live.deltagare.filter(id => live.tankar[id] > 0);
  function liveNyRunda(k) {
    if (!live) return;
    live.runda = k; live.vantar = false; live.rundaKlar = false;
    pass.index = k;
    const q = pass.fragor[k];
    if (!q) return liveSlut();
    const tid = tidFor(q, k);
    live.deadline = Date.now() + (tid + 4) * 1000;
    clearTimeout(live.timer);
    live.timer = setTimeout(() => liveAvslutaRunda(), (tid + 4) * 1000);
    if (live.tankar[live.jag] > 0) nastaFraga();
    else { live.vantar = true; liveVanta(); }
  }
  function liveRapportera(svar) {
    if (!live) return;
    live.vantar = false;
    if (svar.godkand) live.ljusarJag = (live.ljusarJag || 0) + svar.poang * 10;
    live.kanal.send({ type: 'broadcast', event: 'msg', payload: { typ: 'svar', runda: live.runda, id: live.jag, ok: !!svar.godkand, niva: svar.niva || null, poang: svar.poang || 0 } });
  }
  function liveStatusrad() {
    return `<div class="livestatus">${live.deltagare.map(id => `<span class="${live.tankar[id] > 0 ? '' : 'ute'}${id === live.jag ? ' jag' : ''}">${esc(live.namn[id] || '?')} <i>${'▮'.repeat(Math.max(0, live.tankar[id]))}${'▯'.repeat(TANKAR - Math.max(0, live.tankar[id]))}</i></span>`).join('')}</div>`;
  }
  function liveVanta() {
    if (!live || live.rundaKlar) return;
    if (live.runda < 0) return;
    live.vantar = true;
    const r = live.svar[live.runda] || {};
    const alla = levande();
    app().innerHTML = Scen.band(live.ljusarJag || 0, false) + liveStatusrad() + `<div class="kort"><b>Runda ${live.runda + 1}: väntar på de andra</b>
      <ul class="lobby">${alla.map(id => { const s = r[id]; return `<li>${s ? (s.ok ? Scen.ikon(s.niva, 18) : '<span class="tmiss">×</span>') : '<span class="dimmad">…</span>'} ${esc(live.namn[id] || '?')}</li>`; }).join('')}</ul>
      <div class="dimmad liten" id="livetid"></div></div>`;
    const t = document.getElementById('livetid');
    const tick = () => { const el = document.getElementById('livetid'); if (!el || !live) return; el.textContent = 'Rundan slutar senast om ' + Math.max(0, Math.ceil((live.deadline - Date.now()) / 1000)) + ' s.'; setTimeout(tick, 500); };
    if (t) tick();
    liveKollaRunda();
  }
  function liveKollaRunda() {
    if (!live || live.rundaKlar) return;
    const r = live.svar[live.runda] || {};
    if (levande().every(id => r[id])) liveAvslutaRunda();
  }
  function liveAvslutaRunda() {
    if (!live || live.rundaKlar) return;
    live.rundaKlar = true; clearTimeout(live.timer);
    stoppaTimer();
    const r = live.svar[live.runda] || {};
    const fore = levande();
    fore.forEach(id => { const s = r[id]; if (s && s.ok) live.ljusar[id] += (s.poang || 0) * 10; else live.tankar[id]--; });
    const kvar = levande();
    const slut = (fore.length > 1 && kvar.length <= 1) || kvar.length === 0 || live.runda + 1 >= pass.fragor.length;
    const vanta = Math.max(0, (live.beskedTill || 0) - Date.now());
    setTimeout(() => liveVisaRunda(r, fore, slut), vanta);
  }
  function liveVisaRunda(r, fore, slut) {
    if (!live) return;
    app().innerHTML = Scen.band(live.ljusarJag || 0, false) + liveStatusrad() + `<div class="kort"><b>Runda ${live.runda + 1}</b>
      <ul class="lobby">${fore.map(id => { const s = r[id]; return `<li>${s && s.ok ? Scen.ikon(s.niva, 18) + ' <span class="' + nivaKlass(s.niva) + '">' + esc(s.niva) + '</span>' : '<span class="tmiss">×</span> <span class="n-miss">tappade en tank</span>'} · ${esc(live.namn[id] || '?')}${live.tankar[id] <= 0 ? ' <b class="n-miss">ute!</b>' : ''}</li>`; }).join('')}</ul></div>`;
    setTimeout(() => slut ? liveSlut() : liveNyRunda(live.runda + 1), PAUS_MS);
  }
  function liveSlut() {
    if (!live) return;
    stoppaTimer();
    const ordning = live.deltagare.slice().sort((a, b) => (live.tankar[b] > 0) - (live.tankar[a] > 0) || live.tankar[b] - live.tankar[a] || live.ljusar[b] - live.ljusar[a]);
    const vinnare = ordning[0];
    live.fas = 'slut';
    app().innerHTML = `<div class="overrad">Uppskjutning</div>
      <div class="totalt">${esc(live.namn[vinnare] || '?')} <span>vann!</span></div>
      <div class="kort"><ol class="topplista">${ordning.map((id, k) => `<li class="${id === live.jag ? 'jag' : ''}"><span class="plats">${k + 1}</span><span class="tnamn">${esc(live.namn[id] || '?')}</span><span class="dimmad liten">${'▮'.repeat(Math.max(0, live.tankar[id]))}${'▯'.repeat(TANKAR - Math.max(0, live.tankar[id]))}</span><b>${tusen(live.ljusar[id])}</b></li>`).join('')}</ol></div>
      <div class="rad"><button class="primar" id="igenlive">Ny uppskjutning</button><button id="tillgrupp">Till gruppen</button></div>`;
    document.getElementById('igenlive').onclick = visaLobby;
    document.getElementById('tillgrupp').onclick = () => { liveLamna(); visaGrupp(); };
    pass = null;
  }

  // ---------- Formelblad ----------
  function byggFormelblad(filter) {
    const f = (filter || '').toLowerCase().trim();
    const el = document.getElementById('fbInnehall');
    el.innerHTML = (window.FORMELBLAD || []).map(sek => {
      const rader = sek.rader.filter(r => !f || (sek.rubrik + ' ' + r[0] + ' ' + r[1]).toLowerCase().includes(f));
      if (!rader.length) return '';
      return `<h3 class="fbrubrik">${esc(sek.rubrik)}</h3>` + rader.map(r => `<div class="fbrad"><div class="namn">${esc(r[0])}</div><div>${tex(r[1], false)}</div></div>`).join('');
    }).join('') || '<p class="dimmad">Inget hittades.</p>';
  }
  function oppnaFormelblad() { const m = document.getElementById('formelblad'); m.hidden = false; byggFormelblad(document.getElementById('fbSok').value); }
  function stangFormelblad() { document.getElementById('formelblad').hidden = true; const f = document.querySelector('#svarform input'); if (f) f.focus(); }

  // ---------- Start ----------
  async function init() {
    document.getElementById('hem').onclick = () => {
      // Lämnar man en pågående resa räknas frågan man var på som missad när man kommer tillbaka.
      visaStart();
    };
    document.getElementById('oppnaFormelblad').onclick = oppnaFormelblad;
    document.getElementById('stangFormelblad').onclick = stangFormelblad;
    document.getElementById('formelblad').addEventListener('click', e => { if (e.target.id === 'formelblad') stangFormelblad(); });
    document.getElementById('fbSok').addEventListener('input', e => byggFormelblad(e.target.value));
    document.addEventListener('keydown', e => {
      if (e.key === 'F2') { e.preventDefault(); document.getElementById('formelblad').hidden ? oppnaFormelblad() : stangFormelblad(); }
      if (e.key === 'Escape' && !document.getElementById('formelblad').hidden) stangFormelblad();
    });
    app().innerHTML = '<p class="dimmad">Laddar frågebanken…</p>';
    if (!window.LjusarKontroll) { app().innerHTML = '<p>Rättningen (fragor/kontroll.js) kunde inte laddas.</p>'; return; }
    await laddaBanker();
    visaStart();
  }

  window.LjusarSpel = { normalisera, valjPass: (s) => valjPass(s), fragor: () => fragor, aktuell: () => pass && pass.fragor[pass.index] };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
