import json
F=[]
NE="Står inte på formelbladet"
def q(**k):
    k.setdefault('formkrav', None)
    F.append(k)
def K(nyckel, beskr, niva, ex, villkor=None, monster=None):
    d={"nyckel":nyckel,"beskrivning":beskr}
    if villkor: d["villkor"]=villkor
    if monster: d["monster"]=monster
    d["exempel"]=ex; d["niva"]=niva
    return d
def T(ratt, fel): return {"ratt":[{"svar":s,"klass":c} for s,c in ratt],"fel":fel}
TAL=lambda n: {"typ":"tal","namn":n}
FUN={"typ":"funktion","namn":"f","variabel":"x"}

# ---------------- 1.1 ----------------
q(id="1.1-01",avsnitt="1.1",monster="M11",niva="E",enhet="grader",
  fraga="Ge en vinkel $v$ i grader sådan att $\\sin v = -\\dfrac{\\sqrt{2}}{2}$.",
  svar=TAL(["v"]),kontroll={"typ":"insättning","villkor":["sin(v) == -sqrt(2)/2"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["225+3600"],"abs(v) > 1620"),
           K("tredje-kvadranten","Lösningen i tredje kvadranten, 225°","Gatlykta",["225"],"v == 225"),
           K("fjarde-kvadranten","Lösningen i fjärde kvadranten, 315°","Stjärnbild",["315"],"v == 315"),
           K("negativ","Negativ vinkel inom ett varv","Nebulosa",["-45","-135"],"v == -45 or v == -135"),
           K("ett-varv","Ett varv bort","Pulsar",["585","675","-405","-495"],"v == 585 or v == 675 or v == -405 or v == -495")],
  standardniva="En på miljonen",
  allman_losning="$v = 225^\\circ + n\\cdot 360^\\circ$ eller $v = 315^\\circ + n\\cdot 360^\\circ$ (samma sak som $v = -135^\\circ + n\\cdot 360^\\circ$ eller $v = -45^\\circ + n\\cdot 360^\\circ$)",
  formelblad="Trigonometriska funktionsvärden ger $\\sin 45^\\circ = \\frac{1}{\\sqrt{2}}$; vinklar utanför 0°–180° står inte på formelbladet",
  test=T([("225",'tredje-kvadranten'),("315°",'fjarde-kvadranten'),("arcsin(-sqrt(2)/2)",'negativ'),("-135",'negativ'),("585",'ett-varv'),("225+720",None),("-45-1080",None),("315+360*10",'rymdskrot')],
         ["45","135","-225","5*pi/4","224.99","-0.7071","225.001"]))

q(id="1.1-02",avsnitt="1.1",monster="M11",niva="E",enhet="grader",
  fraga="Ge en vinkel $v$ i grader sådan att $\\cos v = -\\dfrac{1}{2}$.",
  svar=TAL(["v"]),kontroll={"typ":"insättning","villkor":["cos(v) == -1/2"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["120+36000"],"abs(v) > 1620"),
           K("andra-kvadranten","Tabellvärdet 120°","Gatlykta",["120"],"v == 120"),
           K("tredje-kvadranten","Spegelbilden 240°","Stjärnbild",["240"],"v == 240"),
           K("negativ","Negativ vinkel inom ett varv","Nebulosa",["-120","-240"],"v == -120 or v == -240"),
           K("ett-varv","Ett varv bort","Pulsar",["480","600","-480","-600"],"v == 480 or v == 600 or v == -480 or v == -600")],
  standardniva="En på miljonen",
  allman_losning="$v = \\pm 120^\\circ + n\\cdot 360^\\circ$",
  formelblad="Trigonometriska funktionsvärden: $\\cos 120^\\circ = -\\frac{1}{2}$ (de andra lösningarna får du med symmetri, det står inte på formelbladet)",
  test=T([("120",'andra-kvadranten'),("240",'tredje-kvadranten'),("-120°",'negativ'),("acos(-1/2)",'andra-kvadranten'),("600",'ett-varv'),("120+3*360",None),("-240-720",None),("240+360*50",'rymdskrot')],
         ["60","-60","150","300","2*pi/3","119.99","0,5"]))

