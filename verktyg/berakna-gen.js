#!/usr/bin/env node
// Skriver fragor/berakna.json: frågor med ETT bestämt svar (beräkna, lös, derivera), för poäng efter snabbhet.
// Kör i ljusar/: node verktyg/berakna-gen.js   (kräver npm-paketet mathjs; testa sedan: cd fragor && node test.js berakna.json)
// Redigera listan nedan, inte JSON-filen.
const fs = require('fs'), path = require('path');
let math; try { math = require('mathjs'); } catch (e) { math = require('/tmp/lj/node_modules/mathjs'); }

const TRIG = 'sin|cos|tan';
const FB = 'Står inte på formelbladet';
const Q = [];
// t: tal, k: komplext, f: funktion
function q(id, niva, enhet, fraga, typ, namn, svar, o = {}) { Q.push({ id, niva, enhet, fraga, typ, namn, svar, ...o }); }

// ---------------- 1 Trigonometri (grader i 1.1–1.3) ----------------
q('1.1-B01', 'E', 'grader', 'Bestäm det exakta värdet av $\\sin 150^\\circ$.', 't', 's', '1/2', { former: ['0.5', '2/4'], forb: TRIG, etikett: '\\sin 150^\\circ =', los: '$150^\\circ$ ligger i andra kvadranten: $\\sin 150^\\circ = \\sin 30^\\circ = \\tfrac12$.', fb: 'Trigonometri: exakta värden för 30°, 45°, 60°' });
q('1.1-B02', 'E', 'grader', 'Bestäm det exakta värdet av $\\cos 240^\\circ$.', 't', 's', '-1/2', { former: ['-0.5'], forb: TRIG, etikett: '\\cos 240^\\circ =', los: '$240^\\circ = 180^\\circ + 60^\\circ$ i tredje kvadranten: $\\cos 240^\\circ = -\\cos 60^\\circ = -\\tfrac12$.', fb: 'Trigonometri: exakta värden' });
q('1.1-B03', 'E', 'grader', 'Bestäm det exakta värdet av $\\tan 135^\\circ$.', 't', 's', '-1', { former: ['-2/2'], forb: TRIG, etikett: '\\tan 135^\\circ =', los: '$\\tan 135^\\circ = \\dfrac{\\sin 135^\\circ}{\\cos 135^\\circ} = \\dfrac{\\sqrt2/2}{-\\sqrt2/2} = -1$.', fb: 'Trigonometri: exakta värden' });
q('1.1-B04', 'C', 'grader', 'Lös ekvationen $\\sin v = \\dfrac{\\sqrt{3}}{2}$ för $90^\\circ < v < 180^\\circ$.', 't', 'v', '120', { former: ['180-60', '120°'], forb: TRIG, los: '$\\sin v = \\tfrac{\\sqrt3}{2}$ ger $v = 60^\\circ$ eller $v = 180^\\circ - 60^\\circ = 120^\\circ$. Bara $120^\\circ$ ligger i intervallet.', fb: 'Trigonometri: exakta värden' });
q('1.1-B05', 'C', 'grader', 'Lös ekvationen $\\cos v = -\\dfrac{\\sqrt{2}}{2}$ för $180^\\circ < v < 270^\\circ$.', 't', 'v', '225', { former: ['180+45', '225°'], forb: TRIG, los: '$\\cos v = -\\tfrac{\\sqrt2}{2}$ ger $v = \\pm 135^\\circ + n\\cdot 360^\\circ$. I intervallet: $v = -135^\\circ + 360^\\circ = 225^\\circ$.', fb: 'Trigonometri: exakta värden' });
q('1.2-B01', 'E', 'grader', '$v$ är en spetsig vinkel och $\\sin v = \\dfrac{3}{5}$. Bestäm $\\cos v$ exakt.', 't', 's', '4/5', { former: ['0.8', 'sqrt(16/25)'], forb: TRIG, etikett: '\\cos v =', los: 'Trigettan: $\\cos^2 v = 1 - \\tfrac{9}{25} = \\tfrac{16}{25}$, och $\\cos v > 0$ eftersom $v$ är spetsig: $\\cos v = \\tfrac45$.', fb: 'Trigonometri: trigonometriska ettan' });
q('1.2-B02', 'C', 'grader', '$\\sin v = \\dfrac{1}{3}$ och $90^\\circ < v < 180^\\circ$. Bestäm $\\cos v$ exakt.', 't', 's', '-2*sqrt(2)/3', { former: ['-sqrt(8)/3', '-sqrt(8/9)'], forb: TRIG, etikett: '\\cos v =', los: '$\\cos^2 v = 1 - \\tfrac19 = \\tfrac89$. I andra kvadranten är $\\cos v < 0$: $\\cos v = -\\tfrac{\\sqrt8}{3} = -\\tfrac{2\\sqrt2}{3}$.', fb: 'Trigonometri: trigonometriska ettan' });
q('1.2-B03', 'C', 'grader', '$v$ är spetsig och $\\cos v = \\dfrac{4}{5}$. Bestäm $\\sin 2v$ exakt.', 't', 's', '24/25', { former: ['0.96', '2*3/5*4/5'], forb: TRIG, etikett: '\\sin 2v =', los: '$\\sin v = \\tfrac35$ (trigettan). $\\sin 2v = 2\\sin v\\cos v = 2\\cdot\\tfrac35\\cdot\\tfrac45 = \\tfrac{24}{25}$.', fb: 'Trigonometri: dubbla vinkeln' });
q('1.2-B04', 'C', 'grader', '$\\cos v = \\dfrac{1}{4}$. Bestäm $\\cos 2v$ exakt.', 't', 's', '-7/8', { former: ['-0.875', '2/16-1'], forb: TRIG, etikett: '\\cos 2v =', los: '$\\cos 2v = 2\\cos^2 v - 1 = 2\\cdot\\tfrac{1}{16} - 1 = -\\tfrac78$.', fb: 'Trigonometri: dubbla vinkeln' });
q('1.2-B05', 'A', 'grader', 'Bestäm det exakta värdet av $\\sin 75^\\circ$.', 't', 's', '(sqrt(6)+sqrt(2))/4', { former: ['sqrt(6)/4+sqrt(2)/4', 'sqrt(2)/2*(sqrt(3)+1)/2'], forb: TRIG, etikett: '\\sin 75^\\circ =', los: '$\\sin(45^\\circ + 30^\\circ) = \\sin 45^\\circ\\cos 30^\\circ + \\cos 45^\\circ\\sin 30^\\circ = \\tfrac{\\sqrt2}{2}\\cdot\\tfrac{\\sqrt3}{2} + \\tfrac{\\sqrt2}{2}\\cdot\\tfrac12 = \\tfrac{\\sqrt6 + \\sqrt2}{4}$.', fb: 'Trigonometri: additionsformler' });
q('1.2-B06', 'A', 'grader', 'Lös ekvationen $\\sin 2x = \\sin x$ för $0^\\circ < x < 180^\\circ$.', 't', 'x', '60', { former: ['180/3', '60°'], forb: TRIG, los: '$2\\sin x\\cos x = \\sin x \\Leftrightarrow \\sin x(2\\cos x - 1) = 0$. I intervallet är $\\sin x \\ne 0$, så $\\cos x = \\tfrac12$ och $x = 60^\\circ$.', fb: 'Trigonometri: dubbla vinkeln' });
q('1.3-B01', 'E', 'grader', 'Bestäm perioden i grader för $f(x) = 3\\sin 4x$.', 't', 'T', '90', { former: ['360/4', '90°'], forb: TRIG, los: 'Perioden för $\\sin kx$ är $\\tfrac{360^\\circ}{k} = \\tfrac{360^\\circ}{4} = 90^\\circ$.', fb: FB });
q('1.3-B02', 'E', 'grader', 'Bestäm det största värdet av $y = 5\\sin x - 2$.', 't', 'y', '3', { former: ['5-2'], forb: TRIG, etikett: 'y_{\\max} =', los: 'Största värdet av $\\sin x$ är $1$: $5\\cdot 1 - 2 = 3$.', fb: FB });
q('1.3-B03', 'C', 'grader', 'Bestäm amplituden för $y = 3\\sin x + 4\\cos x$.', 't', 'A', '5', { former: ['sqrt(25)', 'sqrt(3^2+4^2)'], forb: TRIG, los: '$a\\sin x + b\\cos x = c\\sin(x + v)$ med $c = \\sqrt{a^2 + b^2} = \\sqrt{9 + 16} = 5$.', fb: FB });
q('1.3-B04', 'C', 'grader', 'Funktionen $y = 4\\cos(2x - 60^\\circ)$ har en maximipunkt där $0^\\circ < x < 180^\\circ$. Bestäm $x$.', 't', 'x', '30', { former: ['60/2', '30°'], forb: TRIG, los: 'Max då $2x - 60^\\circ = n\\cdot 360^\\circ$, alltså $x = 30^\\circ + n\\cdot 180^\\circ$. I intervallet: $x = 30^\\circ$.', fb: FB });
q('1.3-B05', 'A', 'grader', 'Funktionen $f(x) = \\sin x + \\sqrt{3}\\cos x$ antar sitt största värde för ett $x$ i intervallet $0^\\circ \\le x < 360^\\circ$. Bestäm $x$.', 't', 'x', '30', { former: ['90-60', '30°'], forb: TRIG, los: '$f(x) = 2\\sin(x + 60^\\circ)$, eftersom $\\sqrt{1 + 3} = 2$ och $\\tan v = \\sqrt3$. Max då $x + 60^\\circ = 90^\\circ$, alltså $x = 30^\\circ$.', fb: FB });
q('1.4-B01', 'E', 'radianer', 'Skriv $135^\\circ$ i radianer.', 't', 'v', '3*pi/4', { former: ['135*pi/180', '0.75*pi'], forb: TRIG, los: '$135^\\circ = 135\\cdot\\tfrac{\\pi}{180} = \\tfrac{3\\pi}{4}$.', fb: 'Trigonometri: radianer' });
q('1.4-B02', 'E', 'ingen', 'Skriv $\\dfrac{5\\pi}{6}$ radianer i grader.', 't', 'v', '150', { former: ['5*180/6', '150°'], forb: TRIG + '|pi', los: '$\\tfrac{5\\pi}{6}\\cdot\\tfrac{180^\\circ}{\\pi} = 150^\\circ$.', fb: 'Trigonometri: radianer' });
q('1.4-B03', 'C', 'radianer', 'Lös ekvationen $\\cos x = \\dfrac{1}{2}$ för $\\pi < x < 2\\pi$.', 't', 'x', '5*pi/3', { former: ['2*pi-pi/3', '10pi/6'], forb: TRIG, los: '$\\cos x = \\tfrac12$ ger $x = \\pm\\tfrac{\\pi}{3} + n\\cdot 2\\pi$. I intervallet: $x = 2\\pi - \\tfrac{\\pi}{3} = \\tfrac{5\\pi}{3}$.', fb: 'Trigonometri: exakta värden' });
q('1.4-B04', 'C', 'ingen', 'Vattendjupet i en hamn är $d(t) = 4 + 2\\cos\\dfrac{\\pi t}{6}$ meter, där $t$ är tiden i timmar. Vid vilken tidpunkt $t$, där $0 < t < 12$, är djupet minst?', 't', 't', '6', { former: ['12/2'], forb: TRIG, los: 'Minst när $\\cos\\tfrac{\\pi t}{6} = -1$, alltså $\\tfrac{\\pi t}{6} = \\pi$ och $t = 6$.', fb: FB });
q('1.4-B05', 'A', 'radianer', 'Lös ekvationen $\\sin 2x = \\cos x$ för $0 < x < \\dfrac{\\pi}{2}$.', 't', 'x', 'pi/6', { former: ['30*pi/180', '2pi/12'], forb: TRIG, los: '$2\\sin x\\cos x = \\cos x \\Leftrightarrow \\cos x(2\\sin x - 1) = 0$. I intervallet är $\\cos x \\ne 0$, så $\\sin x = \\tfrac12$ och $x = \\tfrac{\\pi}{6}$.', fb: 'Trigonometri: dubbla vinkeln' });

