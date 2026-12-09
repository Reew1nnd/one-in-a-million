/*
 * Ljusår: rättning av svar mot en fråga i frågebanken (format: FORMAT.md).
 * Fungerar i Node (require('./kontroll.js'), kräver paketet mathjs)
 * och i webbläsaren (ladda math.js först; ger globalen LjusarKontroll).
 *
 *   const K = LjusarKontroll;           // eller require('./kontroll.js')
 *   K.ratta(fraga, "17*pi/6")
 *   -> { godkand: true, klass: "ett-varv-fram", niva: "Pulsar", poang: 85 }
 *   -> { godkand: false, meddelande: "Inte godkänt" | "Ange ett exakt värde" }
 *
 * Svaret ges som math.js-text (det som inmatningen gjort om spelarens LaTeX till).
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('mathjs'));
  else root.LjusarKontroll = factory(root.math);
})(typeof self !== 'undefined' ? self : this, function (mathlib) {
  'use strict';

  const POANG = { 'Gatlykta': 10, 'Rymdskrot': 15, 'Stjärnbild': 30, 'Nebulosa': 60, 'Pulsar': 85, 'En på miljonen': 100 };
  const STRIKT = 1e-9;
  const LOS = 1e-2;
  const ANTAL_PUNKTER = 25;
  const MIN_PUNKTER = 10;

  const instanser = {};
  function mathMed(tol) {
    if (!instanser[tol]) instanser[tol] = mathlib.create(mathlib.all, { relTol: tol, absTol: tol });
    return instanser[tol];
  }

  // ---------- vinkelfunktioner i grader ----------
  const RAD = Math.PI / 180;
  function reducera(x) { const r = x % 360; return r < 0 ? r + 360 : r; }
  function sind(x) {
    if (typeof x !== 'number') return mathlib.sin(mathlib.multiply(x, RAD));
    const r = reducera(x);
    if (r === 0 || r === 180) return 0;
    if (r === 90) return 1;
    if (r === 270) return -1;
    return Math.sin(r * RAD);
  }
  function cosd(x) {
    if (typeof x !== 'number') return mathlib.cos(mathlib.multiply(x, RAD));
    const r = reducera(x);
    if (r === 90 || r === 270) return 0;
    if (r === 0) return 1;
    if (r === 180) return -1;
    return Math.cos(r * RAD);
  }
  function tand(x) {
    const r = reducera(x);
    if (r === 0 || r === 180) return 0;
    if (r === 90 || r === 270) return NaN;
    return Math.tan(r * RAD);
  }
  const asind = x => Math.asin(x) / RAD;
  const acosd = x => Math.acos(x) / RAD;
  const atand = x => Math.atan(x) / RAD;

  // ---------- hjälpfunktioner ----------
  function heltal(t) { return Math.abs(t - Math.round(t)) <= STRIKT * Math.max(1, Math.abs(t)); }

  function golden(f, a, b, max) {
    const g = (Math.sqrt(5) - 1) / 2;
    let c = b - g * (b - a), d = a + g * (b - a);
    const s = max ? -1 : 1;
    let fc = s * f(c), fd = s * f(d);
    for (let i = 0; i < 200 && Math.abs(b - a) > 1e-13 * Math.max(1, Math.abs(a)); i++) {
      if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = s * f(c); }
      else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = s * f(d); }
    }
    return s * Math.min(fc, fd);
  }
  function extrem(f, a, b, max) {
    const N = 4000;
    let bast = null, bi = -1;
    const xs = [];
    for (let i = 0; i <= N; i++) {
      const x = a + (b - a) * i / N; xs.push(x);
      const y = Number(f(x));
      if (!isFinite(y)) continue;
      if (bast === null || (max ? y > bast : y < bast)) { bast = y; bi = i; }
    }
    if (bast === null) return NaN;
    const lo = xs[Math.max(0, bi - 1)], hi = xs[Math.min(N, bi + 1)];
    const r = golden(x => { const y = Number(f(x)); return isFinite(y) ? y : (max ? -Infinity : Infinity); }, lo, hi, max);
    return max ? Math.max(bast, r) : Math.min(bast, r);
  }
  const maxv = (f, a, b) => extrem(f, Number(a), Number(b), true);
  const minv = (f, a, b) => extrem(f, Number(a), Number(b), false);

  function period_ok(f, T) {
    T = Number(T);
    if (!(T > 0)) return false;
    const rng = slump(12345);
    // robust skala: 10:e till 90:e percentilen av funktionsvärdena (tål tangens asymptoter)
    const vals = [];
    for (let i = 0; i < 400; i++) { const y = Number(f(-2 * T + 4 * T * i / 400)); if (isFinite(y)) vals.push(y); }
    if (vals.length < 50) return false;
    vals.sort((a, b) => a - b);
    const skala = vals[Math.floor(vals.length * 0.9)] - vals[Math.floor(vals.length * 0.1)];
    if (!(skala > 1e-12)) return false;   // konstant funktion
    const tol = (a, b) => 1e-9 * Math.max(Math.abs(a), Math.abs(b)) + 1e-8 * skala;
    let ok = 0;
    for (let i = 0; i < ANTAL_PUNKTER * 2 && ok < ANTAL_PUNKTER; i++) {
      const x = -2 * T + 4 * T * rng();
      const a = Number(f(x)), b = Number(f(x + T));
      if (!isFinite(a) || !isFinite(b) || Math.abs(a) > 1e6 * skala + 1e6) continue;
      if (Math.abs(a - b) > tol(a, b)) return false;
      ok++;
    }
    if (ok < MIN_PUNKTER) return false;
    for (let k = 2; k <= 12; k++) {
      let skiljer = false;
      for (let i = 0; i < 80 && !skiljer; i++) {
        const x = -2 * T + 4 * T * rng();
        const a = Number(f(x)), b = Number(f(x + T / k));
        if (isFinite(a) && isFinite(b) && Math.abs(a - b) > 1e-4 * skala) skiljer = true;
      }
      if (!skiljer) return false;
    }
    return true;
  }

  function deriv(f, x) {
    x = Number(x);
    if (f.derivata) return Number(f.derivata(x));
    // Ridders metod (numerisk), fel ca 1e-12
    let h = 1e-2 * Math.max(1, Math.abs(x));
    const n = 10, a = [];
    let fel = Infinity, svar = NaN;
    a[0] = [(f(x + h) - f(x - h)) / (2 * h)];
    for (let i = 1; i < n; i++) {
      h /= 1.4; a[i] = [(f(x + h) - f(x - h)) / (2 * h)];
      let fac = 1.96;
      for (let j = 1; j <= i; j++) {
        a[i][j] = (a[i][j - 1] * fac - a[i - 1][j - 1]) / (fac - 1); fac *= 1.96;
        const e = Math.max(Math.abs(a[i][j] - a[i][j - 1]), Math.abs(a[i][j] - a[i - 1][j - 1]));
        if (e <= fel) { fel = e; svar = a[i][j]; }
      }
      if (Math.abs(a[i][i] - a[i - 1][i - 1]) >= 2 * fel) break;
    }
    return svar;
  }

  function integ(f, a, b) {
    a = Number(a); b = Number(b);
    if (!isFinite(a) || !isFinite(b)) return NaN;
    let anrop = 0;
    const TAK = 200000;
    const F = x => { anrop++; return Number(f(x)); };
    function simpson(a, b, fa, fm, fb) { return (b - a) / 6 * (fa + 4 * fm + fb); }
    function rek(a, b, fa, fm, fb, hel, eps, djup) {
      if (anrop > TAK) return NaN;
      const m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2;
      const flm = F(lm), frm = F(rm);
      const v = simpson(a, m, fa, flm, fm), h = simpson(m, b, fm, frm, fb);
      const golv = Math.max(eps, 1e-15 * Math.abs(v + h));
      if (djup <= 0 || Math.abs(v + h - hel) <= 15 * golv) return v + h + (v + h - hel) / 15;
      return rek(a, m, fa, flm, fm, v, eps / 2, djup - 1) + rek(m, b, fm, frm, fb, h, eps / 2, djup - 1);
    }
    // dela upp i 16 delintervall först, så att snabba svängningar inte missas
    const N = 16;
    let sum = 0;
    for (let i = 0; i < N; i++) {
      const x0 = a + (b - a) * i / N, x1 = a + (b - a) * (i + 1) / N;
      const f0 = F(x0), f1 = F(x1), fm = F((x0 + x1) / 2);
      sum += rek(x0, x1, f0, fm, f1, simpson(x0, x1, f0, fm, f1), Math.max(1e-14, 1e-13 * Math.abs(x1 - x0)), 30);
      if (anrop > TAK) return NaN;
    }
    return sum;
  }

  function reella_koefficienter(f) {
    const rng = slump(777);
    for (let i = 0; i < 12; i++) {
      const x = -3 + 6 * rng();
      const y = f(x);
      if (y && y.isComplex && Math.abs(y.im) > 1e-9 * Math.max(1, Math.abs(y.re))) return false;
    }
    return true;
  }

  // ---------- polynom (komplexa tal, 4.4) ----------
  // Koefficienterna räknas ut med DFT i 32 punkter på enhetscirkeln (exakt för grad < 32)
  // och svaret kontrolleras mot polynomet i 12 punkter till. Inte ett polynom -> null.
  const MAXGRAD = 20;
  function koefficienter(f) {
    if (f.__koeff !== undefined) return f.__koeff;
    const N = 32, v = [];
    for (let j = 0; j < N; j++) {
      const w = mathlib.complex(Math.cos(2 * Math.PI * j / N), Math.sin(2 * Math.PI * j / N));
      const y = mathlib.complex(f(w));
      if (!isFinite(y.re) || !isFinite(y.im)) { f.__koeff = null; return null; }
      v.push(y);
    }
    const c = [];
    for (let k = 0; k < N; k++) {
      let re = 0, im = 0;
      for (let j = 0; j < N; j++) {
        const a = -2 * Math.PI * j * k / N, cr = Math.cos(a), ci = Math.sin(a);
        re += v[j].re * cr - v[j].im * ci; im += v[j].re * ci + v[j].im * cr;
      }
      c.push(mathlib.complex(re / N, im / N));
    }
    const skala = Math.max(1e-300, ...c.map(x => mathlib.abs(x)));
    for (const x of c) if (mathlib.abs(x) < 1e-10 * skala) { x.re = 0; x.im = 0; }
    let g = N - 1; while (g >= 0 && c[g].re === 0 && c[g].im === 0) g--;
    if (g < 0 || g > MAXGRAD) { f.__koeff = null; return null; }   // nollpolynomet eller för hög grad
    c.length = g + 1;
    const rng = slump(777);
    for (let i = 0; i < 12; i++) {
      const t = mathlib.complex(4 * rng() - 2, 4 * rng() - 2);
      let p = mathlib.complex(0, 0);
      for (let k = g; k >= 0; k--) p = mathlib.add(mathlib.multiply(p, t), c[k]);
      const y = mathlib.complex(f(t));
      const nivå = Math.max(1, mathlib.abs(p));
      if (!(mathlib.abs(mathlib.subtract(y, p)) <= 1e-8 * nivå * skala)) { f.__koeff = null; return null; }
    }
    f.__koeff = c;
    return c;
  }
  const ar_polynom = f => koefficienter(f) !== null;
  const grad = f => { const c = koefficienter(f); return c ? c.length - 1 : NaN; };
  const ledande = f => { const c = koefficienter(f); return c ? (Math.abs(c[c.length - 1].im) <= 1e-10 * Math.max(1, mathlib.abs(c[c.length - 1])) ? c[c.length - 1].re : c[c.length - 1]) : NaN; };
  const reella_koeff = f => { const c = koefficienter(f); return !!c && c.every(x => Math.abs(x.im) <= 1e-9 * Math.max(1, Math.abs(x.re))); };

  // ---------- asymptoter (derivata, 2.4) ----------
  function asymp_sida(g, a, s) { // |g| växer mot oändligheten då x -> a från sidan s (+1/-1); ±Infinity räknas som växande
    const hs = [1e-2, 1e-4, 1e-6, 1e-8], v = hs.map(h => { const y = g(a + s * h); return (typeof y === 'number' && !isNaN(y)) ? Math.abs(y) : NaN; });
    if (v.some(isNaN)) return false;
    for (let i = 1; i < v.length; i++) if (!(v[i] > v[i - 1] || v[i] === Infinity)) return false;
    return v[3] > 10 && v[3] > 3 * v[0];
  }
  function lodrat(f, a, s) { a = Number(a); if (s === undefined) return asymp_sida(f, a, 1) || asymp_sida(f, a, -1); return asymp_sida(f, a, Number(s)); }
  function narmar_sida(f, k, m, s) { // f(x) - (kx+m) -> 0 då x -> s*oändligheten
    const X = [1e2, 1e4, 1e6, 1e8], d = X.map(x => { const y = f(s * x); return (typeof y === 'number' && isFinite(y)) ? Math.abs(y - (k * s * x + m)) : NaN; });
    if (d.some(isNaN)) return false;
    if (d[0] < 1e-12) return d[3] < 1e-9 * Math.max(1, Math.abs(k * 1e8));
    return d[3] <= 1e-3 * Math.max(1, Math.abs(m)) && d[3] < 0.1 * d[0];
  }
  function snedasymp(f, k, m, s) { k = Number(k); m = Number(m); if (s === undefined) return narmar_sida(f, k, m, 1) || narmar_sida(f, k, m, -1); return narmar_sida(f, k, m, Number(s)); }
  function vagrat(f, L, s) { return snedasymp(f, 0, L, s); }
  function definierad(y) { return typeof y === 'number' && isFinite(y); }

  function slump(fro) {
    let s = fro >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  // ---------- scope ----------
  function basScope(enhet) {
    const s = {
      heltal, maxv, minv, period_ok, deriv, integ, integral: integ, reella_koefficienter, ar_polynom, grad, ledande, reella_koeff, lodrat, vagrat, snedasymp, definierad,
      ln: x => mathlib.log(x), lg: x => mathlib.log10(x),
    };
    if (enhet === 'grader') {
      Object.assign(s, { sin: sind, cos: cosd, tan: tand, asin: asind, acos: acosd, atan: atand, arcsin: asind, arccos: acosd, arctan: atand });
    } else {
      Object.assign(s, { arcsin: x => mathlib.asin(x), arccos: x => mathlib.acos(x), arctan: x => mathlib.atan(x) });
    }
    return s;
  }

  // ---------- tolka svaret ----------
  const FN = 'arcsin|arccos|arctan|asin|acos|atan|sin|cos|tan|ln|lg|log';
  function normalisera(text) {
    let t = String(text)
      .replace(/°/g, '')
      .replace(/[−–]/g, '-')
      .replace(/[·⋅×]/g, '*')
      .replace(/π/g, 'pi')
      .replace(/√/g, 'sqrt')
      .replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/(\d),(\d)/g, '$1.$2')   // decimalkomma ("2, 3" med mellanslag är ett par)
      .trim();
    // sin^2 x, sin^2(x)  ->  (sin(x))^2
    t = t.replace(new RegExp('(?<![a-zA-Z])(' + FN + ')\\^(\\d+)\\s*\\(([^()]*)\\)', 'g'), '($1($3))^$2');
    t = t.replace(new RegExp('(?<![a-zA-Z])(' + FN + ')\\^(\\d+)\\s*([0-9.]*(?:pi|[a-zA-Z])?)', 'g'), '($1($3))^$2');
    // sin 2x, sin x, sinx  ->  sin(2x)
    t = t.replace(new RegExp('(?<![a-zA-Z])(' + FN + ')(?![a-zA-Z(])\\s*(?!\\()([0-9.]*(?:pi|[a-zA-Z])?)(?![\\w(])', 'g'),
      (hel, f, arg) => arg ? f + '(' + arg + ')' : hel);
    t = t.replace(/(?<![a-zA-Z])(sin|cos|tan)([a-z])(?![a-zA-Z(])/g, '$1($2)');   // sinx -> sin(x)
    t = t.replace(/(?<![a-zA-Z])ln\(/g, 'log(').replace(/(?<![a-zA-Z])lg\(/g, 'log10(');
    return t;
  }

  function delaUpp(text, namn) {
    // "a = 2, b = 3" eller "2; 3" eller "2, 3"
    if (namn.length === 1) return [text.replace(new RegExp('^\\s*' + namn[0] + '\\s*='), '')];
    if (/=/.test(text)) {
      const delar = text.split(/[;,](?![^(]*\))/);
      const varden = {};
      for (const d of delar) {
        const m = d.match(/^\s*([A-Za-z]\w*)\s*=\s*(.+)$/);
        if (!m) return null;
        varden[m[1]] = m[2];
      }
      const ut = namn.map(n => varden[n]);
      return ut.some(v => v === undefined) ? null : ut;
    }
    const delar = text.split(/;|,(?![^(]*\))/);
    return delar.length === namn.length ? delar : null;
  }

  function svarsScope(fraga, text, m) {
    const scope = basScope(fraga.enhet);
    const svar = fraga.svar;
    if (svar.typ === 'funktion') {
      const x = svar.variabel || 'x';
      const ren = text.replace(/^\s*(?:[a-zA-Z]\s*\(\s*\w+\s*\)|y)\s*=/, '')
        .replace(new RegExp('(?<![a-zA-Z])' + x + '\\s*\\(', 'g'), x + '*(');   // x(x-3) är multiplikation
      const nod = m.parse(ren);
      const kod = nod.compile();
      const f = t => { const sc = Object.assign({}, basScope(fraga.enhet)); sc[x] = t; return kod.evaluate(sc); };
      // fria variabler?
      const fria = nod.filter((n, path, parent) => n.isSymbolNode && !(parent && parent.isFunctionNode && path === 'fn'))
        .map(n => n.name).filter(n => n !== x && !(n in scope) && !['pi', 'e', 'i', 'PI', 'E'].includes(n));
      if (fria.length) throw new Error('fri variabel ' + fria[0]);
      if (fraga.enhet !== 'grader') {
        try { const d = mathlib.derivative(nod, x).compile(); f.derivata = t => { const sc = basScope(fraga.enhet); sc[x] = t; return d.evaluate(sc); }; } catch (e) { /* numerisk */ }
      }
      scope[svar.namn || 'f'] = f;
      return scope;
    }
    const namn = svar.namn;
    const delar = delaUpp(text, namn);
    if (!delar) throw new Error('kan inte dela upp svaret');
    namn.forEach((n, i) => {
      let v = m.evaluate(delar[i], basScope(fraga.enhet));
      if (typeof v === 'function' || v === undefined || v === null) throw new Error('inget tal');
      if (svar.typ === 'tal') {
        if (v && v.isComplex) { if (Math.abs(v.im) > 1e-12) throw new Error('komplext'); v = v.re; }
        if (typeof v !== 'number' || !isFinite(v)) throw new Error('inget reellt tal');
      } else if (svar.typ === 'komplext') {
        if (typeof v === 'number') v = mathlib.complex(v, 0);
        if (!v || !v.isComplex || !isFinite(v.re) || !isFinite(v.im)) throw new Error('inget komplext tal');
      }
      scope[n] = v;
    });
    return scope;
  }

  // ---------- villkor ----------
  function sant(v) { return v === true || (v && v.isMatrix === undefined && Boolean(v) && typeof v !== 'object'); }

  // kontroll.kravmonster: regex mot svaret utan mellanslag. Ingen träff = underkänt.
  // Namngivna grupper (?<r>...) räknas ut och läggs i scope, t.ex. r och v i polär form.
  function kravmonster(fraga, text, scope, m) {
    const tr = text.replace(/\s+/g, '').match(new RegExp(fraga.kontroll.kravmonster));
    if (!tr) return false;
    for (const [namn, uttr] of Object.entries(tr.groups || {})) {
      if (uttr === undefined) continue;
      try {
        let v = m.evaluate(uttr, basScope(fraga.enhet));
        if (v && v.isComplex) { if (Math.abs(v.im) > 1e-12) return false; v = v.re; }
        if (typeof v !== 'number' || !isFinite(v)) return false;
        scope[namn] = v;
      } catch (e) { return false; }
    }
    return true;
  }

  function uppfyller(fraga, text, tol) {
    const m = mathMed(tol);
    let scope;
    try { scope = svarsScope(fraga, text, m); } catch (e) { return false; }
    const k = fraga.kontroll || {};
    if (k.kravmonster && !kravmonster(fraga, text, scope, m)) return false;
    try {
      for (const v of k.villkor || []) if (m.evaluate(v, Object.assign({}, scope)) !== true) return false;
      for (const fa of k.for_alla || []) {
        const [a, b] = fa.intervall;
        const rng = slump(4242);
        let ok = 0;
        for (let i = 0; i < ANTAL_PUNKTER * 4 && ok < ANTAL_PUNKTER; i++) {
          const x = a + (b - a) * rng();
          const sc = Object.assign({}, scope, { x });
          let r;
          try { r = m.evaluate(fa.villkor, sc); } catch (e) { continue; }
          if (r !== true && r !== false) continue;
          // hoppa över punkter där något är odefinierat
          if (r === false) {
            const delar = fa.villkor.split(/==|!=|<=|>=|<|>/);
            const varden = delar.map(d => { try { return Number(m.evaluate(d, sc)); } catch (e) { return NaN; } });
            if (varden.some(v => !isFinite(v))) continue;
            return false;
          }
          ok++;
        }
        if (ok < MIN_PUNKTER) return false;
      }
    } catch (e) { return false; }
    return true;
  }

  // Text för formbaserade klasser: utan mellanslag och *, (sin(x))^2 -> sin(x)^2
  function formText(text) {
    let t = text.replace(/\s+/g, '').replace(/\*/g, '');
    let f;
    do { f = t; t = t.replace(/\(((?:a?sin|a?cos|a?tan)\([^()]*\))\)/g, '$1'); } while (t !== f);
    return t;
  }

  function klassa(fraga, text) {
    const m = mathMed(STRIKT);
    const scope = svarsScope(fraga, text, m);
    if ((fraga.kontroll || {}).kravmonster) kravmonster(fraga, text, scope, m);
    const form = formText(text);
    for (const k of fraga.klasser || []) {
      let r = true;
      if (k.monster && !new RegExp(k.monster).test(form)) r = false;
      if (r && k.villkor) { try { r = m.evaluate(k.villkor, Object.assign({}, scope)) === true; } catch (e) { r = false; } }
      if (r) return { klass: k.nyckel, niva: k.niva };
    }
    return { klass: null, niva: fraga.standardniva };
  }

  function forbjudet(fraga, text) {
    const utan = text.replace(/\s+/g, '');
    return ((fraga.kontroll || {}).forbjudet || []).some(r => new RegExp(r).test(utan));
  }

  // Formkrav för komplexa tal: kontroll.form = "polär" | "exponentiell" | "rektangulär"
  function formOk(fraga, text) {
    const form = (fraga.kontroll || {}).form;
    if (!form) return true;
    const t = text.replace(/\s+/g, '').replace(/\*/g, '');
    const m = mathMed(STRIKT);
    const lika = (a, b) => { try { return m.equal(m.evaluate(a, basScope(fraga.enhet)), m.evaluate(b, basScope(fraga.enhet))); } catch (e) { return false; } };
    if (form === 'polär') {
      const r = t.match(/^(.*?)\(cos\((.+)\)\+(?:isin\((.+)\)|sin\((.+)\)i)\)$/) || t.match(/^()cos\((.+)\)\+(?:isin\((.+)\)|sin\((.+)\)i)$/);
      if (!r) return false;
      if (r[1] && /[a-df-hj-oq-z]/i.test(r[1].replace(/sqrt|pi/g, ''))) return false;
      return lika(r[2], r[3] || r[4]);
    }
    if (form === 'exponentiell') {
      return /^(.*?)e\^\(?.*i.*\)?$/.test(t) && !/cos|sin/.test(t);
    }
    if (form === 'rektangulär') return !/cos|sin|e\^|arg|abs/.test(t);
    return true;
  }

  function tillText(fraga, svar) {
    if (svar && typeof svar === 'object') {
      const namn = Array.isArray(fraga.svar.namn) ? fraga.svar.namn : [fraga.svar.namn];
      return namn.map(n => n + ' = ' + svar[n]).join('; ');
    }
    return svar;
  }

  function ratta(fraga, svarstext) {
    const text = normalisera(tillText(fraga, svarstext) || '');
    const nej = besked => ({ godkand: false, besked, meddelande: besked, klass: null, niva: null, poang: 0 });
    if (!text) return nej('Inte godkänt');
    if (forbjudet(fraga, text)) return nej('Inte godkänt');
    if (uppfyller(fraga, text, STRIKT)) {
      if (!formOk(fraga, text)) return nej('Inte godkänt');
      const { klass, niva } = klassa(fraga, text);
      return { godkand: true, besked: null, klass, niva, poang: POANG[niva] };
    }
    if (uppfyller(fraga, text, LOS)) return nej('Ange ett exakt värde');
    return nej('Inte godkänt');
  }

  // Strukturkontroll: ger en lista med fel (tom lista = frågan är hel)
  function validera(fraga) {
    const fel = [];
    const krav = ['id', 'avsnitt', 'monster', 'niva', 'enhet', 'fraga', 'svar', 'kontroll', 'klasser', 'standardniva', 'allman_losning', 'formelblad'];
    for (const k of krav) if (fraga[k] === undefined) fel.push('saknar ' + k);
    if (fel.length) return fel;
    if (!['E', 'C', 'A'].includes(fraga.niva)) fel.push('niva ska vara E, C eller A');
    if (!['grader', 'radianer', 'ingen'].includes(fraga.enhet)) fel.push('okänd enhet');
    if (!['tal', 'funktion', 'komplext'].includes(fraga.svar.typ)) fel.push('okänd svar.typ');
    if (!(fraga.standardniva in POANG)) fel.push('okänd standardniva');
    const m = mathMed(STRIKT);
    for (const v of fraga.kontroll.villkor || []) { try { m.parse(v); } catch (e) { fel.push('villkor går inte att tolka: ' + v); } }
    for (const v of fraga.kontroll.for_alla || []) { try { m.parse(v.villkor); } catch (e) { fel.push('for_alla går inte att tolka: ' + v.villkor); } }
    for (const k of fraga.klasser) {
      if (!(k.niva in POANG)) fel.push('klass ' + k.nyckel + ': okänd nivå');
      if (!k.villkor && !k.monster) fel.push('klass ' + k.nyckel + ': saknar villkor och monster');
      if (k.villkor) { try { m.parse(k.villkor); } catch (e) { fel.push('klass ' + k.nyckel + ': villkor går inte att tolka'); } }
      if (k.monster) { try { new RegExp(k.monster); } catch (e) { fel.push('klass ' + k.nyckel + ': monster är inte en giltig regex'); } }
    }
    return fel;
  }

  return { ratta, validera, POANG, normalisera, formText, _hjalp: { lodrat, vagrat, snedasymp, sind, cosd, tand, maxv, minv, period_ok, deriv, integ, heltal, reella_koefficienter, ar_polynom, grad, ledande, reella_koeff } };
});