q(id="1.1-03",avsnitt="1.1",monster="M11",niva="E",enhet="grader",
  fraga="Ge en vinkel $v$ i grader sådan att $\\tan v = -1$.",
  svar=TAL(["v"]),kontroll={"typ":"insättning","villkor":["tan(v) == -1"]},
  klasser=[K("rymdskrot","Mer än nio halvvarv bort","Rymdskrot",["135+18000"],"abs(v) > 1620"),
           K("tabell","Tabellvärdet 135°","Gatlykta",["135"],"v == 135"),
           K("ett-halvvarv","Ett halvt varv från 135°","Stjärnbild",["315","-45"],"v == 315 or v == -45"),
           K("tva-halvvarv","Två halva varv från 135°","Nebulosa",["-225","495"],"v == -225 or v == 495"),
           K("tre-halvvarv","Tre halva varv från 135°","Pulsar",["675","-405"],"v == 675 or v == -405")],
  standardniva="En på miljonen",
  allman_losning="$v = 135^\\circ + n\\cdot 180^\\circ$ (tangens har perioden $180^\\circ$)",
  formelblad="Trigonometriska funktionsvärden: $\\tan 135^\\circ = -1$ (perioden $180^\\circ$ står inte på formelbladet)",
  test=T([("135",'tabell'),("-45",'ett-halvvarv'),("315°",'ett-halvvarv'),("495",'tva-halvvarv'),("-405",'tre-halvvarv'),("135+5*180",None),("atan(-1)",'ett-halvvarv'),("135+180*100",'rymdskrot')],
         ["45","225","-135","3*pi/4","134.99","1","-1"]))

q(id="1.1-04",avsnitt="1.1",monster="M12",niva="C",enhet="grader",
  fraga="Ge en vinkel $x$ i grader sådan att $\\sin 3x = \\dfrac{\\sqrt{3}}{2}$.",
  svar=TAL(["x"]),kontroll={"typ":"insättning","villkor":["sin(3*x) == sqrt(3)/2"]},
  klasser=[K("rymdskrot","Mer än nio perioder bort","Rymdskrot",["20+120*20"],"abs(x) > 1080"),
           K("forsta","Första lösningen, 20°","Gatlykta",["20"],"x == 20"),
           K("andra","Andra lösningen, 40°","Stjärnbild",["40"],"x == 40"),
           K("en-period","En period (120°) senare","Nebulosa",["140","160"],"x == 140 or x == 160"),
           K("tva-perioder","Två perioder senare, fortfarande under 360°","Pulsar",["260","280"],"x == 260 or x == 280"),
           K("negativ","Negativ vinkel","En på miljonen",["-80","-100","-200"],"x < 0")],
  standardniva="Pulsar",
  allman_losning="$3x = 60^\\circ + n\\cdot 360^\\circ$ eller $3x = 120^\\circ + n\\cdot 360^\\circ$, alltså $x = 20^\\circ + n\\cdot 120^\\circ$ eller $x = 40^\\circ + n\\cdot 120^\\circ$",
  formelblad=NE,
  test=T([("20",'forsta'),("40°",'andra'),("160",'en-period'),("260",'tva-perioder'),("-100",'negativ'),("20+120*4",None),("40+120*30",'rymdskrot')],
         ["60","120","80","100","pi/9","20.001","19.9"]))

q(id="1.1-05",avsnitt="1.1",monster="M12",niva="A",enhet="grader",
  fraga="Ge ett tal $k > 0$ så att ekvationen $\\sin kx = \\dfrac{1}{2}$ har exakt sex lösningar i intervallet $0^\\circ \\le x < 360^\\circ$.",
  svar=TAL(["k"]),kontroll={"typ":"insättning","villkor":["k > 29/12","k <= 37/12"]},
  klasser=[K("tre","k = 3, tre perioder","Gatlykta",["3"],"k == 3"),
           K("ovre-gransen","Exakt övre gränsen 37/12","En på miljonen",["37/12"],"k == 37/12"),
           K("fem-halva","k = 5/2","Stjärnbild",["5/2"],"k == 5/2"),
           K("nara-undre","Strax över undre gränsen 29/12","Pulsar",["2.42","29/12+1/100"],"k < 2.5")],
  standardniva="Nebulosa",
  allman_losning="$kx = 30^\\circ + n\\cdot 360^\\circ$ eller $kx = 150^\\circ + n\\cdot 360^\\circ$. När $0 \\le x < 360^\\circ$ är $0 \\le kx < 360k$. Lösningarna i $kx$ är $30, 150, 390, 510, 750, 870, 1110, \\ldots$ grader. Exakt sex lösningar betyder $870 < 360k \\le 1110$, alltså $\\frac{29}{12} < k \\le \\frac{37}{12}$.",
  formelblad=NE,
  test=T([("3",'tre'),("37/12",'ovre-gransen'),("2,5",'fem-halva'),("2.45",'nara-undre'),("e",None),("2.9",None)],
         ["29/12","2","4","3.1","-3","37/12+0.001","pi"]))

