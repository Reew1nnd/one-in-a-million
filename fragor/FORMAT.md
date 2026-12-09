# Ljusår: format för frågebankerna (version 1)

Gäller alla filer `/mnt/project-files/ljusar/fragor/<kapitel>.json`. Spelet läser dem med `kontroll.js` i samma mapp (referensimplementation byggd på math.js 15, körs i både Node och webbläsare). Förslag på ändringar: skriv i tråden "Skriv frågebank för trigonometri".

## Filen

```json
{
  "formatversion": 1,
  "kapitel": "1 Trigonometri",
  "fragor": [ { ...fråga... } ]
}
```

## En fråga

Nycklar är ASCII (inga å/ä/ö), värden på svenska. Formler i texter skrivs i LaTeX mellan `$...$`.

| Nyckel | Typ | Betydelse |
|---|---|---|
| `id` | sträng | Unikt i hela spelet, t.ex. `"1.1-03"` (avsnitt-löpnummer) |
| `avsnitt` | sträng | `"1.1"` … `"4.4"` |
| `monster` | sträng | NP-mönster, t.ex. `"M12"` |
| `niva` | `"E"`/`"C"`/`"A"` | Ger svarstiden |
| `enhet` | `"grader"`/`"radianer"`/`"ingen"` | Se Vinkelenhet nedan |
| `fraga` | sträng (LaTeX) | Frågetexten |
| `svar` | objekt | Vad spelaren skriver in, se Svar |
| `kontroll` | objekt | Hur svaret godkänns, se Kontroll |
| `formkrav` | sträng eller `null` | Text som visas om formen spelar roll (t.ex. "polär form"); `null` annars |
| `klasser` | lista | Svarsklasser, se Svarsklasser |
| `standardniva` | nivånamn | Nivå för godkänt svar som ingen klass matchar |
| `allman_losning` | sträng (LaTeX) | Visas i genomgången efter passet |
| `formelblad` | sträng | Rubrik/rad på formelbladet, eller exakt `"Står inte på formelbladet"` |
| `test` | objekt | Testfall, se Test. Spelet ignorerar det |

## Svar

```json
{"typ": "tal", "namn": ["v"]}                       // ett tal (vinkel, reellt tal)
{"typ": "tal", "namn": ["a", "b"]}                  // flera tal; spelaren skriver "a = 2, b = 3" eller "2, 3" (i namnens ordning)
{"typ": "funktion", "namn": "f", "variabel": "x"}   // ett uttryck i x; i villkoren heter det f(...)
{"typ": "komplext", "namn": ["z"]}                  // komplext tal (i = imaginära enheten)
```

Ett `tal`-svar får inte innehålla några variabler (bara tal, pi, e, i och funktioner). Ett svar som inte går att tolka underkänns.

## Vinkelenhet

- `"grader"`: alla `sin`, `cos`, `tan` (i svaret, i villkoren och i klasserna) räknar i grader, och `asin`/`acos`/`atan` (även `arcsin` osv.) ger grader. Tecknet `°` tas bort ur svaret. Så `sin(v) == 1/2` med `v = 30` är sant, och svaret `pi/6` underkänns.
- `"radianer"`: vanliga radianer. Svaret `30` på en radianfråga underkänns av sig självt.
- `"ingen"`: vanliga radianer (math.js standard).

## Kontroll

```json
{
  "typ": "insättning",            // en av: insättning, derivata, integral, komplext villkor, polynom, grafegenskap (bara etikett)
  "villkor": ["sin(v) == 1/2"],   // booleska math.js-uttryck med svaret insatt, alla måste vara sanna
  "for_alla": [                   // valfri: identiteter i variabeln x
    {"villkor": "f(x) == cos(2x)", "intervall": [-360, 360]}
  ],
  "forbjudet": ["cos\\(2\\*?x\\)"], // valfri: regex mot svaret (mellanslag borttagna); träff = underkänt
  "form": "polär",                 // valfri, komplexa tal: "polär" | "exponentiell" | "rektangulär"
  "kravmonster": "^(?<r>.+?)\\*?\\(cos\\((?<v>.+)\\)\\+i\\*?sin\\(\\k<v>\\)\\)$"  // valfri: regex mot svaret utan mellanslag; ingen träff = underkänt. Namngivna grupper räknas ut som reella tal och kan användas i villkor och klasser
}
```

