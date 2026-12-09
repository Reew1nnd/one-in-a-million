/* One in a million – scenen: himlen som mörknar med höjden, höjdmätaren (y-axeln), raketen och nivåikonerna. */
(function () {
  'use strict';
  const MAX = 7000;
  const MILSTOLPAR = [[300, 'Månen'], [1200, 'Mars'], [2500, 'Saturnus'], [4500, 'Oorts moln'], [7000, 'Proxima Centauri']];
  const FARG = { 'Gatlykta': '#ffd27a', 'Rymdskrot': '#a9b1c2', 'Stjärnbild': '#7ab8ff', 'Nebulosa': '#c58cff', 'Pulsar': '#5cf0ff', 'En på miljonen': '#ff8ae2' };

  // Himlens färg som funktion av höjden t ∈ [0, 1]: skymning vid marken, rymd högst upp.
  const STOPP = [
    [0.00, [43, 74, 140], [232, 140, 96]],
    [0.12, [30, 44, 108], [92, 70, 140]],
    [0.40, [14, 18, 58], [30, 36, 96]],
    [1.00, [4, 4, 14], [11, 15, 42]]
  ];
  function blanda(a, b, s) { return a.map((v, i) => Math.round(v + (b[i] - v) * s)); }
  function himmelFarg(t) {
    t = Math.max(0, Math.min(1, t));
    let k = 0; while (k < STOPP.length - 2 && t > STOPP[k + 1][0]) k++;
    const [t0, a0, b0] = STOPP[k], [t1, a1, b1] = STOPP[k + 1];
    const s = (t - t0) / (t1 - t0);
    return [blanda(a0, a1, s), blanda(b0, b1, s)];
  }
  function satHojd(h) {
    const t = Math.max(0, Math.min(1, h / MAX));
    const [topp, botten] = himmelFarg(Math.sqrt(t));
    const r = document.documentElement.style;
    r.setProperty('--himmel-topp', `rgb(${topp})`);
    r.setProperty('--himmel-botten', `rgb(${botten})`);
    r.setProperty('--stjarnor', String(Math.min(1, 0.25 + t * 1.6)));
    r.setProperty('--mark', String(Math.max(0, 1 - t * 8)));
  }

  // ---------- Raketen ----------
  function raket(storlek, eld) {
    return `<svg class="raket${eld ? ' brinner' : ''}" width="${storlek}" height="${storlek * 1.6}" viewBox="0 0 40 64" aria-hidden="true">
      <g class="eld"><path d="M14 50 Q20 66 26 50 Z" fill="#ffb347"/><path d="M17 50 Q20 60 23 50 Z" fill="#fff3b0"/></g>
      <path d="M8 44 L3 54 L13 50 Z" fill="#e2585b"/><path d="M32 44 L37 54 L27 50 Z" fill="#e2585b"/>
      <path d="M20 2 C30 12 31 30 28 50 L12 50 C9 30 10 12 20 2 Z" fill="#f2f4ff"/>
      <path d="M20 2 C25 7 27.5 12 28.6 17 L11.4 17 C12.5 12 15 7 20 2 Z" fill="#e2585b"/>
      <circle cx="20" cy="27" r="5" fill="#2b4a8c" stroke="#9fb3e6" stroke-width="2"/>
      <path d="M17 50 L23 50 L23 44 L17 44 Z" fill="#c9cde0"/>
    </svg>`;
  }

  // ---------- Nivåikoner (egna, ritade som geometriska figurer) ----------
  function spiral() {
    // Arkimedisk spiral r = a·θ, 2,5 varv.
    let d = '';
    for (let k = 0; k <= 120; k++) {
      const th = k / 120 * 5 * Math.PI, r = 1.1 * th;
      d += (k ? 'L' : 'M') + (20 + r * Math.cos(th)).toFixed(2) + ' ' + (20 + r * Math.sin(th)).toFixed(2);
    }
    return d;
  }
  const SPIRAL = spiral();
  function ikon(niva, storlek) {
    const s = storlek || 40, f = FARG[niva] || '#a3a9d6';
    let inner;
    switch (niva) {
      case 'Gatlykta': inner = `<circle cx="20" cy="12" r="9" fill="${f}" opacity=".25"/><line x1="20" y1="14" x2="20" y2="37" stroke="#c9cde0" stroke-width="2.5"/><line x1="14" y1="37" x2="26" y2="37" stroke="#c9cde0" stroke-width="2.5"/><path d="M15 9 L25 9 L23 15 L17 15 Z" fill="${f}"/>`; break;
      case 'Rymdskrot': inner = `<g transform="rotate(-28 20 20)"><rect x="15" y="15" width="10" height="10" fill="${f}"/><rect x="3" y="17" width="10" height="6" fill="none" stroke="${f}" stroke-width="1.6"/><line x1="8" y1="17" x2="8" y2="23" stroke="${f}" stroke-width="1.2"/><rect x="27" y="17" width="10" height="6" fill="none" stroke="${f}" stroke-width="1.6"/><line x1="32" y1="17" x2="32" y2="23" stroke="${f}" stroke-width="1.2"/></g><circle cx="31" cy="33" r="1.5" fill="${f}"/><circle cx="9" cy="32" r="1" fill="${f}"/>`; break;
      case 'Stjärnbild': inner = `<polyline points="6,30 14,22 22,26 30,12 35,18" fill="none" stroke="${f}" stroke-width="1.4" opacity=".7"/>${[[6, 30], [14, 22], [22, 26], [30, 12], [35, 18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${f}"/>`).join('')}`; break;
      case 'Nebulosa': inner = `<circle cx="16" cy="22" r="11" fill="${f}" opacity=".35"/><circle cx="25" cy="17" r="9" fill="${f}" opacity=".45"/><circle cx="23" cy="26" r="7" fill="#ff8ae2" opacity=".35"/><circle cx="21" cy="20" r="2" fill="#fff"/>`; break;
      case 'Pulsar': inner = `<g class="snurra"><path d="M20 20 L6 2 L12 1 Z M20 20 L34 38 L28 39 Z" fill="${f}" opacity=".6"/></g><circle cx="20" cy="20" r="5" fill="#fff"/><circle cx="20" cy="20" r="8" fill="none" stroke="${f}" stroke-width="1.5"/>`; break;
      case 'En på miljonen': inner = `<path d="${SPIRAL}" fill="none" stroke="${f}" stroke-width="1.8" stroke-linecap="round"/><circle cx="20" cy="20" r="2.5" fill="#fff"/>`; break;
      default: inner = `<circle cx="20" cy="20" r="6" fill="none" stroke="${f}" stroke-width="2" stroke-dasharray="3 3"/>`;
    }
    return `<svg class="ikon" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">${inner}</svg>`;
  }

  // ---------- Höjdmätaren: y-axel graderad i ljusår ----------
  function visaMatare(synlig) {
    let m = document.getElementById('matare');
    if (!m) {
      m = document.createElement('div');
      m.id = 'matare';
      const ticks = [];
      for (let v = 0; v <= MAX; v += 1000) ticks.push(`<div class="tick" style="bottom:${100 * v / MAX}%"><span>${v ? v / 1000 + 'k' : '0'}</span></div>`);
      m.innerHTML = `<div class="axel"></div><div class="pil"></div><div class="ylabel">ljusår</div>${ticks.join('')}
        ${MILSTOLPAR.map(([v, n]) => `<div class="milsten-y" style="bottom:${100 * v / MAX}%" title="${n}"></div>`).join('')}
        <div class="spar" id="spar"></div><div class="raketpos" id="raketpos">${raket(20, false)}</div>`;
      document.body.appendChild(m);
    }
    m.hidden = !synlig;
    document.body.classList.toggle('med-matare', !!synlig);
  }
  function flyttaRaket(h, animera) {
    const p = document.getElementById('raketpos'), sp = document.getElementById('spar');
    if (!p) return;
    const pct = 100 * Math.min(h, MAX) / MAX;
    p.style.transition = sp.style.transition = animera ? 'bottom 1.1s cubic-bezier(.3,.1,.2,1), height 1.1s cubic-bezier(.3,.1,.2,1)' : 'none';
    p.style.bottom = pct + '%';
    sp.style.height = pct + '%';
    if (animera) { p.classList.add('stiger'); setTimeout(() => p.classList.remove('stiger'), 1200); }
    satHojd(h);
  }

  // ---------- Resultatgrafen: y = sträckan efter fråga x ----------
  function resultatgraf(svar) {
    const W = 320, H = 262, L = 40, R = 86, T = 14, B = 40;
    const n = Math.max(7, svar.length);
    const X = i => L + (W - L - R) * i / n;
    const Y = v => H - B - (H - B - T) * Math.min(v, MAX) / MAX;
    let sum = 0;
    const pkt = [[0, 0]];
    svar.forEach((s, i) => { sum += (s.poang || 0) * 10; pkt.push([i + 1, sum]); });
    let d = `M${X(0)} ${Y(0)}`;
    pkt.slice(1).forEach(([i, v], k) => { d += ` L${X(i)} ${Y(pkt[k][1])} L${X(i)} ${Y(v)}`; });
    const rutnat = [];
    for (let v = 0; v <= MAX; v += 1000) rutnat.push(`<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" class="g-rut"/><text x="${L - 6}" y="${Y(v) + 3.5}" class="g-tal" text-anchor="end">${v ? v / 1000 + 'k' : 0}</text>`);
    for (let i = 1; i <= n; i++) rutnat.push(`<line y1="${T}" y2="${H - B}" x1="${X(i)}" x2="${X(i)}" class="g-rut"/><text x="${X(i)}" y="${H - B + 14}" class="g-tal" text-anchor="middle">${i}</text>`);
    const mil = MILSTOLPAR.map(([v, nm]) => `<line x1="${L}" x2="${W - R + 4}" y1="${Y(v)}" y2="${Y(v)}" class="g-mil"/><text x="${W - R + 7}" y="${Y(v) + 3.5}" class="g-miltext">${nm}</text>`).join('');
    const ikoner = svar.map((s, i) => s.godkand
      ? `<g transform="translate(${X(i + 1) - 9} ${Y(pkt[i + 1][1]) - 9})">${ikon(s.niva, 18)}</g>`
      : `<g transform="translate(${X(i + 1)} ${Y(pkt[i + 1][1])})"><line x1="-4" y1="-4" x2="4" y2="4" class="g-miss"/><line x1="4" y1="-4" x2="-4" y2="4" class="g-miss"/></g>`).join('');
    return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Resans höjd efter varje fråga">
      ${rutnat.join('')}${mil}
      <line x1="${L}" y1="${H - B}" x2="${W - R + 6}" y2="${H - B}" class="g-axel"/><line x1="${L}" y1="${H - B}" x2="${L}" y2="${T - 6}" class="g-axel"/>
      <text x="${(L + W - R) / 2}" y="${H - 6}" class="g-tal" text-anchor="middle">fråga</text><text x="${L + 4}" y="${T - 2}" class="g-tal">ljusår</text>
      <path d="${d}" class="g-linje"/>${ikoner}
      <g transform="translate(${X(pkt.length - 1) - 7} ${Y(sum) - 30})">${raket(14, false)}</g>
    </svg>`;
  }

  // ---------- Bandet med raketen i mitten ----------
  // Himlen glider nedåt medan raketen står kvar i mitten; 1 ljusår = 0,6 px.
  const PX = 0.6;
  function nastaMilsten(h) { return MILSTOLPAR.find(([v]) => v > h); }
  const NIVAORDNING = ['En på miljonen', 'Pulsar', 'Nebulosa', 'Stjärnbild', 'Rymdskrot', 'Gatlykta'];
  const POANG = { 'Gatlykta': 10, 'Rymdskrot': 15, 'Stjärnbild': 30, 'Nebulosa': 60, 'Pulsar': 85, 'En på miljonen': 100 };
  // Stegen till höger i bandet: vilken nivå ett rätt svar ger just nu. Sjunker medan klockan går.
  function stege() {
    return `<div class="band-stege" id="stege">${NIVAORDNING.map(n => `<div class="steg" data-n="${n}" style="--f:${FARG[n]}">${ikon(n, 18)}<span class="stegnamn">${n}</span><b>+${POANG[n] * 10}</b></div>`).join('')}</div>`;
  }
  function tandSteg(n) {
    const st = document.getElementById('stege'); if (!st) return;
    st.querySelectorAll('.steg').forEach(e => { const p = e.dataset.n === n; e.classList.toggle('lit', p); e.classList.toggle('borta', NIVAORDNING.indexOf(e.dataset.n) < NIVAORDNING.indexOf(n)); });
  }
  function band(h, stor, medStege) {
    const nm = nastaMilsten(h);
    return `<div class="band${stor ? ' stor' : ''}${medStege ? ' med-stege' : ''}" id="band" style="--y:${(h * PX).toFixed(0)}px">
      <div class="band-stjarnor"></div><div class="band-stjarnor2"></div><div class="band-fart"></div>
      ${medStege ? stege() : ''}
      <div class="band-moln" style="opacity:${Math.max(0, 1 - h / 600)}"></div>
      <div class="band-mil" id="bandmil"></div>
      <div class="band-raket" id="bandraket"><div class="glod"></div>${raket(stor ? 52 : 40, false)}</div>
      <div class="band-hojd"><b id="bandtal">${h.toLocaleString('sv-SE')}</b> ljusår${nm ? `<span> · ${(nm[0] - h).toLocaleString('sv-SE')} kvar till ${nm[1]}</span>` : ''}</div>
    </div>`;
  }
  function lyft(fran, till) {
    const b = document.getElementById('band'); if (!b) return;
    const r = document.getElementById('bandraket'), tal = document.getElementById('bandtal'), mil = document.getElementById('bandmil');
    r.querySelector('.raket').classList.add('brinner'); if (till > fran) b.classList.add('flyger');
    requestAnimationFrame(() => { b.style.setProperty('--y', (till * PX).toFixed(0) + 'px'); });
    const t0 = performance.now(), T = 1300;
    const steg = t => { const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 3); tal.textContent = Math.round(fran + (till - fran) * e).toLocaleString('sv-SE'); if (k < 1) requestAnimationFrame(steg); else { r.querySelector('.raket').classList.remove('brinner'); b.classList.remove('flyger'); } };
    requestAnimationFrame(steg);
    const forbi = MILSTOLPAR.filter(([v]) => v > fran && v <= till).pop();
    if (forbi && mil) { mil.textContent = 'Förbi ' + forbi[1] + '!'; mil.classList.add('syns'); }
    satHojd(till);
  }

  window.Scen = { band, lyft, tandSteg, satHojd, raket, ikon, visaMatare, flyttaRaket, resultatgraf, FARG, MAX };
})();