# ---------------- 1.2 ----------------
q(id="1.2-01",avsnitt="1.2",monster="M14",niva="E",enhet="grader",
  fraga="Ge ett uttryck i $x$ som är lika med $\\cos 2x$ för alla $x$. Uttrycket får inte innehålla $\\cos 2x$.",
  svar=FUN,kontroll={"typ":"insättning","for_alla":[{"villkor":"f(x) == cos(2*x)","intervall":[-360,360]}],"forbjudet":["cos\\(2\\*?x\\)","cos\\(x\\*?2\\)"]},
  klasser=[K("forkladnad","Bara cos 2x i förklädnad","Rymdskrot",["cos(2x+360)","cos(x+x)"],monster="cos\\((2x[+-]|-2x|x\\+x)"),
           K("fjardegrad","Konjugatregeln baklänges: cos⁴x − sin⁴x","En på miljonen",["cos(x)^4-sin(x)^4"],monster="\\^4"),
           K("tangens","Uttryckt i tan x","En på miljonen",["(1-tan(x)^2)/(1+tan(x)^2)"],monster="tan"),
           K("faktoriserad","Faktoriserad form","Pulsar",["(cos(x)-sin(x))(cos(x)+sin(x))"],monster="\\(cos\\(x\\)[+-]sin\\(x\\)\\)\\(cos\\(x\\)[+-]sin\\(x\\)\\)"),
           K("form-1","Formelbladets form (1): cos²x − sin²x","Gatlykta",["cos(x)^2-sin(x)^2"],monster="^cos\\(x\\)\\^2-sin\\(x\\)\\^2$"),
           K("form-2-3","Formelbladets form (2) eller (3)","Stjärnbild",["2cos(x)^2-1","1-2sin(x)^2"],monster="^(2cos\\(x\\)\\^2-1|1-2sin\\(x\\)\\^2)$"),
           K("sinus","Skrivet med sinus av en annan vinkel","Nebulosa",["sin(90-2x)","sin(2x+90)"],monster="^sin\\(")],
  standardniva="Nebulosa",
  allman_losning="$\\cos 2x = \\cos^2 x - \\sin^2 x = 2\\cos^2 x - 1 = 1 - 2\\sin^2 x$",
  formelblad="Trigonometriska formler: $\\cos 2v$ (tre former)",
  test=T([("cos^2 x - sin^2 x",'form-1'),("1 - 2sin²x",'form-2-3'),("2cos(x)^2-1",'form-2-3'),("cos^4 x - sin^4 x",'fjardegrad'),("(cos x - sin x)(cos x + sin x)",'faktoriserad'),("sin(90-2x)",'sinus'),("cos(2x+360)",'forkladnad'),("(1-tan(x)^2)/(1+tan(x)^2)",'tangens'),("cos(x)^2-sin(x)^2+0",None),("2cos(x)^2 - cos(x)^2 - sin(x)^2",None)],
         ["cos(2x)","cos(2*x)","1-sin(x)^2","2cos(x)^2+1","cos(x)^2+sin(x)^2","2cos(x)","1-2sin(x)^2+0.001"]))

q(id="1.2-02",avsnitt="1.2",monster="M15",niva="E",enhet="grader",
  fraga="Ge två vinklar $u$ och $v$ i grader sådana att $\\sin u\\cos v + \\cos u\\sin v = \\dfrac{1}{2}$.",
  svar=TAL(["u","v"]),kontroll={"typ":"insättning","villkor":["sin(u)*cos(v) + cos(u)*sin(v) == 1/2"]},
  klasser=[K("rymdskrot","Någon vinkel mer än fyra varv bort","Rymdskrot",["u = 3600, v = 30"],"abs(u) > 1620 or abs(v) > 1620"),
           K("summa-30","u + v = 30° med positiva vinklar","Gatlykta",["u = 10, v = 20","u = 0, v = 30"],"u + v == 30 and u >= 0 and v >= 0"),
           K("summa-150","u + v = 150° med positiva vinklar","Stjärnbild",["u = 100, v = 50"],"u + v == 150 and u >= 0 and v >= 0"),
           K("negativ","Summan 30° eller 150° med en negativ vinkel","Nebulosa",["u = -30, v = 60"],"u + v == 30 or u + v == 150"),
           K("ett-varv","Summan ett varv bort, 390° eller 510°","Pulsar",["u = 200, v = 190"],"u + v == 390 or u + v == 510")],
  standardniva="En på miljonen",
  allman_losning="Vänsterledet är $\\sin(u+v)$, så $u + v = 30^\\circ + n\\cdot 360^\\circ$ eller $u + v = 150^\\circ + n\\cdot 360^\\circ$",
  formelblad="Trigonometriska formler: $\\sin(u + v) = \\sin u\\cos v + \\cos u\\sin v$",
  test=T([("u = 10, v = 20",'summa-30'),("15; 15",'summa-30'),("u=100, v=50",'summa-150'),("u = -30, v = 60",'negativ'),("u=200, v=190",'ett-varv'),("u=-105, v=-105",None),({"u":"75","v":"75"},'summa-150'),("u = 3600, v = 30",'rymdskrot')],
         ["u = 10, v = 10","u=30, v=30","u=pi/12, v=pi/12","u=15.001, v=15","u = 0.5, v = 0","u=45, v=45"]))