// ---------------- 2 Derivata ----------------
const D = { fb: 'Derivator: tabell över derivator' };
q('2.1-B01', 'E', 'ingen', 'Derivera $f(x) = \\sin 3x$.', 'f', 'g', '3*cos(3x)', { former: ['3cos(3x)', 'cos(3x)*3'], etikett: "f'(x) =", los: 'Kedjeregeln: $f\'(x) = \\cos 3x \\cdot 3 = 3\\cos 3x$.', ...D });
q('2.1-B02', 'E', 'ingen', '$f(x) = \\cos x$. Beräkna $f\'\\left(\\dfrac{\\pi}{6}\\right)$ exakt.', 't', 's', '-1/2', { former: ['-0.5'], forb: TRIG, etikett: "f'(\\pi/6) =", los: '$f\'(x) = -\\sin x$, så $f\'(\\tfrac{\\pi}{6}) = -\\tfrac12$.', ...D });
q('2.1-B03', 'C', 'ingen', '$f(x) = (2x + 1)^5$. Beräkna $f\'(0)$.', 't', 's', '10', { former: ['5*2'], etikett: "f'(0) =", los: '$f\'(x) = 5(2x+1)^4\\cdot 2 = 10(2x+1)^4$, så $f\'(0) = 10$.', ...D });
q('2.1-B04', 'C', 'ingen', '$f(x) = \\sin^2 x$. Beräkna $f\'\\left(\\dfrac{\\pi}{4}\\right)$.', 't', 's', '1', { former: ['2/2'], forb: TRIG, etikett: "f'(\\pi/4) =", los: '$f\'(x) = 2\\sin x\\cos x$, så $f\'(\\tfrac{\\pi}{4}) = 2\\cdot\\tfrac{\\sqrt2}{2}\\cdot\\tfrac{\\sqrt2}{2} = 1$.', ...D });
q('2.1-B05', 'A', 'ingen', '$f(x) = \\sqrt{x^2 + 9}$. Beräkna $f\'(4)$.', 't', 's', '4/5', { former: ['0.8', '8/10'], forb: 'sqrt', etikett: "f'(4) =", los: '$f\'(x) = \\dfrac{2x}{2\\sqrt{x^2+9}} = \\dfrac{x}{\\sqrt{x^2+9}}$, så $f\'(4) = \\tfrac{4}{5}$.', ...D });
q('2.2-B01', 'E', 'ingen', '$f(x) = 5e^{2x}$. Beräkna $f\'(0)$.', 't', 's', '10', { former: ['2*5'], forb: 'e', etikett: "f'(0) =", los: '$f\'(x) = 10e^{2x}$, så $f\'(0) = 10$.', ...D });
q('2.2-B02', 'E', 'ingen', 'Derivera $f(x) = \\ln 3x$, där $x > 0$.', 'f', 'g', '1/x', { former: ['3/(3x)', 'x^(-1)'], etikett: "f'(x) =", iv: [0.3, 4], los: '$f\'(x) = \\dfrac{1}{3x}\\cdot 3 = \\dfrac1x$. (Eller: $\\ln 3x = \\ln 3 + \\ln x$.)', ...D });
q('2.2-B03', 'C', 'ingen', '$f(x) = x^2\\ln x$. Beräkna $f\'(e)$ exakt.', 't', 's', '3*e', { former: ['3e', '2*e+e'], etikett: "f'(e) =", los: 'Produktregeln: $f\'(x) = 2x\\ln x + x^2\\cdot\\tfrac1x = 2x\\ln x + x$. $f\'(e) = 2e + e = 3e$.', ...D });
q('2.2-B04', 'C', 'ingen', '$f(x) = \\dfrac{x}{x + 1}$. Beräkna $f\'(1)$.', 't', 's', '1/4', { former: ['0.25', '2/8'], etikett: "f'(1) =", los: 'Kvotregeln: $f\'(x) = \\dfrac{(x+1) - x}{(x+1)^2} = \\dfrac{1}{(x+1)^2}$, så $f\'(1) = \\tfrac14$.', ...D });
q('2.2-B05', 'C', 'ingen', '$f(x) = 2^x$. Beräkna $f\'(0)$ exakt.', 't', 's', 'log(2)', { former: ['ln(2)', 'ln 2'], forb: '\\^x', etikett: "f'(0) =", los: '$f\'(x) = 2^x\\ln 2$, så $f\'(0) = \\ln 2$.', ...D });
q('2.2-B06', 'A', 'ingen', 'Derivera $f(x) = e^x\\sin x$.', 'f', 'g', 'e^x*(sin(x)+cos(x))', { former: ['e^x*sin(x)+e^x*cos(x)', 'exp(x)*(cos(x)+sin(x))'], etikett: "f'(x) =", los: 'Produktregeln: $f\'(x) = e^x\\sin x + e^x\\cos x = e^x(\\sin x + \\cos x)$.', ...D });
q('2.3-B01', 'E', 'ingen', '$f(x) = x^3 - 12x$. Bestäm $x$-koordinaten för grafens lokala maximipunkt.', 't', 'x', '-2', { former: ['-sqrt(4)'], los: '$f\'(x) = 3x^2 - 12 = 0$ ger $x = \\pm 2$. $f\'\'(x) = 6x$ är negativ för $x = -2$: maximipunkt.', fb: FB });
q('2.3-B02', 'C', 'ingen', 'Bestäm det största värdet av $f(x) = xe^{-x}$ för $x \\ge 0$.', 't', 's', '1/e', { former: ['e^(-1)', 'exp(-1)'], etikett: 'f_{\\max} =', los: '$f\'(x) = e^{-x}(1 - x) = 0$ ger $x = 1$ (teckenväxling $+$ till $-$). $f(1) = e^{-1}$.', fb: FB });
q('2.3-B03', 'C', 'ingen', 'En rektangel har omkretsen $20$ cm. Bestäm den största möjliga arean i cm$^2$.', 't', 'A', '25', { former: ['5*5', '5^2'], los: 'Sidorna $x$ och $10 - x$: $A(x) = 10x - x^2$, $A\'(x) = 10 - 2x = 0$ ger $x = 5$ och $A = 25$.', fb: FB });
q('2.3-B04', 'A', 'ingen', 'Radien i en cirkel växer med $3$ cm/s. Hur snabbt växer arean (i cm$^2$/s) när radien är $5$ cm? Svara exakt.', 't', 's', '30*pi', { former: ['30pi', '2*pi*5*3'], etikett: "A'(t) =", los: '$\\dfrac{dA}{dt} = 2\\pi r\\cdot\\dfrac{dr}{dt} = 2\\pi\\cdot 5\\cdot 3 = 30\\pi$.', fb: FB });
q('2.3-B05', 'A', 'ingen', 'Bestäm det minsta värdet av $f(x) = x + \\dfrac{4}{x}$ för $x > 0$.', 't', 's', '4', { former: ['2+2', '8/2'], etikett: 'f_{\\min} =', los: '$f\'(x) = 1 - \\tfrac{4}{x^2} = 0$ ger $x = 2$ (minimum). $f(2) = 2 + 2 = 4$.', fb: FB });
q('2.4-B01', 'E', 'ingen', '$f(x) = \\dfrac{3x + 1}{x - 2}$. Grafen har en vågrät asymptot $y = k$. Bestäm $k$.', 't', 'k', '3', { former: ['3/1'], los: 'Då $x \\to \\pm\\infty$ dominerar $\\tfrac{3x}{x} = 3$.', fb: FB });
q('2.4-B02', 'E', 'ingen', '$f(x) = \\dfrac{5}{x + 4}$. Grafen har en lodrät asymptot $x = a$. Bestäm $a$.', 't', 'a', '-4', { former: ['-8/2'], los: 'Nämnaren är noll för $x = -4$ (täljaren är inte noll där).', fb: FB });
q('2.4-B03', 'C', 'ingen', 'Bestäm den sneda asymptoten till $f(x) = \\dfrac{2x^2 + 3x + 1}{x}$.', 'f', 'y', '2x+3', { former: ['3+2x', '2*(x+1.5)'], etikett: 'y =', los: '$f(x) = 2x + 3 + \\tfrac1x$ och $\\tfrac1x \\to 0$, så asymptoten är $y = 2x + 3$.', fb: FB });
q('2.4-B04', 'A', 'ingen', '$f(x) = x^2e^{-x}$. Bestäm $x$-koordinaten för grafens lokala maximipunkt.', 't', 'x', '2', { former: ['4/2'], los: '$f\'(x) = e^{-x}(2x - x^2) = xe^{-x}(2 - x)$. Teckenväxling $+$ till $-$ vid $x = 2$ (vid $x = 0$ är det minimum).', fb: FB });

