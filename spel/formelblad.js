// Formelblad Matematik 4, samma innehåll och beteckningar som Skolverkets formelblad (version 2021-10-26).
// Varje rad: [rubrik, LaTeX] eller [rubrik, LaTeX, kommentar]. Avsnitt med figurer beskrivs i text.
window.FORMELBLAD = [
  { rubrik: "Algebra", rader: [
    ["Regler", "(a+b)^2 = a^2 + 2ab + b^2 \\qquad (a-b)^2 = a^2 - 2ab + b^2"],
    ["", "(a+b)(a-b) = a^2 - b^2"],
    ["", "(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3 \\qquad (a-b)^3 = a^3 - 3a^2b + 3ab^2 - b^3"],
    ["", "a^3 + b^3 = (a+b)(a^2 - ab + b^2) \\qquad a^3 - b^3 = (a-b)(a^2 + ab + b^2)"],
    ["Andragradsekvationer", "x^2 + px + q = 0 \\;\\Rightarrow\\; x = -\\frac{p}{2} \\pm \\sqrt{\\left(\\frac{p}{2}\\right)^2 - q}"],
    ["", "ax^2 + bx + c = 0 \\;\\Rightarrow\\; x = -\\frac{b}{2a} \\pm \\frac{\\sqrt{b^2 - 4ac}}{2a}"]
  ]},
  { rubrik: "Aritmetik", rader: [
    ["Prefix", "\\text{T }10^{12}\\;\\; \\text{G }10^{9}\\;\\; \\text{M }10^{6}\\;\\; \\text{k }10^{3}\\;\\; \\text{h }10^{2}\\;\\; \\text{d }10^{-1}\\;\\; \\text{c }10^{-2}\\;\\; \\text{m }10^{-3}\\;\\; \\mu\\text{ }10^{-6}\\;\\; \\text{n }10^{-9}\\;\\; \\text{p }10^{-12}"],
    ["Potenser", "a^x a^y = a^{x+y} \\qquad \\frac{a^x}{a^y} = a^{x-y} \\qquad (a^x)^y = a^{xy} \\qquad a^{-x} = \\frac{1}{a^x}"],
    ["", "a^x b^x = (ab)^x \\qquad \\frac{a^x}{b^x} = \\left(\\frac{a}{b}\\right)^x \\qquad a^{\\frac{1}{n}} = \\sqrt[n]{a} \\qquad a^0 = 1"],
    ["Geometrisk summa", "a + ak + ak^2 + \\ldots + ak^{n-1} = \\frac{a(k^n - 1)}{k - 1} \\quad \\text{där } k \\neq 1"],
    ["Logaritmer", "y = 10^x \\Leftrightarrow x = \\lg y \\qquad y = e^x \\Leftrightarrow x = \\ln y"],
    ["", "\\lg x + \\lg y = \\lg xy \\qquad \\lg x - \\lg y = \\lg\\frac{x}{y} \\qquad \\lg x^p = p \\cdot \\lg x"],
    ["Absolutbelopp", "|a| = \\begin{cases} a & \\text{om } a \\geq 0 \\\\ -a & \\text{om } a < 0 \\end{cases}"]
  ]},
  { rubrik: "Funktioner och samband", rader: [
    ["Räta linjen", "y = kx + m \\qquad k = \\frac{y_2 - y_1}{x_2 - x_1} \\qquad k_1 \\cdot k_2 = -1 \\text{ (vinkelräta linjer)}"],
    ["", "ax + by + c = 0 \\text{, där inte både } a \\text{ och } b \\text{ är noll}"],
    ["Andragradsfunktioner", "y = ax^2 + bx + c \\qquad a \\neq 0"],
    ["Potensfunktioner", "y = C \\cdot x^a"],
    ["Exponentialfunktioner", "y = C \\cdot a^x \\qquad a > 0 \\text{ och } a \\neq 1"]
  ]},
  { rubrik: "Statistik och sannolikhet", rader: [
    ["Lådagram, normalfördelning", "\\text{(figurer på formelbladet)}"],
    ["Täthetsfunktion för normalfördelning", "f(x) = \\frac{1}{\\sigma\\sqrt{2\\pi}}\\, e^{-\\frac{1}{2}\\left(\\frac{x-\\mu}{\\sigma}\\right)^2}"]
  ]},
  { rubrik: "Differential- och integralkalkyl", rader: [
    ["Derivatans definition", "f'(a) = \\lim_{h \\to 0} \\frac{f(a+h) - f(a)}{h} = \\lim_{x \\to a} \\frac{f(x) - f(a)}{x - a}"],
    ["Derivator", "\\begin{array}{ll} \\textbf{Funktion} & \\textbf{Derivata} \\\\ x^n \\text{ där } n \\text{ är ett reellt tal} & nx^{n-1} \\\\ \\frac{1}{x} & -\\frac{1}{x^2} \\\\ \\ln x \\;(x > 0) & \\frac{1}{x} \\\\ a^x \\;(a > 0) & a^x \\ln a \\\\ e^x & e^x \\\\ e^{kx} & k \\cdot e^{kx} \\\\ \\sin x & \\cos x \\\\ \\cos x & -\\sin x \\\\ \\tan x & 1 + \\tan^2 x = \\frac{1}{\\cos^2 x} \\\\ k \\cdot f(x) & k \\cdot f'(x) \\\\ f(x) + g(x) & f'(x) + g'(x) \\\\ f(x) \\cdot g(x) & f'(x) \\cdot g(x) + f(x) \\cdot g'(x) \\\\ \\frac{f(x)}{g(x)} \\;(g(x) \\neq 0) & \\frac{f'(x) \\cdot g(x) - f(x) \\cdot g'(x)}{(g(x))^2} \\end{array}"],
    ["Kedjeregeln", "\\text{Om } y = f(z) \\text{ och } z = g(x) \\text{ är två deriverbara funktioner så gäller för } y = f(g(x)) \\text{ att}"],
    ["", "y' = f'(g(x)) \\cdot g'(x) \\quad \\text{eller} \\quad \\frac{dy}{dx} = \\frac{dy}{dz} \\cdot \\frac{dz}{dx}"],
    ["Integralkalkylens fundamentalsats", "\\int_a^b f(x)\\,dx = \\big[F(x)\\big]_a^b = F(b) - F(a) \\quad \\text{där } F'(x) = f(x)"],
    ["Primitiva funktioner", "\\begin{array}{ll} \\textbf{Funktion} & \\textbf{Primitiva funktioner} \\\\ k & kx + C \\\\ x^n \\;(n \\neq -1) & \\frac{x^{n+1}}{n+1} + C \\\\ \\frac{1}{x} & \\ln x + C \\;(x > 0) \\\\ a^x \\;(a > 0,\\, a \\neq 1) & \\frac{a^x}{\\ln a} + C \\\\ e^x & e^x + C \\\\ e^{kx} & \\frac{e^{kx}}{k} + C \\\\ \\sin x & -\\cos x + C \\\\ \\cos x & \\sin x + C \\end{array}"],
    ["Rotationsvolym", "V = \\pi \\cdot \\int_a^b y^2\\,dx \\;\\text{ rotation runt } x\\text{-axeln} \\qquad V = \\pi \\cdot \\int_a^b x^2\\,dy \\;\\text{ rotation runt } y\\text{-axeln}"]
  ]},
  { rubrik: "Komplexa tal", rader: [
    ["Representation", "z = a + bi \\;\\text{ Rektangulär form} \\qquad z = r(\\cos v + i \\sin v) \\;\\text{ Polär form} \\qquad z = re^{iv} \\;\\text{ Exponentiell form}"],
    ["Argument", "\\arg z = v \\qquad \\tan v = \\frac{b}{a}"],
    ["Absolutbelopp", "|z| = r = \\sqrt{a^2 + b^2}"],
    ["Konjugat", "\\bar{z} = a - bi"],
    ["Räknelagar", "z_1 \\cdot z_2 = r_1 \\cdot r_2 \\big(\\cos(v_1 + v_2) + i \\sin(v_1 + v_2)\\big)"],
    ["", "\\frac{z_1}{z_2} = \\frac{r_1}{r_2} \\big(\\cos(v_1 - v_2) + i \\sin(v_1 - v_2)\\big)"],
    ["de Moivres formel", "z^n = \\big(r(\\cos v + i \\sin v)\\big)^n = r^n (\\cos nv + i \\sin nv)"]
  ]},
  { rubrik: "Geometri", rader: [
    ["Triangel", "A = \\frac{bh}{2}"], ["Parallellogram", "A = bh"], ["Parallelltrapets", "A = \\frac{h(a+b)}{2}"],
    ["Cirkel", "A = \\pi r^2 = \\frac{\\pi d^2}{4} \\qquad O = 2\\pi r = \\pi d"],
    ["Cirkelsektor", "v \\text{ i grader: } b = \\frac{v}{360^\\circ} \\cdot 2\\pi r \\quad A = \\frac{v}{360^\\circ} \\cdot \\pi r^2 = \\frac{br}{2} \\qquad v \\text{ i radianer: } b = vr \\quad A = \\frac{vr^2}{2} = \\frac{br}{2}"],
    ["Prisma", "V = Bh"], ["Cylinder", "V = \\pi r^2 h \\qquad \\text{Mantelarea } A = 2\\pi rh"],
    ["Pyramid", "V = \\frac{Bh}{3}"], ["Kon", "V = \\frac{\\pi r^2 h}{3} \\qquad \\text{Mantelarea } A = \\pi rs"],
    ["Klot", "V = \\frac{4\\pi r^3}{3} \\qquad A = 4\\pi r^2"],
    ["Likformighet, skala", "\\frac{a}{d} = \\frac{b}{e} = \\frac{c}{f} \\qquad \\text{Areaskalan} = (\\text{Längdskalan})^2 \\qquad \\text{Volymskalan} = (\\text{Längdskalan})^3"],
    ["Satser om vinklar och trianglar", "\\text{Topptriangelsatsen, bisektrissatsen, transversalsatsen, sido-, vertikal-, likbelägna och alternatvinklar (figurer på formelbladet)}"],
    ["Vinkelsumma", "S = (n - 2) \\cdot 180^\\circ \\text{ i en } n\\text{-hörning}"],
    ["Pythagoras sats", "a^2 + b^2 = c^2"],
    ["Yttervinkelsatsen, kordasatsen, randvinkelsatsen", "y = u + v \\qquad ab = cd \\qquad u = 2v"],
    ["Avståndsformeln", "d = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}"],
    ["Mittpunktsformeln", "x_m = \\frac{x_1 + x_2}{2} \\quad \\text{och} \\quad y_m = \\frac{y_1 + y_2}{2}"]
  ]},
  { rubrik: "Trigonometri", rader: [
    ["Rätvinklig triangel", "\\sin v = \\frac{a}{c} \\qquad \\cos v = \\frac{b}{c} \\qquad \\tan v = \\frac{a}{b}"],
    ["Enhetscirkel", "\\sin v = y \\qquad \\cos v = x \\qquad \\tan v = \\frac{y}{x}"],
    ["Sinussatsen", "\\frac{\\sin A}{a} = \\frac{\\sin B}{b} = \\frac{\\sin C}{c}"],
    ["Cosinussatsen", "a^2 = b^2 + c^2 - 2bc \\cos A"],
    ["Areasatsen", "T = \\frac{ab \\sin C}{2}"],
    ["Trigonometriska formler", "\\sin^2 v + \\cos^2 v = 1"],
    ["", "\\sin(u + v) = \\sin u \\cos v + \\cos u \\sin v \\qquad \\sin(u - v) = \\sin u \\cos v - \\cos u \\sin v"],
    ["", "\\cos(u + v) = \\cos u \\cos v - \\sin u \\sin v \\qquad \\cos(u - v) = \\cos u \\cos v + \\sin u \\sin v"],
    ["", "\\sin 2v = 2 \\sin v \\cos v"],
    ["", "\\cos 2v = \\begin{cases} \\cos^2 v - \\sin^2 v & (1) \\\\ 2\\cos^2 v - 1 & (2) \\\\ 1 - 2\\sin^2 v & (3) \\end{cases}"],
    ["", "a \\sin x + b \\cos x = c \\sin(x + v) \\quad \\text{där } c = \\sqrt{a^2 + b^2} \\text{ och } \\tan v = \\frac{b}{a}"],
    ["Trigonometriska funktionsvärden", "\\begin{array}{c|ccccccccc} v & 0^\\circ & 30^\\circ & 45^\\circ & 60^\\circ & 90^\\circ & 120^\\circ & 135^\\circ & 150^\\circ & 180^\\circ \\\\ & 0 & \\frac{\\pi}{6} & \\frac{\\pi}{4} & \\frac{\\pi}{3} & \\frac{\\pi}{2} & \\frac{2\\pi}{3} & \\frac{3\\pi}{4} & \\frac{5\\pi}{6} & \\pi \\\\ \\hline \\sin v & 0 & \\frac{1}{2} & \\frac{1}{\\sqrt{2}} & \\frac{\\sqrt{3}}{2} & 1 & \\frac{\\sqrt{3}}{2} & \\frac{1}{\\sqrt{2}} & \\frac{1}{2} & 0 \\\\ \\cos v & 1 & \\frac{\\sqrt{3}}{2} & \\frac{1}{\\sqrt{2}} & \\frac{1}{2} & 0 & -\\frac{1}{2} & -\\frac{1}{\\sqrt{2}} & -\\frac{\\sqrt{3}}{2} & -1 \\\\ \\tan v & 0 & \\frac{1}{\\sqrt{3}} & 1 & \\sqrt{3} & \\text{Ej def.} & -\\sqrt{3} & -1 & -\\frac{1}{\\sqrt{3}} & 0 \\end{array}"]
  ]}
];
