// Apps und Aufgaben. Jede App startet mit wenigen Grundfunktionen; jede Aufgabe ergibt eine neue Funktion,
// die in allen späteren Aufgaben als Baustein bereitsteht. Aufgaben nach Stufe geordnet halten.
const FlowApps = (() => {
  const pins = (spec) => spec.split(",").map((part) => {
    const [name, type] = part.split(":");
    return { name: name.trim(), type };
  });
  const bits = (n) => Array.from({ length: 2 ** n }, (_, c) => Array.from({ length: n }, (__, i) => (c >> (n - 1 - i)) & 1));

  // T(Stufe, Titel, Auftrag, Funktionsname, Eingänge, Ausgänge, Testfälle, Referenz, Bausteinlösung, Tipp)
  function T(level, title, text, fn, inputs, outputs, tests, ref, sol, hint) {
    const task = { level, title, text, fn, inputs: pins(inputs), outputs: pins(outputs), ref, sol, hint };
    const cases = typeof tests === "number" ? bits(tests) : tests;
    task.tests = cases.map((row) => Object.fromEntries(task.inputs.map((pin, i) => [pin.name, row[i]])));
    return task;
  }

  const py = (() => {
    const max = (a, b) => Math.max(a, b);
    const sq = (x) => x * x;
    return {
      key: "py", name: "PyFlow", icon: "⚡", color: "#3569b3", topic: "Python · Funktionen & Logik",
      tagline: "Aus wenigen Rechenbausteinen baust du Schritt für Schritt deine eigene Python-Bibliothek.",
      blocks: ["zahl", "add", "sub", "mul", "gt", "if"],
      tasks: [
        T(1, "Verdoppeln", "Gib das Doppelte von x zurück. Du darfst nur addieren, multiplizieren und vergleichen.", "verdopple", "x:n", "r:n", [[5], [0], [-3], [21]], (x) => 2 * x, "r = add(x, x); return r", "Verbinde x mit beiden Eingängen von «a + b»."),
        T(1, "Quadrat", "Gib x · x zurück.", "quadrat", "x:n", "r:n", [[3], [0], [-4], [12]], sq, "r = mul(x, x); return r", "Dieselbe Zahl in beide Eingänge der Multiplikation."),
        T(1, "Nachfolger", "Gib die nächste ganze Zahl nach x zurück.", "nachfolger", "x:n", "r:n", [[4], [0], [-1], [99]], (x) => x + 1, "r = add(x, 1); return r", "Die 1 kommt aus dem Baustein «Zahl»."),
        T(1, "Gegenzahl", "Gib die Gegenzahl von x zurück: aus 5 wird −5, aus −3 wird 3.", "gegenzahl", "x:n", "r:n", [[5], [-3], [0], [17]], (x) => 0 - x, "r = sub(0, x); return r", "0 − x."),
        T(2, "Die grössere Zahl", "Gib die grössere der beiden Zahlen zurück. Du hast nur den Vergleich und «wenn – dann – sonst».", "groesser_von", "a:n,b:n", "r:n", [[3, 9], [12, 4], [5, 5], [-1, -8]], max, "g = gt(a, b); r = if(g, a, b); return r", "Wenn a > b, dann a, sonst b."),
        T(2, "Die kleinere Zahl", "Gib die kleinere der beiden Zahlen zurück.", "kleiner_von", "a:n,b:n", "r:n", [[3, 9], [12, 4], [5, 5], [-1, -8]], (a, b) => Math.min(a, b), "g = gt(a, b); r = if(g, b, a); return r", "Wie vorher, nur die beiden Zweige vertauscht."),
        T(2, "Abstand zur Null", "Gib den Abstand von x zur 0 zurück (den Betrag). Deine gebauten Funktionen helfen.", "abstand", "x:n", "r:n", [[5], [-7], [0], [-100]], (x) => Math.abs(x), "m = gegenzahl(x); r = groesser_von(x, m); return r", "Der Betrag ist die grössere Zahl von x und seiner Gegenzahl."),
        T(3, "Grösste von drei", "Finde die grösste von drei Zahlen.", "max_drei", "a:n,b:n,c:n", "r:n", [[1, 2, 3], [9, 4, 2], [5, 11, 7], [-3, -2, -9]], (a, b, c) => Math.max(a, b, c), "m = groesser_von(a, b); r = groesser_von(m, c); return r", "Erst zwei vergleichen, dann den Sieger mit der dritten Zahl."),
        T(3, "Begrenzen", "x soll zwischen unten und oben bleiben: Ist x zu klein, gib unten zurück, ist x zu gross, gib oben zurück.", "begrenze", "x:n,unten:n,oben:n", "r:n", [[5, 1, 10], [-4, 1, 10], [20, 1, 10], [1, 1, 10], [7, 0, 6]], (x, u, o) => Math.min(Math.max(x, u), o), "m = groesser_von(x, unten); r = kleiner_von(m, oben); return r", "Zuerst nach unten absichern, dann nach oben."),
        T(3, "Differenz", "Gib zurück, wie weit a und b auseinander liegen (nie negativ).", "differenz", "a:n,b:n", "r:n", [[10, 4], [4, 10], [-2, 3], [7, 7]], (a, b) => Math.abs(a - b), "d = sub(a, b); r = abstand(d); return r", "Subtrahieren, dann den Abstand zur 0 nehmen."),
        T(3, "Summe der Quadrate", "Berechne a² + b².", "quadratsumme", "a:n,b:n", "r:n", [[3, 4], [1, 1], [0, 5], [-2, 3]], (a, b) => sq(a) + sq(b), "x = quadrat(a); y = quadrat(b); r = add(x, y); return r", "Zweimal dein «quadrat», dann addieren."),
        T(4, "Mittlere Zahl", "Gib die mittlere der drei Zahlen zurück (weder die grösste noch die kleinste).", "median3", "a:n,b:n,c:n", "r:n", [[1, 2, 3], [9, 4, 2], [5, 11, 7], [4, 4, 1], [-3, -2, -9]], (a, b, c) => [a, b, c].sort((x, y) => x - y)[1], "p = add(a, b); s = add(p, c); g = max_drei(a, b, c); k = kleiner_von(a, b); m = kleiner_von(k, c); t = sub(s, g); r = sub(t, m); return r", "Summe aller drei minus die grösste minus die kleinste."),
        T(4, "Gleich oder nicht?", "Gib 1 zurück, wenn a und b gleich sind, sonst 0. Es gibt keinen ==-Baustein!", "ist_gleich", "a:n,b:n", "r:n", [[3, 3], [3, 5], [5, 3], [0, 0], [-2, 2]], (a, b) => a === b ? 1 : 0, "d = differenz(a, b); g = gt(d, 0); r = if(g, 0, 1); return r", "Zwei Zahlen sind gleich, wenn ihr Abstand nicht grösser als 0 ist.")
      ]
    };
  })();

  const text = (() => {
    const move = (s) => s.slice(1) + s.slice(0, 1);
    const swapEnds = (s) => s.slice(-1) + s.slice(1, -1) + s.slice(0, 1);
    const insert = (s, i, t) => s.slice(0, i) + t + s.slice(i);
    return {
      key: "text", name: "Textzauber", icon: "✨", color: "#c06b1f", topic: "Python · Strings",
      tagline: "Starte mit vier Text-Werkzeugen und zaubere dir neue dazu.",
      blocks: ["zahl", "text", "concat", "first", "rest", "length", "sub"],
      tasks: [
        T(1, "Erstes Zeichen", "Gib das erste Zeichen des Wortes zurück.", "erstes", "s:s", "r:s", [["Zauber"], ["Python"], ["a"]], (s) => s.slice(0, 1), "r = first(s, 1); return r", "«Anfang» mit n = 1."),
        T(1, "Ohne erstes Zeichen", "Gib das Wort ohne sein erstes Zeichen zurück.", "ohne_erstes", "s:s", "r:s", [["Zauber"], ["Python"], ["a"]], (s) => s.slice(1), "r = rest(s, 1); return r", "«Rest» lässt die ersten n Zeichen weg."),
        T(1, "Begrüssung", "Setze «Hallo » vor den Namen.", "gruss", "name:s", "r:s", [["Mia"], ["Noah"], [""]], (n) => "Hallo " + n, 'r = concat("Hallo ", name); return r', "Baustein «Text» mit «Hallo » (mit Leerzeichen!) und «a + b (Text)»."),
        T(1, "Erstes ans Ende", "Verschiebe das erste Zeichen ans Ende: Aus «Hallo» wird «alloH».", "dreh", "s:s", "r:s", [["Hallo"], ["Code"], ["ab"]], move, "a = ohne_erstes(s); b = erstes(s); r = concat(a, b); return r", "Du brauchst deine ersten beiden Zauber und setzt sie in umgekehrter Reihenfolge zusammen."),
        T(2, "Initialen", "Aus Vor- und Nachname sollen die Initialen mit Punkten werden: «Mia», «Keller» → «M.K.»", "initialen", "vor:s,nach:s", "r:s", [["Mia", "Keller"], ["Noah", "Berg"], ["Leo", "Zbinden"]], (a, b) => `${a[0]}.${b[0]}.`, 'a = erstes(vor); b = concat(a, "."); c = erstes(nach); d = concat(c, "."); r = concat(b, d); return r', "Baue zuerst «M.» und «K.» einzeln."),
        T(2, "Letztes Zeichen", "Gib das letzte Zeichen zurück – egal, wie lang das Wort ist.", "letztes", "s:s", "r:s", [["Zauber"], ["Python"], ["a"]], (s) => s.slice(-1), "n = length(s); m = sub(n, 1); r = rest(s, m); return r", "Lass alle Zeichen ausser dem letzten weg: Länge minus 1."),
        T(2, "Ohne letztes Zeichen", "Gib das Wort ohne sein letztes Zeichen zurück.", "ohne_letztes", "s:s", "r:s", [["Zauber"], ["Python"], ["ab"]], (s) => s.slice(0, -1), "n = length(s); m = sub(n, 1); r = first(s, m); return r", "Nimm vorne «Länge minus 1» Zeichen."),
        T(2, "Letztes nach vorn", "Verschiebe das letzte Zeichen an den Anfang: «Hallo» → «oHall».", "vor_dreh", "s:s", "r:s", [["Hallo"], ["Code"], ["ab"]], (s) => s.slice(-1) + s.slice(0, -1), "a = letztes(s); b = ohne_letztes(s); r = concat(a, b); return r", "Genau das Gegenstück zu «dreh»."),
        T(2, "Echo", "Gib das Wort doppelt zurück: «ha» → «haha».", "doppelt", "s:s", "r:s", [["ha"], ["Bim"], [""]], (s) => s + s, "r = concat(s, s); return r", "Dasselbe Wort in beide Eingänge."),
        T(2, "Vierfaches Echo", "Gib das Wort viermal hintereinander zurück. Mit nur zwei Bausteinen!", "vierfach", "s:s", "r:s", [["la"], ["Ho"], ["x"]], (s) => s.repeat(4), "a = doppelt(s); r = doppelt(a); return r", "Doppelt vom Doppelten."),
        T(3, "Das Innere", "Entferne das erste und das letzte Zeichen: «Hallo» → «all».", "mitte", "s:s", "r:s", [["Hallo"], ["Zauber"], ["[x]"]], (s) => s.slice(1, -1), "a = ohne_letztes(s); r = ohne_erstes(a); return r", "Zwei deiner Zauber hintereinander."),
        T(3, "Vorne-hinten-Tausch", "Vertausche das erste und das letzte Zeichen: «Hallo» → «oallH».", "tausche", "s:s", "r:s", [["Hallo"], ["Code"], ["ab"]], swapEnds, "a = letztes(s); b = mitte(s); c = erstes(s); d = concat(b, c); r = concat(a, d); return r", "letztes + mitte + erstes."),
        T(3, "Das Ende", "Gib die letzten n Zeichen zurück: («Zauber», 3) → «ber».", "ende", "s:s,n:n", "r:s", [["Zauber", 3], ["Python", 2], ["abc", 3]], (s, n) => s.slice(s.length - n), "l = length(s); m = sub(l, n); r = rest(s, m); return r", "Wie viele Zeichen musst du vorne weglassen?"),
        T(3, "Ausschnitt", "Gib ab Position ab (gezählt ab 0) genau n Zeichen zurück: («Programm», 3, 4) → «gram».", "ausschnitt", "s:s,ab:n,n:n", "r:s", [["Programm", 3, 4], ["Zauber", 0, 2], ["Informatik", 2, 3]], (s, a, n) => s.slice(a, a + n), "t = rest(s, ab); r = first(t, n); return r", "Erst den Anfang abschneiden, dann die Länge begrenzen."),
        T(3, "Einfügen", "Füge den Text t an Position i ein: («Haus», 2, «--») → «Ha--us».", "einfuegen", "s:s,i:n,t:s", "r:s", [["Haus", 2, "--"], ["abc", 0, "x"], ["Mond", 4, "!"]], insert, "a = first(s, i); b = rest(s, i); c = concat(t, b); r = concat(a, c); return r", "Schneide bei i in zwei Teile und setze t dazwischen."),
        T(4, "Ersetzen an Stelle i", "Ersetze das Zeichen an Position i durch den Text t: («Haus», 0, «M») → «Maus».", "ersetze", "s:s,i:n,t:s", "r:s", [["Haus", 0, "M"], ["Hose", 2, "l"], ["Rad", 2, "um"]], (s, i, t) => s.slice(0, i) + t + s.slice(i + 1), "a = first(s, i); b = rest(s, i); c = ohne_erstes(b); d = concat(a, c); r = einfuegen(d, i, t); return r", "Zuerst das alte Zeichen entfernen, dann mit «einfuegen» das neue setzen."),
        T(4, "Rotieren", "Verschiebe die ersten k Zeichen ans Ende: («Python», 2) → «thonPy».", "rotiere", "s:s,k:n", "r:s", [["Python", 2], ["Zauber", 3], ["abc", 0], ["ab", 2]], (s, k) => s.slice(k) + s.slice(0, k), "a = rest(s, k); b = first(s, k); r = concat(a, b); return r", "Wie «dreh», nur mit k statt 1."),
        T(4, "Buchstabendreher", "Vertausche die Zeichen an den Positionen i und i+1: («Fehler», 1) → «Fheler».", "dreher", "s:s,i:n", "r:s", [["Fehler", 1], ["ab", 0], ["Tippen", 3]], (s, i) => s.slice(0, i) + s.slice(i + 1, i + 2) + s.slice(i, i + 1) + s.slice(i + 2), "a = first(s, i); t = rest(s, i); x = erstes(t); u = ohne_erstes(t); y = erstes(u); h = ohne_erstes(u); p = concat(a, y); q = concat(x, h); r = concat(p, q); return r", "Zerlege in: vorne, Zeichen 1, Zeichen 2, hinten – und setze neu zusammen.")
      ]
    };
  })();

  const list = (() => {
    const sorted = (l) => [...l].sort((a, b) => a - b);
    const total = (l) => l.reduce((t, x) => t + x, 0);
    const small = (l) => sorted(l)[0];
    const big = (l) => sorted(l)[l.length - 1];
    const mean = (l) => total(l) / l.length;
    const median = (l) => sorted(l)[(l.length - 1) / 2];
    const core = (l) => total(l) - small(l) - big(l);
    return {
      key: "list", name: "Listenjagd", icon: "🎯", color: "#14807a", topic: "Python · Listen & Statistik",
      tagline: "Sortieren, zugreifen, summieren – und daraus deine eigene Statistik-Bibliothek bauen.",
      blocks: ["zahl", "sorted", "item", "sum", "length", "sub", "div"],
      tasks: [
        T(1, "Kleinste Zahl", "Gib die kleinste Zahl der Liste zurück. Es gibt keinen min-Baustein!", "kleinste", "l:l", "r:n", [[[3, 9, 4]], [[-2, 5, 0]], [[7]]], small, "s = sorted(l); r = item(s, 0); return r", "Nach dem Sortieren steht die kleinste Zahl an Position 0."),
        T(1, "Grösste Zahl", "Gib die grösste Zahl der Liste zurück.", "groesste", "l:l", "r:n", [[[3, 9, 4]], [[-2, -5, -1]], [[7]]], big, "s = sorted(l); r = item(s, -1); return r", "Die Position −1 ist das letzte Element."),
        T(1, "Mittelwert", "Berechne den Durchschnitt aller Zahlen.", "mittelwert", "l:l", "r:n", [[[4, 5, 6]], [[1, 2]], [[10, 0, 5, 5]]], mean, "s = sum(l); n = length(l); r = div(s, n); return r", "Summe geteilt durch Anzahl."),
        T(2, "Spannweite", "Gib den Abstand zwischen grösster und kleinster Zahl zurück.", "spannweite", "l:l", "r:n", [[[3, 9, 4]], [[-2, 5, 0]], [[7, 7]]], (l) => big(l) - small(l), "a = groesste(l); b = kleinste(l); r = sub(a, b); return r", "Deine ersten zwei Funktionen plus eine Subtraktion."),
        T(2, "Zweitgrösste", "Gib die zweitgrösste Zahl zurück (bei doppelten Werten zählt jeder einzeln).", "zweiter", "l:l", "r:n", [[[3, 9, 4]], [[10, 2, 8, 6]], [[5, 5, 1]]], (l) => sorted(l)[l.length - 2], "s = sorted(l); r = item(s, -2); return r", "Negative Positionen zählen von hinten."),
        T(2, "Vorsprung", "Wie viel Vorsprung hat der Erstplatzierte (grösste Punktzahl) auf den Zweiten?", "vorsprung", "l:l", "r:n", [[[50, 80, 70]], [[10, 10, 4]], [[1, 100]]], (l) => big(l) - sorted(l)[l.length - 2], "a = groesste(l); b = zweiter(l); r = sub(a, b); return r", "Erster minus Zweiter."),
        T(2, "Median", "Gib den mittleren Wert einer Liste mit ungerader Länge zurück.", "median", "l:l", "r:n", [[[3, 9, 4]], [[10, 2, 8, 6, 4]], [[7]], [[1, 1, 100]]], median, "s = sorted(l); n = length(l); a = sub(n, 1); m = div(a, 2); r = item(s, m); return r", "Die mittlere Position ist (Länge − 1) / 2."),
        T(3, "Summe ohne Ausreisser", "Addiere alle Zahlen, lass aber einmal die grösste und einmal die kleinste weg.", "kernsumme", "l:l", "r:n", [[[1, 5, 6, 100]], [[2, 2, 2]], [[9, 1, 4, 6]]], core, "s = sum(l); a = groesste(l); b = kleinste(l); t = sub(s, a); r = sub(t, b); return r", "Gesamtsumme minus die beiden Ausreisser."),
        T(3, "Faire Note", "Wie beim Skispringen: Berechne den Durchschnitt ohne die beste und die schlechteste Wertung.", "fair", "l:l", "r:n", [[[17, 18, 19, 5, 18]], [[1, 5, 9]], [[4, 4, 4, 6]]], (l) => core(l) / (l.length - 2), "s = kernsumme(l); n = length(l); m = sub(n, 2); r = div(s, m); return r", "Kernsumme geteilt durch (Länge − 2)."),
        T(3, "Klassenduell", "Um wie viel ist der Durchschnitt von a höher als der von b?", "unterschied", "a:l,b:l", "r:n", [[[5, 6], [4, 4]], [[3, 4, 5], [4, 5, 6]], [[10], [10]]], (a, b) => mean(a) - mean(b), "x = mittelwert(a); y = mittelwert(b); r = sub(x, y); return r", "Beide Listen einzeln auswerten, dann subtrahieren."),
        T(4, "Schiefe", "Gib Mittelwert minus Median zurück (ungerade Länge). So erkennt man Ausreisser.", "schiefe", "l:l", "r:n", [[[1, 2, 30]], [[1, 2, 3]], [[10, 10, 10, 10, 60]]], (l) => mean(l) - median(l), "a = mittelwert(l); b = median(l); r = sub(a, b); return r", "Zwei deiner Funktionen nebeneinander."),
        T(4, "Innere Spannweite", "Berechne zweitgrösste minus zweitkleinste Zahl.", "innen", "l:l", "r:n", [[[1, 4, 7, 100]], [[5, 2, 9, 3, 8]], [[3, 3, 3]]], (l) => sorted(l)[l.length - 2] - sorted(l)[1], "a = zweiter(l); s = sorted(l); b = item(s, 1); r = sub(a, b); return r", "Die zweitkleinste steht nach dem Sortieren an Position 1.")
      ]
    };
  })();

  const alu = (() => {
    const b = (x) => x ? 1 : 0;
    const xor = (a, c) => b(a !== c);
    const full = (a, c, d) => [(a + c + d) % 2, b(a + c + d >= 2)];
    const add2 = (a1, a0, b1, b0, c) => {
      const t = 2 * (a1 + b1) + a0 + b0 + c;
      return [(t >> 1) & 1, t & 1, t >> 2];
    };
    return {
      key: "alu", name: "Chip-Schmiede", icon: "🔩", color: "#a8466b", topic: "Logik & Schaltungen",
      tagline: "Nur UND, ODER, NICHT – daraus schmiedest du Addierer und eine ALU.",
      blocks: ["zahl", "AND", "OR", "NOT"],
      tasks: [
        T(1, "NAND", "Die Ausgabe ist nur dann 0, wenn beide Eingänge 1 sind.", "nand", "A:n,B:n", "Y:n", 2, (a, c) => b(!(a && c)), "x = AND(A, B); Y = NOT(x); return Y", "UND, dann NICHT."),
        T(1, "NOR", "Die Ausgabe ist nur dann 1, wenn beide Eingänge 0 sind.", "nor", "A:n,B:n", "Y:n", 2, (a, c) => b(!(a || c)), "x = OR(A, B); Y = NOT(x); return Y", "ODER, dann NICHT."),
        T(1, "XOR", "Die Ausgabe ist 1, wenn die Eingänge verschieden sind.", "exor", "A:n,B:n", "Y:n", 2, xor, "o = OR(A, B); n = nand(A, B); Y = AND(o, n); return Y", "Mindestens einer (ODER), aber nicht beide (NAND)."),
        T(1, "Gleich?", "Die Ausgabe ist 1, wenn beide Eingänge gleich sind.", "xnor", "A:n,B:n", "Y:n", 2, (a, c) => b(a === c), "x = exor(A, B); Y = NOT(x); return Y", "Das Gegenteil von XOR."),
        T(2, "Halbaddierer", "Addiere zwei Bits: S ist die Summe, C der Übertrag.", "halbaddierer", "A:n,B:n", "S:n,C:n", 2, (a, c) => [xor(a, c), b(a && c)], "S = exor(A, B); C = AND(A, B); return S, C", "1 + 1 = 10: Die Summe ist XOR, der Übertrag UND."),
        T(2, "Halbsubtrahierer", "Berechne A − B für zwei Bits: D ist die Differenz, Bo das geborgte Bit.", "halbsub", "A:n,B:n", "D:n,Bo:n", 2, (a, c) => [xor(a, c), b(!a && c)], "D = exor(A, B); n = NOT(A); Bo = AND(n, B); return D, Bo", "Borgen muss man nur bei 0 − 1."),
        T(2, "Multiplexer", "Bei S = 0 kommt A heraus, bei S = 1 kommt B heraus.", "mux", "A:n,B:n,S:n", "Y:n", 3, (a, c, s) => s ? c : a, "n = NOT(S); x = AND(A, n); y = AND(B, S); Y = OR(x, y); return Y", "Jeder Eingang bekommt ein UND als Türsteher."),
        T(3, "Volladdierer", "Addiere zwei Bits und den Übertrag Cin. Nutze deine Halbaddierer.", "volladdierer", "A:n,B:n,Cin:n", "S:n,Cout:n", 3, full, "s1, c1 = halbaddierer(A, B); S, c2 = halbaddierer(s1, Cin); Cout = OR(c1, c2); return S, Cout", "Zwei Halbaddierer und ein ODER."),
        T(3, "Mehrheitsentscheid", "Die Ausgabe ist 1, wenn mindestens zwei der drei Eingänge 1 sind.", "mehrheit", "A:n,B:n,C:n", "Y:n", 3, (a, c, d) => b(a + c + d >= 2), "x = AND(A, B); y = AND(A, C); z = AND(B, C); o = OR(x, y); Y = OR(o, z); return Y", "Prüfe jedes mögliche Paar."),
        T(3, "Paritätsbit", "Die Ausgabe ist 1, wenn eine ungerade Anzahl der vier Bits 1 ist.", "paritaet", "A:n,B:n,C:n,D:n", "P:n", 4, (a, c, d, e) => (a + c + d + e) % 2, "x = exor(A, B); y = exor(C, D); P = exor(x, y); return P", "XOR-Baum aus drei Bausteinen."),
        T(4, "2-Bit-Addierer", "Addiere die 2-Bit-Zahlen A1A0 und B1B0 samt Übertrag Cin.", "addierer", "A1:n,A0:n,B1:n,B0:n,Cin:n", "S1:n,S0:n,Cout:n", 5, add2, "S0, c = volladdierer(A0, B0, Cin); S1, Cout = volladdierer(A1, B1, c); return S1, S0, Cout", "Der Übertrag der rechten Stelle wandert nach links."),
        T(4, "Vergleicher", "Gib 1 aus, wenn die 2-Bit-Zahlen A1A0 und B1B0 gleich sind.", "vergleich", "A1:n,A0:n,B1:n,B0:n", "G:n", 4, (a1, a0, b1, b0) => b(a1 === b1 && a0 === b0), "x = xnor(A1, B1); y = xnor(A0, B0); G = AND(x, y); return G", "Beide Stellen müssen gleich sein."),
        T(4, "Mini-ALU", "Baue eine ALU mit 4 Befehlen (op1 op0): 00 → A UND B, 01 → A ODER B, 10 → A XOR B, 11 → NICHT A.", "alu1", "A:n,B:n,op1:n,op0:n", "R:n", 4, (a, c, o1, o0) => [b(a && c), b(a || c), xor(a, c), b(!a)][2 * o1 + o0], "u = AND(A, B); o = OR(A, B); x = mux(u, o, op0); e = exor(A, B); n = NOT(A); y = mux(e, n, op0); R = mux(x, y, op1); return R", "Berechne alle vier Ergebnisse und wähle mit drei Multiplexern aus."),
        T(4, "Subtrahierer", "Berechne A1A0 − B1B0 (modulo 4) mit deinem Addierer und dem Zweierkomplement.", "minus", "A1:n,A0:n,B1:n,B0:n", "D1:n,D0:n", 4, (a1, a0, b1, b0) => { const d = (2 * a1 + a0 - 2 * b1 - b0 + 4) % 4; return [d >> 1, d & 1]; }, "x = NOT(B1); y = NOT(B0); D1, D0, c = addierer(A1, A0, x, y, 1); return D1, D0", "B invertieren und 1 addieren: Cin = 1 aus dem Zahl-Baustein.")
      ]
    };
  })();

  const crypto = (() => {
    const shift = (word, k) => Array.from(word, (c) => String.fromCharCode(65 + (((c.charCodeAt(0) - 65 + k) % 26) + 26) % 26)).join("");
    const mirror = (word) => Array.from(word, (c) => String.fromCharCode(90 - (c.charCodeAt(0) - 65))).join("");
    const vig = (word, key) => Array.from(word, (c, i) => shift(c, key.charCodeAt(i % key.length) - 65)).join("");
    const inverse = (key) => Array.from(key, (c) => shift("A", 26 - (c.charCodeAt(0) - 65))).join("");
    return {
      key: "crypto", name: "Geheimbote", icon: "🗝️", color: "#7a5c2e", topic: "Kryptografie",
      tagline: "Vom Buchstaben zur Zahl: Baue deine eigenen Chiffren – von Caesar bis Vigenère.",
      blocks: ["zahl", "letters", "word", "map_add", "map_mod", "zip_add", "sub_from", "sub"],
      tasks: [
        T(1, "Verschieben", "Wandle das Wort in Buchstabennummern (A = 0) um und addiere zu jeder k. Noch ohne Überlauf.", "schiebe", "wort:s,k:n", "r:l", [["ABC", 1], ["HALLO", 3], ["ZOO", 2]], (w, k) => Array.from(w, (c) => c.charCodeAt(0) - 65 + k), "z = letters(wort); r = map_add(z, k); return r", "Zuerst «Wort → Zahlen», dann zu jedem Element k addieren."),
        T(1, "Caesar", "Verschlüssle mit Caesar: Jeder Buchstabe rückt um k Stellen, nach Z beginnt es wieder bei A.", "caesar_code", "wort:s,k:n", "r:s", [["HALLO", 3], ["ZEBRA", 1], ["ABC", 0]], shift, "z = schiebe(wort, k); m = map_mod(z, 26); r = word(m); return r", "Der Rest beim Teilen durch 26 sorgt für den Überlauf."),
        T(2, "Entschlüsseln", "Du kennst den Schlüssel k. Mache die Caesar-Verschlüsselung rückgängig.", "entschluessle", "geheim:s,k:n", "r:s", [["KDOOR", 3], ["AFCSB", 1], ["ABC", 0]], (g, k) => shift(g, -k), "j = sub(26, k); r = caesar_code(geheim, j); return r", "Vorwärts um 26 − k ist dasselbe wie rückwärts um k."),
        T(2, "ROT13", "ROT13 ist Caesar mit dem festen Schlüssel 13.", "rot13", "wort:s", "r:s", [["HALLO"], ["GEHEIM"], ["UNYYB"]], (w) => shift(w, 13), "r = caesar_code(wort, 13); return r", "Deine Caesar-Funktion mit einer festen Zahl."),
        T(2, "Doppelt hält nicht besser", "Verschlüssle zuerst mit k1, dann das Ergebnis mit k2.", "doppelcaesar", "wort:s,k1:n,k2:n", "r:s", [["HALLO", 1, 2], ["BERN", 13, 13], ["ZUG", 25, 5]], (w, a, c) => shift(shift(w, a), c), "x = caesar_code(wort, k1); r = caesar_code(x, k2); return r", "Zwei Caesar-Bausteine in Serie. Fällt dir auf, was das bedeutet?"),
        T(3, "Atbasch", "Spiegle das Alphabet: A ↔ Z, B ↔ Y, …", "atbasch", "wort:s", "r:s", [["ABC"], ["HALLO"], ["ZYX"]], mirror, "z = letters(wort); s = sub_from(25, z); r = word(s); return r", "Aus der Nummer n wird 25 − n."),
        T(3, "Tarnen", "Verschlüssle zweistufig: zuerst Caesar mit k, dann Atbasch.", "tarnen", "wort:s,k:n", "r:s", [["HALLO", 3], ["KURIER", 7], ["ABC", 1]], (w, k) => mirror(shift(w, k)), "x = caesar_code(wort, k); r = atbasch(x); return r", "Die Reihenfolge zählt."),
        T(3, "Enttarnen", "Entschlüssle eine getarnte Botschaft. Überlege, welche Schritte du rückwärts gehen musst.", "enttarnen", "geheim:s,k:n", "r:s", [["PWLLO", 3], ["ZYX", 0], ["YXW", 1]], (g, k) => shift(mirror(g), -k), "x = atbasch(geheim); r = entschluessle(x, k); return r", "Zuletzt verschlüsselt, zuerst entschlüsselt."),
        T(3, "Vigenère", "Jeder Buchstabe wird um den passenden Buchstaben des Schlüsselworts verschoben (A = 0). Das Schlüsselwort wiederholt sich.", "vigenere", "wort:s,schluessel:s", "r:s", [["HALLO", "KEY"], ["ANGRIFF", "AB"], ["ZZZ", "B"]], vig, "a = letters(wort); k = letters(schluessel); s = zip_add(a, k); m = map_mod(s, 26); r = word(m); return r", "Beide Wörter in Zahlen wandeln, stellenweise addieren, Rest modulo 26."),
        T(4, "Gegenschlüssel", "Erzeuge den Schlüssel, der eine Vigenère-Verschlüsselung wieder aufhebt: Aus B wird Z, aus C wird Y, A bleibt A.", "gegenschluessel", "schluessel:s", "r:s", [["KEY"], ["AB"], ["ZITRONE"]], inverse, "z = letters(schluessel); g = sub_from(26, z); m = map_mod(g, 26); r = word(m); return r", "Aus der Nummer n wird (26 − n) % 26."),
        T(4, "Vigenère rückwärts", "Entschlüssle eine Vigenère-Botschaft mit bekanntem Schlüsselwort.", "vigenere_zurueck", "geheim:s,schluessel:s", "r:s", [["REJVS", "KEY"], ["AOGSIGF", "AB"], ["AAA", "B"]], (g, k) => vig(g, inverse(k)), "s = gegenschluessel(schluessel); r = vigenere(geheim, s); return r", "Verschlüsseln mit dem Gegenschlüssel = entschlüsseln."),
        T(4, "Zwei Schlüssel", "Verschlüssle mit zwei verschieden langen Schlüsselwörtern nacheinander.", "doppel_vigenere", "wort:s,k1:s,k2:s", "r:s", [["HALLOWELT", "KEY", "AB"], ["GEHEIM", "ZUG", "BERN"], ["AAAAAA", "AB", "ABC"]], (w, a, c) => vig(vig(w, a), c), "x = vigenere(wort, k1); r = vigenere(x, k2); return r", "Probiere beim letzten Test: Wie lang ist der wirksame Schlüssel?")
      ]
    };
  })();

  const bytes = (() => {
    const hex = (n) => n.toString(16).padStart(2, "0").toUpperCase();
    const bin = (n) => n.toString(2).padStart(8, "0");
    const channel = (color, i) => parseInt(color.slice(i, i + 2), 16);
    const rgb = (r, g, c) => "#" + hex(r) + hex(g) + hex(c);
    const parts = (color) => [channel(color, 1), channel(color, 3), channel(color, 5)];
    return {
      key: "bytes", name: "ByteMix", icon: "🧬", color: "#2a6f97", topic: "Zahlen & Codierung",
      tagline: "Hex, Bits und Farbcodes: Zerlege und mische Farben Byte für Byte.",
      blocks: ["zahl", "text", "hex2", "bin8", "fromhex", "concat", "first", "rest", "sub"],
      tasks: [
        T(1, "Raute davor", "Setze ein # vor den Text.", "mit_raute", "s:s", "r:s", [["FF0000"], ["00AA00"], [""]], (s) => "#" + s, 'r = concat("#", s); return r', "Baustein «Text» mit dem Zeichen #."),
        T(1, "Dreimal", "Gib den Text dreimal hintereinander zurück.", "dreimal", "s:s", "r:s", [["7F"], ["00"], ["ab"]], (s) => s.repeat(3), "a = concat(s, s); r = concat(a, s); return r", "Zweimal «a + b»."),
        T(1, "Hex zu Bits", "Wandle eine zweistellige Hexzahl in 8 Bits um: «0F» → «00001111».", "hex_zu_bits", "h:s", "r:s", [["0F"], ["FF"], ["A5"], ["01"]], (h) => bin(parseInt(h, 16)), "n = fromhex(h); r = bin8(n); return r", "Hextext → Zahl → 8 Bit."),
        T(2, "Grauton", "Bei Grau sind Rot, Grün und Blau gleich. Erzeuge den Farbcode zum Helligkeitswert v (0–255).", "grauton", "v:n", "code:s", [[128], [0], [255], [10]], (v) => rgb(v, v, v), "h = hex2(v); d = dreimal(h); code = mit_raute(d); return code", "Eine Hexzahl, dreimal, mit Raute."),
        T(2, "RGB-Mixer", "Mische aus drei Werten (0–255) den Farbcode #RRGGBB.", "rgb", "r:n,g:n,b:n", "code:s", [[255, 136, 0], [0, 0, 0], [18, 52, 86]], rgb, "x = hex2(r); y = hex2(g); z = hex2(b); a = concat(y, z); s = concat(x, a); code = mit_raute(s); return code", "Die Reihenfolge ist Rot, Grün, Blau."),
        T(2, "Erstes Byte", "Lies die ersten zwei Hexziffern eines Textes als Zahl.", "erstes_byte", "h:s", "n:n", [["FF8800"], ["0A0B"], ["80"]], (h) => parseInt(h.slice(0, 2), 16), "a = first(h, 2); n = fromhex(a); return n", "Zwei Zeichen abschneiden, dann als Hexzahl lesen."),
        T(2, "Rotanteil", "Wie viel Rot steckt im Farbcode #RRGGBB?", "rot_anteil", "farbe:s", "n:n", [["#FF8800"], ["#123456"], ["#00FFFF"]], (f) => channel(f, 1), "h = rest(farbe, 1); n = erstes_byte(h); return n", "Zuerst die Raute weglassen."),
        T(3, "Grünanteil", "Wie viel Grün steckt im Farbcode?", "gruen_anteil", "farbe:s", "n:n", [["#FF8800"], ["#123456"], ["#00FF00"]], (f) => channel(f, 3), "h = rest(farbe, 3); n = erstes_byte(h); return n", "Wie viele Zeichen stehen vor den Grün-Ziffern?"),
        T(3, "Blauanteil", "Wie viel Blau steckt im Farbcode?", "blau_anteil", "farbe:s", "n:n", [["#FF8800"], ["#123456"], ["#0000FF"]], (f) => channel(f, 5), "h = rest(farbe, 5); n = erstes_byte(h); return n", "Die letzten zwei Zeichen."),
        T(3, "Gegenwert", "Gib 255 − v zurück.", "gegenwert", "v:n", "r:n", [[0], [255], [100], [200]], (v) => 255 - v, "r = sub(255, v); return r", "Diese kleine Funktion brauchst du gleich."),
        T(4, "Negativfarbe", "Erzeuge die Komplementärfarbe: Jeder Kanal wird zu 255 − Wert.", "gegenfarbe", "farbe:s", "code:s", [["#FF8800"], ["#000000"], ["#123456"]], (f) => { const [r, g, c] = parts(f); return rgb(255 - r, 255 - g, 255 - c); }, "a = rot_anteil(farbe); b = gruen_anteil(farbe); c = blau_anteil(farbe); x = gegenwert(a); y = gegenwert(b); z = gegenwert(c); code = rgb(x, y, z); return code", "Drei Kanäle zerlegen, umrechnen, neu mischen."),
        T(4, "Rot-Blau-Tausch", "Vertausche Rot und Blau.", "tausche_rb", "farbe:s", "code:s", [["#FF8800"], ["#123456"], ["#00FF00"]], (f) => { const [r, g, c] = parts(f); return rgb(c, g, r); }, "a = rot_anteil(farbe); b = gruen_anteil(farbe); c = blau_anteil(farbe); code = rgb(c, b, a); return code", "Beim Zusammensetzen die Eingänge vertauschen."),
        T(4, "24 Bit", "Zeige die Farbe so, wie der Computer sie speichert: 24 Bits.", "farb_bits", "farbe:s", "r:s", [["#FF8800"], ["#010203"], ["#FFFFFF"]], (f) => parts(f).map(bin).join(""), "a = rot_anteil(farbe); b = gruen_anteil(farbe); c = blau_anteil(farbe); x = bin8(a); y = bin8(b); z = bin8(c); v = concat(y, z); r = concat(x, v); return r", "Jeder Kanal ergibt 8 Bit; hänge sie aneinander.")
      ]
    };
  })();

  const db = (() => {
    const klasse = [{ name: "Lia", ort: "Bern", note: 5 }, { name: "Tom", ort: "Thun", note: 4 }, { name: "Ava", ort: "Bern", note: 6 }];
    const klasse2 = [{ name: "Ben", ort: "Thun", note: 3 }, { name: "Mia", ort: "Bern", note: 4 }, { name: "Noa", ort: "Bern", note: 5 }];
    const orte = [{ ort: "Bern", kanton: "BE" }, { ort: "Thun", kanton: "BE" }, { ort: "Chur", kanton: "GR" }];
    const leute = [{ name: "Lia", ort: "Bern" }, { name: "Rico", ort: "Chur" }, { name: "Tom", ort: "Thun" }];
    const leute2 = [{ name: "Gian", ort: "Chur" }, { name: "Eva", ort: "Bern" }];
    const names = (t) => t.map((row) => row.name);
    const bern = (t) => t.filter((row) => row.ort === "Bern");
    const ranked = (t) => [...t].sort((a, b) => b.note - a.note);
    const podium = (t, n) => names(ranked(t).slice(0, n));
    const joined = (l, o) => l.flatMap((x) => o.filter((y) => y.ort === x.ort).map((y) => ({ ...x, ...y })));
    const inCanton = (l, o, k) => joined(l, o).filter((row) => row.kanton === k);
    return {
      key: "db", name: "Query-Quest", icon: "🗃️", color: "#2f7d46", topic: "Datenbanken & SQL",
      tagline: "Baue SQL-Abfragen als Datenfluss – und speichere sie als eigene Views.",
      blocks: ["zahl", "text", "select", "where_eq", "order_desc", "limit", "rows", "join_on"],
      tasks: [
        T(1, "Alle Namen", "SELECT name: Gib alle Namen der Tabelle zurück.", "alle_namen", "klasse:t", "r:l", [[klasse], [klasse2]], names, 'r = select(klasse, "name"); return r', "Den Spaltennamen liefert der Baustein «Text»."),
        T(1, "Alle Noten", "SELECT note: Gib alle Noten zurück.", "alle_noten", "klasse:t", "r:l", [[klasse], [klasse2]], (t) => t.map((row) => row.note), 'r = select(klasse, "note"); return r', "Gleich wie vorher mit einer anderen Spalte."),
        T(1, "Nur Bern", "WHERE ort = 'Bern': Behalte nur die Zeilen aus Bern.", "nur_bern", "klasse:t", "r:t", [[klasse], [klasse2]], bern, 'r = where_eq(klasse, "ort", "Bern"); return r', "Spalte und Wert sind zwei separate Text-Bausteine."),
        T(2, "Namen aus Bern", "SELECT name … WHERE ort = 'Bern'.", "namen_bern", "klasse:t", "r:l", [[klasse], [klasse2]], (t) => names(bern(t)), "t = nur_bern(klasse); r = alle_namen(t); return r", "Erst filtern, dann auswählen."),
        T(2, "Wie viele aus Bern?", "COUNT(*) … WHERE ort = 'Bern'.", "anzahl_bern", "klasse:t", "n:n", [[klasse], [klasse2]], (t) => bern(t).length, "t = nur_bern(klasse); n = rows(t); return n", "Filtern, dann Zeilen zählen."),
        T(2, "Rangliste", "ORDER BY note DESC: Gib die Namen von der besten zur schlechtesten Note zurück.", "rangliste", "klasse:t", "r:l", [[klasse], [klasse2]], (t) => names(ranked(t)), 't = order_desc(klasse, "note"); r = alle_namen(t); return r', "Sortieren kommt vor dem Auswählen."),
        T(2, "Podest", "Gib die Namen der n besten zurück (ORDER BY … LIMIT n).", "podest", "klasse:t,n:n", "r:l", [[klasse, 2], [klasse2, 1], [klasse2, 3]], podium, 't = order_desc(klasse, "note"); u = limit(t, n); r = alle_namen(u); return r', "Sortieren, abschneiden, Namen auswählen."),
        T(3, "Die zwei Besten", "Gib die Namen der zwei besten zurück.", "siegerliste", "klasse:t", "r:l", [[klasse], [klasse2]], (t) => podium(t, 2), "r = podest(klasse, 2); return r", "Dein «podest» mit einer festen Zahl."),
        T(3, "Berner Bestenliste", "Gib die Namen der n besten aus Bern zurück.", "berner_beste", "klasse:t,n:n", "r:l", [[klasse, 1], [klasse2, 1], [klasse2, 2]], (t, n) => podium(bern(t), n), "t = nur_bern(klasse); r = podest(t, n); return r", "Deine Funktionen lassen sich verschachteln."),
        T(3, "Kanton dazu", "JOIN: Ergänze jede Person mit dem Kanton ihres Ortes.", "mit_kanton", "leute:t,orte:t", "r:t", [[leute, orte], [leute2, orte]], joined, 'r = join_on(leute, orte, "ort"); return r', "Beide Tabellen haben die Spalte «ort»."),
        T(4, "Aus dem Kanton", "Gib alle Zeilen der Personen zurück, die im Kanton k wohnen.", "aus_kanton", "leute:t,orte:t,k:s", "r:t", [[leute, orte, "BE"], [leute, orte, "GR"], [leute2, orte, "BE"]], inCanton, 't = mit_kanton(leute, orte); r = where_eq(t, "kanton", k); return r', "Zuerst JOIN, dann WHERE."),
        T(4, "Namen im Kanton", "Gib nur die Namen der Personen im Kanton k zurück.", "namen_kanton", "leute:t,orte:t,k:s", "r:l", [[leute, orte, "BE"], [leute, orte, "GR"], [leute2, orte, "GR"]], (l, o, k) => names(inCanton(l, o, k)), "t = aus_kanton(leute, orte, k); r = alle_namen(t); return r", "Wiederverwenden statt neu bauen."),
        T(4, "Anzahl im Kanton", "Wie viele Personen wohnen im Kanton k?", "anzahl_kanton", "leute:t,orte:t,k:s", "n:n", [[leute, orte, "BE"], [leute, orte, "GR"], [leute2, orte, "ZH"]], (l, o, k) => inCanton(l, o, k).length, "t = aus_kanton(leute, orte, k); n = rows(t); return n", "Auch eine leere Treffermenge hat eine Anzahl: 0.")
      ]
    };
  })();

  const net = (() => {
    const dns = { "schule.example": "192.0.2.35", "bibliothek.example": "198.51.100.42", "labor.example": "203.0.113.8" };
    const octets = (ip) => ip.split(".").map(Number);
    const withLast = (ip, last) => [...octets(ip).slice(0, 3), last].join(".");
    const net24 = (ip) => withLast(ip, 0);
    const mask = (ip, m) => withLast(ip, octets(ip)[3] & m);
    return {
      key: "net", name: "Paketpost", icon: "🌐", color: "#2a6f97", topic: "Netzwerke & IP-Adressen",
      tagline: "Vom Namen zur Adresse zum nächsten Hop: Baue dir einen eigenen Router.",
      blocks: ["zahl", "text", "dns", "ipsplit", "ipjoin", "band", "eq", "if"],
      tasks: [
        T(1, "Adresse nachschlagen", "Gib die IP-Adresse zu einem Namen zurück.", "adresse", "name:s", "ip:s", [["schule.example"], ["bibliothek.example"], ["labor.example"]], (n) => dns[n], "ip = dns(name); return ip", "Genau dafür gibt es DNS."),
        T(1, "Letztes Oktett", "Gib die vierte Zahl der IP-Adresse zurück.", "letztes_oktett", "ip:s", "n:n", [["192.0.2.35"], ["203.0.113.8"], ["10.0.0.255"]], (ip) => octets(ip)[3], "a, b, c, d = ipsplit(ip); return d", "Ein Baustein kann mehrere Ausgänge haben."),
        T(1, "Netzadresse /24", "In einem /24-Netz bilden die ersten drei Oktette das Netz. Setze das letzte auf 0.", "netz24", "ip:s", "netz:s", [["192.0.2.35"], ["198.51.100.42"], ["10.1.2.3"]], net24, "a, b, c, d = ipsplit(ip); netz = ipjoin(a, b, c, 0); return netz", "Zerlegen und mit 0 wieder zusammensetzen."),
        T(2, "Broadcast /24", "Die Broadcast-Adresse eines /24-Netzes endet auf 255.", "broadcast24", "ip:s", "r:s", [["192.0.2.35"], ["198.51.100.42"], ["10.1.2.3"]], (ip) => withLast(ip, 255), "a, b, c, d = ipsplit(ip); r = ipjoin(a, b, c, 255); return r", "Wie die Netzadresse, aber mit 255."),
        T(2, "Gleiches Netz?", "Liegen beide Adressen im selben /24-Netz?", "gleiches_netz", "a:s,b:s", "r:b", [["192.0.2.35", "192.0.2.99"], ["192.0.2.35", "192.0.3.35"], ["10.0.0.1", "10.0.0.254"]], (a, c) => net24(a) === net24(c), "x = netz24(a); y = netz24(b); r = eq(x, y); return r", "Vergleiche die beiden Netzadressen."),
        T(2, "Lokal oder Gateway?", "Gib «lokal» zurück, wenn das Ziel im eigenen /24-Netz liegt, sonst «gateway».", "weg", "ziel:s,ich:s", "r:s", [["192.0.2.99", "192.0.2.35"], ["198.51.100.42", "192.0.2.35"], ["10.0.1.5", "10.0.1.200"]], (z, i) => net24(z) === net24(i) ? "lokal" : "gateway", 'g = gleiches_netz(ziel, ich); r = if(g, "lokal", "gateway"); return r', "Dein Vergleich steuert das «wenn – dann – sonst»."),
        T(2, "Netz zum Namen", "In welchem /24-Netz steht der Server mit diesem Namen?", "netz_zu_name", "name:s", "netz:s", [["schule.example"], ["bibliothek.example"], ["labor.example"]], (n) => net24(dns[n]), "ip = adresse(name); netz = netz24(ip); return netz", "Erst DNS, dann Netzadresse."),
        T(3, "Netzadresse /25", "Beim /25-Netz bleibt vom letzten Oktett nur das höchste Bit (0 oder 128).", "netz25", "ip:s", "netz:s", [["192.0.2.127"], ["192.0.2.128"], ["203.0.113.255"]], (ip) => mask(ip, 128), "a, b, c, d = ipsplit(ip); m = band(d, 128); netz = ipjoin(a, b, c, m); return netz", "Bitweises UND mit 128."),
        T(3, "Gleiches /25-Netz?", "Liegen beide Adressen im selben /25-Netz?", "gleiches_netz25", "a:s,b:s", "r:b", [["192.0.2.5", "192.0.2.100"], ["192.0.2.127", "192.0.2.128"], ["192.0.2.200", "192.0.2.129"]], (a, c) => mask(a, 128) === mask(c, 128), "x = netz25(a); y = netz25(b); r = eq(x, y); return r", "Dasselbe Muster wie bei /24."),
        T(3, "Beliebige Maske", "Maskiere das letzte Oktett mit m (zum Beispiel 192 für ein /26-Netz).", "maskiere", "ip:s,m:n", "netz:s", [["192.0.2.100", 192], ["192.0.2.100", 128], ["192.0.2.255", 224]], mask, "a, b, c, d = ipsplit(ip); x = band(d, m); netz = ipjoin(a, b, c, x); return netz", "Wie netz25, aber die Maske ist ein Eingang."),
        T(4, "Selbes Teilnetz?", "Liegen a und b bei der Maske m im selben Teilnetz?", "selbes_netz", "a:s,b:s,m:n", "r:b", [["192.0.2.5", "192.0.2.60", 192], ["192.0.2.60", "192.0.2.70", 192], ["192.0.2.60", "192.0.2.70", 128]], (a, c, m) => mask(a, m) === mask(c, m), "x = maskiere(a, m); y = maskiere(b, m); r = eq(x, y); return r", "Beide maskieren, dann vergleichen."),
        T(4, "Nächster Hop", "Router-Entscheidung: Ist das Ziel im selben Teilnetz, geht das Paket direkt ans Ziel, sonst ans Gateway.", "naechster_hop", "ziel:s,ich:s,m:n,gateway:s", "r:s", [["192.0.2.50", "192.0.2.35", 192, "192.0.2.1"], ["192.0.2.200", "192.0.2.35", 192, "192.0.2.1"], ["198.51.100.42", "192.0.2.35", 128, "192.0.2.1"]], (z, i, m, g) => mask(z, m) === mask(i, m) ? z : g, "x = selbes_netz(ziel, ich, m); r = if(x, ziel, gateway); return r", "Dein Vergleich wählt zwischen Ziel und Gateway.")
      ]
    };
  })();

  const ai = (() => {
    const fire = (x, s) => x >= s ? 1 : 0;
    const neuron = (x1, x2, w1, w2, s) => fire(x1 * w1 + x2 * w2, s);
    const xor = (a, c) => a !== c ? 1 : 0;
    return {
      key: "ai", name: "Neuron-Funken", icon: "🧠", color: "#8a56ac", topic: "Künstliche Intelligenz",
      tagline: "Baue ein Neuron, dann ein Netz – und lass es zum Schluss selbst lernen.",
      blocks: ["zahl", "mul", "add", "sub", "step_fn"],
      tasks: [
        T(1, "Gewichteter Eingang", "Ein Neuron multipliziert jeden Eingang mit einem Gewicht.", "gewichtet", "x:n,w:n", "r:n", [[1, 3], [0, 5], [2, -1]], (x, w) => x * w, "r = mul(x, w); return r", "Eingang mal Gewicht."),
        T(1, "Eingangssumme", "Addiere die beiden gewichteten Eingänge: x1·w1 + x2·w2.", "eingangssumme", "x1:n,x2:n,w1:n,w2:n", "r:n", [[1, 1, 2, 3], [1, 0, 4, 9], [2, 3, -1, 1]], (a, c, d, e) => a * d + c * e, "a = gewichtet(x1, w1); b = gewichtet(x2, w2); r = add(a, b); return r", "Jeder Eingang gehört zu seinem eigenen Gewicht."),
        T(1, "Feuern?", "Das Neuron gibt 1 aus, wenn die Summe mindestens die Schwelle s erreicht.", "feuert", "summe:n,s:n", "y:n", [[3, 2], [2, 2], [1, 2], [-1, 0]], fire, "y = step_fn(summe, s); return y", "Die Schwellenfunktion."),
        T(2, "Das ganze Neuron", "Setze alles zusammen: Eingänge gewichten, summieren, mit der Schwelle vergleichen.", "neuron", "x1:n,x2:n,w1:n,w2:n,s:n", "y:n", [[1, 1, 1, 1, 2], [1, 0, 1, 1, 2], [1, 0, 3, -1, 2], [0, 1, 3, -1, 0]], neuron, "a = eingangssumme(x1, x2, w1, w2); y = feuert(a, s); return y", "Nur zwei Bausteine – aber alle fünf Eingänge richtig anschliessen!"),
        T(2, "ODER lernen", "Finde Gewichte und Schwelle, sodass dein Neuron wie ein ODER reagiert.", "oder_neuron", "x1:n,x2:n", "y:n", 2, (a, c) => a || c, "y = neuron(x1, x2, 1, 1, 1); return y", "Schon ein aktiver Eingang muss die Schwelle erreichen."),
        T(2, "UND lernen", "Diesmal soll das Neuron nur bei zwei aktiven Eingängen feuern.", "und_neuron", "x1:n,x2:n", "y:n", 2, (a, c) => a && c, "y = neuron(x1, x2, 1, 1, 2); return y", "Erhöhe die Schwelle."),
        T(3, "NICHT mit Neuron", "Das Neuron soll 1 ausgeben, wenn x = 0 ist, und 0, wenn x = 1 ist.", "nicht_neuron", "x:n", "y:n", 1, (x) => 1 - x, "y = neuron(x, 0, -1, 0, 0); return y", "Ein negatives Gewicht hemmt das Neuron."),
        T(3, "NAND mit Neuron", "Nur wenn beide Eingänge 1 sind, soll das Neuron schweigen.", "nand_neuron", "x1:n,x2:n", "y:n", 2, (a, c) => a && c ? 0 : 1, "y = neuron(x1, x2, -1, -1, -1); return y", "Beide Gewichte und die Schwelle negativ."),
        T(3, "XOR-Netz", "Ein einzelnes Neuron kann XOR nicht lernen. Baue ein Netz aus deinen Neuronen!", "xor_netz", "x1:n,x2:n", "y:n", 2, xor, "a = oder_neuron(x1, x2); b = nand_neuron(x1, x2); y = und_neuron(a, b); return y", "XOR = (ODER) UND (NAND): zwei Neuronen in der versteckten Schicht, eines am Ausgang."),
        T(3, "Fehler berechnen", "Lernen beginnt mit dem Fehler: Ziel minus Ausgabe.", "fehler", "ziel:n,ausgabe:n", "f:n", [[1, 0], [0, 1], [1, 1], [0, 0]], (z, y) => z - y, "f = sub(ziel, ausgabe); return f", "1 = zu wenig gefeuert, −1 = zu viel."),
        T(4, "Gewicht korrigieren", "Perzeptron-Regel: neues Gewicht = w + Lernrate · Fehler · Eingang.", "korrigiere", "w:n,rate:n,f:n,x:n", "w_neu:n", [[1, 1, 1, 1], [2, 1, -1, 1], [3, 2, 1, 0], [0, 0.5, 1, 4]], (w, r, f, x) => w + r * f * x, "a = mul(rate, f); b = mul(a, x); w_neu = add(w, b); return w_neu", "Ohne Fehler oder ohne Eingang bleibt das Gewicht gleich."),
        T(4, "Ein Lernschritt", "Lernrate 1: Berechne die Ausgabe des Neurons, den Fehler und die beiden neuen Gewichte.", "lernschritt", "x1:n,x2:n,w1:n,w2:n,s:n,ziel:n", "w1_neu:n,w2_neu:n", [[1, 1, 0, 0, 1, 1], [1, 0, 1, 1, 1, 0], [1, 1, 1, 1, 2, 1], [0, 1, 2, 2, 1, 0]], (x1, x2, w1, w2, s, z) => { const f = z - neuron(x1, x2, w1, w2, s); return [w1 + f * x1, w2 + f * x2]; }, "y = neuron(x1, x2, w1, w2, s); f = fehler(ziel, y); w1_neu = korrigiere(w1, 1, f, x1); w2_neu = korrigiere(w2, 1, f, x2); return w1_neu, w2_neu", "Neuron → Fehler → jedes Gewicht mit seinem eigenen Eingang korrigieren."),
        T(4, "Mehrheits-Neuron", "Das Neuron soll feuern, wenn mindestens zwei von drei Eingängen 1 sind.", "mehrheit_neuron", "a:n,b:n,c:n", "y:n", 3, (a, c, d) => fire(a + c + d, 2), "s = eingangssumme(a, b, 1, 1); t = add(s, c); y = feuert(t, 2); return y", "Erweitere die Summe um den dritten Eingang.")
      ]
    };
  })();

  const apps = { py, text, list, alu, crypto, bytes, db, net, ai };
  Object.values(apps).forEach((app) => {
    app.unlock = Object.fromEntries(app.tasks.map((task, index) => [task.fn, index]));
  });

  // Jede Aufgabe wird zum Baustein. Ohne FlowLib (Übersicht, Zeugnis) ist das nicht nötig.
  if (typeof FlowLib !== "undefined") {
    Object.values(apps).forEach((app) => app.tasks.forEach((task) => {
      const name = task.fn;
      if (FlowLib.F[name]) throw new Error(`Funktionsname doppelt vergeben: ${name}`);
      FlowLib.F[name] = {
        name, cat: "module", label: `${name}(${task.inputs.map((pin) => pin.name).join(", ")})`,
        inputs: task.inputs, outputs: task.outputs,
        run: (...args) => {
          const result = task.ref(...args);
          if ([result].flat().some((value) => value === undefined || Number.isNaN(value))) throw new FlowError(`${name}: Diese Werte passen nicht`);
          return result;
        },
        py: (...args) => `${name}(${args.join(", ")})`
      };
      FlowLib.help[name] = [`Aus Aufgabe «${task.title}».`, ...task.inputs.map((pin) => task.tests[0][pin.name])];
    }));
  }

  return apps;
})();
