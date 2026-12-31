class ModuleInputError extends Error {}

function requireNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new ModuleInputError("Dieser Baustein benötigt eine Zahl.");
  return value;
}

function requireArray(value) {
  if (!Array.isArray(value)) throw new ModuleInputError("Dieser Baustein benötigt eine Liste.");
  return value;
}

function requireText(value) {
  if (typeof value !== "string") throw new ModuleInputError("Dieser Baustein benötigt Text.");
  return value;
}

function hexBytes(value) {
  return requireArray(value).map((byte) => {
    if (!Number.isInteger(byte) || byte < 0 || byte > 255) throw new ModuleInputError("Ein Farb- oder Bytewert muss zwischen 0 und 255 liegen.");
    return byte.toString(16).padStart(2, "0").toUpperCase();
  });
}

const fruit = [
  { name: "Apfel", farbe: "rot", preis: 3 },
  { name: "Birne", farbe: "grün", preis: 2 },
  { name: "Kirsche", farbe: "rot", preis: 1 }
];
const books = [
  { name: "Stern", kategorie: "Sachbuch", jahr: 2020 },
  { name: "Mond", kategorie: "Roman", jahr: 2023 },
  { name: "Sonne", kategorie: "Sachbuch", jahr: 2024 }
];

const labs = {
  programmierung: {
    title: "Funktions-Werkstatt",
    topic: "Programmieren & Modularisierung",
    intro: "Setze kleine Funktionen zusammen und beobachte, wie ihre Reihenfolge die Ausgabe verändert.",
    modules: {
      double: { label: "Verdoppeln", detail: "x → x · 2", run: (x) => requireNumber(x) * 2 },
      add3: { label: "3 addieren", detail: "x → x + 3", run: (x) => requireNumber(x) + 3 },
      add1: { label: "1 addieren", detail: "x → x + 1", run: (x) => requireNumber(x) + 1 },
      square: { label: "Quadrieren", detail: "x → x²", run: (x) => requireNumber(x) ** 2 },
      subtract: { label: "1 subtrahieren", detail: "x → x − 1", run: (x) => requireNumber(x) - 1 }
    },
    tasks: [
      { title: "Funktion zusammensetzen", description: "Berechne zuerst das Doppelte, addiere dann 3 und quadriere das Ergebnis.", hint: "Die Ausgabe eines Bausteins wird zur Eingabe des nächsten.", slots: 3, tests: [{ input: 1, expected: 25 }, { input: 3, expected: 81 }, { input: 0, expected: 9 }] },
      { title: "Reihenfolge zählt", description: "Addiere 1, quadriere das Ergebnis und subtrahiere anschliessend 1.", hint: "Teste auch die Eingabe 0.", slots: 3, tests: [{ input: 0, expected: 0 }, { input: 2, expected: 8 }, { input: 4, expected: 24 }] }
    ]
  },
  codierung: {
    title: "Codierungs-Werkstatt",
    topic: "Zahlen & Daten",
    intro: "Verfolge, wie Text und Farben Schritt für Schritt als Daten dargestellt werden.",
    modules: {
      utf8: { label: "UTF-8 codieren", detail: "Text → Bytes", run: (text) => Array.from(new TextEncoder().encode(requireText(text))) },
      hex: { label: "Bytes zu Hex", detail: "Bytewerte → zweistellige Hexwerte", run: hexBytes },
      spaces: { label: "Mit Leerzeichen verbinden", detail: "Liste → Text", run: (values) => requireArray(values).join(" ") },
      join: { label: "Hexwerte verbinden", detail: "Liste → Text ohne Trennzeichen", run: (values) => requireArray(values).join("") },
      prefix: { label: "# voranstellen", detail: "Text → Farbcode", run: (text) => `#${requireText(text)}` }
    },
    tasks: [
      { title: "Text als Bytes", description: "Codiere den Text in UTF-8 und gib seine Bytes hexadezimal, durch Leerzeichen getrennt, aus.", hint: "Auch ä und Emoji bestehen in UTF-8 aus mehreren Bytes.", slots: 3, tests: [{ input: "A", expected: "41" }, { input: "ä", expected: "C3 A4" }, { input: "Hi", expected: "48 69" }] },
      { title: "RGB zu Hexfarbe", description: "Wandle die drei RGB-Werte in einen Farbcode im Format #RRGGBB um.", hint: "Jeder Kanal braucht genau zwei Hexziffern.", slots: 3, tests: [{ input: [255, 0, 0], expected: "#FF0000" }, { input: [0, 128, 255], expected: "#0080FF" }, { input: [255, 255, 255], expected: "#FFFFFF" }] }
    ]
  },
  datenbanken: {
    title: "Daten-Werkstatt",
    topic: "Datenbanken & SQL",
    intro: "Simuliere SQL-Abfragen auf fiktiven Tabellen mit Filter-, Sortier- und Auswahlbausteinen.",
    modules: {
      red: { label: "Nur rot", detail: "WHERE farbe = 'rot'", run: (rows) => requireArray(rows).filter((row) => row.farbe === "rot") },
      nonfiction: { label: "Nur Sachbücher", detail: "WHERE kategorie = 'Sachbuch'", run: (rows) => requireArray(rows).filter((row) => row.kategorie === "Sachbuch") },
      price: { label: "Nach Preis aufsteigend", detail: "ORDER BY preis ASC", run: (rows) => [...requireArray(rows)].sort((a, b) => a.preis - b.preis) },
      year: { label: "Nach Jahr absteigend", detail: "ORDER BY jahr DESC", run: (rows) => [...requireArray(rows)].sort((a, b) => b.jahr - a.jahr) },
      names: { label: "Namen auswählen", detail: "SELECT name", run: (rows) => requireArray(rows).map((row) => row.name) }
    },
    tasks: [
      { title: "Rote Früchte", description: "Filtere rote Früchte, sortiere nach aufsteigendem Preis und gib nur ihre Namen aus.", hint: "Wähle die Namen erst nach dem Sortieren aus.", slots: 3, tests: [{ input: fruit, expected: ["Kirsche", "Apfel"] }, { input: [{ name: "Pflaume", farbe: "blau", preis: 2 }], expected: [] }, { input: [{ name: "Beere", farbe: "rot", preis: 4 }], expected: ["Beere"] }] },
      { title: "Neueste Sachbücher", description: "Filtere Sachbücher, sortiere absteigend nach Jahr und gib nur ihre Namen aus.", hint: "Das neueste Buch steht zuerst.", slots: 3, tests: [{ input: books, expected: ["Sonne", "Stern"] }, { input: [{ name: "Wolke", kategorie: "Roman", jahr: 2024 }], expected: [] }, { input: [{ name: "See", kategorie: "Sachbuch", jahr: 2000 }], expected: ["See"] }] }
    ]
  },
  netzwerke: {
    title: "Netzwerk-Werkstatt",
    topic: "Netzwerke & IP-Adressen",
    intro: "Baue den Weg vom Namen zur IPv4-Adresse und bestimme Netzadresse und nächsten Weg.",
    modules: {
      dns: { label: "DNS nachschlagen", detail: "Fiktiver Name → IPv4-Adresse", run: (name) => {
        const address = { "schule.example": "192.0.2.35", "bibliothek.example": "198.51.100.42", "labor.example": "203.0.113.8" }[requireText(name)];
        if (!address) throw new ModuleInputError("Für diesen Namen ist kein Eintrag vorhanden.");
        return address;
      } },
      parse: { label: "IPv4 zerlegen", detail: "Adresse → vier Oktette", run: (address) => {
        const parts = requireText(address).split(".");
        if (parts.length !== 4 || parts.some((part) => !/^(0|[1-9]\d{0,2})$/.test(part) || Number(part) > 255)) throw new ModuleInputError("Ungültige IPv4-Adresse.");
        return parts.map(Number);
      } },
      mask: { label: "/24-Maske anwenden", detail: "Letztes Oktett auf 0 setzen", run: (parts) => {
        const octets = requireArray(parts);
        if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new ModuleInputError("Vier IPv4-Oktette erforderlich.");
        return [octets[0], octets[1], octets[2], 0];
      } },
      format: { label: "IPv4 zusammensetzen", detail: "Oktette → Adresse", run: (parts) => {
        const octets = requireArray(parts);
        if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new ModuleInputError("Vier IPv4-Oktette erforderlich.");
        return octets.join(".");
      } },
      route: { label: "Weg auswählen", detail: "192.0.2.0/24 lokal, sonst Gateway", run: (network) => {
        const address = requireText(network);
        if (!/^(?:\d{1,3}\.){3}0$/.test(address)) throw new ModuleInputError("Dieser Baustein benötigt eine /24-Netzadresse.");
        return address === "192.0.2.0" ? "lokal" : "Gateway";
      } }
    },
    tasks: [
      { title: "Netzadresse bestimmen", description: "Bestimme die Netzadresse zu einer IPv4-Adresse mit Präfix /24.", hint: "Zerlege die Adresse, wende die Maske an und setze sie wieder zusammen.", slots: 3, tests: [{ input: "192.0.2.35", expected: "192.0.2.0" }, { input: "198.51.100.42", expected: "198.51.100.0" }, { input: "203.0.113.0", expected: "203.0.113.0" }] },
      { title: "Von DNS zum Netz", description: "Löse den fiktiven Namen auf und bestimme zur Adresse die /24-Netzadresse.", hint: "Beginne mit DNS; danach folgen dieselben drei Schritte wie zuvor.", slots: 4, tests: [{ input: "schule.example", expected: "192.0.2.0" }, { input: "bibliothek.example", expected: "198.51.100.0" }, { input: "labor.example", expected: "203.0.113.0" }] },
      { title: "Lokal oder Gateway?", description: "Entscheide für eine Zieladresse, ob sie im lokalen Netz 192.0.2.0/24 liegt oder über das Gateway erreichbar ist.", hint: "Bestimme zuerst die Netzadresse und wähle anschliessend den Weg.", slots: 4, tests: [{ input: "192.0.2.35", expected: "lokal" }, { input: "198.51.100.42", expected: "Gateway" }, { input: "203.0.113.8", expected: "Gateway" }] }
    ]
  },
  ki: {
    title: "Neuron-Werkstatt",
    topic: "Künstliche Intelligenz",
    intro: "Baue ein einfaches künstliches Neuron aus Gewichtung, Summe und Schwellenwert.",
    modules: {
      weight: { label: "Gewichte anwenden", detail: "Alle Eingänge mit 1 gewichten", run: (values) => requireArray(values).map((value) => requireNumber(value) * 1) },
      sum: { label: "Summieren", detail: "Gewichtete Werte addieren", run: (values) => requireArray(values).reduce((total, value) => total + requireNumber(value), 0) },
      threshold1: { label: "Schwelle ≥ 1", detail: "Ab 1 → 1, sonst 0", run: (value) => Number(requireNumber(value) >= 1) },
      threshold2: { label: "Schwelle ≥ 2", detail: "Ab 2 → 1, sonst 0", run: (value) => Number(requireNumber(value) >= 2) }
    },
    tasks: [
      { title: "ODER-Neuron", description: "Das Neuron soll 1 ausgeben, sobald mindestens ein Eingang 1 ist.", hint: "Gewichte beide Eingänge mit 1, addiere sie und wähle die passende Schwelle.", slots: 3, tests: [{ input: [0, 0], expected: 0 }, { input: [0, 1], expected: 1 }, { input: [1, 0], expected: 1 }, { input: [1, 1], expected: 1 }] },
      { title: "UND-Neuron", description: "Das Neuron soll nur 1 ausgeben, wenn beide Eingänge 1 sind.", hint: "Verwende dieselben Gewichte und eine andere Schwelle.", slots: 3, tests: [{ input: [0, 0], expected: 0 }, { input: [0, 1], expected: 0 }, { input: [1, 0], expected: 0 }, { input: [1, 1], expected: 1 }] }
    ]
  }
};