q(id="1.2-03",avsnitt="1.2",monster="M13",niva="C",enhet="grader",
  fraga="Ge en lösning i grader till ekvationen $\\sin 2x = \\cos x$.",
  svar=TAL(["x"]),kontroll={"typ":"insättning","villkor":["sin(2*x) == cos(x)"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["30+3600"],"abs(x) > 1620"),
           K("trettio","x = 30°","Gatlykta",["30"],"x == 30"),
           K("hundrafemtio","x = 150°","Stjärnbild",["150"],"x == 150"),
           K("cos-noll","Lösningen där cos x = 0, som försvinner om man delar med cos x","Pulsar",["90","270","-90","450"],"heltal((x - 90)/180)")],
  standardniva="Nebulosa",
  allman_losning="$2\\sin x\\cos x = \\cos x \\Leftrightarrow \\cos x\\,(2\\sin x - 1) = 0$. Alltså $x = 90^\\circ + n\\cdot 180^\\circ$, $x = 30^\\circ + n\\cdot 360^\\circ$ eller $x = 150^\\circ + n\\cdot 360^\\circ$",
  formelblad="Trigonometriska formler: $\\sin 2v = 2\\sin v\\cos v$",
  test=T([("30",'trettio'),("150°",'hundrafemtio'),("90",'cos-noll'),("-270",'cos-noll'),("390",None),("-210",None),("30+360*9",'rymdskrot')],
         ["60","45","0","180","pi/6","29.999","120"]))

q(id="1.2-04",avsnitt="1.2",monster="M15",niva="C",enhet="grader",
  fraga="Ge en vinkel $v$ i grader sådan att $\\sin v\\cos v = \\dfrac{1}{4}$.",
  svar=TAL(["v"]),kontroll={"typ":"insättning","villkor":["sin(v)*cos(v) == 1/4"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["15+3600"],"abs(v) > 1620"),
           K("femton","v = 15°","Gatlykta",["15"],"v == 15"),
           K("sjuttiofem","v = 75°","Stjärnbild",["75"],"v == 75"),
           K("halvt-varv","Ett halvt varv senare: 195° eller 255°","Nebulosa",["195","255"],"v == 195 or v == 255"),
           K("negativ","Negativ vinkel inom ett varv","Pulsar",["-105","-165","-285","-345"],"v < 0 and v > -360")],
  standardniva="En på miljonen",
  allman_losning="$\\sin v\\cos v = \\frac{1}{2}\\sin 2v = \\frac{1}{4} \\Leftrightarrow \\sin 2v = \\frac{1}{2}$, så $v = 15^\\circ + n\\cdot 180^\\circ$ eller $v = 75^\\circ + n\\cdot 180^\\circ$",
  formelblad="Trigonometriska formler: $\\sin 2v = 2\\sin v\\cos v$",
  test=T([("15",'femton'),("75°",'sjuttiofem'),("255",'halvt-varv'),("-165",'negativ'),("375",None),("15-360*2",None),("asin(1/2)/2",'femton'),("75+180*30",'rymdskrot')],
         ["30","45","7.5","150","pi/12","15.0001","105"]))

q(id="1.2-05",avsnitt="1.2",monster="M15",niva="C",enhet="grader",
  fraga="Ge en vinkel $v$ i grader sådan att $\\cos v = \\dfrac{\\sqrt{6} + \\sqrt{2}}{4}$.",
  svar=TAL(["v"]),kontroll={"typ":"insättning","villkor":["cos(v) == (sqrt(6) + sqrt(2))/4"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["15+3600"],"abs(v) > 1620"),
           K("femton","v = 15° = 45° − 30°","Gatlykta",["15"],"v == 15"),
           K("minus-femton","v = −15°","Stjärnbild",["-15"],"v == -15"),
           K("trehundrafyrtiofem","v = 345°","Nebulosa",["345"],"v == 345"),
           K("ett-varv","Ett varv bort","Pulsar",["375","-345","-375","705"],"v == 375 or v == -345 or v == -375 or v == 705")],
  standardniva="En på miljonen",
  allman_losning="$\\cos(45^\\circ - 30^\\circ) = \\cos 45^\\circ\\cos 30^\\circ + \\sin 45^\\circ\\sin 30^\\circ = \\frac{\\sqrt{6}+\\sqrt{2}}{4}$, så $v = \\pm 15^\\circ + n\\cdot 360^\\circ$",
  formelblad="Trigonometriska formler: $\\cos(u - v) = \\cos u\\cos v + \\sin u\\sin v$",
  test=T([("15",'femton'),("45-30",'femton'),("-15°",'minus-femton'),("345",'trehundrafyrtiofem'),("375",'ett-varv'),("15+720",None),("-15+360*20",'rymdskrot')],
         ["75","105","165","pi/12","14.99","30","-75"]))

