/* One in a million – grupp med sexteckenskod och topplista via Supabase (REST, ingen inloggning).
   Inställningar i spel/config.js: window.LJUSAR_SUPABASE = { url: 'https://xxx.supabase.co', nyckel: 'sb_publishable_...' } */
(function () {
  'use strict';
  const LAGRING = 'ljusar.grupp.v1';
  const TECKEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';   // utan 0/O och 1/I

  function konf() { const k = window.LJUSAR_SUPABASE; return k && k.url && k.nyckel ? k : null; }
  function las() { try { return JSON.parse(localStorage.getItem(LAGRING) || 'null'); } catch (e) { return null; } }
  function spara(d) { try { localStorage.setItem(LAGRING, JSON.stringify(d)); } catch (e) { /* inget */ } }

  async function api(sokvag, opt) {
    const k = konf();
    if (!k) throw new Error('Gruppen är inte inställd än.');
    const r = await fetch(k.url.replace(/\/$/, '') + '/rest/v1/' + sokvag, Object.assign({}, opt, {
      headers: Object.assign({ apikey: k.nyckel, Authorization: 'Bearer ' + k.nyckel, 'Content-Type': 'application/json' }, (opt && opt.headers) || {})
    }));
    const text = await r.text();
    const data = text ? JSON.parse(text) : null;
    if (!r.ok) { const e = new Error((data && (data.message || data.hint)) || ('Fel ' + r.status)); e.status = r.status; e.kod = data && data.code; throw e; }
    return data;
  }
  function natfel(e) {
    if (!(e instanceof TypeError)) return (e && e.message) || 'Något gick fel.';
    return 'Kunde inte nå servern. Grupper fungerar på spelets webbadress (GitHub Pages), inte i förhandsvisningen på claude.ai.';
  }

  function nyKod() { let s = ''; const a = new Uint32Array(6); crypto.getRandomValues(a); a.forEach(v => { s += TECKEN[v % TECKEN.length]; }); return s; }
  function uuid() { return crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); }); }
  const rensaNamn = s => String(s || '').trim().replace(/\s+/g, ' ').slice(0, 24);

  async function skapaGrupp(gruppnamn, spelarnamn) {
    gruppnamn = String(gruppnamn || '').trim().slice(0, 40) || 'Matte 4-gänget';
    for (let forsok = 0; forsok < 5; forsok++) {
      const kod = nyKod();
      try { await api('grupper', { method: 'POST', body: JSON.stringify({ kod, namn: gruppnamn }), headers: { Prefer: 'return=minimal' } }); }
      catch (e) { if (e.status === 409) continue; throw e; }
      return gaMed(kod, spelarnamn);
    }
    throw new Error('Kunde inte skapa en ledig kod. Försök igen.');
  }

  async function gaMed(kod, spelarnamn) {
    kod = String(kod || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    const namn = rensaNamn(spelarnamn);
    if (kod.length !== 6) throw new Error('Koden har sex tecken.');
    if (!namn) throw new Error('Skriv ditt namn.');
    const g = await api('grupper?select=kod,namn&kod=eq.' + kod);
    if (!g.length) throw new Error('Det finns ingen grupp med koden ' + kod + '.');
    const id = uuid();
    try { await api('spelare', { method: 'POST', body: JSON.stringify({ id, namn, grupp_kod: kod }), headers: { Prefer: 'return=minimal' } }); }
    catch (e) {
      if (e.status === 409) throw new Error('Namnet ' + namn + ' finns redan i gruppen. Välj ett annat.');
      if (/full/i.test(e.message)) throw new Error('Gruppen är full (6 spelare).');
      throw e;
    }
    const d = { kod, gruppnamn: g[0].namn, spelareId: id, namn, ko: [] };
    spara(d);
    return d;
  }

  function lamna() { try { localStorage.removeItem(LAGRING); } catch (e) { /* inget */ } }

  // Resultat köas lokalt och skickas när det går (t.ex. om nätet saknades).
  async function skickaResultat(res) {
    const d = las(); if (!d) return { skickat: false };
    if (res && res.lage !== 'fri') {
      const rad = { spelare_id: d.spelareId, grupp_kod: d.kod, datum: res.datum, ljusar: res.ljusar,
        nivaer: res.svar.map(s => s.godkand ? s.niva : null), klasser: res.svar.map(s => s.godkand ? s.klass : null), fragor: res.ids };
      d.ko = (d.ko || []).filter(x => x.datum !== rad.datum).concat([rad]);
      spara(d);
    }
    return tomKo();
  }
  async function tomKo() {
    const d = las(); if (!d || !d.ko || !d.ko.length) return { skickat: true };
    const kvar = [];
    for (const rad of d.ko) {
      try { await api('resultat', { method: 'POST', body: JSON.stringify(rad), headers: { Prefer: 'return=minimal' } }); }
      catch (e) { if (e.status !== 409) kvar.push(rad); }
    }
    d.ko = kvar; spara(d);
    return { skickat: !kvar.length };
  }

  function mandag(datumStr) {
    const [y, m, dd] = datumStr.split('-').map(Number);
    const t = new Date(y, m - 1, dd); const dag = (t.getDay() + 6) % 7; t.setDate(t.getDate() - dag);
    return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
  }
  async function topplista(datum) {
    const d = las(); if (!d) return null;
    const fran = mandag(datum);
    const [medl, rader] = await Promise.all([
      api('spelare?select=id,namn&grupp_kod=eq.' + d.kod + '&order=skapad'),
      api('resultat?select=spelare_id,datum,ljusar,nivaer,klasser,fragor&grupp_kod=eq.' + d.kod + '&datum=gte.' + fran)
    ]);
    const namn = Object.fromEntries(medl.map(m => [m.id, m.namn]));
    const idag = rader.filter(r => r.datum === datum).map(r => ({ namn: namn[r.spelare_id] || '?', ljusar: r.ljusar, nivaer: r.nivaer, jag: r.spelare_id === d.spelareId })).sort((a, b) => b.ljusar - a.ljusar);
    const vecka = {};
    rader.filter(r => r.datum <= datum).forEach(r => { const v = vecka[r.spelare_id] = vecka[r.spelare_id] || { namn: namn[r.spelare_id] || '?', ljusar: 0, dagar: 0, jag: r.spelare_id === d.spelareId }; v.ljusar += r.ljusar; v.dagar++; });
    return { grupp: d, medlemmar: medl.map(m => m.namn), idag, vecka: Object.values(vecka).sort((a, b) => b.ljusar - a.ljusar), raderIdag: rader.filter(r => r.datum === datum) };
  }

  window.Grupp = { konf, las, skapaGrupp, gaMed, lamna, skickaResultat, tomKo, topplista, natfel };
})();