// ---------------- 3 Integraler ----------------
const I = { fb: 'Integraler: primitiva funktioner' };
q('3.1-B01', 'E', 'ingen', 'Beräkna $\\displaystyle\\int_0^2 3x^2\\,dx$.', 't', 's', '8', { former: ['2^3', '16/2'], etikett: '\\int =', los: '$\\big[x^3\\big]_0^2 = 8 - 0 = 8$.', ...I });
q('3.1-B02', 'E', 'ingen', 'Beräkna $\\displaystyle\\int_1^e \\frac{1}{x}\\,dx$.', 't', 's', '1', { former: ['log(e)', '2/2'], etikett: '\\int =', los: '$\\big[\\ln x\\big]_1^e = 1 - 0 = 1$.', ...I });
q('3.1-B03', 'E', 'ingen', 'Bestäm den primitiva funktion $F$ till $f(x) = 4x^3 + 2$ som uppfyller $F(0) = 5$.', 'f', 'F', 'x^4+2x+5', { former: ['5+2x+x^4', 'x^4+2*x+5'], los: '$F(x) = x^4 + 2x + C$ och $F(0) = C = 5$.', ...I });
q('3.1-B04', 'E', 'ingen', 'Beräkna $\\displaystyle\\int_1^2 \\frac{1}{x^2}\\,dx$.', 't', 's', '1/2', { former: ['0.5', '1-1/2'], etikett: '\\int =', los: '$\\big[-\\tfrac1x\\big]_1^2 = -\\tfrac12 + 1 = \\tfrac12$.', ...I });
q('3.1-B05', 'C', 'ingen', 'Beräkna $\\displaystyle\\int_0^{\\pi/2} \\cos x\\,dx$.', 't', 's', '1', { former: ['2/2'], forb: TRIG + '|pi', etikett: '\\int =', los: '$\\big[\\sin x\\big]_0^{\\pi/2} = 1 - 0 = 1$.', ...I });
q('3.1-B06', 'C', 'ingen', 'Beräkna $\\displaystyle\\int_0^1 e^{2x}\\,dx$ exakt.', 't', 's', '(e^2-1)/2', { former: ['e^2/2-1/2', '0.5*(exp(2)-1)'], etikett: '\\int =', los: '$\\big[\\tfrac12 e^{2x}\\big]_0^1 = \\tfrac{e^2}{2} - \\tfrac12$.', ...I });
q('3.1-B07', 'C', 'ingen', 'Beräkna arean av området mellan kurvorna $y = x$ och $y = x^2$.', 't', 'A', '1/6', { former: ['1/2-1/3', '2/12'], los: 'Kurvorna skär varandra i $x = 0$ och $x = 1$, och där emellan är $x \\ge x^2$: $\\int_0^1 (x - x^2)\\,dx = \\tfrac12 - \\tfrac13 = \\tfrac16$.', ...I });
q('3.1-B08', 'C', 'ingen', 'Beräkna arean av området som begränsas av $y = 4 - x^2$ och $x$-axeln.', 't', 'A', '32/3', { former: ['16-16/3', '2*16/3'], los: 'Nollställen $x = \\pm 2$: $\\int_{-2}^2 (4 - x^2)\\,dx = \\big[4x - \\tfrac{x^3}{3}\\big]_{-2}^2 = \\tfrac{16}{3} + \\tfrac{16}{3} = \\tfrac{32}{3}$.', ...I });
q('3.1-B09', 'C', 'ingen', 'Bestäm talet $a > 0$ så att $\\displaystyle\\int_0^a 2x\\,dx = 9$.', 't', 'a', '3', { former: ['sqrt(9)'], los: '$\\big[x^2\\big]_0^a = a^2 = 9$ och $a > 0$ ger $a = 3$.', ...I });
q('3.1-B10', 'A', 'ingen', 'Beräkna arean mellan kurvorna $y = \\cos x$ och $y = \\sin x$ för $0 \\le x \\le \\dfrac{\\pi}{4}$.', 't', 'A', 'sqrt(2)-1', { former: ['-1+sqrt(2)', '2/sqrt(2)-1'], forb: TRIG + '|pi', los: '$\\int_0^{\\pi/4} (\\cos x - \\sin x)\\,dx = \\big[\\sin x + \\cos x\\big]_0^{\\pi/4} = \\sqrt2 - 1$.', ...I });
q('3.1-B11', 'A', 'ingen', 'Beräkna $\\displaystyle\\int_0^1 xe^{x^2}\\,dx$ exakt.', 't', 's', '(e-1)/2', { former: ['e/2-1/2', '0.5*(e-1)'], etikett: '\\int =', los: '$\\tfrac12 e^{x^2}$ är en primitiv funktion (kontrollera med kedjeregeln): $\\tfrac12(e - 1)$.', ...I });
q('3.2-B01', 'E', 'ingen', 'En partikel rör sig med hastigheten $v(t) = 3t^2$ m/s. Hur långt (i meter) rör den sig från $t = 0$ till $t = 2$?', 't', 's', '8', { former: ['2^3'], los: '$\\int_0^2 3t^2\\,dt = \\big[t^3\\big]_0^2 = 8$.', fb: 'Integraler' });
q('3.2-B02', 'C', 'ingen', 'Området under $y = \\sqrt{x}$, $0 \\le x \\le 4$, roterar kring $x$-axeln. Beräkna rotationskroppens volym exakt.', 't', 'V', '8*pi', { former: ['8pi', 'pi*16/2'], los: '$V = \\pi\\int_0^4 x\\,dx = \\pi\\big[\\tfrac{x^2}{2}\\big]_0^4 = 8\\pi$.', fb: 'Integraler: rotationsvolym' });
q('3.2-B03', 'C', 'ingen', 'Funktionen $f(x) = kx$ för $0 \\le x \\le 2$ (och $0$ annars) är en täthetsfunktion. Bestäm $k$.', 't', 'k', '1/2', { former: ['0.5', '2/4'], los: 'Hela arean ska vara $1$: $\\int_0^2 kx\\,dx = 2k = 1$, så $k = \\tfrac12$.', fb: FB });
q('3.2-B04', 'C', 'ingen', 'Slumpvariabeln $X$ har täthetsfunktionen $f(x) = \\dfrac{3x^2}{8}$ för $0 \\le x \\le 2$. Beräkna $P(X \\le 1)$.', 't', 'P', '1/8', { former: ['0.125', '2/16'], los: '$\\int_0^1 \\tfrac{3x^2}{8}\\,dx = \\big[\\tfrac{x^3}{8}\\big]_0^1 = \\tfrac18$.', fb: FB });
q('3.2-B05', 'A', 'ingen', 'Området under $y = e^x$, $0 \\le x \\le 1$, roterar kring $x$-axeln. Beräkna volymen exakt.', 't', 'V', 'pi*(e^2-1)/2', { former: ['pi/2*(e^2-1)', 'pi*e^2/2-pi/2'], los: '$V = \\pi\\int_0^1 e^{2x}\\,dx = \\pi\\big[\\tfrac12 e^{2x}\\big]_0^1 = \\tfrac{\\pi(e^2 - 1)}{2}$.', fb: 'Integraler: rotationsvolym' });
q('3.2-B06', 'A', 'ingen', 'Slumpvariabeln $X$ har täthetsfunktionen $f(x) = \\dfrac{x}{2}$ för $0 \\le x \\le 2$. Bestäm medianen exakt.', 't', 'm', 'sqrt(2)', { former: ['2^(1/2)', '2/sqrt(2)'], los: '$\\int_0^m \\tfrac{x}{2}\\,dx = \\tfrac{m^2}{4} = \\tfrac12$ ger $m = \\sqrt2$.', fb: FB });