q(id="1.2-06",avsnitt="1.2",monster="M15",niva="A",enhet="ingen",
  fraga="Ge ett tal $a$ sådant att ekvationen $\\sin x\\cos x = a$ saknar lösning.",
  svar=TAL(["a"]),kontroll={"typ":"insättning","villkor":["abs(a) > 1/2"]},
  klasser=[K("rymdskrot","Orimligt stort tal","Rymdskrot",["10^6"],"abs(a) > 1000"),
           K("ett","a = 1","Gatlykta",["1"],"a == 1"),
           K("stort","a > 1","Stjärnbild",["2","7/2"],"a > 1"),
           K("strax-over","1/2 < a < 1, utnyttjar att största värdet är 1/2","Nebulosa",["3/4","0.6"],"a > 1/2 and a < 1"),
           K("negativ-stor","a ≤ −1","Pulsar",["-1","-5"],"a <= -1"),
           K("negativ-nara","−1 < a < −1/2, båda gränserna förstådda","En på miljonen",["-3/4"],"a < -1/2 and a > -1")],
  standardniva="Stjärnbild",
  allman_losning="$\\sin x\\cos x = \\frac{1}{2}\\sin 2x$ har värdemängden $-\\frac{1}{2} \\le \\frac{1}{2}\\sin 2x \\le \\frac{1}{2}$. Ekvationen saknar lösning precis när $|a| > \\frac{1}{2}$",
  formelblad="Trigonometriska formler: $\\sin 2v = 2\\sin v\\cos v$",
  test=T([("1",'ett'),("2",'stort'),("3/4",'strax-over'),("0,6",'strax-over'),("-2",'negativ-stor'),("-0.75",'negativ-nara'),("10^9",'rymdskrot'),("1/sqrt(2)",'strax-over')],
         ["1/2","0","1/4","-1/2","0.4","i","sqrt(2)/4"]))

# ---------------- 1.3 ----------------
q(id="1.3-01",avsnitt="1.3",monster="M17",niva="E",enhet="grader",
  fraga="Ge en funktion $f(x)$ som har perioden $120^\\circ$.",
  svar=FUN,kontroll={"typ":"grafegenskap","villkor":["period_ok(f, 120)"]},
  klasser=[K("tangens","Tangens, som har perioden 180°/k","Pulsar",["tan(3x/2)"],monster="tan"),
           K("summa","Summa av flera trigonometriska termer","En på miljonen",["sin(3x)+cos(6x)"],monster="(sin|cos).*(sin|cos)"),
           K("rymdskrot","Jättestor konstant","Rymdskrot",["sin(3x)+10^6"],"abs(f(7)) > 1000"),
           K("sin3x","sin 3x","Gatlykta",["sin(3x)"],monster="^sin\\(3x\\)$"),
           K("cos3x","cos 3x","Stjärnbild",["cos(3x)"],monster="^cos\\(3x\\)$")],
  standardniva="Nebulosa",
  allman_losning="$\\sin kx$ och $\\cos kx$ har perioden $\\frac{360^\\circ}{k}$, så $k = 3$. Amplitud, förskjutning och konstant ändrar inte perioden. $\\tan kx$ har perioden $\\frac{180^\\circ}{k}$",
  formelblad=NE,
  test=T([("sin(3x)",'sin3x'),("cos 3x",'cos3x'),("5sin(3x - 20) + 2",None),("tan(1.5x)",'tangens'),("sin(3x) + sin(6x)",'summa'),("cos(3x)+10^6",'rymdskrot'),("-2cos(-3x)",None)],
         ["sin(120x)","sin(x/3)","sin(2x)","sin(3x)^2","tan(3x)","5","sin(3.0001x)"]))

q(id="1.3-02",avsnitt="1.3",monster="M16",niva="C",enhet="grader",
  fraga="Ge en funktion $f(x)$ med största värdet $5$, minsta värdet $1$ och perioden $180^\\circ$.",
  svar=FUN,kontroll={"typ":"grafegenskap","villkor":["maxv(f, 0, 360) == 5","minv(f, 0, 360) == 1","period_ok(f, 180)"]},
  klasser=[K("kvadrat","Kvadrat av sin x eller cos x (dubbla vinkeln baklänges)","En på miljonen",["1+4sin(x)^2","5-4cos(x)^2"],monster="\\^2"),
           K("fasforskjutning","Med fasförskjutning","Pulsar",["2sin(2x+30)+3"],monster="\\(2x[+-]"),
           K("negativ-amplitud","Negativ amplitud","Nebulosa",["3-2sin(2x)"],monster="-2(sin|cos)"),
           K("sinus","2 sin 2x + 3","Gatlykta",["2sin(2x)+3","3+2sin(2x)"],monster="sin\\(2x\\)")],
  standardniva="Stjärnbild",
  allman_losning="$y = A\\sin(Bx + C) + D$ med $D = \\frac{5+1}{2} = 3$, $|A| = \\frac{5-1}{2} = 2$ och $|B| = \\frac{360^\\circ}{180^\\circ} = 2$, t.ex. $y = 2\\sin 2x + 3$. $C$ är valfritt",
  formelblad=NE,
  test=T([("2sin(2x)+3",'sinus'),("3 + 2cos 2x",None),("3-2sin(2x)",'negativ-amplitud'),("2sin(2x+30)+3",'fasforskjutning'),("1+4sin^2 x",'kvadrat'),("5-4cos²x",'kvadrat'),("y = 2 sin 2x + 3",'sinus')],
         ["2sin(x)+3","4sin(2x)+1","2sin(2x)+3.001","3sin(2x)+2","2sin(4x)+3","sin(2x)+3"]))

