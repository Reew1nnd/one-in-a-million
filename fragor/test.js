#!/usr/bin/env node
// Kör: node test.js <kapitel>.json   (kräver mathjs: npm install mathjs)
// Kontrollerar varje fråga: validera(), att alla test.ratt godkänns och hamnar i rätt klass,
// att alla test.fel underkänns, att varje klass exempel godkänns i sin klass, och minst 5+5 testfall.
const fs = require('fs');
const path = require('path');
const K = require(path.join(__dirname, 'kontroll.js'));
const fil = process.argv[2];
if (!fil) { console.error('Användning: node test.js <fil.json>'); process.exit(2); }
const bank = JSON.parse(fs.readFileSync(fil, 'utf8'));
let fel = 0, ok = 0;
const ids = new Set();
const rapport = (q, msg) => { fel++; console.log('FEL ' + q.id + ': ' + msg); };
for (const q of bank.fragor) {
  if (ids.has(q.id)) rapport(q, 'dubblett-id');
  ids.add(q.id);
  for (const v of K.validera(q)) rapport(q, v);
  const t = q.test || { ratt: [], fel: [] };
  if ((t.ratt || []).length < 5) rapport(q, 'färre än 5 rätta testsvar');
  if ((t.fel || []).length < 5) rapport(q, 'färre än 5 fel testsvar');
  for (const r of t.ratt || []) {
    const res = K.ratta(q, r.svar);
    if (!res.godkand) rapport(q, `rätt svar "${r.svar}" underkändes (${res.besked})`);
    else if ((r.klass || null) !== res.klass) rapport(q, `"${r.svar}" hamnade i ${res.klass}, väntat ${r.klass}`);
    else ok++;
  }
  for (const s of t.fel || []) {
    const res = K.ratta(q, s);
    if (res.godkand) rapport(q, `fel svar "${s}" godkändes (${res.klass}/${res.niva})`);
    else ok++;
  }
  for (const k of q.klasser) for (const ex of k.exempel || []) {
    const res = K.ratta(q, ex);
    if (!res.godkand) rapport(q, `klassexempel "${ex}" (${k.nyckel}) underkändes`);
    else if (res.klass !== k.nyckel) rapport(q, `klassexempel "${ex}" hamnade i ${res.klass}, inte ${k.nyckel}`);
    else ok++;
  }
}
const niv = {}; for (const q of bank.fragor) niv[q.niva] = (niv[q.niva] || 0) + 1;
const avs = {}; for (const q of bank.fragor) avs[q.avsnitt] = (avs[q.avsnitt] || 0) + 1;
console.log(`${bank.fragor.length} frågor, nivåer ${JSON.stringify(niv)}, avsnitt ${JSON.stringify(avs)}`);
console.log(`${ok} kontroller gick igenom, ${fel} fel`);
process.exit(fel ? 1 : 0);
