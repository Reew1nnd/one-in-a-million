#!/usr/bin/env node
// Bygger enfilsversionen av Ljusår: allt (KaTeX, math.js, kontroll.js, frågebankerna) bakas in i en HTML-fil
// som går att öppna direkt i webbläsaren, publicera som artifact eller lägga på GitHub Pages.
// Kör: node verktyg/bygg.js   (från mappen ljusar/)   ->  dist/ljusar.html
const fs = require('fs');
const path = require('path');
const ROT = path.join(__dirname, '..');
const las = f => fs.readFileSync(path.join(ROT, f), 'utf8');

const BANKER = ['berakna', 'trigonometri', 'derivata', 'integraler', 'komplexa-tal'];
const banker = {};
for (const b of BANKER) {
  const f = path.join(ROT, 'fragor', b + '.json');
  if (fs.existsSync(f)) banker[b] = JSON.parse(fs.readFileSync(f, 'utf8'));
}

// KaTeX-typsnitt som data-URI (bara woff2).
let katexCss = las('spel/vendor/katex/katex.min.css');
katexCss = katexCss.replace(/src:url\((fonts\/[^)]+\.woff2)\) format\("woff2"\)(,url\([^)]+\) format\("[a-z]+"\))*/g, (hel, fil) => {
  const data = fs.readFileSync(path.join(ROT, 'spel/vendor/katex', fil)).toString('base64');
  return `src:url(data:font/woff2;base64,${data}) format("woff2")`;
});

const skript = s => '<script>' + s.replace(/<\/script/gi, '<\\/script') + '</script>';
let html = las('index.html');
html = html
  .replace('<link rel="stylesheet" href="spel/vendor/katex/katex.min.css">', '<style>' + katexCss + '</style>')
  .replace('<link rel="stylesheet" href="spel/stil.css">', '<style>' + las('spel/stil.css') + '</style>')
  .replace('<script defer src="spel/vendor/katex/katex.min.js"></script>', () => skript(las('spel/vendor/katex/katex.min.js')))
  .replace('<script defer src="spel/vendor/katex/contrib/auto-render.min.js"></script>', () => skript(las('spel/vendor/katex/contrib/auto-render.min.js')))
  .replace('<script defer src="spel/vendor/math.js"></script>', () => skript(las('spel/vendor/math.js')))
  .replace('<script defer src="fragor/kontroll.js"></script>', () => skript(las('fragor/kontroll.js')))
  .replace('<script defer src="spel/formelblad.js"></script>', () => skript(las('spel/formelblad.js')))
  .replace('<script defer src="spel/scen.js"></script>', () => skript(las('spel/scen.js')))
  .replace('<script defer src="spel/vendor/supabase.js"></script>', () => skript(las('spel/vendor/supabase.js')))
  .replace('<script defer src="spel/config.js"></script>', () => skript(las('spel/config.js')))
  .replace('<script defer src="spel/grupp.js"></script>', () => skript(las('spel/grupp.js')))
  .replace('<script defer src="spel/spel.js"></script>', () => skript('window.LJUSAR_BANKER = ' + JSON.stringify(banker) + ';') + skript(las('spel/spel.js')));
if (/src="(spel|fragor)\//.test(html) || /href="spel\//.test(html)) throw new Error('Någon fil bakades inte in');
fs.mkdirSync(path.join(ROT, 'dist'), { recursive: true });
fs.writeFileSync(path.join(ROT, 'dist', 'ljusar.html'), html);
const antal = Object.values(banker).reduce((s, b) => s + b.fragor.length, 0);
console.log(`dist/ljusar.html: ${(html.length / 1e6).toFixed(1)} MB, ${antal} frågor från ${Object.keys(banker).join(', ')}`);