q(id="1.3-03",avsnitt="1.3",monster="M17",niva="C",enhet="grader",
  fraga="Ge två tal $a$ och $b$ så att funktionen $f(x) = a\\sin x + b\\cos x$ har största värdet $5$.",
  svar=TAL(["a","b"]),kontroll={"typ":"grafegenskap","villkor":["sqrt(a^2 + b^2) == 5"]},
  klasser=[K("noll","En av dem är 0","Stjärnbild",["a = 0, b = 5","a = -5, b = 0"],"a == 0 or b == 0"),
           K("tre-fyra","3 och 4 (eller 4 och 3)","Gatlykta",["a = 3, b = 4","a = 4, b = 3"],"a > 0 and b > 0 and heltal(a) and heltal(b)"),
           K("negativ-heltal","Heltal med minst ett negativt","Nebulosa",["a = -3, b = 4"],"heltal(a) and heltal(b)"),
           K("lika","Lika stora belopp, 5/√2","En på miljonen",["a = 5/sqrt(2), b = 5/sqrt(2)"],"abs(a) == abs(b)")],
  standardniva="Pulsar",
  allman_losning="$a\\sin x + b\\cos x = c\\sin(x + v)$ med $c = \\sqrt{a^2 + b^2}$, så största värdet är $\\sqrt{a^2+b^2} = 5$. Alla punkter $(a, b)$ på cirkeln $a^2 + b^2 = 25$ fungerar",
  formelblad="Trigonometriska formler: $a\\sin x + b\\cos x = c\\sin(x + v)$ där $c = \\sqrt{a^2 + b^2}$",
  test=T([("a = 3, b = 4",'tre-fyra'),("4; 3",'tre-fyra'),("a=0, b=-5",'noll'),("a = -3, b = 4",'negativ-heltal'),("a = 1, b = sqrt(24)",None),("a=5/sqrt(2), b=-5/sqrt(2)",'lika'),({"a":"sqrt(5)","b":"2sqrt(5)"},None)],
         ["a=5, b=5","a=2, b=3","a=2.5, b=2.5","a=3, b=4.0001","a=1, b=4.899","a=5, b=1"]))

q(id="1.3-04",avsnitt="1.3",monster="M16",niva="E",enhet="grader",
  fraga="Ge ett tal $C$ (i grader) så att funktionen $y = \\sin(x + C)$ har en maxpunkt där $x = 50^\\circ$.",
  svar=TAL(["C"]),kontroll={"typ":"grafegenskap","villkor":["sin(50 + C) == 1"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["40+3600"],"abs(C) > 1620"),
           K("fyrtio","C = 40°","Gatlykta",["40"],"C == 40"),
           K("negativ","C = −320°","Nebulosa",["-320"],"C == -320"),
           K("ett-varv","C = 400°","Pulsar",["400"],"C == 400")],
  standardniva="En på miljonen",
  allman_losning="Maximum när $x + C = 90^\\circ + n\\cdot 360^\\circ$. Med $x = 50^\\circ$ blir $C = 40^\\circ + n\\cdot 360^\\circ$",
  formelblad=NE,
  test=T([("40",'fyrtio'),("40°",'fyrtio'),("90-50",'fyrtio'),("-320",'negativ'),("400",'ett-varv'),("40-720",None),("40+360*10",'rymdskrot')],
         ["50","-40","140","0.698","39.99","90","-50"]))

q(id="1.3-05",avsnitt="1.3",monster="M16",niva="A",enhet="grader",
  fraga="Ge en funktion $f(x)$ med största värdet $4$ och minsta värdet $-2$, där $f(30^\\circ) = 4$ och $f(90^\\circ) = -2$.",
  svar=FUN,kontroll={"typ":"grafegenskap","villkor":["f(30) == 4","f(90) == -2","maxv(f, -720, 720) == 4","minv(f, -720, 720) == -2"]},
  klasser=[K("sinus-120","3 sin 3x + 1, perioden 120°","Gatlykta",["3sin(3x)+1"],"f(10) == 3sin(30)+1 and f(17) == 3sin(51)+1 and f(44) == 3sin(132)+1",monster="sin"),
           K("cosinus-120","Samma kurva skriven med cosinus","Stjärnbild",["1+3cos(3x-90)"],"f(10) == 3sin(30)+1 and f(17) == 3sin(51)+1 and f(44) == 3sin(132)+1"),
           K("period-40","Perioden 40°: tre gånger tätare svängning","Pulsar",["3sin(9x-180)+1"],"period_ok(f, 40)")],
  standardniva="En på miljonen",
  allman_losning="$D = \\frac{4 + (-2)}{2} = 1$ och $|A| = 3$. Från max i $30^\\circ$ till min i $90^\\circ$ är en halv period eller ett udda antal halva perioder: $\\frac{T}{2}(2m+1) = 60^\\circ$. Enklast $T = 120^\\circ$, $B = 3$: $f(x) = 3\\sin 3x + 1$",
  formelblad=NE,
  test=T([("3sin(3x)+1",'sinus-120'),("1 + 3 sin 3x",'sinus-120'),("1+3cos(3x-90)",'cosinus-120'),("1-3cos(3x+90)",'cosinus-120'),("3sin(9x-180)+1",'period-40'),("3sin(15x-360)+1",None),("1+3sin(3x)^3",None)],
         ["3sin(x)+1","3sin(3x)-1","3cos(3x)+1","sin(3x)+1","3sin(6x)+1","3.001sin(3x)+1"]))

