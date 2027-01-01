// Apps und Aufgaben. Neue Aufgaben immer ANS ENDE anhängen: Speicher-Links merken sich die Position.
const FlowApps = (() => {
  const pins = (spec) => spec.split(",").map((part) => {
    const [name, type] = part.split(":");
    return { name: name.trim(), type };
  });
  const bits = (n) => Array.from({ length: 2 ** n }, (_, c) => Array.from({ length: n }, (__, i) => (c >> (n - 1 - i)) & 1));

  // T(Stufe, Titel, Auftrag, Funktionsname, Eingänge, Ausgänge, Testfälle, Referenz, Bausteinlösung, Tipp, Extras)
  function T(level, title, text, fn, inputs, outputs, tests, ref, sol, hint, extra = []) {
    const task = { level, title, text, fn, inputs: pins(inputs), outputs: pins(outputs), ref, sol, hint, extra };
    const cases = typeof tests === "number" ? bits(tests) : tests;
    task.tests = cases.map((row) => Object.fromEntries(task.inputs.map((pin, i) => [pin.name, row[i]])));
    return task;
  }

  const mathBlocks = ["zahl", "add", "sub", "mul", "div", "floordiv", "mod", "power", "abs", "min", "max", "round1", "gt", "ge", "lt", "eq", "and", "or", "not", "if"];

  const py = {
    key: "py", name: "PyFlow", icon: "⚡", color: "#3569b3", topic: "Python · Funktionen & Logik",
    tagline: "Baue Python-Funktionen als Funktionsbaum – ohne eine Zeile zu tippen.",
    blocks: [...mathBlocks, "maximum2", "is_even"],
    unlock: { maximum2: 9, is_even: 8 },
    tasks: [
      T(1, "Addieren", "Gib die Summe von a und b zurück.", "summe", "a:n,b:n", "r:n", [[2, 3], [10, -4], [0, 0], [7, 7]], (a, b) => a + b, "r = add(a, b); return r", "Ein einziger Baustein genügt: verbinde a und b mit «a + b» und dessen Ausgang mit r.", ["mul"]),
      T(1, "Verdoppeln", "Gib das Doppelte von x zurück. Für die Zahl 2 brauchst du den Baustein «Zahl».", "doppelt", "x:n", "r:n", [[1], [5], [0], [-3]], (x) => x * 2, "r = mul(x, 2); return r", "Zahl-Baustein auf 2 stellen, dann «a × b».", ["add"]),
      T(1, "Flächeninhalt", "Berechne die Fläche eines Rechtecks mit Breite b und Höhe h.", "flaeche", "b:n,h:n", "A:n", [[2, 5], [3, 3], [10, 0], [4, 7]], (b, h) => b * h, "r = mul(b, h); return r", "Fläche = Breite mal Höhe.", ["add"]),
      T(1, "Wer ist volljährig?", "Gib True zurück, wenn das Alter mindestens 18 ist.", "volljaehrig", "alter:n", "r:b", [[17], [18], [19], [5]], (a) => a >= 18, "r = ge(alter, 18); return r", "«mindestens» heisst >=, nicht >.", ["gt"]),
      T(2, "Rest und Gerade", "Gib True zurück, wenn x gerade ist. Nutze den Rest bei der Division durch 2.", "gerade", "x:n", "r:b", [[4], [7], [0], [-3]], (x) => x % 2 === 0, "m = mod(x, 2); r = eq(m, 0); return r", "Gerade Zahlen haben beim Teilen durch 2 den Rest 0."),
      T(2, "Fahrenheit", "Rechne Grad Celsius in Fahrenheit um: F = C · 9 / 5 + 32.", "fahrenheit", "c:n", "f:n", [[0], [100], [-40], [10]], (c) => c * 9 / 5 + 32, "p = mul(c, 9); q = div(p, 5); r = add(q, 32); return r", "Baue die Formel von innen nach aussen: zuerst C · 9."),
      T(2, "Durchschnitt", "Berechne den Durchschnitt dreier Noten und runde auf eine Nachkommastelle.", "schnitt", "a:n,b:n,c:n", "d:n", [[4, 5, 6], [3, 4, 4], [1, 6, 6], [5, 5, 5]], (a, b, c) => Math.round((a + b + c) / 3 * 10 + 1e-9) / 10, "s = add(a, b); t = add(s, c); u = div(t, 3); r = round1(u); return r", "Zwei Additionen, eine Division, dann runden."),
      T(2, "Minuten und Sekunden", "Zerlege eine Zeit in Sekunden in Minuten und Restsekunden. Deine Funktion hat zwei Rückgabewerte.", "zeit", "sek:n", "minuten:n,rest:n", [[75], [120], [59], [3600]], (s) => [Math.floor(s / 60), s % 60], "m = floordiv(sek, 60); r = mod(sek, 60); return m, r", "// liefert ganze Minuten, % den Rest."),
      T(2, "ist_gerade bauen", "Baue die Funktion ist_gerade(x). Danach steht sie dir als eigenes Modul zur Verfügung!", "ist_gerade", "x:n", "r:b", [[2], [3], [100], [-5]], (x) => x % 2 === 0, "m = mod(x, 2); r = eq(m, 0); return r", "Das ist dieselbe Idee wie bei «Rest und Gerade»."),
      T(2, "Maximum von zwei", "Baue max2(a, b) nur mit einem Vergleich und «wenn – dann – sonst» (nicht mit max).", "max2", "a:n,b:n", "r:n", [[3, 9], [12, 4], [5, 5], [-1, -8]], (a, b) => Math.max(a, b), "g = gt(a, b); r = if(g, a, b); return r", "Wenn a > b, dann a, sonst b. Nach dem Lösen erhältst du «mein max2»."),
      T(3, "Maximum von drei", "Finde die grösste von drei Zahlen. Kombiniere dein Modul – oder Vergleiche.", "max3", "a:n,b:n,c:n", "r:n", [[1, 2, 3], [9, 4, 2], [5, 11, 7], [-3, -2, -9]], (a, b, c) => Math.max(a, b, c), "m = maximum2(a, b); r = maximum2(m, c); return r", "max3(a, b, c) = max2(max2(a, b), c)."),
      T(3, "Rabatt an der Kasse", "Ab einem Betrag von 100 Franken gibt es 10 % Rabatt. Gib den zu zahlenden Betrag zurück.", "kasse", "betrag:n", "zahlen:n", [[80], [100], [250], [99]], (b) => b >= 100 ? b * 9 / 10 : b, "g = ge(betrag, 100); p = mul(betrag, 9); q = div(p, 10); r = if(g, q, betrag); return r", "Zuerst prüfen, dann zwischen dem reduzierten und dem normalen Betrag wählen."),
      T(3, "Betrag ohne abs", "Gib den Abstand von x zu 0 zurück, ohne abs zu verwenden.", "betrag", "x:n", "r:n", [[5], [-7], [0], [-100]], (x) => Math.abs(x), "g = lt(x, 0); n = sub(0, x); r = if(g, n, x); return r", "Negative Zahlen machst du mit 0 − x positiv."),
      T(3, "Im Bereich?", "Gib True zurück, wenn x zwischen unten und oben liegt (Grenzen eingeschlossen).", "im_bereich", "x:n,unten:n,oben:n", "r:b", [[5, 1, 10], [1, 1, 10], [10, 1, 10], [11, 1, 10], [0, 1, 10]], (x, u, o) => x >= u && x <= o, "g = ge(x, unten); h = ge(oben, x); r = and(g, h); return r", "Beide Bedingungen müssen gleichzeitig gelten."),
      T(4, "Schaltjahr", "Ein Jahr ist ein Schaltjahr, wenn es durch 4 teilbar ist, aber nicht durch 100 – ausser es ist durch 400 teilbar.", "schaltjahr", "jahr:n", "r:b", [[2024], [2023], [1900], [2000], [2100], [1996]], (j) => (j % 4 === 0 && j % 100 !== 0) || j % 400 === 0, "a = mod(jahr, 4); b = eq(a, 0); c = mod(jahr, 100); d = eq(c, 0); e = not(d); f = and(b, e); g = mod(jahr, 400); h = eq(g, 0); r = or(f, h); return r", "Drei Teilbarkeitstests, dann (4 UND NICHT 100) ODER 400."),
      T(4, "Notenrechner", "Note = 1 + 5 · Punkte / Maximum, auf eine Stelle gerundet und höchstens 6.", "note", "punkte:n,maximum:n", "note:n", [[0, 20], [20, 20], [10, 20], [17, 20], [25, 20], [7, 30]], (p, m) => Math.min(6, Math.round((1 + 5 * p / m) * 10 + 1e-9) / 10), "a = mul(5, punkte); b = div(a, maximum); c = add(b, 1); d = round1(c); r = min(d, 6); return r", "Punkte über dem Maximum dürfen nicht zu mehr als 6 führen."),
      T(4, "FizzBuzz-Code", "Gib 3 zurück, wenn x durch 15 teilbar ist, 1 wenn nur durch 3, 2 wenn nur durch 5, sonst 0.", "fizzbuzz", "x:n", "code:n", [[1], [3], [5], [15], [30], [9], [10], [7]], (x) => x % 15 === 0 ? 3 : x % 3 === 0 ? 1 : x % 5 === 0 ? 2 : 0, "a = mod(x, 3); b = eq(a, 0); c = mod(x, 5); d = eq(c, 0); e = if(b, 1, 0); f = if(d, 2, 0); r = add(e, f); return r", "Trick: addiere die Beiträge «1 wenn durch 3» und «2 wenn durch 5»."),
      T(4, "Fakultät ohne Schleife", "Berechne n! = 1 · 2 · … · n für n von 1 bis 5. Nutze pro Faktor ein «wenn – dann – sonst».", "fakultaet", "n:n", "r:n", [[1], [2], [3], [4], [5]], (n) => [1, 2, 6, 24, 120][n - 1], "a = ge(n, 2); b = if(a, 2, 1); c = ge(n, 3); d = if(c, 3, 1); e = ge(n, 4); f = if(e, 4, 1); g = ge(n, 5); h = if(g, 5, 1); i = mul(b, d); j = mul(f, h); r = mul(i, j); return r", "Jeder Faktor k gehört nur dazu, wenn n ≥ k ist – sonst multipliziere mit 1.")
    ]
  };

  const text = {
    key: "text", name: "Textzauber", icon: "✨", color: "#c06b1f", topic: "Python · Strings",
    tagline: "Zerschneide, verbinde und verwandle Texte mit String-Funktionen.",
    blocks: ["zahl", "text", "concat", "upper", "lower", "repeat", "length", "reverse", "first", "rest", "last", "step", "count", "contains", "replace", "str", "split", "join", "add", "sub", "gt", "eq", "and", "or", "not", "if"],
    tasks: [
      T(1, "Laut rufen", "Wandle den Text in Grossbuchstaben um.", "rufen", "s:s", "r:s", [["hallo"], ["Python"], ["a b"]], (s) => s.toUpperCase(), "r = upper(s); return r", "Nur ein Baustein: upper.", ["lower"]),
      T(1, "Begrüssung", "Setze «Hallo » vor den Namen.", "gruss", "name:s", "r:s", [["Mia"], ["Noah"], [""]], (n) => "Hallo " + n, 'r = concat("Hallo ", name); return r', "Baustein «Text» mit Inhalt «Hallo » (mit Leerschlag!) und «a + b (Text)».", ["upper"]),
      T(1, "Länge messen", "Gib die Anzahl Zeichen des Wortes zurück.", "laenge", "wort:s", "n:n", [["Code"], [""], ["Informatik"]], (w) => w.length, "r = length(wort); return r", "Die Python-Funktion len().", ["count"]),
      T(2, "Initialen", "Gib aus Vor- und Nachnamen die Initialen zurück, z. B. «MK».", "initialen", "vor:s,nach:s", "r:s", [["Mia", "Keller"], ["anna", "berg"], ["Leo", "Zbinden"]], (a, b) => (a[0] + b[0]).toUpperCase(), "a = first(vor, 1); b = first(nach, 1); c = concat(a, b); r = upper(c); return r", "Schneide jeweils den ersten Buchstaben ab."),
      T(2, "Palindrom?", "Gib True zurück, wenn das Wort vorwärts und rückwärts gleich ist (Gross-/Kleinschreibung egal).", "palindrom", "wort:s", "r:b", [["Anna"], ["Otto"], ["Tisch"], ["Reliefpfeiler"]], (w) => w.toLowerCase() === [...w.toLowerCase()].reverse().join(""), "a = lower(wort); b = reverse(a); r = eq(a, b); return r", "Erst alles klein schreiben, dann mit der Umkehrung vergleichen."),
      T(2, "Wörter zählen", "Zähle die Wörter eines Satzes.", "woerter", "satz:s", "n:n", [["Ich lerne Python"], ["Hallo"], ["a b c d e"]], (s) => s.split(/\s+/).filter(Boolean).length, "a = split(satz); r = length(a); return r", "split() macht aus dem Satz eine Liste; len() zählt sie."),
      T(2, "Echo", "Wiederhole das Wort dreimal und trenne nichts.", "echo", "wort:s", "r:s", [["la"], ["Hi"], ["-"]], (w) => w.repeat(3), "r = repeat(wort, 3); return r", "s * n wiederholt Text in Python."),
      T(3, "Benutzername", "Baue aus Vor- und Nachname: erste 3 Buchstaben des Vornamens + Nachname, alles klein.", "login", "vor:s,nach:s", "r:s", [["Samira", "Huber"], ["Jonas", "Meier"], ["Bo", "Li"]], (a, b) => (a.slice(0, 3) + b).toLowerCase(), "a = first(vor, 3); b = concat(a, nach); r = lower(b); return r", "Erst zusammensetzen, dann kleinschreiben."),
      T(3, "Wort drehen", "Verschiebe den ersten Buchstaben ans Ende: «Python» → «ythonP».", "dreh", "w:s", "r:s", [["Python"], ["ab"], ["Informatik"]], (w) => w.slice(1) + w[0], "a = rest(w, 1); b = first(w, 1); r = concat(a, b); return r", "Rest ab Position 1, dann den Anfang anhängen."),
      T(3, "Zensur", "Ersetze jedes «doof» durch «****».", "zensur", "satz:s", "r:s", [["du bist doof"], ["doofdoof"], ["alles gut"]], (s) => s.split("doof").join("****"), 'r = replace(satz, "doof", "****"); return r', "replace braucht den Text, das alte und das neue Wort."),
      T(3, "Passwort lang genug?", "Gib True zurück, wenn das Passwort mindestens 8 Zeichen hat UND ein «!» enthält.", "stark", "pw:s", "r:b", [["geheim!"], ["supergeheim!"], ["supergeheim"], ["!1234567"]], (p) => p.length >= 8 && p.includes("!"), 'n = length(pw); a = gt(n, 7); b = contains("!", pw); r = and(a, b); return r', "Zwei Prüfungen, verbunden mit and. «Mindestens 8» ist «grösser als 7»."),
      T(4, "Geheimes Verschränken", "Nimm die Zeichen an geraden Positionen (0, 2, 4 …) und hänge danach die an ungeraden an.", "misch", "s:s", "r:s", [["abcdef"], ["Python"], ["INFORMATIK"]], (s) => [...s].filter((_, i) => i % 2 === 0).join("") + [...s].filter((_, i) => i % 2 === 1).join(""), "a = step(s, 0); b = step(s, 1); r = concat(a, b); return r", "s[0::2] und s[1::2]."),
      T(4, "Anrede", "Wenn der Name mit «a» endet: «Liebe Name», sonst «Lieber Name».", "anrede", "name:s", "r:s", [["Anna"], ["Paul"], ["Lena"], ["Tim"]], (n) => (n.endsWith("a") ? "Liebe " : "Lieber ") + n, 'a = last(name); b = eq(a, "a"); c = if(b, "Liebe ", "Lieber "); r = concat(c, name); return r', "Prüfe den letzten Buchstaben und wähle danach den Anfang."),
      T(4, "Titel bauen", "Mache den ersten Buchstaben gross und alle anderen klein.", "titel", "s:s", "r:s", [["hALLO"], ["python"], ["ZÜRICH"]], (s) => s[0].toUpperCase() + s.slice(1).toLowerCase(), "a = first(s, 1); b = upper(a); c = rest(s, 1); d = lower(c); r = concat(b, d); return r", "Kopf und Rest getrennt behandeln.")
    ]
  };

  const list = {
    key: "list", name: "Listenjagd", icon: "🎯", color: "#14807a", topic: "Python · Listen",
    tagline: "Filtere, rechne und sortiere: Datenströme durch Listen-Funktionen.",
    blocks: ["zahl", "sum", "length", "lmax", "lmin", "sorted", "lreverse", "item", "take", "range", "append", "map_add", "map_mul", "map_sq", "keep_gt", "keep_even", "zip_mul", "add", "sub", "mul", "div", "floordiv", "mod", "gt", "eq", "if"],
    tasks: [
      T(1, "Alles addieren", "Gib die Summe aller Zahlen in der Liste zurück.", "total", "l:l", "r:n", [[[1, 2, 3]], [[10]], [[]], [[5, 5, 5, 5]]], (l) => l.reduce((a, b) => a + b, 0), "r = sum(l); return r", "sum() ist schon eingebaut.", ["length"]),
      T(1, "Grösster Wert", "Finde den grössten Wert der Liste.", "groesste", "l:l", "r:n", [[[3, 9, 4]], [[-2, -8]], [[7]]], (l) => Math.max(...l), "r = lmax(l); return r", "max() funktioniert auch mit Listen.", ["lmin"]),
      T(1, "Verdoppeln für alle", "Verdopple jede Zahl der Liste.", "alle_doppelt", "l:l", "r:l", [[[1, 2, 3]], [[0, 5]], [[]]], (l) => l.map((x) => x * 2), "r = map_mul(l, 2); return r", "«jedes x × n» mit n = 2.", ["map_add"]),
      T(2, "Durchschnitt", "Berechne den Durchschnitt der Liste.", "mittel", "l:l", "r:n", [[[2, 4, 6]], [[5, 5]], [[1, 2, 3, 4]]], (l) => l.reduce((a, b) => a + b, 0) / l.length, "s = sum(l); n = length(l); r = div(s, n); return r", "Summe geteilt durch Anzahl. Die Liste geht an zwei Bausteine."),
      T(2, "Spannweite", "Berechne grössten minus kleinsten Wert.", "spannweite", "l:l", "r:n", [[[3, 9, 4]], [[10, 10]], [[-5, 5, 0]]], (l) => Math.max(...l) - Math.min(...l), "a = lmax(l); b = lmin(l); r = sub(a, b); return r", "Die Liste wird an max und min gleichzeitig angeschlossen."),
      T(2, "Nur die grossen", "Gib alle Werte über der Grenze g zurück.", "gross", "l:l,g:n", "r:l", [[[1, 8, 3, 10], 5], [[4, 5, 6], 5], [[], 2]], (l, g) => l.filter((x) => x > g), "r = keep_gt(l, g); return r", "Der Filter braucht Liste und Grenze."),
      T(2, "Summe bis n", "Berechne 1 + 2 + … + n.", "gauss", "n:n", "r:n", [[1], [4], [10], [100]], (n) => n * (n + 1) / 2, "a = range(n); r = sum(a); return r", "Erzeuge zuerst die Liste 1 bis n."),
      T(3, "Quadratsumme", "Summiere die Quadrate aller geraden Zahlen der Liste.", "gerade_quadrate", "l:l", "r:n", [[[1, 2, 3, 4]], [[5, 7]], [[6, -2]]], (l) => l.filter((x) => x % 2 === 0).reduce((a, b) => a + b * b, 0), "a = keep_even(l); b = map_sq(a); r = sum(b); return r", "Filtern, quadrieren, summieren – genau in dieser Reihenfolge."),
      T(3, "Zweitgrösster Wert", "Gib den zweitgrössten Wert zurück.", "zweiter", "l:l", "r:n", [[[3, 9, 4]], [[10, 8, 12, 1]], [[5, 6]]], (l) => [...l].sort((a, b) => b - a)[1], "a = sorted(l); r = item(a, -2); return r", "Sortiere und greife von hinten zu: Index −2."),
      T(3, "Top 3", "Gib die drei grössten Werte in absteigender Reihenfolge zurück.", "top3", "l:l", "r:l", [[[3, 9, 4, 1, 7]], [[5, 5, 2, 8]], [[1, 2, 3]]], (l) => [...l].sort((a, b) => b - a).slice(0, 3), "a = sorted(l); b = lreverse(a); r = take(b, 3); return r", "Sortieren, umdrehen, die ersten drei nehmen."),
      T(3, "Einkaufskorb", "Berechne den Gesamtpreis aus Preisen und Mengen.", "korb", "preise:l,mengen:l", "r:n", [[[2, 3], [4, 1]], [[5, 1, 10], [1, 10, 0]], [[7], [3]]], (p, m) => p.reduce((a, x, i) => a + x * m[i], 0), "a = zip_mul(preise, mengen); r = sum(a); return r", "Erst pro Artikel multiplizieren, dann summieren."),
      T(4, "Gerade Mitte", "Gib den Median einer Liste ungerader Länge zurück.", "median", "l:l", "r:n", [[[3, 1, 2]], [[9, 4, 7, 1, 5]], [[10]]], (l) => [...l].sort((a, b) => a - b)[(l.length - 1) / 2], "a = sorted(l); n = length(l); m = floordiv(n, 2); r = item(a, m); return r", "Nach dem Sortieren liegt der Median an Position len // 2."),
      T(4, "Prozent über dem Schnitt", "Wie viele Werte sind grösser als der Durchschnitt?", "ueber_schnitt", "l:l", "r:n", [[[1, 2, 3, 10]], [[5, 5, 5]], [[2, 4, 6, 8, 10]]], (l) => { const m = l.reduce((a, b) => a + b, 0) / l.length; return l.filter((x) => x > m).length; }, "s = sum(l); n = length(l); m = div(s, n); a = keep_gt(l, m); r = length(a); return r", "Durchschnitt berechnen, damit filtern, Treffer zählen."),
      T(4, "Notendurchschnitt ohne Ausreisser", "Streiche die beste und die schlechteste Note und berechne den Schnitt.", "fair", "l:l", "r:n", [[[1, 4, 5, 6]], [[3, 3, 6, 6, 6]], [[2, 4, 6]]], (l) => (l.reduce((a, b) => a + b, 0) - Math.max(...l) - Math.min(...l)) / (l.length - 2), "s = sum(l); a = lmax(l); b = lmin(l); t = sub(s, a); u = sub(t, b); n = length(l); m = sub(n, 2); r = div(u, m); return r", "Summe minus Maximum minus Minimum, geteilt durch Anzahl − 2.")
    ]
  };

  const alu = {
    key: "alu", name: "Chip-Schmiede", icon: "🔩", color: "#a8466b", topic: "Logik & Schaltungen",
    tagline: "Vom Gatter zur ALU: Gelöste Schaltungen werden zu deinen eigenen Bausteinen.",
    blocks: ["AND", "OR", "XOR", "NOT", "NAND", "HA", "FA", "MUX", "ADD2"],
    unlock: { HA: 2, FA: 4, MUX: 6, ADD2: 10 },
    tasks: [
      T(1, "NICHT UND", "Baue NAND mit UND und NICHT.", "nand", "A:n,B:n", "Q:n", 2, (a, b) => 1 - (a & b), "x = AND(A, B); q = NOT(x); return q", "Erst UND, dann umdrehen.", ["OR"]),
      T(1, "NOR", "Q ist nur dann 1, wenn weder A noch B 1 ist.", "nor", "A:n,B:n", "Q:n", 2, (a, b) => 1 - (a | b), "x = OR(A, B); q = NOT(x); return q", "ODER gefolgt von NICHT.", ["AND"]),
      T(2, "Halbaddierer", "Addiere zwei Bits. S = Summe, C = Übertrag. Danach erhältst du das Modul!", "halbaddierer", "A:n,B:n", "S:n,C:n", 2, (a, b) => [(a + b) % 2, (a + b) >> 1], "s = XOR(A, B); c = AND(A, B); return s, c", "Die Summe ist 1, wenn genau ein Eingang 1 ist."),
      T(2, "Gleich?", "Q ist 1, wenn A und B gleich sind (XNOR).", "gleich", "A:n,B:n", "Q:n", 2, (a, b) => Number(a === b), "x = XOR(A, B); q = NOT(x); return q", "XOR meldet Unterschiede."),
      T(3, "Volladdierer", "Addiere A, B und den Übertrag Cin. Nutze am besten zwei Halbaddierer.", "volladdierer", "A:n,B:n,Cin:n", "S:n,Cout:n", 3, (a, b, c) => [(a + b + c) % 2, Number(a + b + c >= 2)], "s1, c1 = HA(A, B); s, c2 = HA(s1, Cin); o = OR(c1, c2); return s, o", "Die beiden Überträge werden mit ODER zusammengefasst."),
      T(2, "Halbsubtrahierer", "Berechne A − B: Differenz D und Ausleihe B_out.", "halbsub", "A:n,B:n", "D:n,Bout:n", 2, (a, b) => [a ^ b, Number(!a && b)], "d = XOR(A, B); n = NOT(A); o = AND(n, B); return d, o", "Ausleihe nur wenn A = 0 und B = 1."),
      T(3, "Multiplexer", "SEL wählt: bei 0 kommt A durch, bei 1 kommt B.", "mux", "A:n,B:n,SEL:n", "Y:n", 3, (a, b, s) => s ? b : a, "n = NOT(SEL); x = AND(A, n); y = AND(B, SEL); o = OR(x, y); return o", "Zwei Wege, je einer wird mit SEL freigeschaltet."),
      T(3, "Mehrheitsentscheid", "Q ist 1, wenn mindestens zwei von drei Eingängen 1 sind.", "mehrheit", "A:n,B:n,C:n", "Q:n", 3, (a, b, c) => Number(a + b + c >= 2), "x = AND(A, B); y = AND(A, C); z = AND(B, C); o = OR(x, y); p = OR(o, z); return p", "Prüfe jedes Paar."),
      T(3, "Parität", "P ist 1, wenn die Anzahl Einsen in A B C D ungerade ist.", "paritaet", "A:n,B:n,C:n,D:n", "P:n", 4, (a, b, c, d) => (a + b + c + d) % 2, "x = XOR(A, B); y = XOR(C, D); p = XOR(x, y); return p", "XOR lässt sich zu einem Baum verschalten."),
      T(3, "2-Bit-Vergleich", "Vergleiche A1A0 mit B1B0: GL = gleich, GR = A grösser.", "vergleich", "A1:n,A0:n,B1:n,B0:n", "GL:n,GR:n", 4, (a1, a0, b1, b0) => [Number(2 * a1 + a0 === 2 * b1 + b0), Number(2 * a1 + a0 > 2 * b1 + b0)], "x1 = XOR(A1, B1); e1 = NOT(x1); x0 = XOR(A0, B0); e0 = NOT(x0); g = AND(e1, e0); n1 = NOT(B1); h = AND(A1, n1); n0 = NOT(B0); l = AND(A0, n0); m = AND(e1, l); q = OR(h, m); return g, q", "Das obere Bit entscheidet zuerst."),
      T(4, "2-Bit-Addierer", "Addiere A1A0 + B1B0 + Cin. Nutze deine Volladdierer.", "addierer", "A1:n,A0:n,B1:n,B0:n,Cin:n", "S1:n,S0:n,Cout:n", 5, (a1, a0, b1, b0, c) => { const t = 2 * (a1 + b1) + a0 + b0 + c; return [(t >> 1) & 1, t & 1, t >> 2]; }, "s0, c0 = FA(A0, B0, Cin); s1, c1 = FA(A1, B1, c0); return s1, s0, c1", "Der Übertrag der unteren Stelle wandert nach oben."),
      T(4, "1-Bit-ALU", "OP wählt: 0 → UND, 1 → ODER. Zusätzlich liefern S und Cout immer die Summe A + B.", "alu1", "A:n,B:n,OP:n", "Q:n,S:n,Cout:n", 3, (a, b, op) => [op ? a | b : a & b, a ^ b, a & b], "x = AND(A, B); y = OR(A, B); q = MUX(x, y, OP); s, c = HA(A, B); return q, s, c", "Berechne beide Ergebnisse und lass den Multiplexer wählen."),
      T(4, "Subtrahierer mit Addierer", "Berechne A1A0 − B1B0 mit einem 2-Bit-Addierer (Zweierkomplement). D1D0 ist das Ergebnis modulo 4.", "minus", "A1:n,A0:n,B1:n,B0:n", "D1:n,D0:n", 4, (a1, a0, b1, b0) => { const d = (2 * a1 + a0 - 2 * b1 - b0 + 4) % 4; return [d >> 1, d & 1]; }, "x = NOT(B1); y = NOT(B0); s1, s0, c = ADD2(A1, A0, x, y, 1); return s1, s0", "Zweierkomplement: B invertieren und 1 addieren (über Cin, Wert 1 aus dem Zahl-Baustein).", ["zahl"])
    ]
  };
  alu.blocks.push("zahl");

  const crypto = {
    key: "crypto", name: "Geheimbote", icon: "🗝️", color: "#7a5c2e", topic: "Kryptografie",
    tagline: "Verschlüssle und entschlüssle Botschaften – Baustein für Baustein.",
    blocks: ["zahl", "text", "letternum", "numletter", "letters", "word", "add", "sub", "mod", "map_add", "map_mul", "map_mod", "sub_from", "zip_add", "zip_sub", "zip_xor", "zip_mul", "sum", "reverse", "step", "concat", "lreverse", "caesar"],
    unlock: { caesar: 5 },
    tasks: [
      T(1, "Buchstabe zu Zahl", "A = 0, B = 1, … Gib die Zahl eines Buchstabens zurück.", "zahl_von", "z:s", "n:n", [["A"], ["C"], ["Z"], ["M"]], (z) => z.charCodeAt(0) - 65, "r = letternum(z); return r", "Genau ein Baustein.", ["numletter"]),
      T(1, "Wort umdrehen", "Schreibe die Botschaft rückwärts.", "spiegel", "t:s", "r:s", [["HALLO"], ["GEHEIM"], ["A"]], (t) => [...t].reverse().join(""), "r = reverse(t); return r", "s[::-1]."),
      T(1, "Nachbarbuchstabe", "Verschiebe einen Buchstaben um 1 (Z bleibt ausgenommen).", "eins_weiter", "z:s", "r:s", [["A"], ["F"], ["Y"]], (z) => String.fromCharCode(z.charCodeAt(0) + 1), "a = letternum(z); b = add(a, 1); r = numletter(b); return r", "Zahl → +1 → Buchstabe."),
      T(2, "Caesar mit einem Buchstaben", "Verschiebe den Buchstaben um k. Nach Z geht es wieder bei A weiter.", "caesar_z", "z:s,k:n", "r:s", [["A", 3], ["Z", 3], ["H", 13], ["C", -3]], (z, k) => String.fromCharCode(65 + (((z.charCodeAt(0) - 65 + k) % 26) + 26) % 26), "a = letternum(z); b = add(a, k); c = mod(b, 26); r = numletter(c); return r", "Modulo 26 sorgt für das Herumlaufen."),
      T(2, "Atbasch", "Spiegle das Alphabet: A↔Z, B↔Y …", "atbasch", "wort:s", "r:s", [["ABC"], ["HALLO"], ["ZYX"]], (w) => [...w].map((c) => String.fromCharCode(90 - (c.charCodeAt(0) - 65))).join(""), "a = letters(wort); b = sub_from(25, a); r = word(b); return r", "Neue Zahl = 25 − alte Zahl."),
      T(3, "Caesar für Wörter", "Verschlüssle ein Wort mit Schlüssel k. Danach erhältst du das Modul «Caesar-Wort».", "caesar", "wort:s,k:n", "r:s", [["HALLO", 3], ["XYZ", 3], ["GEHEIM", 13], ["CODE", 25]], (w, k) => [...w].map((c) => String.fromCharCode(65 + (((c.charCodeAt(0) - 65 + k) % 26) + 26) % 26)).join(""), "a = letters(wort); b = map_add(a, k); c = map_mod(b, 26); r = word(c); return r", "Wort → Zahlen → +k → %26 → Wort."),
      T(3, "Entschlüsseln", "Du kennst den Schlüssel k. Mache die Caesar-Verschlüsselung rückgängig.", "entschluessle", "geheim:s,k:n", "r:s", [["KDOOR", 3], ["DEF", 3], ["FRGH", 3], ["URYYB", 13]], (w, k) => [...w].map((c) => String.fromCharCode(65 + (((c.charCodeAt(0) - 65 - k) % 26) + 26) % 26)).join(""), "n = sub(0, k); r = caesar(geheim, n); return r", "Verschieben um −k. Dein Caesar-Modul kann das."),
      T(3, "Zwei Schlüssel", "Verschlüssle zuerst mit k1, dann mit k2.", "doppel", "wort:s,k1:n,k2:n", "r:s", [["HALLO", 3, 4], ["ABC", 13, 13], ["ZIEL", 5, 1]], (w, k1, k2) => [...w].map((c) => String.fromCharCode(65 + (c.charCodeAt(0) - 65 + k1 + k2) % 26)).join(""), "a = caesar(wort, k1); r = caesar(a, k2); return r", "Zwei Module hintereinander – oder addiere die Schlüssel."),
      T(4, "Vigenère", "Der Schlüssel ist ein Wort: jeder Buchstabe verschiebt um seinen eigenen Wert (wiederholt).", "vigenere", "wort:s,key:s", "r:s", [["HALLO", "KEY"], ["ATTACKE", "AB"], ["PYTHON", "Z"]], (w, k) => [...w].map((c, i) => String.fromCharCode(65 + (c.charCodeAt(0) - 65 + k.charCodeAt(i % k.length) - 65) % 26)).join(""), "a = letters(wort); k = letters(key); b = zip_add(a, k); c = map_mod(b, 26); r = word(c); return r", "Beide Wörter in Zahlen wandeln und elementweise addieren."),
      T(4, "Vigenère zurück", "Entschlüssle die Botschaft mit dem Schlüsselwort.", "vigenere_zurueck", "geheim:s,key:s", "r:s", [["RIJVS", "KEY"], ["AUTBC", "AB"], ["OXSGNM", "Z"]], (w, k) => [...w].map((c, i) => String.fromCharCode(65 + ((c.charCodeAt(0) - k.charCodeAt(i % k.length)) + 26) % 26)).join(""), "a = letters(geheim); k = letters(key); b = zip_sub(a, k); c = map_mod(b, 26); r = word(c); return r", "Subtrahiere statt addieren; %26 fängt negative Werte auf."),
      T(4, "XOR-Maske", "Verknüpfe jede Zahl der Botschaft mit dem Schlüssel per XOR (das Prinzip des One-Time-Pads).", "xor", "bytes:l,key:l", "r:l", [[[72, 105], [42, 7]], [[0, 255, 128], [255]], [[5, 6, 7], [5, 6, 7]]], (b, k) => b.map((x, i) => x ^ k[i % k.length]), "r = zip_xor(bytes, key); return r", "Zweimal dieselbe XOR-Maske ergibt wieder die Botschaft."),
      T(4, "Prüfzahl", "Berechne eine Prüfzahl: Summe aller Buchstabenzahlen modulo 26 und gib sie als Buchstaben zurück.", "pruef", "wort:s", "p:s", [["HALLO"], ["ZOO"], ["ABC"], ["INFORMATIK"]], (w) => String.fromCharCode(65 + [...w].reduce((a, c) => a + c.charCodeAt(0) - 65, 0) % 26), "a = letters(wort); s = sum(a); m = mod(s, 26); r = numletter(m); return r", "Summe, Rest bei 26, zurück zu einem Buchstaben.")
    ]
  };

  const bytes = {
    key: "bytes", name: "ByteMix", icon: "🧬", color: "#2a6f97", topic: "Zahlen & Codierung",
    tagline: "Mixe Texte, Zahlen und Farben zu Bits, Bytes und Hex.",
    blocks: ["zahl", "text", "utf8", "hex2", "bin8", "frombin", "fromhex", "hexlist", "binlist", "join", "concat", "length", "upper", "item", "add", "sub", "mul", "floordiv", "mod", "first", "rest"],
    tasks: [
      T(1, "Zahl als 8 Bit", "Stelle die Zahl (0–255) als 8 Bits dar.", "binaer", "n:n", "r:s", [[0], [5], [42], [255]], (n) => n.toString(2).padStart(8, "0"), "r = bin8(n); return r", "Ein Baustein genügt.", ["hex2"]),
      T(1, "Zahl als Hex", "Stelle die Zahl als zweistellige Hexzahl dar.", "hexa", "n:n", "r:s", [[0], [15], [16], [255]], (n) => n.toString(16).padStart(2, "0").toUpperCase(), "r = hex2(n); return r", "Auch führende Null.", ["bin8"]),
      T(1, "Bits lesen", "Wandle den Binärtext in eine Dezimalzahl um.", "lesen", "b:s", "n:n", [["101"], ["11111111"], ["10000000"]], (b) => parseInt(b, 2), "r = frombin(b); return r", "int(b, 2)."),
      T(2, "UTF-8-Länge", "Wie viele Bytes braucht der Text in UTF-8?", "bytes_anzahl", "s:s", "n:n", [["A"], ["ä"], ["🙂"], ["Züri"]], (s) => new TextEncoder().encode(s).length, "a = utf8(s); r = length(a); return r", "Zeichen ≠ Bytes! Erst codieren, dann zählen."),
      T(2, "Text als Hex", "Gib die UTF-8-Bytes als Hexzahlen mit Leerzeichen aus.", "hextext", "s:s", "r:s", [["A"], ["Hi"], ["ä"]], (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join(" "), 'a = utf8(s); b = hexlist(a); r = join(b, " "); return r', "Bytes → Hexliste → verbinden."),
      T(2, "Text als Bits", "Gib die UTF-8-Bytes als 8-Bit-Gruppen mit Leerzeichen aus.", "bittext", "s:s", "r:s", [["A"], ["OK"], ["é"]], (s) => [...new TextEncoder().encode(s)].map((b) => b.toString(2).padStart(8, "0")).join(" "), 'a = utf8(s); b = binlist(a); r = join(b, " "); return r', "Wie beim Hex, nur binär."),
      T(3, "RGB zur Hexfarbe", "Baue aus Rot, Grün, Blau den Farbcode #RRGGBB.", "farbe", "r:n,g:n,b:n", "code:s", [[255, 0, 0], [0, 128, 255], [18, 52, 86], [255, 255, 255]], (r, g, b) => "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0").toUpperCase()).join(""), 'x = hex2(r); y = hex2(g); z = hex2(b); a = concat("#", x); c = concat(a, y); o = concat(c, z); return o', "Jeden Kanal einzeln, dann mit # zusammensetzen."),
      T(3, "Hex zurück zu RGB", "Zerlege einen Farbcode wie «#1E90FF» in R, G und B.", "zerlege", "code:s", "r:n,g:n,b:n", [["#1E90FF"], ["#000000"], ["#FF8000"]], (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), "a = rest(code, 1); r2 = first(a, 2); x = fromhex(r2); b = rest(a, 2); g2 = first(b, 2); y = fromhex(g2); c = rest(b, 2); z = fromhex(c); return x, y, z", "Schneide je zwei Zeichen ab und lies sie als Hex."),
      T(3, "Inverse Farbe", "Gib die Komplementfarbe zurück: jeder Kanal = 255 − Wert.", "invers", "r:n,g:n,b:n", "r2:n,g2:n,b2:n", [[0, 0, 0], [255, 100, 30], [1, 2, 3]], (r, g, b) => [255 - r, 255 - g, 255 - b], "x = sub(255, r); y = sub(255, g); z = sub(255, b); return x, y, z", "Die 255 darf mehrfach verwendet werden."),
      T(4, "Graustufe", "Bestimme den Grauwert (R + G + B) // 3 und gib ihn als Hexfarbe #XXXXXX aus.", "grau", "r:n,g:n,b:n", "code:s", [[30, 60, 90], [255, 255, 255], [10, 10, 11], [0, 0, 0]], (r, g, b) => { const h = Math.floor((r + g + b) / 3).toString(16).padStart(2, "0").toUpperCase(); return "#" + h + h + h; }, 'a = add(r, g); s = add(a, b); m = floordiv(s, 3); h = hex2(m); x = concat("#", h); y = concat(x, h); z = concat(y, h); return z', "Der Hexwert wird dreimal wiederverwendet."),
      T(4, "Hohe und tiefe Hälfte", "Zerlege ein Byte in die obere und untere 4-Bit-Hälfte (als Zahlen).", "nibbles", "n:n", "hoch:n,tief:n", [[0], [255], [90], [165]], (n) => [Math.floor(n / 16), n % 16], "a = floordiv(n, 16); b = mod(n, 16); return a, b", "Ganzzahldivision und Rest durch 16."),
      T(4, "Hex-Byte zu Bits", "Wandle eine zweistellige Hexzahl in 8 Bits um.", "hex_zu_bits", "h:s", "r:s", [["0F"], ["A5"], ["FF"]], (h) => parseInt(h, 16).toString(2).padStart(8, "0"), "a = fromhex(h); r = bin8(a); return r", "Über die Zahl als Zwischenstation.")
    ]
  };

  const fruit = [{ name: "Apfel", farbe: "rot", preis: 3 }, { name: "Birne", farbe: "grün", preis: 2 }, { name: "Kirsche", farbe: "rot", preis: 1 }];
  const fruit2 = [{ name: "Banane", farbe: "gelb", preis: 2 }, { name: "Erdbeere", farbe: "rot", preis: 4 }, { name: "Himbeere", farbe: "rot", preis: 5 }];
  const klasse = [{ name: "Lia", ort: "Bern", note: 5 }, { name: "Tom", ort: "Thun", note: 4 }, { name: "Ava", ort: "Bern", note: 6 }];
  const klasse2 = [{ name: "Ben", ort: "Thun", note: 3 }, { name: "Mia", ort: "Bern", note: 4 }];
  const orte = [{ ort: "Bern", kanton: "BE" }, { ort: "Thun", kanton: "BE" }, { ort: "Chur", kanton: "GR" }];
  const leute = [{ name: "Lia", ort: "Bern" }, { name: "Rico", ort: "Chur" }, { name: "Tom", ort: "Thun" }];

  const db = {
    key: "db", name: "Query-Quest", icon: "🗃️", color: "#2f7d46", topic: "Datenbanken & SQL",
    tagline: "Baue SQL-Abfragen als Datenfluss: filtern, sortieren, verknüpfen.",
    blocks: ["zahl", "text", "where_eq", "where_lt", "where_gt", "order_asc", "order_desc", "limit", "select", "rows", "join_on", "sum", "length", "lmax", "lmin", "div", "item"],
    tasks: [
      T(1, "Alle Namen", "SELECT name FROM fruechte", "namen", "fruechte:t", "r:l", [[fruit], [fruit2], [[]]], (r) => r.map((x) => x.name), 'r = select(fruechte, "name"); return r', "Spaltenname als Text «name».", ["rows"]),
      T(1, "Zählen", "SELECT COUNT(*) FROM fruechte", "anzahl", "fruechte:t", "n:n", [[fruit], [fruit2.slice(0, 2)], [[]]], (r) => r.length, "r = rows(fruechte); return r", "COUNT(*) zählt die Zeilen."),
      T(2, "Nur Rote", "SELECT name FROM fruechte WHERE farbe = 'rot'", "rote", "fruechte:t", "r:l", [[fruit], [fruit2], [[]]], (r) => r.filter((x) => x.farbe === "rot").map((x) => x.name), 'a = where_eq(fruechte, "farbe", "rot"); r = select(a, "name"); return r', "Erst WHERE, dann SELECT."),
      T(2, "Günstig sortiert", "Namen der Früchte mit Preis unter 3, nach Preis aufsteigend.", "billig", "fruechte:t", "r:l", [[fruit], [fruit2], [[{ name: "Kiwi", preis: 1, farbe: "grün" }, { name: "Feige", preis: 2, farbe: "lila" }]]], (r) => r.filter((x) => x.preis < 3).sort((a, b) => a.preis - b.preis).map((x) => x.name), 'a = where_lt(fruechte, "preis", 3); b = order_asc(a, "preis"); r = select(b, "name"); return r', "WHERE → ORDER BY → SELECT."),
      T(2, "Beste Note", "Welches ist die höchste Note der Klasse?", "beste", "klasse:t", "n:n", [[klasse], [klasse2]], (r) => Math.max(...r.map((x) => x.note)), 'a = select(klasse, "note"); r = lmax(a); return r', "Spalte auswählen, dann MAX."),
      T(3, "Top 2", "Die Namen der zwei Besten (höchste Note zuerst).", "top2", "klasse:t", "r:l", [[klasse], [klasse2]], (r) => [...r].sort((a, b) => b.note - a.note).slice(0, 2).map((x) => x.name), 'a = order_desc(klasse, "note"); b = limit(a, 2); r = select(b, "name"); return r', "ORDER BY note DESC LIMIT 2."),
      T(3, "Durchschnittsnote", "Berechne den Notendurchschnitt (AVG).", "avg", "klasse:t", "d:n", [[klasse], [klasse2]], (r) => r.reduce((a, x) => a + x.note, 0) / r.length, 'a = select(klasse, "note"); s = sum(a); n = length(a); r = div(s, n); return r', "AVG = SUM / COUNT."),
      T(3, "Berner Bestnote", "Höchste Note aller Personen aus Bern.", "bern_max", "klasse:t", "n:n", [[klasse], [klasse2]], (r) => Math.max(...r.filter((x) => x.ort === "Bern").map((x) => x.note)), 'a = where_eq(klasse, "ort", "Bern"); b = select(a, "note"); r = lmax(b); return r', "WHERE ort = 'Bern' und dann MAX(note)."),
      T(3, "JOIN: Kanton", "Verknüpfe Personen und Orte und gib alle Kantone in Personenreihenfolge zurück.", "kantone", "leute:t,orte:t", "r:l", [[leute, orte], [leute.slice(1), orte]], (a, b) => a.map((x) => b.find((y) => y.ort === x.ort).kanton), 'j = join_on(leute, orte, "ort"); r = select(j, "kanton"); return r', "Beide Tabellen haben die Spalte «ort»."),
      T(4, "Wer wohnt in GR?", "JOIN, filtere nach Kanton GR und gib die Namen zurück.", "in_gr", "leute:t,orte:t", "r:l", [[leute, orte], [leute.slice(0, 2), orte], [leute.slice(0, 1), orte]], (a, b) => a.filter((x) => b.find((y) => y.ort === x.ort).kanton === "GR").map((x) => x.name), 'j = join_on(leute, orte, "ort"); f = where_eq(j, "kanton", "GR"); r = select(f, "name"); return r', "JOIN → WHERE → SELECT."),
      T(4, "Preis-Spanne", "Differenz zwischen teuerster und billigster Frucht.", "spanne", "fruechte:t", "d:n", [[fruit], [fruit2]], (r) => Math.max(...r.map((x) => x.preis)) - Math.min(...r.map((x) => x.preis)), 'a = select(fruechte, "preis"); x = lmax(a); y = lmin(a); r = sub(x, y); return r', "Die ausgewählte Spalte geht an zwei Funktionen.", ["sub"]),
      T(4, "Teuerste rote Frucht", "Name der teuersten roten Frucht (als Text).", "teuer_rot", "fruechte:t", "name:s", [[fruit], [fruit2]], (r) => r.filter((x) => x.farbe === "rot").sort((a, b) => b.preis - a.preis)[0].name, 'a = where_eq(fruechte, "farbe", "rot"); b = order_desc(a, "preis"); c = select(b, "name"); r = item(c, 0); return r', "Liste[0] holt das erste Element.")
    ]
  };

  const net = {
    key: "net", name: "Paketpost", icon: "🌐", color: "#2a6f97", topic: "Netzwerke & IP-Adressen",
    tagline: "Schicke Pakete ans richtige Ziel: DNS, Masken, Netze und Routing.",
    blocks: ["zahl", "text", "dns", "ipsplit", "ipjoin", "band", "bor", "add", "sub", "mul", "floordiv", "mod", "power", "eq", "lt", "and", "or", "if", "concat"],
    tasks: [
      T(1, "Name zu Adresse", "Löse den Namen in eine IP-Adresse auf.", "aufloesen", "name:s", "ip:s", [["schule.example"], ["labor.example"], ["bibliothek.example"]], (n) => ({ "schule.example": "192.0.2.35", "bibliothek.example": "198.51.100.42", "labor.example": "203.0.113.8" }[n]), "r = dns(name); return r", "Der DNS ist das Telefonbuch des Internets.", ["ipsplit"]),
      T(1, "Das letzte Oktett", "Gib nur das vierte Oktett der Adresse zurück.", "host", "ip:s", "h:n", [["192.0.2.35"], ["10.0.0.1"], ["172.16.5.200"]], (ip) => Number(ip.split(".")[3]), "a, b, c, d = ipsplit(ip); return d", "Die Zerlegung hat vier Ausgänge."),
      T(2, "Netzadresse /24", "Setze das letzte Oktett auf 0.", "netz24", "ip:s", "netz:s", [["192.0.2.35"], ["10.20.30.40"], ["172.16.5.200"]], (ip) => ip.split(".").slice(0, 3).join(".") + ".0", "a, b, c, d = ipsplit(ip); r = ipjoin(a, b, c, 0); return r", "Die ersten drei Oktette gehören zum Netz."),
      T(2, "Anzahl Hosts", "Wie viele Geräte passen in ein Netz mit Präfix p? (2^(32−p) − 2)", "hosts", "p:n", "n:n", [[24], [30], [16], [28]], (p) => 2 ** (32 - p) - 2, "a = sub(32, p); b = power(2, a); r = sub(b, 2); return r", "Zwei Adressen sind reserviert: Netz und Broadcast."),
      T(2, "Maske anwenden", "Bilde die Netzadresse mit einer Maske (bitweises UND).", "maske", "ip:s,m:s", "netz:s", [["192.0.2.130", "255.255.255.128"], ["10.20.30.40", "255.255.0.0"], ["172.16.5.200", "255.255.255.192"]], (ip, m) => ip.split(".").map((x, i) => Number(x) & Number(m.split(".")[i])).join("."), "a, b, c, d = ipsplit(ip); e, f, g, h = ipsplit(m); w = band(a, e); x = band(b, f); y = band(c, g); z = band(d, h); r = ipjoin(w, x, y, z); return r", "Jedes Oktett einzeln mit dem Oktett der Maske verknüpfen."),
      T(3, "Broadcast /24", "Bestimme die Broadcast-Adresse eines /24-Netzes.", "broadcast", "ip:s", "bc:s", [["192.0.2.35"], ["10.1.2.3"], ["198.51.100.255"]], (ip) => ip.split(".").slice(0, 3).join(".") + ".255", "a, b, c, d = ipsplit(ip); r = ipjoin(a, b, c, 255); return r", "Alle Host-Bits auf 1."),
      T(3, "Gleiches Netz?", "True, wenn beide Adressen im selben /24-Netz liegen.", "gleiches_netz", "a:s,b:s", "r:b", [["192.0.2.1", "192.0.2.200"], ["192.0.2.1", "192.0.3.1"], ["10.1.1.1", "10.1.1.2"], ["10.1.1.1", "11.1.1.1"]], (a, b) => a.split(".").slice(0, 3).join(".") === b.split(".").slice(0, 3).join("."), "a1, a2, a3, a4 = ipsplit(a); b1, b2, b3, b4 = ipsplit(b); x = ipjoin(a1, a2, a3, 0); y = ipjoin(b1, b2, b3, 0); r = eq(x, y); return r", "Vergleiche die beiden Netzadressen."),
      T(3, "Lokal oder Gateway?", "Ziel im Netz 192.0.2.0/24 → «lokal», sonst «gateway».", "weg", "ziel:s", "r:s", [["192.0.2.35"], ["198.51.100.42"], ["192.0.2.1"], ["203.0.113.8"]], (z) => z.startsWith("192.0.2.") ? "lokal" : "gateway", 'a, b, c, d = ipsplit(ziel); n = ipjoin(a, b, c, 0); e = eq(n, "192.0.2.0"); r = if(e, "lokal", "gateway"); return r', "Netzadresse bilden und vergleichen."),
      T(4, "Netzadresse /25", "Beim /25-Netz beginnt die Netzadresse beim letzten Oktett mit 0 oder 128.", "netz25", "ip:s", "netz:s", [["192.0.2.127"], ["192.0.2.128"], ["203.0.113.255"]], (ip) => { const p = ip.split(".").map(Number); p[3] = p[3] < 128 ? 0 : 128; return p.join("."); }, "a, b, c, d = ipsplit(ip); m = band(d, 128); r = ipjoin(a, b, c, m); return r", "UND mit 128 behält nur das höchste Bit."),
      T(4, "Subnetz-Nummer /26", "Ein /24-Netz wird in 4 Subnetze (/26) geteilt. In welchem (0–3) liegt die Adresse?", "subnetz", "ip:s", "n:n", [["192.0.2.0"], ["192.0.2.64"], ["192.0.2.190"], ["192.0.2.255"]], (ip) => Math.floor(Number(ip.split(".")[3]) / 64), "a, b, c, d = ipsplit(ip); r = floordiv(d, 64); return r", "Jedes Subnetz hat 64 Adressen."),
      T(4, "Von Name zu Netz", "Löse den Namen auf und gib die /16-Netzadresse zurück.", "netz_von", "name:s", "netz:s", [["schule.example"], ["bibliothek.example"], ["labor.example"]], (n) => ({ "schule.example": "192.0.0.0", "bibliothek.example": "198.51.0.0", "labor.example": "203.0.0.0" }[n]), "i = dns(name); a, b, c, d = ipsplit(i); r = ipjoin(a, b, 0, 0); return r", "DNS → zerlegen → zusammensetzen.")
    ]
  };

  const ai = {
    key: "ai", name: "Neuron-Funken", icon: "🧠", color: "#8a56ac", topic: "Künstliche Intelligenz",
    tagline: "Baue Neuronen und kleine Netze – und verstehe, wie KI entscheidet.",
    blocks: ["zahl", "add", "sub", "mul", "div", "step_fn", "relu", "max", "neuron", "NOT"],
    unlock: { neuron: 5 },
    tasks: [
      T(1, "Gewichteter Eingang", "Multipliziere den Eingang x mit dem Gewicht w.", "gewicht", "x:n,w:n", "y:n", [[1, 2], [0, 5], [3, -1], [2, 0.5]], (x, w) => x * w, "r = mul(x, w); return r", "Ein Neuron multipliziert zuerst jeden Eingang.", ["add"]),
      T(1, "Schwellenwert", "Gib 1 aus, wenn die Summe mindestens 2 ist, sonst 0.", "schwelle", "summe:n", "y:n", [[0], [1], [2], [5]], (s) => Number(s >= 2), "r = step_fn(summe, 2); return r", "Das Neuron «feuert» erst ab der Schwelle."),
      T(2, "ODER-Neuron", "Das Neuron soll feuern, sobald ein Eingang 1 ist.", "oder_neuron", "x1:n,x2:n", "y:n", 2, (a, b) => Number(a + b >= 1), "s = add(x1, x2); r = step_fn(s, 1); return r", "Summe und Schwelle 1."),
      T(2, "UND-Neuron", "Das Neuron feuert nur, wenn beide Eingänge 1 sind.", "und_neuron", "x1:n,x2:n", "y:n", 2, (a, b) => Number(a + b >= 2), "s = add(x1, x2); r = step_fn(s, 2); return r", "Höhere Schwelle."),
      T(3, "NAND-Neuron", "Gib 0 aus, wenn beide 1 sind, sonst 1. Tipp: negative Gewichte.", "nand_neuron", "x1:n,x2:n", "y:n", 2, (a, b) => Number(!(a && b)), "a = mul(x1, -1); b = mul(x2, -1); s = add(a, b); r = step_fn(s, -1); return r", "Gewichte −1 und Schwelle −1."),
      T(3, "Neuron bauen", "Baue ein vollständiges Neuron: x1·w1 + x2·w2 ≥ s → 1. Danach erhältst du das Modul «Neuron».", "neuron", "x1:n,x2:n,w1:n,w2:n,s:n", "y:n", [[1, 1, 1, 1, 2], [1, 0, 2, 1, 2], [0, 1, 2, 1, 2], [1, 1, -1, 2, 1], [3, 1, 1, -2, 2]], (x1, x2, w1, w2, s) => Number(x1 * w1 + x2 * w2 >= s), "a = mul(x1, w1); b = mul(x2, w2); c = add(a, b); r = step_fn(c, s); return r", "Zwei Multiplikationen, eine Summe, ein Schwellenwert."),
      T(3, "ReLU-Aktivierung", "Berechne w·x + b und gib negative Werte als 0 aus.", "relu_neuron", "x:n,w:n,b:n", "y:n", [[2, 3, 1], [1, -4, 2], [0, 5, -3], [4, 0.5, -1]], (x, w, b) => Math.max(0, w * x + b), "a = mul(x, w); s = add(a, b); r = relu(s); return r", "ReLU ist die häufigste Aktivierung in modernen Netzen."),
      T(3, "Fehler messen", "Berechne den quadratischen Fehler (ziel − vorhersage)².", "fehler", "ziel:n,vorhersage:n", "e:n", [[1, 0], [0, 0], [5, 2], [2, 4]], (z, v) => (z - v) ** 2, "d = sub(ziel, vorhersage); r = mul(d, d); return r", "Dieselbe Differenz geht an beide Eingänge."),
      T(4, "XOR-Netz", "Ein einzelnes Neuron kann XOR nicht! Baue ein Netz aus drei Neuronen.", "xor_netz", "x1:n,x2:n", "y:n", 2, (a, b) => a ^ b, "o = neuron(x1, x2, 1, 1, 1); n = neuron(x1, x2, -1, -1, -1); r = neuron(o, n, 1, 1, 2); return r", "XOR = (ODER) UND (NAND). Genau so entstehen mehrschichtige Netze."),
      T(4, "Lernschritt", "Aktualisiere das Gewicht: w_neu = w + rate · (ziel − ausgabe) · x.", "lernen", "w:n,rate:n,ziel:n,ausgabe:n,x:n", "w_neu:n", [[0, 1, 1, 0, 1], [2, 0.5, 0, 1, 1], [1, 0.1, 1, 1, 1], [1, 2, 0, 1, 3]], (w, r, z, a, x) => w + r * (z - a) * x, "f = sub(ziel, ausgabe); g = mul(rate, f); h = mul(g, x); r = add(w, h); return r", "Genau so lernt ein Perzeptron: kleine Korrekturen in die richtige Richtung."),
      T(4, "Mehrheit mit Gewichten", "Drei Eingänge: y = 1, wenn mindestens zwei 1 sind.", "mehrheit", "x1:n,x2:n,x3:n", "y:n", 3, (a, b, c) => Number(a + b + c >= 2), "s = add(x1, x2); t = add(s, x3); r = step_fn(t, 2); return r", "Gewichte 1, Schwelle 2.")
    ]
  };

  return { py, text, list, alu, crypto, bytes, db, net, ai };
})();
