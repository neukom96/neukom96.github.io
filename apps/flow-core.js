// Graph-Auswertung, Lösungs-Notation, Python-Code und Typprüfung (ohne DOM).
const FlowCore = (() => {
  const F = () => FlowLib.F;
  const numeric = new Set(["n", "b"]);

  function compatible(from, to) {
    if (from === "a" || to === "a") return true;
    if (numeric.has(from) && numeric.has(to)) return true;
    if ((from === "t" && to === "l") || (from === "l" && to === "t")) return true;
    return from === to;
  }

  const typeName = { n: "Zahl", b: "Wahr/Falsch", s: "Text", l: "Liste", t: "Tabelle", a: "beliebig" };

  function valueFits(value, type) {
    if (type === "a") return true;
    if (numeric.has(type)) return typeof value === "number" || typeof value === "boolean";
    if (type === "s") return typeof value === "string";
    return Array.isArray(value);
  }

  function pins(task, node) {
    if (node.kind === "input") {
      const pin = task.inputs.find((item) => item.name === node.ref);
      return { inputs: [], outputs: [{ name: pin.name, type: pin.type }] };
    }
    if (node.kind === "output") {
      const pin = task.outputs.find((item) => item.name === node.ref);
      return { inputs: [{ name: pin.name, type: pin.type }], outputs: [] };
    }
    return F()[node.fn];
  }

  const emptyError = "Noch nicht verbunden";

  function createEvaluator(task, graph, inputValues) {
    const memo = new Map();
    const busy = new Set();
    const byId = new Map(graph.nodes.map((node) => [node.id, node]));

    function source(nodeId, index) {
      const wire = graph.wires.find((item) => item.to === nodeId && item.in === index);
      if (!wire) return { error: emptyError };
      const result = evaluate(wire.from);
      return result.error ? result : { value: result.values[wire.out] };
    }

    function compute(node) {
      if (node.kind === "input") return { values: [inputValues[node.ref]] };
      const definition = F()[node.fn];
      if (definition.param) {
        if (definition.param === "s") return { values: [node.value] };
        const number = Number(node.value);
        return String(node.value).trim() === "" || !Number.isFinite(number) ? { error: "Bitte eine Zahl eintragen" } : { values: [number] };
      }
      const take = (index) => {
        const result = source(node.id, index);
        if (!result.error && !valueFits(result.value, definition.inputs[index].type)) {
          return { error: `${definition.label}: «${definition.inputs[index].name}» erwartet ${typeName[definition.inputs[index].type]}` };
        }
        return result;
      };
      if (definition.lazy) {
        const condition = take(0);
        if (condition.error) return condition;
        // Alle Anschlüsse müssen verbunden sein, ausgewertet wird wie in Python nur der gewählte Zweig.
        if ([1, 2].some((index) => !graph.wires.some((item) => item.to === node.id && item.in === index))) return { error: emptyError };
        const branch = take(condition.value ? 1 : 2);
        return branch.error ? branch : { values: [branch.value] };
      }
      const args = [];
      for (let index = 0; index < definition.inputs.length; index += 1) {
        const result = take(index);
        if (result.error) return result;
        args.push(Array.isArray(result.value) ? structuredClone(result.value) : result.value);
      }
      try {
        const value = definition.run(...args);
        return { values: definition.outputs.length > 1 ? value : [value] };
      } catch (error) {
        if (error instanceof FlowError) return { error: error.message };
        if (error instanceof TypeError || error instanceof RangeError) return { error: `${definition.label}: Diese Werte passen nicht` };
        throw error;
      }
    }

    function evaluate(id) {
      if (memo.has(id)) return memo.get(id);
      if (busy.has(id)) return { error: "Kreis in der Verbindung" };
      busy.add(id);
      const result = compute(byId.get(id));
      busy.delete(id);
      memo.set(id, result);
      return result;
    }

    return {
      node: evaluate,
      outputs() {
        return task.outputs.map((pin) => {
          const result = source(`out:${pin.name}`, 0);
          return result.error || valueFits(result.value, pin.type) ? result : { error: `Ausgabe «${pin.name}» erwartet ${typeName[pin.type]}` };
        });
      }
    };
  }

  function normalize(value) {
    if (typeof value === "boolean") return value ? 1 : 0;
    if (typeof value === "number") return Math.round(value * 1e9) / 1e9;
    if (Array.isArray(value)) return value.map(normalize);
    return value;
  }
  const same = (a, b) => JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));

  function expected(task, input) {
    const result = task.ref(...task.inputs.map((pin) => structuredClone(input[pin.name])));
    return task.outputs.length > 1 ? result : [result];
  }

  function runTests(task, graph) {
    return task.tests.map((input) => {
      const want = expected(task, input);
      const got = createEvaluator(task, graph, input).outputs();
      const pass = got.every((result, index) => !result.error && same(result.value, want[index]));
      return { input, want, got, pass };
    });
  }

  function emptyGraph(task) {
    return {
      nodes: [
        ...task.inputs.map((pin) => ({ id: `in:${pin.name}`, kind: "input", ref: pin.name })),
        ...task.outputs.map((pin) => ({ id: `out:${pin.name}`, kind: "output", ref: pin.name }))
      ],
      wires: [],
      next: 1
    };
  }

  function splitArgs(text) {
    const parts = [];
    let current = "";
    let quoted = false;
    for (const char of text) {
      if (char === '"') quoted = !quoted;
      if (char === "," && !quoted) {
        parts.push(current.trim());
        current = "";
      } else current += char;
    }
    if (current.trim()) parts.push(current.trim());
    return parts;
  }

  // Lösungs-Notation: "x = add(a, 2); s, c = HA(x, b); return s, c"
  function buildSolution(task) {
    const graph = emptyGraph(task);
    const names = new Map(task.inputs.map((pin) => [pin.name, [`in:${pin.name}`, 0]]));
    const resolve = (token) => {
      if (names.has(token)) return names.get(token);
      const literal = /^-?\d+(\.\d+)?$/.test(token) ? ["zahl", token] : /^".*"$/.test(token) ? ["text", token.slice(1, -1)] : null;
      if (!literal) throw new Error(`Unbekannter Name in Lösung von «${task.title}»: ${token}`);
      const id = `n${graph.next++}`;
      graph.nodes.push({ id, kind: "fn", fn: literal[0], value: literal[1] });
      return [id, 0];
    };
    const connect = (token, to, index) => {
      const [from, out] = resolve(token);
      graph.wires.push({ from, out, to, in: index });
    };
    task.sol.split(";").map((line) => line.trim()).filter(Boolean).forEach((line) => {
      if (line.startsWith("return ")) {
        splitArgs(line.slice(7)).forEach((token, index) => connect(token, `out:${task.outputs[index].name}`, 0));
        return;
      }
      const match = line.match(/^([\w, ]+?)\s*=\s*(\w+)\((.*)\)$/);
      if (!match || !F()[match[2]]) throw new Error(`Ungültige Zeile in «${task.title}»: ${line}`);
      const id = `n${graph.next++}`;
      graph.nodes.push({ id, kind: "fn", fn: match[2] });
      splitArgs(match[3]).forEach((token, index) => connect(token, id, index));
      match[1].split(",").forEach((name, out) => names.set(name.trim(), [id, out]));
    });
    return graph;
  }

  function solutionBlocks(task) {
    const counts = new Map();
    buildSolution(task).nodes.filter((node) => node.kind === "fn").forEach((node) => counts.set(node.fn, (counts.get(node.fn) || 0) + 1));
    return counts;
  }

  // Nur Grundfunktionen und selbst gebaute Module (nie das der aktuellen Aufgabe).
  function palette(app, index, locked = new Set()) {
    return [...app.blocks, ...Object.keys(app.unlock).filter((name) => !locked.has(name) && app.unlock[name] !== index)];
  }

  // Kurzes Beispiel zu einem Baustein, direkt aus seiner Funktion berechnet.
  function example(name) {
    const definition = F()[name];
    const [, ...args] = FlowLib.help[name];
    if (!args.length) return "";
    const result = definition.run(...structuredClone(args));
    const given = definition.inputs.map((pin, i) => `${pin.name}=${literal(args[i])}`).join(", ");
    const got = definition.outputs.length > 1 ? definition.outputs.map((pin, i) => `${pin.name}=${literal(result[i])}`).join(", ") : literal(result);
    return `${given} → ${got}`;
  }

  function literal(value) {
    if (typeof value === "boolean") return value ? "True" : "False";
    if (typeof value === "string") return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(literal).join(", ")}]`;
    if (value && typeof value === "object") return `{${Object.entries(value).map(([k, v]) => `"${k}": ${literal(v)}`).join(", ")}}`;
    return String(value ?? "–");
  }

  function toPython(task, graph) {
    const byId = new Map(graph.nodes.map((node) => [node.id, node]));
    const names = new Map();
    const lines = [];
    const visiting = new Set();
    let counter = 1;
    const ref = (nodeId, index) => {
      const wire = graph.wires.find((item) => item.to === nodeId && item.in === index);
      if (!wire) return "___";
      const node = byId.get(wire.from);
      if (node.kind === "input") return node.ref;
      if (node.fn === "zahl") return String(node.value).trim() || "___";
      if (node.fn === "text") return JSON.stringify(node.value);
      emit(node);
      return names.get(node.id)?.[wire.out] ?? "___";
    };
    function emit(node) {
      if (names.has(node.id) || visiting.has(node.id)) return;
      visiting.add(node.id);
      const definition = F()[node.fn];
      const args = definition.inputs.map((_, index) => ref(node.id, index));
      const outputs = definition.outputs.map(() => `v${counter++}`);
      names.set(node.id, outputs);
      lines.push(`    ${outputs.join(", ")} = ${definition.py(...args)}`);
    }
    const results = task.outputs.map((pin) => ref(`out:${pin.name}`, 0));
    return [`def ${task.fn}(${task.inputs.map((pin) => pin.name).join(", ")}):`, ...lines, `    return ${results.join(", ")}`].join("\n");
  }

  return { compatible, typeName, pins, createEvaluator, runTests, expected, same, emptyGraph, buildSolution, solutionBlocks, palette, example, literal, toPython };
})();