// ---------------- 4 Komplexa tal ----------------
const K = { fb: 'Komplexa tal' };
const REKT = 'cos|sin|e\\^|exp';
q('4.1-B01', 'E', 'ingen', 'Beräkna $(3 + 2i)(1 - i)$. Svara på formen $a + bi$.', 'k', 'z', '5-i', { former: ['5-1i', '-i+5'], forb: '\\)\\(|\\)\\*\\(', los: '$3 - 3i + 2i - 2i^2 = 3 - i + 2 = 5 - i$.', ...K });
q('4.1-B02', 'E', 'ingen', 'Beräkna $|6 - 8i|$.', 't', 's', '10', { former: ['sqrt(100)'], forb: 'i', etikett: '|6 - 8i| =', los: '$\\sqrt{6^2 + 8^2} = \\sqrt{100} = 10$.', ...K });
q('4.1-B03', 'E', 'ingen', 'Beräkna $\\dfrac{4 + 2i}{1 + i}$. Svara på formen $a + bi$.', 'k', 'z', '3-i', { former: ['-i+3', '(6-2i)/2'], forb: '/\\(1\\+i\\)', los: 'Förläng med konjugatet: $\\dfrac{(4+2i)(1-i)}{2} = \\dfrac{6 - 2i}{2} = 3 - i$.', ...K });
q('4.1-B04', 'C', 'ingen', 'Lös ekvationen $z + 2\\bar{z} = 6 - 2i$.', 'k', 'z', '2+2i', { former: ['2(1+i)', '2i+2'], los: 'Med $z = a + bi$: $3a - bi = 6 - 2i$, så $a = 2$ och $b = 2$.', ...K });
q('4.1-B05', 'C', 'ingen', 'Beräkna $i^{23}$.', 'k', 'z', '-i', { former: ['-1i', '0-i'], forb: '\\^', los: '$i^{23} = (i^4)^5\\cdot i^3 = -i$.', ...K });
q('4.1-B06', 'C', 'ingen', 'Beräkna avståndet mellan $1 + 2i$ och $4 - 2i$ i det komplexa talplanet.', 't', 'd', '5', { former: ['sqrt(25)', 'sqrt(9+16)'], los: '$|(4 - 2i) - (1 + 2i)| = |3 - 4i| = 5$.', ...K });
q('4.2-B01', 'E', 'ingen', 'Bestäm $\\arg(1 + i)$ i radianer, i intervallet $0 \\le \\arg z < 2\\pi$.', 't', 'v', 'pi/4', { former: ['0.25pi', '45*pi/180'], forb: 'arg|atan', etikett: '\\arg(1+i) =', los: 'Punkten $(1, 1)$ ligger på linjen $y = x$ i första kvadranten: $\\tfrac{\\pi}{4}$.', ...K });
q('4.2-B02', 'E', 'ingen', 'Skriv $z = 2\\left(\\cos\\dfrac{\\pi}{3} + i\\sin\\dfrac{\\pi}{3}\\right)$ på formen $a + bi$.', 'k', 'z', '1+sqrt(3)*i', { former: ['1+sqrt(3)i', 'sqrt(3)i+1'], forb: REKT, los: '$2\\cdot\\tfrac12 + 2\\cdot\\tfrac{\\sqrt3}{2}i = 1 + \\sqrt3\\,i$.', ...K });
q('4.2-B03', 'C', 'grader', '$z = 3(\\cos 40^\\circ + i\\sin 40^\\circ)$ och $w = 2(\\cos 20^\\circ + i\\sin 20^\\circ)$. Beräkna $zw$ på formen $a + bi$.', 'k', 'z', '3+3*sqrt(3)*i', { former: ['3+3sqrt(3)i', '3(1+sqrt(3)i)'], forb: REKT, etikett: 'zw =', los: '$zw = 6(\\cos 60^\\circ + i\\sin 60^\\circ) = 3 + 3\\sqrt3\\,i$.', ...K });
q('4.2-B04', 'C', 'ingen', '$|z| = 4$ och $\\arg z = \\dfrac{5\\pi}{6}$. Skriv $z$ på formen $a + bi$.', 'k', 'z', '-2*sqrt(3)+2*i', { former: ['-2sqrt(3)+2i', '2i-sqrt(12)'], forb: REKT, los: '$4\\left(-\\tfrac{\\sqrt3}{2} + \\tfrac12 i\\right) = -2\\sqrt3 + 2i$.', ...K });
q('4.3-B01', 'E', 'ingen', 'Beräkna $(1 + i)^4$.', 'k', 'z', '-4', { former: ['-4+0i', '(2i)^2'], forb: '\\(1\\+i\\)\\^', los: '$(1 + i)^2 = 2i$, så $(1 + i)^4 = (2i)^2 = -4$.', ...K });
q('4.3-B02', 'C', 'ingen', 'Beräkna $(\\sqrt{3} + i)^6$.', 'k', 'z', '-64', { former: ['-2^6', '64*(-1)'], forb: '\\)\\^6', los: '$\\sqrt3 + i = 2e^{i\\pi/6}$, så $(\\sqrt3 + i)^6 = 64e^{i\\pi} = -64$.', ...K });
q('4.3-B03', 'C', 'ingen', 'Skriv $2e^{i\\pi/6}$ på formen $a + bi$.', 'k', 'z', 'sqrt(3)+i', { former: ['i+sqrt(3)', '2*(sqrt(3)/2+i/2)'], forb: REKT, los: '$2\\left(\\cos\\tfrac{\\pi}{6} + i\\sin\\tfrac{\\pi}{6}\\right) = \\sqrt3 + i$.', ...K });
q('4.3-B04', 'A', 'ingen', 'Ekvationen $z^3 = -8i$ har exakt en lösning med positiv realdel. Bestäm den på formen $a + bi$.', 'k', 'z', 'sqrt(3)-i', { former: ['-i+sqrt(3)', '2*(sqrt(3)/2-i/2)'], forb: REKT, los: '$-8i = 8e^{-i\\pi/2}$ ger $z = 2e^{i(-\\pi/6 + k\\cdot 2\\pi/3)}$: $\\sqrt3 - i$, $2i$ och $-\\sqrt3 - i$. Bara $\\sqrt3 - i$ har positiv realdel.', ...K });
q('4.4-B01', 'E', 'ingen', 'Lös $z^2 + 2z + 5 = 0$. Ange lösningen med positiv imaginärdel.', 'k', 'z', '-1+2*i', { former: ['-1+2i', '2i-1'], los: '$z = -1 \\pm\\sqrt{1 - 5} = -1 \\pm 2i$.', fb: 'Algebra: andragradsekvationer' });
q('4.4-B02', 'C', 'ingen', 'Lös $z^2 - 4z + 13 = 0$. Ange lösningen med positiv imaginärdel.', 'k', 'z', '2+3*i', { former: ['2+3i', '3i+2'], los: '$z = 2 \\pm\\sqrt{4 - 13} = 2 \\pm 3i$.', fb: 'Algebra: andragradsekvationer' });
q('4.4-B03', 'C', 'ingen', '$p(z) = z^3 - z^2 + 4z - 4$ har roten $z = 1$. Bestäm roten med negativ imaginärdel.', 'k', 'z', '-2*i', { former: ['-2i', '0-2i'], los: '$p(z) = (z - 1)(z^2 + 4)$, så de andra rötterna är $\\pm 2i$.', fb: FB });
q('4.4-B04', 'A', 'ingen', 'Polynomet $p(z) = z^3 + az + 10$, där $a$ är reellt, har roten $z = 1 + 2i$. Bestäm polynomets reella rot.', 't', 'z', '-2', { former: ['-10/5'], forb: 'i', los: 'Även $1 - 2i$ är en rot. Rötternas summa är $0$ (ingen $z^2$-term): $2 + r = 0$, så $r = -2$. (Kontroll: produkten $5\\cdot(-2) = -10$.)', fb: FB });

