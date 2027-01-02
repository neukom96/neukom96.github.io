// Kleine Von-Neumann-Maschine: 16 Zellen zu 8 Bit, Befehl = 4 Bit Opcode + 4 Bit Adresse.
const Asm = (() => {
  const SIZE = 16;

  // arg: "adr" = Speicheradresse, "jump" = Sprungziel, "num" = Zahl 0–15, null = kein Operand
  const OPS = {
    LDA: { code: 1, arg: "adr", group: "data", help: "Lade: Kopiert den Wert der Speicherzelle in den Akku." },
    STA: { code: 2, arg: "adr", group: "data", help: "Speichere: Kopiert den Akku in die Speicherzelle." },
    LDI: { code: 6, arg: "num", group: "data", help: "Lade Zahl: Schreibt eine feste Zahl (0–15) direkt in den Akku." },
    ADD: { code: 3, arg: "adr", group: "alu", help: "Addiere: Akku + Speicherzelle. Setzt die Flags Z und C." },
    SUB: { code: 4, arg: "adr", group: "alu", help: "Subtrahiere: Akku − Speicherzelle. Setzt die Flags Z und C." },
    AND: { code: 5, arg: "adr", group: "alu", help: "Bitweises UND von Akku und Speicherzelle. Setzt Z, C wird 0." },
    INC: { code: 7, arg: null, group: "alu", help: "Erhöht den Akku um 1. Setzt die Flags Z und C." },
    DEC: { code: 8, arg: null, group: "alu", help: "Verringert den Akku um 1. Setzt die Flags Z und C." },
    JMP: { code: 9, arg: "jump", group: "jump", help: "Springe: Macht immer bei der angegebenen Adresse weiter." },
    JZ: { code: 10, arg: "jump", group: "jump", help: "Springe, wenn Z = 1 (letztes ALU-Ergebnis war 0)." },
    JC: { code: 11, arg: "jump", group: "jump", help: "Springe, wenn C = 1 (letztes Ergebnis war über 255 oder unter 0)." },
    OUT: { code: 14, arg: null, group: "io", help: "Ausgabe: Zeigt den Akku auf dem Ausgabeband." },
    HLT: { code: 15, arg: null, group: "io", help: "Halt: Beendet das Programm." }
  };
  const byCode = Object.fromEntries(Object.entries(OPS).map(([name, op]) => [op.code, name]));

  const bits = (value, width = 8) => value.toString(2).padStart(width, "0");

  function decode(byte) {
    const name = byCode[byte >> 4] || null;
    return { name, arg: byte & 15 };
  }

  function disassemble(byte) {
    const { name, arg } = decode(byte);
    if (!name) return "–";
    return OPS[name].arg ? `${name} ${arg}` : name;
  }

  // Programmzeilen: { id, op, arg }. arg ist { line: id } (Zeile im Programm) oder { cell: Zahl }.
  function resolveArg(program, arg) {
    if (!arg) return null;
    if ("line" in arg) {
      const index = program.findIndex((line) => line.id === arg.line);
      return index < 0 ? null : index;
    }
    return arg.cell;
  }

  function assemble(program, task) {
    const errors = [];
    if (!program.length) errors.push("Das Programm ist leer.");
    const reserved = task.vars.find((item) => item.addr < program.length);
    if (program.length > SIZE) errors.push(`Das Programm passt nicht in ${SIZE} Speicherzellen.`);
    else if (reserved) errors.push(`Das Programm ist zu lang: Zelle ${reserved.addr} ist für «${reserved.name}» reserviert.`);
    if (task.maxLines && program.length > task.maxLines) errors.push(`Erlaubt sind höchstens ${task.maxLines} Befehle.`);
    const bytes = program.map((line, index) => {
      const op = OPS[line.op];
      if (!op.arg) return op.code << 4;
      const value = resolveArg(program, line.arg);
      if (value === null || value === undefined) {
        errors.push(`Zeile ${index}: Bei ${line.op} fehlt die ${op.arg === "num" ? "Zahl" : "Adresse"}.`);
        return null;
      }
      return (op.code << 4) | (value & 15);
    });
    return { bytes, errors };
  }

  function image(bytes, task, inputs) {
    const memory = Array(SIZE).fill(0);
    bytes.slice(0, SIZE).forEach((byte, index) => { memory[index] = byte ?? 0; });
    task.vars.forEach((item) => { memory[item.addr] = item.name in inputs ? inputs[item.name] : item.value; });
    return memory;
  }

  function createMachine(memory) {
    return { memory: [...memory], pc: 0, ir: 0, a: 0, z: 0, c: 0, out: [], phase: 0, halted: false, error: "", steps: 0 };
  }

  // Ein Mikroschritt: Holen → Dekodieren → Ausführen. Liefert, was dabei passiert ist.
  function step(m) {
    if (m.halted) return null;
    if (m.phase === 0) {
      if (m.pc >= SIZE) {
        m.halted = true;
        m.error = "Der Befehlszähler ist am Ende des Speichers. Fehlt ein HLT?";
        return { phase: 0, text: m.error };
      }
      const address = m.pc;
      m.ir = m.memory[address];
      m.pc += 1;
      m.phase = 1;
      return { phase: 0, read: address, text: `Holen: Zelle ${address} → Befehlsregister (${bits(m.ir)}). Befehlszähler wird ${m.pc}.` };
    }
    const { name, arg } = decode(m.ir);
    if (m.phase === 1) {
      if (!name) {
        m.halted = true;
        m.error = `${bits(m.ir)} ist kein Befehl. Fehlt ein HLT, oder wurden Daten ausgeführt?`;
        return { phase: 1, text: m.error };
      }
      m.phase = 2;
      const kind = OPS[name].arg;
      return { phase: 1, text: `Dekodieren: ${bits(m.ir >> 4, 4)} = ${name}${kind ? `, ${bits(arg, 4)} = ${kind === "num" ? "Zahl" : "Adresse"} ${arg}` : ""}.` };
    }
    m.phase = 0;
    m.steps += 1;
    const value = m.memory[arg];
    const alu = (op, x, y, raw) => {
      const result = ((raw % 256) + 256) % 256;
      m.a = result;
      m.z = result === 0 ? 1 : 0;
      m.c = raw > 255 || raw < 0 ? 1 : 0;
      return { op, x, y, result };
    };
    const done = (text, extra = {}) => ({ phase: 2, text: `Ausführen: ${text}`, ...extra });
    const calc = (symbol, y, raw, source, extra) => {
      const result = alu(symbol, m.a, y, raw);
      return done(`ALU rechnet ${result.x} ${symbol} ${y}${source} = ${result.result}${m.c ? " (Übertrag, C = 1)" : ""}${m.z ? " (Z = 1)" : ""}.`, { alu: result, ...extra });
    };
    switch (name) {
      case "LDA":
        m.a = value;
        return done(`Zelle ${arg} (${value}) → Akku.`, { read: arg });
      case "STA":
        m.memory[arg] = m.a;
        return done(`Akku (${m.a}) → Zelle ${arg}.`, { write: arg });
      case "LDI":
        m.a = arg;
        return done(`Zahl ${arg} → Akku.`);
      case "ADD": return calc("+", value, m.a + value, ` (Zelle ${arg})`, { read: arg });
      case "SUB": return calc("−", value, m.a - value, ` (Zelle ${arg})`, { read: arg });
      case "AND": return calc("AND", value, m.a & value, ` (Zelle ${arg})`, { read: arg });
      case "INC": return calc("+", 1, m.a + 1, "", {});
      case "DEC": return calc("−", 1, m.a - 1, "", {});
      case "JMP":
        m.pc = arg;
        return done(`Sprung: Befehlszähler wird ${arg}.`);
      case "JZ":
      case "JC": {
        const flag = name === "JZ" ? "Z" : "C";
        const jump = name === "JZ" ? m.z : m.c;
        if (jump) m.pc = arg;
        return done(jump ? `${flag} = 1, also Sprung: Befehlszähler wird ${arg}.` : `${flag} = 0, also kein Sprung.`);
      }
      case "OUT":
        m.out.push(m.a);
        return done(`Akku (${m.a}) → Ausgabe.`, { output: true });
      default:
        m.halted = true;
        return done("HLT – das Programm ist fertig.");
    }
  }

  function run(memory, limit = 2000) {
    const machine = createMachine(memory);
    while (!machine.halted && machine.steps < limit) step(machine);
    if (!machine.halted) machine.error = "Das Programm hält nicht an (Endlosschleife?).";
    return machine;
  }

  function ruleError(program, task) {
    if (!task.singlePointer) return "";
    const pointers = program.filter((line) => OPS[line.op].arg === "adr" && task.singlePointer.includes(resolveArg(program, line.arg)));
    return pointers.length > 1 ? `Nur ein einziger Befehl darf direkt auf die Zellen ${task.singlePointer.join(", ")} zeigen.` : "";
  }

  function expected(task, inputs) {
    return { out: task.out ? task.out(inputs) : [], memory: task.mem ? task.mem(inputs) : {} };
  }

  function runTests(program, task) {
    const { bytes, errors } = assemble(program, task);
    const rule = errors[0] || ruleError(program, task);
    return task.tests.map((inputs) => {
      const want = expected(task, inputs);
      if (rule) return { inputs, want, got: null, error: rule, pass: false };
      const machine = run(image(bytes, task, inputs));
      const memory = Object.fromEntries(Object.keys(want.memory).map((name) => [name, machine.memory[task.vars.find((item) => item.name === name).addr]]));
      const pass = !machine.error && JSON.stringify(machine.out) === JSON.stringify(want.out) &&
        Object.entries(want.memory).every(([name, value]) => memory[name] === value);
      return { inputs, want, got: { out: machine.out, memory }, error: machine.error, pass };
    });
  }

  const cell = (name, addr, value = 0) => ({ name, addr, value });
  const input = (name, addr) => ({ name, addr, value: 0, input: true });
  const countdown = (from, stop, distance) => Array.from({ length: Math.floor((from - stop) / distance) + 1 }, (_, i) => from - i * distance);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  // Neue Aufgaben nur am Ende anfügen: Der Speicher-Link erkennt sie über die Position.
  const tasks = [
    { level: 1, title: "Hallo Akku", intro: ["LDA", "OUT", "HLT"],
      text: "Gib den Wert von a aus. Lade ihn in den Akku, gib ihn aus und halte an.",
      hint: "Drei Befehle: LDA (Zelle von a), OUT, HLT.",
      vars: [input("a", 14)], tests: [{ a: 7 }, { a: 42 }, { a: 200 }], out: ({ a }) => [a] },
    { level: 1, title: "Zusammenzählen", intro: ["ADD"],
      text: "Gib die Summe a + b aus.",
      hint: "Erst a laden, dann b dazuzählen.",
      vars: [input("a", 14), input("b", 15)], tests: [{ a: 3, b: 4 }, { a: 100, b: 55 }, { a: 0, b: 9 }], out: ({ a, b }) => [a + b] },
    { level: 1, title: "Plus und Minus", intro: ["SUB"],
      text: "Gib a + b − c aus.",
      hint: "Rechne von links nach rechts im Akku.",
      vars: [input("a", 13), input("b", 14), input("c", 15)], tests: [{ a: 8, b: 5, c: 3 }, { a: 20, b: 1, c: 21 }, { a: 100, b: 50, c: 25 }], out: ({ a, b, c }) => [a + b - c] },
    { level: 1, title: "Platztausch", intro: ["STA"],
      text: "Vertausche die Werte von a und b im Speicher. Die Zelle «hilf» darfst du zum Zwischenspeichern brauchen.",
      hint: "Rette zuerst a nach «hilf», sonst geht der Wert verloren.",
      vars: [input("a", 13), input("b", 14), cell("hilf", 15)], tests: [{ a: 1, b: 2 }, { a: 99, b: 12 }], mem: ({ a, b }) => ({ a: b, b: a }) },
    { level: 2, title: "Grosse Konstante", intro: ["LDI", "INC"],
      text: "Gib a + 17 aus. Es gibt keine Zelle mit 17, und LDI kann nur Zahlen bis 15 laden.",
      hint: "LDI 15, dann zweimal um 1 erhöhen.",
      vars: [input("a", 15)], tests: [{ a: 0 }, { a: 5 }, { a: 100 }], out: ({ a }) => [a + 17] },
    { level: 2, title: "Achtfach", intro: [], maxLines: 8,
      text: "Gib 8 · a aus – mit höchstens 8 Befehlen (inklusive OUT und HLT). Es gibt keinen Multiplikationsbefehl!",
      hint: "Verdoppeln: Akku in eine Hilfszelle speichern und diese Zelle wieder dazuzählen. Dreimal verdoppeln gibt ×8.",
      vars: [input("a", 14), cell("hilf", 15)], tests: [{ a: 1 }, { a: 5 }, { a: 31 }], out: ({ a }) => [8 * a] },
    { level: 2, title: "Countdown", intro: ["DEC", "JMP", "JZ"],
      text: "Zähle von n hinunter bis 1 und gib jede Zahl aus (n ist mindestens 1).",
      hint: "Schleife: OUT, DEC, mit JZ zum HLT springen, sonst mit JMP zurück zum OUT.",
      vars: [input("n", 15)], tests: [{ n: 3 }, { n: 1 }, { n: 10 }], out: ({ n }) => countdown(n, 1, 1) },
    { level: 2, title: "Gleich oder nicht?", intro: [],
      text: "Gib 1 aus, wenn a und b gleich sind, sonst 0.",
      hint: "a − b ist genau dann 0, wenn die beiden gleich sind. Dann ist Z = 1.",
      vars: [input("a", 14), input("b", 15)], tests: [{ a: 5, b: 5 }, { a: 5, b: 6 }, { a: 9, b: 2 }, { a: 0, b: 0 }], out: ({ a, b }) => [a === b ? 1 : 0] },
    { level: 3, title: "Die grössere Zahl", intro: ["JC"],
      text: "Gib die grössere der beiden Zahlen a und b aus.",
      hint: "Rechne a − b. Ist b grösser, entsteht ein Unterlauf und C = 1.",
      vars: [input("a", 14), input("b", 15)], tests: [{ a: 9, b: 4 }, { a: 4, b: 9 }, { a: 7, b: 7 }, { a: 200, b: 199 }], out: ({ a, b }) => [Math.max(a, b)] },
    { level: 3, title: "Summe bis n", intro: [],
      text: "Berechne 1 + 2 + … + n und gib nur das Ergebnis aus (n ist mindestens 1).",
      hint: "Schleife: summe = summe + n, dann n um 1 verringern, bis n = 0 ist.",
      vars: [input("n", 14), cell("summe", 15)], tests: [{ n: 4 }, { n: 1 }, { n: 10 }, { n: 22 }], out: ({ n }) => [n * (n + 1) / 2] },
    { level: 3, title: "Malnehmen", intro: [],
      text: "Berechne a · b durch wiederholtes Addieren (b ist mindestens 1).",
      hint: "Addiere a zu «summe» und zähle b hinunter, bis es 0 ist.",
      vars: [input("a", 12), input("b", 13), cell("summe", 14)], tests: [{ a: 3, b: 4 }, { a: 7, b: 1 }, { a: 0, b: 5 }, { a: 12, b: 12 }], out: ({ a, b }) => [a * b] },
    { level: 3, title: "Nur die geraden", intro: ["AND"],
      text: "Gib alle geraden Zahlen von n hinunter bis 2 aus (n ist mindestens 2).",
      hint: "n AND 1 ist 1 bei ungeraden Zahlen: dann zuerst einmal DEC. Danach immer zweimal DEC.",
      vars: [input("n", 14), cell("eins", 15, 1)], tests: [{ n: 8 }, { n: 7 }, { n: 2 }, { n: 15 }], out: ({ n }) => countdown(n - (n % 2), 2, 2) },
    { level: 3, title: "Fibonacci", intro: [],
      text: "In x und y stehen zwei Startzahlen. Gib y aus und danach immer die Summe der beiden letzten Zahlen, solange sie in 8 Bit passt (x = 0, y = 1 ergibt 1, 1, 2, 3, 5, … 233).",
      hint: "Speichere die neue Summe abwechselnd in x und in y. Bei C = 1 bist du fertig.",
      vars: [input("x", 14), input("y", 15)], tests: [{ x: 0, y: 1 }, { x: 2, y: 3 }, { x: 10, y: 20 }],
      out: ({ x, y }) => {
        const list = [y];
        for (let a = x, b = y; a + b <= 255; [a, b] = [b, a + b]) list.push(a + b);
        return list;
      } },
    { level: 4, title: "Division mit Rest", intro: [],
      text: "Teile a durch b (b ist mindestens 1). Gib zuerst den Quotienten aus, dann den Rest.",
      hint: "Ziehe b ab, solange kein Unterlauf entsteht, und zähle dabei in q mit. Der letzte gültige Wert von a ist der Rest.",
      vars: [input("a", 13), input("b", 14), cell("q", 15)], tests: [{ a: 17, b: 5 }, { a: 20, b: 4 }, { a: 3, b: 7 }, { a: 255, b: 16 }], out: ({ a, b }) => [Math.floor(a / b), a % b] },
    { level: 4, title: "Euklid", intro: [],
      text: "Gib den grössten gemeinsamen Teiler von a und b aus (beide mindestens 1).",
      hint: "Ziehe immer die kleinere Zahl von der grösseren ab, bis beide gleich sind.",
      vars: [input("a", 14), input("b", 15)], tests: [{ a: 12, b: 18 }, { a: 35, b: 14 }, { a: 7, b: 13 }, { a: 240, b: 96 }], out: ({ a, b }) => [gcd(a, b)] },
    { level: 4, title: "Code, der sich ändert", intro: [], singlePointer: [13, 14, 15],
      text: "Gib x, y und z mit einer Schleife aus. Nur ein einziger Befehl darf direkt auf die Zellen 13–15 zeigen. Im Speicher sind Befehle auch nur Zahlen …",
      hint: "Lade deinen eigenen LDA-Befehl (Zelle 0), erhöhe ihn mit INC und speichere ihn zurück. «anzahl» zählt die Runden.",
      vars: [cell("anzahl", 12, 3), input("x", 13), input("y", 14), input("z", 15)], tests: [{ x: 5, y: 6, z: 7 }, { x: 100, y: 3, z: 250 }], out: ({ x, y, z }) => [x, y, z] }
  ];

  return { SIZE, OPS, bits, decode, disassemble, resolveArg, assemble, image, createMachine, step, run, runTests, expected, tasks };
})();