# ---------------- 1.4 ----------------
q(id="1.4-01",avsnitt="1.4",monster="M11",niva="E",enhet="radianer",
  fraga="Ge en lösning i radianer till $\\sin x = \\dfrac{1}{2}$.",
  svar=TAL(["x"]),kontroll={"typ":"insättning","villkor":["sin(x) == 1/2"]},
  klasser=[K("rymdskrot","Mer än fyra varv bort","Rymdskrot",["pi/6+200pi"],"abs(x) > 9pi"),
           K("forsta","Första lösningen i 0 till 2π","Gatlykta",["pi/6"],"x == pi/6"),
           K("andra","Andra lösningen i 0 till 2π","Stjärnbild",["5pi/6"],"x == 5pi/6"),
           K("negativ","Negativ vinkel, ett varv bort","Nebulosa",["-7pi/6","-11pi/6"],"x == -7pi/6 or x == -11pi/6"),
           K("ett-varv","Ett varv framåt","Pulsar",["13pi/6","17pi/6"],"x == 13pi/6 or x == 17pi/6")],
  standardniva="En på miljonen",
  allman_losning="$x = \\frac{\\pi}{6} + n\\cdot 2\\pi$ eller $x = \\frac{5\\pi}{6} + n\\cdot 2\\pi$",
  formelblad="Trigonometriska funktionsvärden: $\\sin\\frac{\\pi}{6} = \\frac{1}{2}$ (den allmänna lösningen står inte på formelbladet)",
  test=T([("pi/6",'forsta'),("π/6",'forsta'),("5π/6",'andra'),("-7*pi/6",'negativ'),("17pi/6",'ett-varv'),("29pi/6",None),("-19pi/6",None),("pi/6+200pi",'rymdskrot'),("30*pi/180",'forsta')],
         ["30","pi/3","7pi/6","-pi/6","0.5236","pi/6+0.0001"]))

q(id="1.4-02",avsnitt="1.4",monster="M12",niva="E",enhet="radianer",
  fraga="Ge en lösning i radianer till $\\tan x = \\sqrt{3}$.",
  svar=TAL(["x"]),kontroll={"typ":"insättning","villkor":["tan(x) == sqrt(3)"]},
  klasser=[K("rymdskrot","Mer än nio halvvarv bort","Rymdskrot",["pi/3+100pi"],"abs(x) > 9pi"),
           K("forsta","x = π/3","Gatlykta",["pi/3"],"x == pi/3"),
           K("halvt-varv","Ett halvt varv senare, 4π/3","Stjärnbild",["4pi/3"],"x == 4pi/3"),
           K("negativ","Negativ vinkel, −2π/3","Nebulosa",["-2pi/3"],"x == -2pi/3"),
           K("ett-varv","7π/3 eller −5π/3","Pulsar",["7pi/3","-5pi/3"],"x == 7pi/3 or x == -5pi/3")],
  standardniva="En på miljonen",
  allman_losning="$x = \\frac{\\pi}{3} + n\\cdot\\pi$ (tangens har perioden $\\pi$)",
  formelblad="Trigonometriska funktionsvärden: $\\tan\\frac{\\pi}{3} = \\sqrt{3}$ (perioden står inte på formelbladet)",
  test=T([("pi/3",'forsta'),("4pi/3",'halvt-varv'),("-2pi/3",'negativ'),("7pi/3",'ett-varv'),("atan(sqrt(3))",'forsta'),("pi/3+5pi",None),("pi/3-100pi",'rymdskrot')],
         ["60","pi/6","2pi/3","-pi/3","1.0472","sqrt(3)"]))