// ---------------- Bygg JSON ----------------
const MON = { '1': 'M-B1', '2': 'M-B2', '3': 'M-B3', '4': 'M-B4' };
function varde(s, enhet) {
  const sc = { e: Math.E };
  if (enhet === 'grader') { sc.sin = x => Math.sin(x * Math.PI / 180); sc.cos = x => Math.cos(x * Math.PI / 180); sc.tan = x => Math.tan(x * Math.PI / 180); }
  return math.evaluate(s.replace(/°/g, ''), sc);
}
function avrunda(v) { const r = Math.round(v * 1000) / 1000; return Math.abs(v - r) < 1e-12 ? null : String(r); }
const ut = [];
for (const d of Q) {
  const avsnitt = d.id.slice(0, 3);
  const fraga = { id: d.id, avsnitt, monster: MON[avsnitt[0]], niva: d.niva, enhet: d.enhet, uppgiftstyp: 'berakna', fraga: d.fraga };
  const s = d.svar;
  if (d.typ === 'f') {
    fraga.svar = { typ: 'funktion', namn: d.namn, variabel: 'x' };
    if (d.etikett) fraga.svar.etikett = d.etikett;
    fraga.kontroll = { typ: avsnitt[0] === '3' ? 'integral' : 'derivata', for_alla: [{ villkor: `${d.namn}(x) == ${s}`, intervall: d.iv || [-3, 3] }] };
  } else {
    fraga.svar = { typ: d.typ === 'k' ? 'komplext' : 'tal', namn: [d.namn] };
    if (d.etikett) fraga.svar.etikett = d.etikett;
    fraga.kontroll = { typ: d.typ === 'k' ? 'komplext villkor' : 'insättning', villkor: [`${d.namn} == ${s}`] };
  }
  if (d.forb) fraga.kontroll.forbjudet = [d.forb];
  Object.assign(fraga, { formkrav: null, klasser: [], standardniva: 'Gatlykta', allman_losning: d.los, formelblad: d.fb || FB });
  // Testfall: givna former + automatiska omskrivningar; fel: avrundat, ±1, dubbelt, motsatt tal.
  const ratt = [s, ...(d.former || []), `(${s})`, `${s} + 0`, d.typ === 'f' ? `${d.namn}(x) = ${s}` : `2*(${s})/2`];
  const fel = [`(${s})+1`, `(${s})-1`, `(${s})+1/2`, `2*(${s})`, `(${s})/3 + 1`];
  if (d.typ === 'f') fel.push(`(${s})*x`, `(${s})+x`, `-(${s})`);
  else {
    const v = varde(s, d.enhet);
    if (typeof v === 'number') { if (Math.abs(v) > 1e-12) fel.push(`-(${s})`); const a = avrunda(v); if (a) fel.push(a); }
    else { fel.push(`-(${s})`); if (Math.abs(v.im) > 1e-12) fel.push(`conj(${s})`); const a = avrunda(v.re), b = avrunda(v.im); if (a || b) fel.push(`${a || v.re}+${b || v.im}i`); }
  }
  fraga.test = { ratt: [...new Set(ratt)].map(x => ({ svar: x, klass: null })), fel: [...new Set(fel)] };
  ut.push(fraga);
}
const fil = path.join(__dirname, '..', 'fragor', 'berakna.json');
fs.writeFileSync(fil, JSON.stringify({ formatversion: 1, kapitel: 'Beräkna: frågor med ett bestämt svar (alla kapitel)', fragor: ut }, null, 1));
const niv = {}; ut.forEach(x => niv[x.niva] = (niv[x.niva] || 0) + 1);
console.log(fil + ': ' + ut.length + ' frågor', JSON.stringify(niv));