Object.assign(labs.codierung.modules, {
  upper: { label: "Grossbuchstaben", detail: "Text → GROSSBUCHSTABEN", run: (text) => requireText(text).toUpperCase() },
  count: { label: "Bytes zählen", detail: "Liste → Anzahl", run: (values) => requireArray(values).length },
  binary: { label: "Bytes zu Binär", detail: "Bytewerte → achtstellige Binärzahlen", run: (values) => requireArray(values).map((value) => {
    if (!Number.isInteger(value) || value < 0 || value > 255) throw new ModuleInputError("Ein Bytewert muss zwischen 0 und 255 liegen.");
    return value.toString(2).padStart(8, "0");
  }) }
});
Object.assign(labs.datenbanken.modules, {
  cheap: { label: "Preis höchstens 2", detail: "WHERE preis <= 2", run: (rows) => requireArray(rows).filter((row) => row.preis <= 2) },
  recent: { label: "Ab 2022", detail: "WHERE jahr >= 2022", run: (rows) => requireArray(rows).filter((row) => row.jahr >= 2022) },
  count: { label: "Zeilen zählen", detail: "SELECT COUNT(*)", run: (rows) => requireArray(rows).length }
});
Object.assign(labs.netzwerke.modules, {
  mask16: { label: "/16-Maske anwenden", detail: "Die letzten zwei Oktette auf 0 setzen", run: (parts) => {
    const octets = requireArray(parts);
    if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new ModuleInputError("Vier IPv4-Oktette erforderlich.");
    return [octets[0], octets[1], 0, 0];
  } },
  mask25: { label: "/25-Maske anwenden", detail: "Letztes Oktett auf 0 oder 128 setzen", run: (parts) => {
    const octets = requireArray(parts);
    if (octets.length !== 4 || octets.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) throw new ModuleInputError("Vier IPv4-Oktette erforderlich.");
    return [octets[0], octets[1], octets[2], octets[3] < 128 ? 0 : 128];
  } }
});
Object.assign(labs.ki.modules, {
  weighted: { label: "Gewichte 2 und 1", detail: "[a, b] → [2a, b]", run: (values) => {
    const input = requireArray(values);
    if (input.length !== 2) throw new ModuleInputError("Zwei Eingänge erforderlich.");
    return [2 * requireNumber(input[0]), requireNumber(input[1])];
  } },
  subtractWeight: { label: "Gewichte 1 und −1", detail: "[a, b] → [a, −b]", run: (values) => {
    const input = requireArray(values);
    if (input.length !== 2) throw new ModuleInputError("Zwei Eingänge erforderlich.");
    return [requireNumber(input[0]), -requireNumber(input[1])];
  } },
  threshold3: { label: "Schwelle ≥ 3", detail: "Ab 3 → 1, sonst 0", run: (value) => Number(requireNumber(value) >= 3) },
  invert: { label: "Bit umkehren", detail: "0 → 1, 1 → 0", run: (value) => {
    if (value !== 0 && value !== 1) throw new ModuleInputError("Dieser Baustein benötigt ein Bit.");
    return 1 - value;
  } }
});

