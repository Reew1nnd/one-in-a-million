# One in a million – prototyp

Spelet hette tidigare Ljusår (arbetsnamn). Poängen räknas fortfarande i ljusår, och mappen heter `ljusar/` eftersom frågebankstrådarna skriver hit.

Lärospel i Matematik 4 inför NP (16 dec 2026). Speldesign: Claude Doc "Speldesign: Matte 4-spelet".

## Filer

| Fil | Vad |
|---|---|
| `index.html` | Spelet. Läser frågebankerna med fetch, så det behöver en webbserver (GitHub Pages eller `python3 -m http.server` i den här mappen). |
| `dist/ljusar.html` | Samma spel i en enda fil med bankerna inbakade. Går att öppna direkt i webbläsaren. Publicerad som artifact: https://claude.ai/artifact/PVt177s46of6MHtq9zSX4d |
| `spel/spel.js` | Spelets logik: lägen, urval, klocka, inmatning, slutskärm, genomgång, statistik |
| `spel/formelblad.js` | Skolverkets formelblad Ma4 (2021-10-26) i KaTeX |
| `spel/stil.css` | Utseende |
| `spel/exempel.json` | 9 exempelfrågor, används bara om bankerna har färre än 7 frågor |
| `spel/vendor/` | KaTeX 0.16 och math.js 15, lokalt så att inget CDN behövs |
| `fragor/` | Frågebankerna (en per kapitel), `kontroll.js` (rättningen) och `test.js`. Formatet står i `fragor/FORMAT.md` |
| `verktyg/bygg.js` | Bygger `dist/ljusar.html`: `node verktyg/bygg.js` |

Efter att en frågebank ändrats: kör `node fragor/test.js fragor/<bank>.json`, sedan `node verktyg/bygg.js`, och publicera om artifacten.

## Vad som fungerar

- Dagens resa: 7 frågor E, E, E, C, C, C, A, samma för alla samma dag (valda från datumet), viktade efter NP-andel, högst en per avsnitt. Tider 30/30/40/50/60/75/90 s.
- Fri flygning: välj kapitel eller avsnitt, 7 frågor, E 30 s, C 60 s, A 90 s.
- Loggboken: de senaste 14 dagarnas resor.
- Rättning via `kontroll.js`: "Inte godkänt" eller "Ange ett exakt värde", nya försök tills tiden tar slut. Nivå och poäng, ljusår = poäng × 10.
- fragor/berakna.json (76 frågor med ett bestämt svar, alla kapitel) byggs av `node verktyg/berakna-gen.js` (redigera skriptet, testa med `node test.js berakna.json`). Dagens resa, fri flygning och Uppskjutning väljer dessa först (uppgiftstyp "berakna"); de äldre "ge ett exempel"-frågorna fyller bara luckor.
- Poäng efter snabbhet (Tage 9 dec): andel av frågans tid när rätt svar skickas, ≤20 % En på miljonen, ≤35 % Pulsar, ≤50 % Nebulosa, ≤65 % Stjärnbild, ≤80 % Rymdskrot, annars Gatlykta (TIDSSTEG i spel.js). Bankernas klasser och nivåer påverkar inte längre poängen.
- Slutskärm med resan, delbar rad med symboler, genomgång (tid per fråga, rätta svarsformer som godtas, stjärnkarta för vinklar och komplexa tal, allmän lösning, formelbladsrad).
- Formelblad med sökning (knapp eller F2).
- Inmatning: text med knappar och live-förhandsvisning i KaTeX. Godtar π, √, ², decimalkomma, `sin 2x`, `x(x−3)`, `√2i`, `120°`.
- Allt sparas i webbläsaren (localStorage). Laddar man om mitt i en fråga räknas den som missad.
- Min statistik: snittpoäng per avsnitt.

## Grupp och Uppskjutning

- Grupp med sexteckenskod, dagens och veckans topplista (Supabase REST, `spel/grupp.js`, schema `verktyg/supabase-schema.sql`, nyckel i `spel/config.js`). Sidan hämtar om var 8:e sekund.
- Uppskjutning: live i gruppen via Supabase Realtime (broadcast + presence, `spel/vendor/supabase.js`). Lobby, samma frågor samtidigt, tre bränsletankar, sist kvar vinner.
- Fungerar bara på GitHub Pages, inte i claude.ai-förhandsvisningen.

## Inte byggt än

- Hosting på GitHub Pages (väntar på att GitHub kopplas).
- Inmatningen är vanlig text med matteknappar, inte MathLive.
- Om en bank ändras under dagen kan dagens resa bli en annan för den som inte har börjat än.
