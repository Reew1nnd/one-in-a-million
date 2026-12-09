#!/usr/bin/env python3
# Bygger derivata.json (kapitel 2) i Ljusår-formatet (FORMAT.md version 1).
import json, sys

FB_KEDJA = "Derivator och Kedjeregeln"

def d3(f, x0):
    """Tredje differensen med steg 1: noll för alla polynom av grad <= 2."""
    return f"({f}({x0}+3) - 3*{f}({x0}+2) + 3*{f}({x0}+1) - {f}({x0}) == 0)"

def d4(f, x0):
    """Fjärde differensen: noll för alla polynom av grad <= 3."""
    return f"({f}({x0}+4) - 4*{f}({x0}+3) + 6*{f}({x0}+2) - 4*{f}({x0}+1) + {f}({x0}) == 0)"

def d2(f, x0):
    """Andra differensen: noll för alla polynom av grad <= 1."""
    return f"({f}({x0}+2) - 2*{f}({x0}+1) + {f}({x0}) == 0)"

def grad_hogst(n, f="f", punkter=("0.31", "2.73")):
    fn = {1: d2, 2: d3, 3: d4}[n]
    return " and ".join(fn(f, p) for p in punkter)

def K(nyckel, beskrivning, villkor, exempel, niva):
    return {"nyckel": nyckel, "beskrivning": beskrivning, "villkor": villkor, "exempel": exempel, "niva": niva}

fragor = []