labs.programmierung.tasks.push(
  { title: "Doppelt und eins", description: "Verdopple die Eingabe und addiere danach 1.", hint: "Berechne 2x + 1.", slots: 2, tests: [{ input: 0, expected: 1 }, { input: 3, expected: 7 }, { input: -2, expected: -3 }] },
  { title: "Klammern beachten", description: "Addiere zuerst 3 und verdopple dann das Ergebnis.", hint: "Berechne 2(x + 3).", slots: 2, tests: [{ input: 0, expected: 6 }, { input: 3, expected: 12 }, { input: -2, expected: 2 }] },
  { title: "Schritte kombinieren", description: "Verdopple die Zahl, addiere 3 und subtrahiere 1.", hint: "Die Reihenfolge der drei Schritte ist vorgegeben.", slots: 3, tests: [{ input: 0, expected: 2 }, { input: 2, expected: 6 }, { input: -1, expected: 0 }] },
  { title: "Abstand quadrieren", description: "Subtrahiere 1 und quadriere das Ergebnis.", hint: "Berechne (x − 1)².", slots: 2, tests: [{ input: 0, expected: 1 }, { input: 3, expected: 4 }, { input: -2, expected: 9 }] },
  { title: "Knobelaufgabe: verschachtelte Funktion", description: "Berechne (2x + 1)² − 1.", hint: "Beginne innerhalb der Klammer und arbeite nach aussen.", slots: 4, tests: [{ input: 0, expected: 0 }, { input: 2, expected: 24 }, { input: -2, expected: 8 }] },
  { title: "Knobelaufgabe: vier Schritte", description: "Berechne 2(x + 1)² + 3.", hint: "Addiere 1 vor dem Quadrieren.", slots: 4, tests: [{ input: 0, expected: 5 }, { input: 2, expected: 21 }, { input: -2, expected: 5 }] },
  { title: "Funktionsnetz: drei Eingaben", description: "Berechne 2 · (A − B) + C. Verbinde die drei Eingaben mit den richtigen Anschlüssen der Funktionen.", hint: "Bei der Subtraktion gehört A zum ersten und B zum zweiten Eingang.", graph: { inputs: ["A", "B", "C"] }, tests: [{ input: { A: 7, B: 2, C: 4 }, expected: 14 }, { input: { A: 1, B: 5, C: -3 }, expected: -11 }, { input: { A: -2, B: -4, C: 6 }, expected: 10 }, { input: { A: 0, B: 0, C: 3 }, expected: 3 }] },
  { title: "Knobelaufgabe: verzweigtes Funktionsnetz", description: "Berechne A · (B − C) + A. Verwende die Eingabe A an zwei verschiedenen Stellen.", hint: "Verbinde den Ausgang A sowohl mit der Multiplikation als auch mit der Addition.", graph: { inputs: ["A", "B", "C"] }, tests: [{ input: { A: 3, B: 7, C: 2 }, expected: 18 }, { input: { A: -2, B: 1, C: 4 }, expected: 4 }, { input: { A: 0, B: 5, C: -1 }, expected: 0 }, { input: { A: 4, B: 2, C: 6 }, expected: -12 }, { input: { A: 1, B: 4, C: 2 }, expected: 3 }] }
);
labs.codierung.tasks.push(
  { title: "Hex ohne Trennzeichen", description: "Codiere Text als UTF-8 und verbinde die Hexwerte ohne Leerzeichen.", hint: "Zum Schluss brauchst du den Baustein ohne Trennzeichen.", slots: 3, tests: [{ input: "Hi", expected: "4869" }, { input: "ä", expected: "C3A4" }, { input: "A", expected: "41" }] },
  { title: "Bytes darstellen", description: "Stelle eine Liste von Bytes als Hexwerte mit Leerzeichen dar.", hint: "Die Eingabe besteht bereits aus Bytes.", slots: 2, tests: [{ input: [0, 15, 255], expected: "00 0F FF" }, { input: [65, 66], expected: "41 42" }, { input: [], expected: "" }] },
  { title: "UTF-8-Länge", description: "Zähle, wie viele Bytes die UTF-8-Darstellung benötigt.", hint: "Zeichen und Bytes sind nicht immer dasselbe.", slots: 2, tests: [{ input: "A", expected: 1 }, { input: "ä", expected: 2 }, { input: "🙂", expected: 4 }] },
  { title: "Binärbytes", description: "Wandle Bytewerte in achtstellige Binärzahlen mit Leerzeichen um.", hint: "Führende Nullen gehören dazu.", slots: 2, tests: [{ input: [1, 2], expected: "00000001 00000010" }, { input: [255], expected: "11111111" }, { input: [0], expected: "00000000" }] },
  { title: "Knobelaufgabe: Gross und Hex", description: "Wandle Text in Grossbuchstaben um und stelle seine UTF-8-Bytes als Hexwerte mit Leerzeichen dar.", hint: "Die Umwandlung in Grossbuchstaben geschieht vor dem Codieren.", slots: 4, tests: [{ input: "hi", expected: "48 49" }, { input: "ä", expected: "C3 84" }, { input: "aB", expected: "41 42" }] },
  { title: "Knobelaufgabe: Text in Bits", description: "Codiere Text in UTF-8 und gib jedes Byte als achtstellige Binärzahl aus.", hint: "Trenne die Bytegruppen durch Leerzeichen.", slots: 3, tests: [{ input: "A", expected: "01000001" }, { input: "Hi", expected: "01001000 01101001" }, { input: "ä", expected: "11000011 10100100" }] }
);
labs.datenbanken.tasks.push(
  { title: "Preise sortieren", description: "Sortiere die Früchte aufsteigend nach Preis und gib ihre Namen aus.", hint: "Sortiere vor der Auswahl der Namen.", slots: 2, tests: [{ input: fruit, expected: ["Kirsche", "Birne", "Apfel"] }, { input: [], expected: [] }, { input: [{ name: "Kiwi", preis: 2 }], expected: ["Kiwi"] }] },
  { title: "Rote Früchte zählen", description: "Zähle die roten Früchte.", hint: "Filtere vor dem Zählen.", slots: 2, tests: [{ input: fruit, expected: 2 }, { input: [], expected: 0 }, { input: [{ farbe: "rot" }], expected: 1 }] },
  { title: "Neue Bücher", description: "Filtere Bücher ab 2022 und gib ihre Namen aus.", hint: "2022 ist eingeschlossen.", slots: 2, tests: [{ input: books, expected: ["Mond", "Sonne"] }, { input: [{ name: "See", jahr: 2022 }], expected: ["See"] }, { input: [], expected: [] }] },
  { title: "Günstige Früchte", description: "Filtere Früchte mit Preis höchstens 2 und gib ihre Namen aufsteigend nach Preis aus.", hint: "Zuerst filtern und sortieren, dann Namen auswählen.", slots: 3, tests: [{ input: fruit, expected: ["Kirsche", "Birne"] }, { input: [{ name: "Apfel", preis: 3 }], expected: [] }, { input: [{ name: "Kiwi", preis: 2 }], expected: ["Kiwi"] }] },
  { title: "Knobelaufgabe: neue Sachbücher", description: "Wähle Sachbücher ab 2022 aus und sortiere ihre Namen nach absteigendem Erscheinungsjahr.", hint: "Kombiniere zwei Filter vor Sortierung und Auswahl.", slots: 4, tests: [{ input: books, expected: ["Sonne"] }, { input: [{ name: "A", kategorie: "Sachbuch", jahr: 2022 }, { name: "B", kategorie: "Sachbuch", jahr: 2024 }], expected: ["B", "A"] }, { input: [], expected: [] }] },
  { title: "Knobelaufgabe: günstige rote Früchte", description: "Zähle Früchte, die rot sind und höchstens 2 kosten.", hint: "Beide Filter müssen vor dem Zählen angewendet werden.", slots: 3, tests: [{ input: fruit, expected: 1 }, { input: [{ farbe: "rot", preis: 3 }, { farbe: "grün", preis: 1 }], expected: 0 }, { input: [{ farbe: "rot", preis: 2 }, { farbe: "rot", preis: 1 }], expected: 2 }] }
);
labs.netzwerke.tasks.push(
  { title: "DNS-Auflösung", description: "Löse den fiktiven Namen in seine IPv4-Adresse auf.", hint: "Ein DNS-Baustein genügt.", slots: 1, tests: [{ input: "schule.example", expected: "192.0.2.35" }, { input: "labor.example", expected: "203.0.113.8" }, { input: "bibliothek.example", expected: "198.51.100.42" }] },
  { title: "Adresse zerlegen", description: "Zerlege eine IPv4-Adresse in vier numerische Oktette.", hint: "Die Ausgabe ist eine Liste.", slots: 1, tests: [{ input: "192.0.2.35", expected: [192, 0, 2, 35] }, { input: "203.0.113.8", expected: [203, 0, 113, 8] }, { input: "0.0.0.0", expected: [0, 0, 0, 0] }] },
  { title: "Netzmaske /16", description: "Bestimme die Netzadresse zu einem /16-Präfix.", hint: "Die letzten zwei Oktette gehören zum Hostanteil.", slots: 3, tests: [{ input: "192.0.2.35", expected: "192.0.0.0" }, { input: "198.51.100.42", expected: "198.51.0.0" }, { input: "203.0.113.8", expected: "203.0.0.0" }] },
  { title: "Knobelaufgabe: DNS und /16", description: "Löse den Namen auf und bestimme die /16-Netzadresse.", hint: "Vier Schritte führen vom Namen zur Netzadresse.", slots: 4, tests: [{ input: "schule.example", expected: "192.0.0.0" }, { input: "labor.example", expected: "203.0.0.0" }, { input: "bibliothek.example", expected: "198.51.0.0" }] },
  { title: "Knobelaufgabe: Netzmaske /25", description: "Bestimme die Netzadresse mit Präfix /25.", hint: "Das letzte Oktett der Netzadresse ist 0 oder 128.", slots: 3, tests: [{ input: "192.0.2.127", expected: "192.0.2.0" }, { input: "192.0.2.128", expected: "192.0.2.128" }, { input: "203.0.113.255", expected: "203.0.113.128" }] }
);
labs.ki.tasks.push(
  { title: "NAND-Neuron", description: "Gib 0 aus, wenn beide Eingänge 1 sind; sonst 1.", hint: "Kehre die Ausgabe des UND-Neurons um.", slots: 4, tests: [{ input: [0, 0], expected: 1 }, { input: [1, 0], expected: 1 }, { input: [1, 1], expected: 0 }] },
  { title: "NOR-Neuron", description: "Gib nur dann 1 aus, wenn beide Eingänge 0 sind.", hint: "Kehre die Ausgabe des ODER-Neurons um.", slots: 4, tests: [{ input: [0, 0], expected: 1 }, { input: [0, 1], expected: 0 }, { input: [1, 1], expected: 0 }] },
  { title: "Mindestens zwei von drei", description: "Bei drei Eingängen soll mindestens zwei Mal 1 zur Ausgabe 1 führen.", hint: "Alle Eingänge erhalten Gewicht 1.", slots: 3, tests: [{ input: [0, 0, 1], expected: 0 }, { input: [1, 0, 1], expected: 1 }, { input: [1, 1, 1], expected: 1 }] },
  { title: "Drei Stimmen", description: "Gib nur dann 1 aus, wenn alle drei Eingänge 1 sind.", hint: "Welche Schwelle verlangt drei Stimmen?", slots: 3, tests: [{ input: [1, 1, 0], expected: 0 }, { input: [1, 1, 1], expected: 1 }, { input: [0, 0, 0], expected: 0 }] },
  { title: "Knobelaufgabe: ungleiche Gewichte", description: "Gewichte den ersten Eingang doppelt und den zweiten einfach. Gib ab Summe 2 eine 1 aus.", hint: "Der erste Eingang allein reicht; der zweite allein nicht.", slots: 3, tests: [{ input: [0, 0], expected: 0 }, { input: [0, 1], expected: 0 }, { input: [1, 0], expected: 1 }, { input: [1, 1], expected: 1 }] },
  { title: "Knobelaufgabe: hemmender Eingang", description: "Gewichte die Eingänge mit 1 und −1. Gib ab Summe 1 eine 1 aus.", hint: "Der zweite Eingang hemmt den ersten.", slots: 3, tests: [{ input: [0, 0], expected: 0 }, { input: [0, 1], expected: 0 }, { input: [1, 0], expected: 1 }, { input: [1, 1], expected: 0 }] }
);