- Uttrycken skrivs i math.js-syntax. `==` jämför med relativ tolerans 1e-9 (absolut 1e-9 nära 0).
- `for_alla` testas i 25 slumpade punkter i intervallet. Punkter där något blir odefinierat hoppas över, men minst 10 punkter måste gå att räkna.
- Hjälpfunktioner som `kontroll.js` lägger till:
  - `heltal(t)`: sant om t ligger inom 1e-9 från ett heltal
  - `maxv(f, a, b)`, `minv(f, a, b)`: största/minsta värde av f på [a, b] (numeriskt, ca 1e-9)
  - `period_ok(f, T)`: sant om T är en period till f och ingen av T/2 … T/12 är det (alltså T är minsta perioden)
  - `deriv(f, x)`: f′(x); symboliskt (math.js `derivative`) för funktionssvar i radianer/ingen enhet, annars numeriskt (Ridders, ca 1e-12)
  - `integ(f, a, b)` (även `integral`): numerisk integral, adaptiv Simpson till ca 1e-12 (16 delintervall, djup högst 30, högst 200 000 funktionsanrop, annars NaN så att snabbt svängande svar inte fryser spelet). Första argumentet kan vara en inline-funktion: `integ(h(x) = abs(f(x) - x^2), 0, 1)`, och a, b kan vara svarets tal
  - `reella_koefficienter(f)`: sant om polynomsvaret f är reellt för reella x (alltså har reella koefficienter)
  - `ar_polynom(f)`, `grad(f)`, `ledande(f)`, `reella_koeff(f)`: polynomhjälp för funktionssvar (koefficienter via DFT, grad högst 20; annars false/NaN)
  - `lodrat(f, a[, s])`: lodrät asymptot x = a (s = 1 höger, -1 vänster, utelämnat = någon sida); `vagrat(f, L[, s])`: vågrät asymptot y = L då x → s·∞; `snedasymp(f, k, m[, s])`: sned asymptot y = kx + m; `definierad(y)`: y är ett ändligt reellt tal
  - Dessutom `ln`, `lg`, `arcsin`, `arccos`, `arctan`
- Exakta svar: ett svar som underkänns men som klarar villkoren med tolerans 1e-2 får beskedet "Ange ett exakt värde". Annars "Inte godkänt".

## API i kontroll.js

- `ratta(fraga, svar)` → `{godkand, besked, klass, niva, poang}`. `besked` är `null`, `"Inte godkänt"` eller `"Ange ett exakt värde"`. `svar` är text, eller ett objekt `{a: "2", b: "3"}` för svar med flera namn.
- `validera(fraga)` → lista med fel (tom = hel fråga).
- `normalisera(text)`: π→pi, √→sqrt, ·/×→*, −→-, ²→^2, decimalkomma 0,5→0.5 ("2, 3" med mellanslag är ett par), ln→log, `sin 2x`→`sin(2x)`, `sinx`→`sin(x)`, `sin^2 x`/`sin²x`→`(sin(x))^2`, `°` tas bort. `ratta` anropar den själv. I funktionssvar skrivs `x(` om till `x*(` (svarets variabel), så `x(x-3)` är multiplikation.

## Svarsklasser

```json
{
  "nyckel": "forsta-varvet",
  "beskrivning": "Standardlösningen i 0°–90°",
  "villkor": "v == 30",                 // booleskt math.js-uttryck med svaret insatt
  "exempel": ["30"],
  "niva": "Gatlykta"
}
```

En klass kan i stället för (eller utöver) `villkor` ha `"monster"`: en regex mot svarets form, för frågor där alla rätta svar har samma värde (t.ex. "ge ett uttryck lika med cos 2x"). Regexen prövas mot svaret efter `normalisera`, utan mellanslag och `*`, och med `(sin(x))^2` skrivet `sin(x)^2`. Exempel: `"^1-2sin\\(x\\)\\^2$"`. Har klassen både `monster` och `villkor` måste båda stämma.

Klasserna prövas i ordning och den första som matchar gäller, så Rymdskrot (uppblåsta svar) ska ligga före de breda klasserna. Matchar ingen gäller `standardniva`.

Nivåer och poäng: Gatlykta 10, Rymdskrot 15, Stjärnbild 30, Nebulosa 60, Pulsar 85, En på miljonen 100.

## Test

```json
{
  "ratt": [{"svar": "390", "klass": "ett-varv-fram"}],   // minst 5, i olika former
  "fel":  ["0.5236", "pi/6", "150.0001"]                 // minst 5, med avrundade decimaltal
}
```

Svaren skrivs som spelaren skulle skriva dem efter att inmatningen gjorts om till math.js-text (t.ex. `17*pi/6`, `30°`, `a=2, b=3`).
Kör testerna: `node test.js <kapitel>.json` i den här mappen.