# ---------------------------------------------------------------- 2.1
fragor.append({
    "id": "2.1-01", "avsnitt": "2.1", "monster": "M01", "niva": "E", "enhet": "ingen",
    "fraga": "Ge ett tal $k$ så att $f(x) = \\cos kx$ har derivatan $0$ då $x = \\pi$.",
    "svar": {"typ": "tal", "namn": ["k"]},
    "kontroll": {"typ": "derivata", "villkor": ["sin(k*pi) == 0"]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Ett heltal långt bort, $|k| > 100$", "abs(k) > 100", ["1000"], "Rymdskrot"),
        K("ett", "$k = 1$: $f(x) = \\cos x$ har minimum i $x = \\pi$", "k == 1", ["1"], "Gatlykta"),
        K("sma-positiva", "$k = 2, 3$ eller $4$", "k >= 2 and k <= 4", ["2", "3", "4"], "Stjärnbild"),
        K("noll", "$k = 0$: $f(x) = 1$ är konstant och har alltid derivatan 0", "k == 0", ["0"], "Nebulosa"),
        K("negativ", "Negativt heltal, t.ex. $k = -1$", "k < 0", ["-1", "-5"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$f'(x) = -k\\sin kx$ (kedjeregeln), så $f'(\\pi) = -k\\sin k\\pi$. Den är $0$ precis när $\\sin k\\pi = 0$, alltså när $k$ är ett heltal: $k = 0, \\pm 1, \\pm 2, \\dots$",
    "formelblad": FB_KEDJA,
    "test": {
        "ratt": [{"svar": "1", "klass": "ett"}, {"svar": "8/2", "klass": "sma-positiva"},
                 {"svar": "sqrt(9)", "klass": "sma-positiva"}, {"svar": "-3", "klass": "negativ"},
                 {"svar": "0", "klass": "noll"}, {"svar": "12", "klass": None},
                 {"svar": "k = 7", "klass": None}, {"svar": "1000", "klass": "uppblast"}],
        "fel": ["1/2", "0.5", "pi", "1.0001", "3.14", "-2.5", "sqrt(2)"],
    },
})

fragor.append({
    "id": "2.1-02", "avsnitt": "2.1", "monster": "M03", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ sådan att $\\displaystyle\\lim_{h \\to 0} \\frac{f(2+h) - f(2)}{h} = 12$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "derivata", "villkor": ["definierad(f(2))", "deriv(f, 2) == 12"]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Rätt, men med en jättekonstant: $|f(2)| > 1000$", "abs(f(2)) > 1000", ["12x + 5000"], "Rymdskrot"),
        K("linje", "En rät linje med lutningen 12, t.ex. $12x$", grad_hogst(1), ["12x", "12x - 7"], "Gatlykta"),
        K("andragrad", "En andragradsfunktion, t.ex. $3x^2$", grad_hogst(2), ["3x^2", "x^2 + 8x", "3x^2 + 1"], "Stjärnbild"),
        K("kub", "$x^3 + C$: $f'(x) = 3x^2$ ger $f'(2) = 12$", "deriv(f, 0.5) == 0.75 and deriv(f, -1.3) == 5.07", ["x^3", "x^3 - 2"], "Pulsar"),
        K("exp", "$f(x) = 12e^{x-2} + C$, där $f'(x) = f(x) - C$", "deriv(f, 0) == 12*e^(-2) and deriv(f, 1) == 12*e^(-1)", ["12e^(x-2)", "12*e^x/e^2"], "En på miljonen"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Gränsvärdet är derivatans definition, så villkoret är $f'(2) = 12$. Alla funktioner som är deriverbara i $x = 2$ med lutningen 12 där fungerar, t.ex. $12x$, $3x^2$, $x^3$ och $12e^{x-2}$.",
    "formelblad": "Derivatans definition",
    "test": {
        "ratt": [{"svar": "12x", "klass": "linje"}, {"svar": "3x^2", "klass": "andragrad"},
                 {"svar": "x^3", "klass": "kub"}, {"svar": "12e^(x-2)", "klass": "exp"},
                 {"svar": "6*ln(x)*2*2", "klass": None}, {"svar": "f(x) = 12x + 3", "klass": "linje"},
                 {"svar": "12x + 5000", "klass": "uppblast"}],
        "fel": ["12", "6x^2", "x^3 + 12/(x-2)", "2x^3", "11.99x", "4x^2"],
    },
})

fragor.append({
    "id": "2.1-03", "avsnitt": "2.1", "monster": "M05", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ vars graf har tangenten $y = 2x + 1$ i punkten där $x = 0$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "derivata", "villkor": ["f(0) == 1", "deriv(f, 0) == 2"]},
    "formkrav": None,
    "klasser": [
        K("linjen", "Linjen själv, $f(x) = 2x + 1$", grad_hogst(1), ["2x + 1"], "Gatlykta"),
        K("polynom", "Ett polynom av grad 2 eller 3, t.ex. $x^2 + 2x + 1$", grad_hogst(3), ["x^2 + 2x + 1", "(x+1)^2", "x^3 + 2x + 1"], "Stjärnbild"),
        K("exp", "$e^{2x}$", "f(1) == e^2 and f(-1) == e^(-2)", ["e^(2x)"], "Pulsar"),
        K("periodisk", "En trigonometrisk funktion med perioden $2\\pi$, t.ex. $1 + \\sin 2x$", "f(1.3 + 2*pi) == f(1.3) and f(-0.7 + 2*pi) == f(-0.7)", ["1 + sin(2x)", "cos(x) + 2sin(x)"], "En på miljonen"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Tangenten $y = 2x + 1$ i $x = 0$ betyder två villkor: $f(0) = 1$ (samma punkt) och $f'(0) = 2$ (samma lutning). Exempel: $2x + 1$, $(x+1)^2$, $e^{2x}$, $1 + \\sin 2x$, $1 + \\ln(1 + 2x)$.",
    "formelblad": "Derivator (tangentens ekvation står inte på formelbladet)",
    "test": {
        "ratt": [{"svar": "2x + 1", "klass": "linjen"}, {"svar": "(x+1)^2", "klass": "polynom"},
                 {"svar": "e^(2x)", "klass": "exp"}, {"svar": "1 + sin(2x)", "klass": "periodisk"},
                 {"svar": "1 + ln(1 + 2x)", "klass": None}, {"svar": "y = 2x + 1 + x^3", "klass": "polynom"},
                 {"svar": "cos(x) + 2sin(x)", "klass": "periodisk"}],
        "fel": ["2x", "e^x", "x^2 + 1", "sin(2x)", "1.0001 + 2x", "2x + 1.01", "2.001x + 1"],
    },
})

fragor.append({
    "id": "2.1-04", "avsnitt": "2.1", "monster": "M04", "niva": "C", "enhet": "radianer",
    "fraga": "Temperaturen ($^\\circ$C) under ett dygn beskrivs av $T(t) = 15 + 8\\sin\\dfrac{\\pi t}{12}$, där $t$ är tiden i timmar efter midnatt. Modellen gäller även följande dygn. Ge en tidpunkt $t \\geq 0$ då temperaturen minskar som snabbast.",
    "svar": {"typ": "tal", "namn": ["t"]},
    "kontroll": {"typ": "derivata", "villkor": [
        "t >= 0",
        "sin(pi*t/12) == 0",
        "deriv(T(s) = 15 + 8*sin(pi*s/12), t) < 0",
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Mer än 40 dygn fram", "t > 1000", ["12 + 24*100"], "Rymdskrot"),
        K("forsta", "Klockan 12 första dygnet, $t = 12$", "t == 12", ["12"], "Gatlykta"),
        K("andra", "Klockan 12 andra dygnet, $t = 36$", "t == 36", ["36"], "Stjärnbild"),
        K("tredje-fjarde", "Tredje eller fjärde dygnet, $t = 60$ eller $84$", "t == 60 or t == 84", ["60", "84"], "Nebulosa"),
    ],
    "standardniva": "Pulsar",
    "allman_losning": "$T'(t) = 8\\cdot\\dfrac{\\pi}{12}\\cos\\dfrac{\\pi t}{12} = \\dfrac{2\\pi}{3}\\cos\\dfrac{\\pi t}{12}$. Temperaturen minskar som snabbast när $T'(t)$ är som minst, alltså när $\\cos\\dfrac{\\pi t}{12} = -1$: $t = 12 + 24n$, $n = 0, 1, 2, \\dots$ Då minskar den med $\\dfrac{2\\pi}{3} \\approx 2{,}1$ grader per timme.",
    "formelblad": FB_KEDJA,
    "test": {
        "ratt": [{"svar": "12", "klass": "forsta"}, {"svar": "36", "klass": "andra"},
                 {"svar": "60", "klass": "tredje-fjarde"}, {"svar": "24*3 + 12", "klass": "tredje-fjarde"},
                 {"svar": "108", "klass": None}, {"svar": "12 + 24*100", "klass": "uppblast"},
                 {"svar": "t = 228", "klass": None}],
        "fel": ["0", "24", "6", "18", "-12", "12.01", "11.99", "pi"],
    },
})

fragor.append({
    "id": "2.1-05", "avsnitt": "2.1", "monster": "M01", "niva": "A", "enhet": "ingen",
    "fraga": "Ge en funktion $g$ sådan att derivatan av $\\sin(g(x))$ är $6x\\cos(g(x))$ för alla $x$.",
    "svar": {"typ": "funktion", "namn": "g", "variabel": "x"},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "deriv(g, x) * cos(g(x)) == 6x * cos(g(x))", "intervall": [-4, 4]},
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Rätt, men med en jättekonstant: $|g(0)| > 1000$", "abs(g(0)) > 1000", ["3x^2 + 10000"], "Rymdskrot"),
        K("noll", "$g(x) = 3x^2$", "g(0) == 0 and g(1) == 3", ["3x^2"], "Gatlykta"),
        K("konstant", "En konstant där $\\cos g = 0$, t.ex. $g(x) = \\pi/2$: båda leden blir $0$", "deriv(g, 0.7) == 0 and deriv(g, -1.9) == 0", ["pi/2", "-pi/2", "3pi/2"], "En på miljonen"),
        K("heltal", "$3x^2 + C$ med ett heltal $C \\neq 0$", "heltal(g(0))", ["3x^2 + 1", "3x^2 - 4"], "Stjärnbild"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Kedjeregeln ger $\\dfrac{d}{dx}\\sin(g(x)) = g'(x)\\cos(g(x))$. Det ska vara $6x\\cos(g(x))$, alltså $g'(x) = 6x$ och $g(x) = 3x^2 + C$. Men villkoret gäller också om $\\cos(g(x)) = 0$ hela tiden, dvs. $g(x) = \\dfrac{\\pi}{2} + n\\pi$ (konstant). Då är $\\sin(g(x)) = \\pm 1$ och båda leden är $0$.",
    "formelblad": FB_KEDJA,
    "test": {
        "ratt": [{"svar": "3x^2", "klass": "noll"}, {"svar": "3x^2 + 1", "klass": "heltal"},
                 {"svar": "3x^2 + pi", "klass": None}, {"svar": "pi/2", "klass": "konstant"},
                 {"svar": "-pi/2", "klass": "konstant"}, {"svar": "g(x) = 3*x*x - 1/2", "klass": None},
                 {"svar": "3x^2 + 10000", "klass": "uppblast"}],
        "fel": ["6x", "x^3", "-3x^2", "1.5708", "0", "pi", "3x^2 + x"],
    },
})

# ---------------------------------------------------------------- 2.2
fragor.append({
    "id": "2.2-01", "avsnitt": "2.2", "monster": "M02", "niva": "E", "enhet": "ingen",
    "fraga": "Ge talen $a$ och $b$ så att $f(x) = a\\cdot e^{bx}$ har $f'(0) = 6$.",
    "svar": {"typ": "tal", "namn": ["a", "b"]},
    "kontroll": {"typ": "derivata", "villkor": ["deriv(h(s) = a*e^(b*s), 0) == 6"]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Ett av talen större än 1000 till beloppet", "abs(a) > 1000 or abs(b) > 1000", ["a = 6000, b = 1/1000"], "Rymdskrot"),
        K("sex-ett", "$a = 6$, $b = 1$", "a == 6 and b == 1", ["6, 1"], "Gatlykta"),
        K("positiva-heltal", "Andra positiva heltal: $(1, 6)$, $(2, 3)$, $(3, 2)$", "heltal(a) and heltal(b) and a > 0", ["1, 6", "a = 2, b = 3", "3, 2"], "Stjärnbild"),
        K("negativa", "Två negativa heltal, t.ex. $a = -2$, $b = -3$", "heltal(a) and heltal(b) and a < 0", ["-2, -3", "-6, -1"], "Nebulosa"),
    ],
    "standardniva": "Pulsar",
    "allman_losning": "$f'(x) = a\\cdot b\\,e^{bx}$, så $f'(0) = ab$. Alla par med $ab = 6$ fungerar, t.ex. $(6, 1)$, $(-2, -3)$, $(\\tfrac{1}{2}, 12)$ och $(\\sqrt 6, \\sqrt 6)$.",
    "formelblad": "Derivator: $e^{kx} \\to k\\cdot e^{kx}$",
    "test": {
        "ratt": [{"svar": "6, 1", "klass": "sex-ett"}, {"svar": "a = 2, b = 3", "klass": "positiva-heltal"},
                 {"svar": "-2, -3", "klass": "negativa"}, {"svar": "1/2, 12", "klass": None},
                 {"svar": "sqrt(6), sqrt(6)", "klass": None}, {"svar": "b = 1/3, a = 18", "klass": None},
                 {"svar": "a = 6000, b = 1/1000", "klass": "uppblast"}],
        "fel": ["6, 0", "2, 2", "3, 3", "2.449, 2.449", "0.333, 18", "6, 6", "1, 1"],
    },
})

fragor.append({
    "id": "2.2-02", "avsnitt": "2.2", "monster": "M02", "niva": "E", "enhet": "ingen",
    "fraga": "Ge ett tal $a > 0$ så att $f(x) = a^x$ har negativ derivata då $x = 0$.",
    "svar": {"typ": "tal", "namn": ["a"]},
    "kontroll": {"typ": "derivata", "villkor": ["a > 0", "deriv(h(s) = a^s, 0) < 0"]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Ett pyttelitet tal, $a < 0{,}001$", "a < 0.001", ["1/10000"], "Rymdskrot"),
        K("halv", "$a = \\tfrac12$", "a == 1/2", ["1/2", "0.5"], "Gatlykta"),
        K("stambrak", "$a = \\tfrac1n$ för ett heltal $n \\geq 3$", "heltal(1/a)", ["1/3", "0.1", "1/4"], "Stjärnbild"),
        K("e-potens", "En potens av $e$, t.ex. $a = e^{-1}$ (då är $f'(0) = \\ln a$ ett heltal)", "heltal(ln(a))", ["1/e", "e^(-2)"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$f'(x) = a^x \\ln a$, så $f'(0) = \\ln a$. Den är negativ precis när $0 < a < 1$.",
    "formelblad": "Derivator: $a^x \\to a^x \\ln a$",
    "test": {
        "ratt": [{"svar": "1/2", "klass": "halv"}, {"svar": "0,5", "klass": "halv"},
                 {"svar": "1/3", "klass": "stambrak"}, {"svar": "1/e", "klass": "e-potens"},
                 {"svar": "2/3", "klass": None}, {"svar": "sqrt(2)/2", "klass": None},
                 {"svar": "1/10000", "klass": "uppblast"}],
        "fel": ["1", "2", "e", "0", "-1/2", "1.0001", "-0.5"],
    },
})

fragor.append({
    "id": "2.2-03", "avsnitt": "2.2", "monster": "M02", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $g$ sådan att derivatan av $x\\cdot g(x)$ är $g(x) + x\\cos x$.",
    "svar": {"typ": "funktion", "namn": "g", "variabel": "x"},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "g(x) + x*deriv(g, x) == g(x) + x*cos(x)", "intervall": [-5, 5]},
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Rätt, men med en jättekonstant: $|C| > 1000$", "abs(g(0)) > 1000", ["sin(x) + 9999"], "Rymdskrot"),
        K("sinus", "$g(x) = \\sin x$", "g(0) == 0", ["sin(x)"], "Gatlykta"),
        K("positivt-heltal", "$\\sin x + C$ med ett positivt heltal $C$", "heltal(g(0)) and g(0) > 0", ["sin(x) + 1", "sin(x) + 5"], "Stjärnbild"),
        K("negativt-heltal", "$\\sin x + C$ med ett negativt heltal $C$", "heltal(g(0)) and g(0) < 0", ["sin(x) - 2"], "Nebulosa"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Produktregeln ger $\\dfrac{d}{dx}\\big(x\\cdot g(x)\\big) = g(x) + x\\cdot g'(x)$. Jämför med $g(x) + x\\cos x$: $g'(x) = \\cos x$, alltså $g(x) = \\sin x + C$.",
    "formelblad": "Derivator: produktregeln $f(x)\\cdot g(x)$",
    "test": {
        "ratt": [{"svar": "sin(x)", "klass": "sinus"}, {"svar": "sin(x) + 3", "klass": "positivt-heltal"},
                 {"svar": "sin(x) - 2", "klass": "negativt-heltal"}, {"svar": "sin(x) + 1/2", "klass": None},
                 {"svar": "2sin(x/2)cos(x/2) + pi", "klass": None}, {"svar": "g(x) = sin x", "klass": "sinus"},
                 {"svar": "sin(x) + 9999", "klass": "uppblast"}],
        "fel": ["cos(x)", "-sin(x)", "x*sin(x)", "sin(x) + x", "0.84", "sin(2x)"],
    },
})

fragor.append({
    "id": "2.2-04", "avsnitt": "2.2", "monster": "M02", "niva": "C", "enhet": "ingen",
    "fraga": "Ge ett tal $a$ så att $f(x) = \\dfrac{x + a}{x + 1}$ har $f'(x) > 0$ för alla $x \\neq -1$.",
    "svar": {"typ": "tal", "namn": ["a"]},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "deriv(h(s) = (s + a)/(s + 1), x) > 0", "intervall": [-6, 4]},
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Ett jättenegativt tal, $a < -1000$", "a < -1000", ["-100000"], "Rymdskrot"),
        K("noll", "$a = 0$", "a == 0", ["0"], "Gatlykta"),
        K("negativt-heltal", "Ett negativt heltal", "heltal(a) and a < 0", ["-1", "-3"], "Stjärnbild"),
        K("nara-ett", "Nära gränsen: $0{,}9 \\leq a < 1$", "a >= 0.9", ["0.99", "9/10"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Kvotregeln: $f'(x) = \\dfrac{1\\cdot(x+1) - (x+a)\\cdot 1}{(x+1)^2} = \\dfrac{1 - a}{(x+1)^2}$. Nämnaren är positiv, så $f'(x) > 0$ precis när $a < 1$. Med $a = 1$ blir $f(x) = 1$ (konstant).",
    "formelblad": "Derivator: kvotregeln $\\dfrac{f(x)}{g(x)}$",
    "test": {
        "ratt": [{"svar": "0", "klass": "noll"}, {"svar": "-2", "klass": "negativt-heltal"},
                 {"svar": "1/2", "klass": None}, {"svar": "0.99", "klass": "nara-ett"},
                 {"svar": "-pi", "klass": None}, {"svar": "a = 1 - sqrt(2)", "klass": None},
                 {"svar": "-100000", "klass": "uppblast"}],
        "fel": ["1", "2", "pi", "1.001", "100", "1 + 1/1000"],
    },
})

fragor.append({
    "id": "2.2-05", "avsnitt": "2.2", "monster": "M03", "niva": "A", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ sådan att $\\dfrac{d}{dx}\\ln\\big(f(x)\\big) = \\dfrac{2}{x}$ för alla $x > 0$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "f(x) > 0", "intervall": [0.1, 8]},
        {"villkor": "deriv(f, x) / f(x) == 2/x", "intervall": [0.1, 8]},
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "$Kx^2$ med $K > 1000$ eller $K < 0{,}001$", "f(1) > 1000 or f(1) < 0.001", ["5000x^2"], "Rymdskrot"),
        K("kvadrat", "$f(x) = x^2$", "f(1) == 1", ["x^2", "e^(2ln(x))"], "Gatlykta"),
        K("heltal", "$Kx^2$ med ett heltal $K \\geq 2$", "heltal(f(1))", ["3x^2", "(2x)^2"], "Stjärnbild"),
        K("e-potens", "$e^n x^2$, t.ex. $e\\cdot x^2 = e^{1 + 2\\ln x}$", "heltal(ln(f(1)))", ["e*x^2", "e^(1 + 2ln(x))"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Kedjeregeln ger $\\dfrac{d}{dx}\\ln(f(x)) = \\dfrac{f'(x)}{f(x)}$. Villkoret $\\dfrac{f'(x)}{f(x)} = \\dfrac{2}{x}$ uppfylls av $f(x) = Kx^2$ med $K > 0$ (då är $\\ln f(x) = \\ln K + 2\\ln x$). $K$ måste vara positivt, annars finns inte $\\ln(f(x))$.",
    "formelblad": "Derivator: $\\ln x \\to \\dfrac1x$, och Kedjeregeln",
    "test": {
        "ratt": [{"svar": "x^2", "klass": "kvadrat"}, {"svar": "3x^2", "klass": "heltal"},
                 {"svar": "e*x^2", "klass": "e-potens"}, {"svar": "x^2/2", "klass": None},
                 {"svar": "e^(2ln(x))", "klass": "kvadrat"}, {"svar": "pi*x*x", "klass": None},
                 {"svar": "5000x^2", "klass": "uppblast"}],
        "fel": ["-x^2", "x^2 + 1", "2ln(x)", "2x", "e^(2x)", "1.001x^2.001", "x^3"],
    },
})

# ---------------------------------------------------------------- 2.3
fragor.append({
    "id": "2.3-01", "avsnitt": "2.3", "monster": "M06", "niva": "E", "enhet": "ingen",
    "fraga": "$f(x) = x^3 - 3x$. Ge ett $x$-värde där $f'(x) < 0$.",
    "svar": {"typ": "tal", "namn": ["x"]},
    "kontroll": {"typ": "derivata", "villkor": ["deriv(h(s) = s^3 - 3s, x) < 0"]},
    "formkrav": None,
    "klasser": [
        K("noll", "$x = 0$", "x == 0", ["0"], "Gatlykta"),
        K("halv", "$x = \\pm\\tfrac12$", "abs(x) == 1/2", ["1/2", "-0.5"], "Stjärnbild"),
        K("nara-kanten", "Nära kanten av intervallet, $|x| \\geq 0{,}9$", "abs(x) >= 0.9", ["0.99", "-9/10", "sqrt(0.9)"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$f'(x) = 3x^2 - 3 = 3(x-1)(x+1)$, som är negativ precis när $-1 < x < 1$. Där är $f$ avtagande.",
    "formelblad": "Derivator: $x^n \\to nx^{n-1}$ (sambandet derivata och avtagande står inte på formelbladet)",
    "test": {
        "ratt": [{"svar": "0", "klass": "noll"}, {"svar": "1/2", "klass": "halv"},
                 {"svar": "-0.5", "klass": "halv"}, {"svar": "0.99", "klass": "nara-kanten"},
                 {"svar": "1/3", "klass": None}, {"svar": "-sqrt(2)/2", "klass": None},
                 {"svar": "x = 0,7", "klass": None}],
        "fel": ["1", "-1", "2", "1.0001", "-3", "sqrt(3)"],
    },
})

fragor.append({
    "id": "2.3-02", "avsnitt": "2.3", "monster": "M06", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en tredjegradsfunktion $f$ som har en lokal maximipunkt där $x = 1$ och en lokal minimipunkt där $x = 3$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": [
        grad_hogst(3) + " and not (" + grad_hogst(2) + ")",
        "deriv(f, 1) == 0", "deriv(f, 3) == 0",
        "deriv(f, 0.999) > 0", "deriv(f, 1.001) < 0",
        "deriv(f, 2.999) < 0", "deriv(f, 3.001) > 0",
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Rätt, men med jättekoefficienter eller jättekonstant", "abs(f(0)) > 1000 or abs(f(1)) > 1000", ["x^3 - 6x^2 + 9x + 5000"], "Rymdskrot"),
        K("heltal-nollkonstant", "$x^3 - 6x^2 + 9x$", "f(0) == 0 and f(1) == 4 and f(2) == 2", ["x^3 - 6x^2 + 9x", "x*(x-3)^2"], "Gatlykta"),
        K("k3", "$x^3 - 6x^2 + 9x + C$ med $C \\neq 0$", "f(1) - f(0) == 4 and f(2) - f(0) == 2", ["x^3 - 6x^2 + 9x + 2"], "Stjärnbild"),
        K("k1", "$\\tfrac{x^3}{3} - 2x^2 + 3x + C$", "f(1) - f(0) == 4/3 and f(2) - f(0) == 2/3", ["x^3/3 - 2x^2 + 3x", "x^3/3 - 2x^2 + 3x - 1"], "Stjärnbild"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Derivatan måste vara $0$ i $x = 1$ och $x = 3$, positiv före $1$, negativ mellan och positiv efter $3$: $f'(x) = k(x-1)(x-3)$ med $k > 0$. Då är $f(x) = k\\left(\\dfrac{x^3}{3} - 2x^2 + 3x\\right) + C$, t.ex. $x^3 - 6x^2 + 9x$ (med $k = 3$).",
    "formelblad": "Derivator: $x^n \\to nx^{n-1}$ (teckenstudium står inte på formelbladet)",
    "test": {
        "ratt": [{"svar": "x^3 - 6x^2 + 9x", "klass": "heltal-nollkonstant"}, {"svar": "x*(x-3)^2", "klass": "heltal-nollkonstant"},
                 {"svar": "x^3 - 6x^2 + 9x - 7", "klass": "k3"}, {"svar": "x^3/3 - 2x^2 + 3x", "klass": "k1"},
                 {"svar": "2x^3 - 12x^2 + 18x + 1", "klass": None}, {"svar": "(x^3 - 6x^2 + 9x)/9", "klass": None},
                 {"svar": "x^3 - 6x^2 + 9x + 5000", "klass": "uppblast"}],
        "fel": ["-x^3 + 6x^2 - 9x", "x^3 - 6x^2 + 9", "(x-1)(x-3)", "x^3 - 3x", "x^4 - 6x^2 + 9x",
                "x^3 - 6x^2 + 9.01x", "cos(pi*(x-1)/2)"],
    },
})

fragor.append({
    "id": "2.3-03", "avsnitt": "2.3", "monster": "M06", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ som är definierad för alla $x$ och har sitt största värde $5$ då $x = 2$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap",
                 "villkor": ["f(2) == 5", "maxv(f, -30, 30) <= 5",
                             "f(100) <= 5", "f(-100) <= 5", "f(1000) <= 5", "f(-1000) <= 5"],
                 "for_alla": [{"villkor": "definierad(f(x))", "intervall": [-30, 30]}]},
    "formkrav": None,
    "klasser": [
        K("konstant", "Konstanten $f(x) = 5$: rätt, men största värdet antas överallt", "f(0) == 5 and f(7) == 5 and f(-3) == 5", ["5"], "Rymdskrot"),
        K("parabel", "En parabel $5 - k(x-2)^2$", grad_hogst(2), ["5 - (x-2)^2", "-x^2 + 4x + 1", "5 - 3(x-2)^2"], "Gatlykta"),
        K("polynom", "Ett polynom av högre grad, t.ex. $5 - (x-2)^4$", grad_hogst(3, punkter=("0.31",)) + " or (f(4.3) - 5*f(3.3) + 10*f(2.3) - 10*f(1.3) + 5*f(0.3) - f(-0.7) == 0)", ["5 - (x-2)^4"], "Stjärnbild"),
        K("periodisk", "Periodisk, t.ex. $4 + \\cos(x - 2)$: största värdet antas oändligt många gånger", "f(1.3 + 2*pi) == f(1.3) and f(-0.4 + 2*pi) == f(-0.4)", ["4 + cos(x - 2)", "5cos(x-2)"], "Pulsar"),
        K("asymptot", "Grafen närmar sig en vågrät asymptot, t.ex. $\\dfrac{5}{(x-2)^2 + 1}$ eller $5e^{-(x-2)^2}$", "vagrat(f, 0) or vagrat(f, 4)", ["5/((x-2)^2 + 1)", "5e^(-(x-2)^2)"], "En på miljonen"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "Största värdet $5$ då $x = 2$ betyder $f(2) = 5$ och $f(x) \\leq 5$ för alla $x$. Då är $f'(2) = 0$ (om $f$ är deriverbar). Exempel: $5 - (x-2)^2$, $4 + \\cos(x-2)$, $\\dfrac{5}{(x-2)^2+1}$, $5e^{-(x-2)^2}$.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "5 - (x-2)^2", "klass": "parabel"}, {"svar": "-x^2 + 4x + 1", "klass": "parabel"},
                 {"svar": "5 - (x-2)^4", "klass": "polynom"}, {"svar": "4 + cos(x-2)", "klass": "periodisk"},
                 {"svar": "5/((x-2)^2 + 1)", "klass": "asymptot"}, {"svar": "5", "klass": "konstant"},
                 {"svar": "5 - (x-2)^2 - (x-2)^4 - (x - 2)^6", "klass": None}],
        "fel": ["5 + (x-2)^2", "5 - (x+2)^2", "5 - (x-2)^3", "5sin(x-2)", "4.99 - (x-2)^2", "5 - 1/(x-2)^2", "5 - (x-2.001)^2"],
    },
})

fragor.append({
    "id": "2.3-04", "avsnitt": "2.3", "monster": "M08", "niva": "C", "enhet": "ingen",
    "fraga": "Arean av en cirkel ökar hela tiden med $2\\pi$ cm$^2$/s. Ge en funktion $r(t)$ för radien i cm efter $t$ sekunder ($t \\geq 1$).",
    "svar": {"typ": "funktion", "namn": "r", "variabel": "t"},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "r(x) > 0", "intervall": [1, 30]},
        {"villkor": "2*pi*r(x)*deriv(r, x) == 2*pi", "intervall": [1, 30]},
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Jättestor startarea, $C > 1000$", "r(1)^2 - 2 > 1000", ["sqrt(2t + 5000)"], "Rymdskrot"),
        K("noll", "$r(t) = \\sqrt{2t}$ (arean $0$ vid $t = 0$)", "r(1)^2 == 2", ["sqrt(2t)"], "Gatlykta"),
        K("positivt-heltal", "$\\sqrt{2t + C}$ med ett positivt heltal $C$", "heltal(r(1)^2) and r(1)^2 > 2", ["sqrt(2t + 1)", "sqrt(2t + 9)"], "Stjärnbild"),
        K("negativ", "$\\sqrt{2t + C}$ med $C < 0$: cirkeln föds efter $t = 0$", "r(1)^2 < 2", ["sqrt(2t - 1)"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$A = \\pi r^2$ ger $\\dfrac{dA}{dt} = 2\\pi r\\cdot\\dfrac{dr}{dt}$. Villkoret $\\dfrac{dA}{dt} = 2\\pi$ betyder $r\\cdot r'(t) = 1$, alltså $\\dfrac{d}{dt}\\big(r^2\\big) = 2$ och $r^2 = 2t + C$: $r(t) = \\sqrt{2t + C}$.",
    "formelblad": "Kedjeregeln $\\dfrac{dy}{dx} = \\dfrac{dy}{dz}\\cdot\\dfrac{dz}{dx}$ (cirkelns area finns under Geometri)",
    "test": {
        "ratt": [{"svar": "sqrt(2t)", "klass": "noll"}, {"svar": "sqrt(2t + 1)", "klass": "positivt-heltal"},
                 {"svar": "sqrt(2t - 1)", "klass": "negativ"}, {"svar": "(2t + 1/2)^(1/2)", "klass": None},
                 {"svar": "r(t) = sqrt(2*t + 9)", "klass": "positivt-heltal"}, {"svar": "sqrt(2t + 5000)", "klass": "uppblast"}],
        "fel": ["2t", "sqrt(t)", "t^2", "sqrt(2t)/pi", "1.414*sqrt(t)", "-sqrt(2t)", "sqrt(4t)"],
    },
})

fragor.append({
    "id": "2.3-05", "avsnitt": "2.3", "monster": "M07", "niva": "A", "enhet": "ingen",
    "fraga": "Ge ett värde på konstanten $a$ så att $f(x) = x^3 + ax^2 + 3x$ saknar extrempunkter.",
    "svar": {"typ": "tal", "namn": ["a"]},
    "kontroll": {"typ": "derivata", "for_alla": [
        {"villkor": "deriv(h(s) = s^3 + a*s^2 + 3s, x) >= 0", "intervall": [-6, 6]},
    ], "villkor": ["deriv(h(s) = s^3 + a*s^2 + 3s, -a/3) >= 0"]},
    "formkrav": None,
    "klasser": [
        K("noll", "$a = 0$", "a == 0", ["0"], "Gatlykta"),
        K("positivt-heltal", "$a = 1$ eller $a = 2$", "a == 1 or a == 2", ["1", "2"], "Stjärnbild"),
        K("negativt-heltal", "$a = -1$ eller $a = -2$", "a == -1 or a == -2", ["-1", "-2"], "Nebulosa"),
        K("terrass", "$a = \\pm 3$: derivatan har en dubbelrot, och grafen får en terrasspunkt i stället för extrempunkter", "abs(a) == 3", ["3", "-3"], "En på miljonen"),
    ],
    "standardniva": "Pulsar",
    "allman_losning": "$f'(x) = 3x^2 + 2ax + 3$. Extrempunkter finns bara där $f'$ byter tecken. $f'$ byter inte tecken om $f'(x) = 0$ saknar lösningar eller har en dubbelrot, dvs. om $\\left(\\dfrac{a}{3}\\right)^2 - 1 \\leq 0$: $-3 \\leq a \\leq 3$. För $a = \\pm 3$ är $f'(x) = 3(x \\pm 1)^2$ och $f$ har en terrasspunkt.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "0", "klass": "noll"}, {"svar": "2", "klass": "positivt-heltal"},
                 {"svar": "-1", "klass": "negativt-heltal"}, {"svar": "3", "klass": "terrass"},
                 {"svar": "-3", "klass": "terrass"}, {"svar": "sqrt(8)", "klass": None},
                 {"svar": "a = -5/2", "klass": None}, {"svar": "2.99", "klass": None}],
        "fel": ["4", "-4", "pi", "3.0001", "-3.01", "sqrt(10)", "100"],
    },
})

fragor.append({
    "id": "2.3-06", "avsnitt": "2.3", "monster": "M06", "niva": "A", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ som har en lokal maximipunkt där $x = 1$ och en lokal minimipunkt där $x = 3$. Den behöver inte vara ett polynom.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": [
        "deriv(f, 1) == 0", "deriv(f, 3) == 0",
        "deriv(f, 0.999) > 0", "deriv(f, 1.001) < 0",
        "deriv(f, 2.999) < 0", "deriv(f, 3.001) > 0",
    ]},
    "formkrav": None,
    "klasser": [
        K("uppblast", "Rätt, men med jättekonstant", "abs(f(1)) > 1000", ["x^3 - 6x^2 + 9x + 5000"], "Rymdskrot"),
        K("tredjegrad", "En tredjegradsfunktion, t.ex. $x^3 - 6x^2 + 9x$", grad_hogst(3), ["x^3 - 6x^2 + 9x", "x^3/3 - 2x^2 + 3x"], "Gatlykta"),
        K("periodisk", "En trigonometrisk funktion med perioden $4$, t.ex. $\\cos\\dfrac{\\pi(x-1)}{2}$ eller $\\sin\\dfrac{\\pi x}{2}$", "f(1.3 + 4) == f(1.3) and f(-0.4 + 4) == f(-0.4) and f(2.2 + 4) == f(2.2)", ["cos(pi*(x-1)/2)", "sin(pi*x/2)"], "En på miljonen"),
    ],
    "standardniva": "Pulsar",
    "allman_losning": "Det räcker att $f'(1) = f'(3) = 0$ och att $f'$ byter tecken från $+$ till $-$ i $x = 1$ och från $-$ till $+$ i $x = 3$. Ett tredjegradspolynom med $f'(x) = k(x-1)(x-3)$, $k > 0$, fungerar, men också $\\sin\\dfrac{\\pi x}{2}$ (perioden $4$, max i $x = 1$, min i $x = 3$) och t.ex. $x^4$-polynom med fler extrempunkter.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "x^3 - 6x^2 + 9x", "klass": "tredjegrad"}, {"svar": "sin(pi*x/2)", "klass": "periodisk"},
                 {"svar": "cos(pi*(x-1)/2) + 7", "klass": "periodisk"}, {"svar": "x^3/3 - 2x^2 + 3x + 1", "klass": "tredjegrad"},
                 {"svar": "x^3 - 6x^2 + 9x + x*(x-1)^2*(x-3)^2/100", "klass": None},
                 {"svar": "x^3 - 6x^2 + 9x + 5000", "klass": "uppblast"}],
        "fel": ["-x^3 + 6x^2 - 9x", "cos(pi*x/2)", "sin(x)", "x^3 - 6x^2 + 9.01x", "(x-1)^2*(x-3)^2", "x^3 - 3x"],
    },
})

# ---------------------------------------------------------------- 2.4
fragor.append({
    "id": "2.4-01", "avsnitt": "2.4", "monster": "M09", "niva": "E", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ vars graf har den lodräta asymptoten $x = -2$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": ["lodrat(f, -2)"]},
    "formkrav": None,
    "klasser": [
        K("grund", "$f(x) = \\dfrac{1}{x + 2}$", "f(0) == 1/2 and f(1) == 1/3", ["1/(x + 2)"], "Gatlykta"),
        K("hyperbel", "$\\dfrac{k}{x + 2} + m$ med andra tal", "(f(0) - f(1))*6 == (f(1) - f(2))*12 and (f(1) - f(2))*12 == (f(2) - f(3))*20", ["3/(x + 2)", "x/(x + 2)", "1/(x + 2) + 4"], "Stjärnbild"),
        K("logaritm", "$\\ln(x + 2) + C$: logaritmen har också en lodrät asymptot", "deriv(f, 0) == 1/2 and deriv(f, 1) == 1/3 and not definierad(f(-3))", ["ln(x + 2)", "ln(2x + 4)"], "Pulsar"),
        K("ensidig", "Går mot oändligheten bara från ena sidan men finns på båda, t.ex. $e^{1/(x+2)}$", "definierad(f(-2.5)) and definierad(f(-1.5)) and (lodrat(f, -2, 1) != lodrat(f, -2, -1))", ["e^(1/(x + 2))"], "En på miljonen"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "En lodrät asymptot $x = -2$ betyder att $|f(x)| \\to \\infty$ när $x \\to -2$ (från minst ena hållet). Det enklaste är en nämnare som blir $0$ i $x = -2$, t.ex. $\\dfrac{1}{x + 2}$, men även $\\ln(x + 2)$ och $e^{1/(x+2)}$ fungerar.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "1/(x + 2)", "klass": "grund"}, {"svar": "x/(x + 2)", "klass": "hyperbel"},
                 {"svar": "1/(x+2)^2", "klass": None}, {"svar": "ln(x + 2)", "klass": "logaritm"},
                 {"svar": "e^(1/(x + 2))", "klass": "ensidig"}, {"svar": "1/(x^2 - 4)", "klass": None},
                 {"svar": "y = 5/(2x + 4) - 1", "klass": "hyperbel"}],
        "fel": ["1/(x - 2)", "x + 2", "(x + 2)/(x + 2)", "1/(x + 2.01)", "1/x", "(x+2)^2/(x+2)", "ln(x)"],
    },
})

fragor.append({
    "id": "2.4-02", "avsnitt": "2.4", "monster": "M09", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ vars graf har den lodräta asymptoten $x = 3$ och den vågräta asymptoten $y = 1$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": ["lodrat(f, 3)", "vagrat(f, 1)"]},
    "formkrav": None,
    "klasser": [
        K("hyperbel", "$1 + \\dfrac{k}{x - 3}$, t.ex. $\\dfrac{x}{x - 3}$ eller $\\dfrac{x - 2}{x - 3}$", "(f(4) - 1) == (f(5) - 1)*2 and (f(5) - 1)*2 == (f(7) - 1)*4 and (f(1) - 1)*(-2) == (f(4) - 1)", ["x/(x - 3)", "(x - 2)/(x - 3)", "1 + 5/(x - 3)"], "Gatlykta"),
        K("kvadrat", "$1 + \\dfrac{k}{(x - 3)^2}$", "(f(4) - 1) == (f(5) - 1)*4 and (f(5) - 1)*4 == (f(1) - 1)*4", ["1 + 1/(x - 3)^2", "(x^2 - 6x + 10)/(x - 3)^2"], "Stjärnbild"),
        K("ensidig-vagrat", "Den vågräta asymptoten gäller bara åt ena hållet, t.ex. $1 + \\dfrac{e^x}{x - 3}$", "vagrat(f, 1, 1) != vagrat(f, 1, -1)", ["1 + e^x/(x - 3)", "1 + 1/sqrt(x - 3)"], "En på miljonen"),
    ],
    "standardniva": "Pulsar",
    "allman_losning": "Lodrät asymptot $x = 3$: nämnaren blir $0$ i $x = 3$ (men inte täljaren). Vågrät asymptot $y = 1$: $f(x) \\to 1$ när $x \\to \\pm\\infty$, t.ex. lika grad i täljare och nämnare med kvoten $1$ mellan de ledande termerna. Exempel: $\\dfrac{x}{x-3}$, $1 + \\dfrac{1}{(x-3)^2}$, $\\dfrac{x^2}{(x-3)(x+1)}$.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "x/(x - 3)", "klass": "hyperbel"}, {"svar": "1 + 1/(x - 3)", "klass": "hyperbel"},
                 {"svar": "1 + 1/(x-3)^2", "klass": "kvadrat"}, {"svar": "x^2/((x - 3)(x + 1))", "klass": None},
                 {"svar": "1 + e^x/(x - 3)", "klass": "ensidig-vagrat"}, {"svar": "(2x + 1)/(2x - 6)", "klass": "hyperbel"}],
        "fel": ["1/(x - 3)", "x/(x + 3)", "2x/(x - 3)", "(x - 3)/(x - 3)", "1.01 + 1/(x - 3)", "x/(x - 3.01)", "x^2/(x - 3)"],
    },
})

fragor.append({
    "id": "2.4-03", "avsnitt": "2.4", "monster": "M09", "niva": "C", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ vars graf har den sneda asymptoten $y = 2x + 1$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": ["snedasymp(f, 2, 1)"]},
    "formkrav": None,
    "klasser": [
        K("linjen", "Linjen själv: avståndet är $0$ hela tiden. Rätt enligt definitionen, men ingen riktig asymptot att rita", grad_hogst(1), ["2x + 1"], "Rymdskrot"),
        K("grund", "$2x + 1 + \\dfrac{k}{x}$, t.ex. $\\dfrac{2x^2 + x + 1}{x}$", "(f(1) - 3)*1 == (f(2) - 5)*2 and (f(2) - 5)*2 == (f(-3) + 5)*(-3)", ["2x + 1 + 1/x", "(2x^2 + x + 1)/x"], "Gatlykta"),
        K("hyperbel", "$2x + 1 + \\dfrac{k}{x - a}$, t.ex. $\\dfrac{2x^2 + 3x + 2}{x + 1}$ (det man får vid polynomdivision)", "2/(f(1.3) - 3.6) == 1/(f(0.3) - 1.6) + 1/(f(2.3) - 5.6) and 2/(f(2.3) - 5.6) == 1/(f(1.3) - 3.6) + 1/(f(3.3) - 7.6)", ["(2x^2 + 3x + 2)/(x + 1)", "2x + 1 + 3/(x - 5)"], "Stjärnbild"),
        K("ensidig", "Asymptoten gäller bara åt ena hållet, t.ex. $2x + 1 + e^{-x}$", "snedasymp(f, 2, 1, 1) != snedasymp(f, 2, 1, -1)", ["2x + 1 + e^(-x)", "2x + 1 + 1/sqrt(x)"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$y = 2x + 1$ är en sned asymptot om $f(x) - (2x + 1) \\to 0$ när $x \\to \\infty$ (eller $-\\infty$). Skriv $f(x) = 2x + 1 + g(x)$ där $g(x) \\to 0$, t.ex. $g(x) = \\dfrac{1}{x}$, $\\dfrac{3}{x - 5}$, $e^{-x}$. Polynomdivision visar den sneda asymptoten hos en rationell funktion.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "2x + 1 + 1/x", "klass": "grund"}, {"svar": "(2x^2 + x + 1)/x", "klass": "grund"},
                 {"svar": "2x + 1 + 3/(x - 5)", "klass": "hyperbel"}, {"svar": "(2x^2 - 1)/(x - 1/2)", "klass": "hyperbel"}, {"svar": "2x + 1 + 1/x^2", "klass": None},
                 {"svar": "2x + 1 + e^(-x)", "klass": "ensidig"}, {"svar": "2x + 1", "klass": "linjen"}],
        "fel": ["2x + 2 + 1/x", "2x + 1/x", "x + 1 + 1/x", "(2x^2 + 1)/x", "2.001x + 1 + 1/x", "2x + 1 + sin(x)", "x^2/(x + 1)"],
    },
})

fragor.append({
    "id": "2.4-04", "avsnitt": "2.4", "monster": "M10", "niva": "A", "enhet": "ingen",
    "fraga": "Ge en funktion $f$ vars graf har den vågräta asymptoten $y = 3$ och en lokal minimipunkt där $x = 0$.",
    "svar": {"typ": "funktion", "namn": "f", "variabel": "x"},
    "kontroll": {"typ": "grafegenskap", "villkor": [
        "vagrat(f, 3)", "deriv(f, 0) == 0", "deriv(f, -0.001) < 0", "deriv(f, 0.001) > 0",
    ]},
    "formkrav": None,
    "klasser": [
        K("grund", "$3 - \\dfrac{1}{x^2 + 1}$", "f(0) == 2 and f(1) == 5/2", ["3 - 1/(x^2 + 1)", "(3x^2 + 2)/(x^2 + 1)"], "Gatlykta"),
        K("skalad", "$3 - \\dfrac{k}{x^2 + 1}$ med annat $k > 0$", "(3 - f(0)) == (3 - f(1))*2 and (3 - f(1))*2 == (3 - f(2))*5", ["3 - 2/(x^2 + 1)", "3x^2/(x^2 + 1)"], "Stjärnbild"),
        K("pa-asymptoten", "Minimivärdet ligger på asymptoten: $f(0) = 3$, t.ex. $3 + \\dfrac{x^2}{x^4 + 1}$", "f(0) == 3", ["3 + x^2/(x^4 + 1)"], "En på miljonen"),
        K("ovanfor", "Minimivärdet ligger ovanför asymptoten: $f(0) > 3$", "f(0) > 3", ["3 + (x^2 + 1)/(x^4 + 1)"], "Pulsar"),
    ],
    "standardniva": "Nebulosa",
    "allman_losning": "$f(x) \\to 3$ när $x \\to \\pm\\infty$, $f'(0) = 0$ och $f'$ byter tecken från $-$ till $+$ i $x = 0$. Enklast: $3 - g(x)$ där $g$ har ett maximum i $0$ och går mot $0$, t.ex. $3 - \\dfrac{1}{x^2+1}$ eller $3 - e^{-x^2}$. Men minimipunkten kan också ligga på eller ovanför asymptoten, t.ex. $3 + \\dfrac{x^2}{x^4+1}$.",
    "formelblad": "Står inte på formelbladet",
    "test": {
        "ratt": [{"svar": "3 - 1/(x^2 + 1)", "klass": "grund"}, {"svar": "3x^2/(x^2 + 1)", "klass": "skalad"},
                 {"svar": "3 - e^(-x^2)", "klass": None}, {"svar": "3 + x^2/(x^4 + 1)", "klass": "pa-asymptoten"},
                 {"svar": "3 + (x^2 + 1)/(x^4 + 1)", "klass": "ovanfor"}, {"svar": "(3x^2 + 2)/(x^2 + 1)", "klass": "grund"}],
        "fel": ["3 + 1/(x^2 + 1)", "3 - 1/x^2", "x^2 + 3", "3 - 1/((x-1)^2 + 1)", "2.99 - 1/(x^2 + 1)", "3 - e^(-x)", "3"],
    },
})

bank = {"formatversion": 1, "kapitel": "2 Derivata", "fragor": fragor}
json.dump(bank, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=2)
print(len(fragor), "frågor")