const labKey = new URLSearchParams(location.search).get("thema");
const lab = labs[labKey];
if (!lab) {
  document.querySelector("#lab-title").textContent = "Thema nicht gefunden";
  document.querySelector("#lab-intro").textContent = "Bitte wähle eine Werkstatt auf der Startseite.";
  document.querySelector(".module-task").hidden = true;
  document.querySelector(".module-layout").hidden = true;
  document.querySelector(".module-tests").hidden = true;
} else {
  startLab(lab);
}

function startLab(currentLab) {
  const taskTabs = document.querySelector("#task-tabs");
  const palette = document.querySelector("#module-palette");
  const slotsElement = document.querySelector("#module-slots");
  const feedback = document.querySelector("#module-feedback");
  const state = currentLab.tasks.map((task) => task.graph ? [] : Array(task.slots).fill(null));
  const graph = createModuleGraph(renderResults);
  let taskIndex = 0;
  let draggedModule = null;
  document.title = `${currentLab.title} | Grundlagenfach Informatik`;
  document.querySelector("#lab-title").textContent = currentLab.title;
  document.querySelector("#lab-topic").textContent = currentLab.topic;
  document.querySelector("#lab-intro").textContent = currentLab.intro;
  function renderTabs() {
    taskTabs.replaceChildren();
    currentLab.tasks.forEach((task, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "task-tab";
      button.classList.toggle("is-solved", StarProgress.has(labKey, index));
      button.setAttribute("aria-current", index === taskIndex ? "step" : "false");
      button.setAttribute("aria-label", `Aufgabe ${index + 1}: ${task.title}${StarProgress.has(labKey, index) ? ", gelöst" : ""}`);
      button.title = task.title;
      button.textContent = `${index + 1}${StarProgress.has(labKey, index) ? " ★" : ""}`;
      button.addEventListener("click", () => {
        taskIndex = index;
        render();
        taskTabs.children[index].focus();
      });
      taskTabs.append(button);
    });
    document.querySelector("#star-progress").textContent = `★ ${StarProgress.count(labKey)} / ${currentLab.tasks.length} · nur in diesem Tab`;
  }

  function addModule(id, index) {
    if (!Object.hasOwn(currentLab.modules, id)) {
      feedback.textContent = "Unbekannter Baustein.";
      return;
    }
    const slots = state[taskIndex];
    if (index < 0 || index >= slots.length) {
      feedback.textContent = "Alle Felder sind belegt. Entferne zuerst einen Baustein.";
      return;
    }
    if (slots[index] !== null) {
      feedback.textContent = "Dieses Feld ist belegt. Entferne zuerst den Baustein.";
      return;
    }
    slots[index] = id;
    render();
  }

  Object.entries(currentLab.modules).forEach(([id, module]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "module-choice";
    button.draggable = true;
    const name = document.createElement("strong");
    name.textContent = module.label;
    const detail = document.createElement("small");
    detail.textContent = module.detail;
    button.append(name, detail);
    button.addEventListener("click", () => addModule(id, state[taskIndex].indexOf(null)));
    button.addEventListener("dragstart", (event) => {
      draggedModule = id;
      event.dataTransfer.setData("text/plain", id);
      event.dataTransfer.effectAllowed = "copy";
    });
    button.addEventListener("dragend", () => { draggedModule = null; });
    palette.append(button);
  });

  function evaluate(input, slots) {
    let value = structuredClone(input);
    for (const id of slots) {
      if (id === null) return { error: "Feld noch leer" };
      try {
        value = currentLab.modules[id].run(value);
      } catch (error) {
        if (!(error instanceof ModuleInputError)) throw error;
        return { error: error.message };
      }
    }
    return { value };
  }

  function display(value) {
    return typeof value === "string" ? value : JSON.stringify(value);
  }

  function render() {
    const task = currentLab.tasks[taskIndex];
    const slots = state[taskIndex];
    document.querySelector("#task-title").textContent = task.title;
    document.querySelector("#task-description").textContent = task.description;
    document.querySelector("#task-hint").textContent = task.hint;
    document.querySelector("#linear-layout").hidden = Boolean(task.graph);
    document.querySelector("#graph-layout").hidden = !task.graph;
    if (task.graph) {
      graph.activate(taskIndex, task);
      renderResults();
      return;
    }
    document.querySelector("#sample-input").textContent = display(task.tests[0].input);
    slotsElement.replaceChildren();
    slots.forEach((id, index) => {
      const slot = document.createElement("div");
      slot.className = `module-slot${id ? " is-filled" : ""}`;
      const description = document.createElement("div");
      description.className = "module-slot-label";
      const title = document.createElement("strong");
      title.textContent = id ? currentLab.modules[id].label : `Schritt ${index + 1}: Baustein hier ablegen`;
      description.append(title);
      if (id) {
        const detail = document.createElement("small");
        detail.textContent = currentLab.modules[id].detail;
        description.append(detail);
      }
      slot.append(description);
      if (id) {
        const actions = document.createElement("div");
        actions.className = "module-slot-actions";
        [["↑", "nach oben", -1], ["↓", "nach unten", 1], ["×", "entfernen", 0]].forEach(([symbol, action, offset]) => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = symbol;
          button.setAttribute("aria-label", `${currentLab.modules[id].label} ${action}`);
          button.disabled = offset !== 0 && (index + offset < 0 || index + offset >= slots.length);
          button.addEventListener("click", () => {
            if (offset === 0) slots[index] = null;
            else [slots[index], slots[index + offset]] = [slots[index + offset], slots[index]];
            render();
          });
          actions.append(button);
        });
        slot.append(actions);
      }
      slot.addEventListener("dragover", (event) => {
        if (!draggedModule) return;
        event.preventDefault();
        slot.classList.add("is-drag-over");
      });
      slot.addEventListener("dragleave", () => slot.classList.remove("is-drag-over"));
      slot.addEventListener("drop", (event) => {
        event.preventDefault();
        slot.classList.remove("is-drag-over");
        const id = event.dataTransfer.getData("text/plain");
        draggedModule = null;
        addModule(id, index);
      });
      slotsElement.append(slot);
      const connector = document.createElement("div");
      connector.className = "module-connector";
      connector.setAttribute("aria-hidden", "true");
      connector.textContent = "↓";
      slotsElement.append(connector);
    });
    renderResults();
  }

  function renderResults() {
    const task = currentLab.tasks[taskIndex];
    const slots = state[taskIndex];
    const results = document.querySelector("#test-results");
    results.replaceChildren();
    let passed = 0;
    task.tests.forEach((test, index) => {
      const actual = task.graph ? graph.evaluate(test.input) : evaluate(test.input, slots);
      const success = !actual.error && JSON.stringify(actual.value) === JSON.stringify(test.expected);
      if (success) passed += 1;
      const row = document.createElement("tr");
      [display(test.input), display(test.expected), actual.error || display(actual.value), actual.error === "Feld noch leer" ? "Offen" : actual.error ? "Fehler" : success ? "✓ Richtig" : "✗ Prüfen"].forEach((value, cellIndex) => {
        const cell = document.createElement("td");
        cell.textContent = value;
        if (cellIndex === 3 && !actual.error) cell.className = success ? "pass" : "fail";
        row.append(cell);
      });
      results.append(row);
      if (index === 0) document.querySelector("#sample-output").textContent = actual.error ? "–" : display(actual.value);
    });
    if (passed === task.tests.length) StarProgress.award(labKey, taskIndex);
    renderTabs();
    const activeFeedback = task.graph ? document.querySelector("#graph-feedback") : feedback;
    activeFeedback.textContent = passed === task.tests.length
      ? `Geschafft! Alle ${passed} Testfälle stimmen. Du erhältst einen Stern.`
      : task.graph
        ? `${passed} von ${task.tests.length} Testfällen stimmen. Prüfe Verbindungen und Eingangsreihenfolge.`
        : `${passed} von ${task.tests.length} Testfällen stimmen. Die Felder verbinden sich automatisch von oben nach unten.`;
  }

  document.querySelector("#clear-modules").addEventListener("click", () => {
    state[taskIndex].fill(null);
    render();
  });
  render();
}