q(id="1.4-03",avsnitt="1.4",monster="M18",niva="C",enhet="radianer",
  fraga="Vattendjupet i en hamn är $d(t) = 3 + 1{,}5\\sin\\dfrac{\\pi t}{6}$ meter, där $t$ är tiden i timmar och $0 \\le t \\le 48$. Ge en tidpunkt $t$ då djupet är $3{,}75$ meter.",
  svar=TAL(["t"]),kontroll={"typ":"insättning","villkor":["3 + 1.5*sin(pi*t/6) == 3.75","t >= 0","t <= 48"]},
  klasser=[K("forsta","t = 1, första gången","Gatlykta",["1"],"t == 1"),
           K("andra","t = 5, när vattnet sjunker igen","Stjärnbild",["5"],"t == 5"),
           K("nasta-period","En period (12 h) senare","Nebulosa",["13","17"],"t == 13 or t == 17"),
           K("andra-dygnet","Under andra dygnet","Pulsar",["25","29"],"t == 25 or t == 29"),
           K("sista","Sista perioden, 37 eller 41","En på miljonen",["37","41"],"t == 37 or t == 41")],
  standardniva="Stjärnbild",
  allman_losning="$\\sin\\frac{\\pi t}{6} = \\frac{1}{2}$ ger $\\frac{\\pi t}{6} = \\frac{\\pi}{6} + n\\cdot 2\\pi$ eller $\\frac{5\\pi}{6} + n\\cdot 2\\pi$, alltså $t = 1 + 12n$ eller $t = 5 + 12n$. I $0 \\le t \\le 48$: $t = 1, 5, 13, 17, 25, 29, 37, 41$",
  formelblad="Trigonometriska funktionsvärden: $\\sin\\frac{\\pi}{6} = \\frac{1}{2}$ (perioden och den allmänna lösningen står inte på formelbladet)",
  test=T([("1",'forsta'),("5",'andra'),("17",'nasta-period'),("25",'andra-dygnet'),("41",'sista'),("1+12*3",'sista')],
         ["0.5","6","2","49","-11","1.0001","30","53"]))

q(id="1.4-04",avsnitt="1.4",monster="M12",niva="C",enhet="radianer",
  fraga="Ge en lösning i radianer till $\\cos 2x = 0$.",
  svar=TAL(["x"]),kontroll={"typ":"insättning","villkor":["cos(2*x) == 0"]},
  klasser=[K("rymdskrot","Mer än fem varv bort","Rymdskrot",["pi/4+100pi"],"abs(x) > 10pi"),
           K("forsta","x = π/4","Gatlykta",["pi/4"],"x == pi/4"),
           K("andra","x = 3π/4","Stjärnbild",["3pi/4"],"x == 3pi/4"),
           K("ett-varv-runt","−π/4, −3π/4, 5π/4 eller 7π/4","Nebulosa",["-pi/4","5pi/4","7pi/4","-3pi/4"],"x == -pi/4 or x == -3pi/4 or x == 5pi/4 or x == 7pi/4"),
           K("inom-tva-pi","Övriga inom ett varv åt båda hållen","Pulsar",["-5pi/4","-7pi/4"],"abs(x) <= 2pi")],
  standardniva="En på miljonen",
  allman_losning="$2x = \\frac{\\pi}{2} + n\\cdot\\pi$, alltså $x = \\frac{\\pi}{4} + n\\cdot\\frac{\\pi}{2}$",
  formelblad=NE,
  test=T([("pi/4",'forsta'),("3pi/4",'andra'),("5pi/4",'ett-varv-runt'),("-7pi/4",'inom-tva-pi'),("9pi/4",None),("pi/4+100pi",'rymdskrot'),("acos(0)/2",'forsta')],
         ["pi/2","0","45","pi/8","0.785","pi"]))

q(id="1.4-05",avsnitt="1.4",monster="M12",niva="A",enhet="radianer",
  fraga="Ge ett tal $k > 0$ så att ekvationen $\\sin kx = 0$ har exakt fem lösningar i intervallet $0 \\le x \\le \\pi$.",
  svar=TAL(["k"]),kontroll={"typ":"insättning","villkor":["k >= 4","k < 5"]},
  klasser=[K("fyra","k = 4","Gatlykta",["4"],"k == 4"),
           K("nio-halva","k = 9/2","Stjärnbild",["9/2"],"k == 9/2"),
           K("nara-fem","Nästan 5, men 5 ger sex lösningar","En på miljonen",["4.999"],"k > 4.99"),
           K("ganska-nara-fem","Mellan 4,9 och 4,99","Pulsar",["4.95"],"k > 4.9")],
  standardniva="Nebulosa",
  allman_losning="$kx = n\\pi$ ger $x = \\frac{n\\pi}{k}$. I $0 \\le x \\le \\pi$ krävs $0 \\le n \\le k$, alltså $\\lfloor k\\rfloor + 1$ lösningar. Fem lösningar när $4 \\le k < 5$",
  formelblad=NE,
  test=T([("4",'fyra'),("9/2",'nio-halva'),("4.95",'ganska-nara-fem'),("4.999",'nara-fem'),("pi+1",None),("sqrt(20)",None)],
         ["5","3","3.99","6","-4","5.0001","10/2"]))

json.dump({"formatversion":1,"kapitel":"1 Trigonometri","fragor":F},open('/mnt/project-files/ljusar/fragor/trigonometri.json','w'),ensure_ascii=False,indent=2)
print(len(F))
