// Arbeitsfläche: feste Ein-/Ausgänge oben/unten, Bausteine ziehen, Anschlüsse verbinden.
const FlowEditor = (() => {
  const typeColor = { n: "#2f6fd0", b: "#9152c4", s: "#d0731a", l: "#0f9489", t: "#2f8a4e", a: "#67768c" };
  const SNAP = 34;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function button(className, text, label, action) {
    const node = el("button", className, text);
    node.type = "button";
    if (label) node.setAttribute("aria-label", label);
    if (action) node.addEventListener("click", action);
    return node;
  }
  const svg = (tag, attributes) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };
  const short = (value, max = 16) => {
    const text = FlowCore.literal(value);
    return text.length > max ? `${text.slice(0, max - 1)}…` : text;
  };

  function create(container, { onChange, onCase }) {
    let task, graph, blocks, caseIndex = 0;
    let width = 960, height = 600, scale = 1;
    let history = [], future = [];
    let pending = null;
    let drag = null;

    container.classList.add("fe");
    const toolbar = el("div", "fe-toolbar");
    const undoButton = button("fe-tool", "↶ Zurück", "Rückgängig", () => travel(history, future));
    const redoButton = button("fe-tool", "↷ Vor", "Wiederholen", () => travel(future, history));
    const tidyButton = button("fe-tool", "⌗ Aufräumen", "Bausteine automatisch anordnen", () => { remember(); autoLayout(true); changed(); });
    const clearButton = button("fe-tool", "🗑 Leeren", "Alle Bausteine und Verbindungen entfernen", () => {
      remember();
      graph = FlowCore.emptyGraph(task);
      changed();
      say("Arbeitsfläche geleert. Mit «Zurück» holst du alles wieder.");
    });
    const caseLabel = el("label", "fe-case");
    const caseSelect = el("select");
    caseSelect.addEventListener("change", () => setCase(Number(caseSelect.value), true));
    caseLabel.append("Werte von ", caseSelect);
    toolbar.append(undoButton, redoButton, tidyButton, clearButton, caseLabel);

    const palette = el("div", "fe-palette");
    palette.setAttribute("aria-label", "Bausteine");
    const viewport = el("div", "fe-viewport");
    const stage = el("div", "fe-stage");
    const wires = svg("svg", { class: "fe-wires" });
    const layer = el("div", "fe-layer");
    stage.append(wires, layer);
    viewport.append(stage);
    const status = el("p", "fe-status");
    status.setAttribute("role", "status");
    container.replaceChildren(toolbar, palette, viewport, status);

    function say(message, tone = "") {
      status.textContent = message;
      status.className = `fe-status ${tone}`;
    }

    function snapshot() { return JSON.stringify(graph); }
    function remember(state = snapshot()) {
      history.push(state);
      if (history.length > 100) history.shift();
      future = [];
    }
    function travel(from, to) {
      if (!from.length) return;
      to.push(snapshot());
      graph = JSON.parse(from.pop());
      changed();
    }
    function changed() {
      pending = null;
      render();
      onChange(graph);
    }

    const nodeById = (id) => graph.nodes.find((node) => node.id === id);
    const pinsOf = (node) => FlowCore.pins(task, node);

    function size(node) {
      if (node.kind !== "fn") {
        const count = node.kind === "input" ? task.inputs.length : task.outputs.length;
        return { w: Math.min(158, (width - 16) / count - 10), h: node.kind === "input" ? 74 : 82 };
      }
      const definition = FlowLib.F[node.fn];
      const ports = Math.max(definition.inputs.length, definition.outputs.length);
      const w = definition.param ? 112 : Math.max(146, ports * 66, definition.label.length * 8.4 + 44);
      return { w: Math.min(w, width - 16), h: definition.param ? 74 : 72 };
    }

    function position(node) {
      const { w, h } = size(node);
      if (node.kind !== "fn") {
        const list = node.kind === "input" ? task.inputs : task.outputs;
        const index = list.findIndex((pin) => pin.name === node.ref);
        return { x: (index + .5) * width / list.length - w / 2, y: node.kind === "input" ? 10 : height - h - 10, w, h };
      }
      return { x: Math.min(Math.max(node.x, 4), width - w - 4), y: Math.min(Math.max(node.y, 94), height - h - 110), w, h };
    }

    function portPoint(node, direction, index) {
      const { x, y, w, h } = position(node);
      const count = pinsOf(node)[direction === "in" ? "inputs" : "outputs"].length;
      return { x: x + w * (index + .5) / count, y: direction === "in" ? y : y + h };
    }

    const path = (a, b) => {
      const bend = Math.max(36, Math.abs(b.y - a.y) / 2);
      return `M ${a.x} ${a.y} C ${a.x} ${a.y + bend}, ${b.x} ${b.y - bend}, ${b.x} ${b.y}`;
    };

    function reaches(from, target) {
      return from === target || graph.wires.some((wire) => wire.to === from && reaches(wire.from, target));
    }

    // a und b: {id, direction, index}
    function problem(a, b) {
      if (a.direction === b.direction) return "Verbinde einen Ausgang (unten am Baustein) mit einem Eingang (oben).";
      const [from, to] = a.direction === "out" ? [a, b] : [b, a];
      if (reaches(from.id, to.id)) return "Das ergäbe einen Kreis – ein Baustein darf nicht von sich selbst abhängen.";
      const source = pinsOf(nodeById(from.id)).outputs[from.index];
      const target = pinsOf(nodeById(to.id)).inputs[to.index];
      if (!FlowCore.compatible(source.type, target.type)) {
        return `Passt nicht: «${source.name}» liefert ${FlowCore.typeName[source.type]}, «${target.name}» erwartet ${FlowCore.typeName[target.type]}.`;
      }
      return "";
    }

    function connect(a, b) {
      const message = problem(a, b);
      if (message) {
        say(message, "bad");
        return false;
      }
      const [from, to] = a.direction === "out" ? [a, b] : [b, a];
      graph.wires = graph.wires.filter((wire) => !(wire.to === to.id && wire.in === to.index));
      graph.wires.push({ from: from.id, out: from.index, to: to.id, in: to.index });
      say("Verbunden ✓", "good");
      return true;
    }

    function removeNode(id) {
      remember();
      graph.nodes = graph.nodes.filter((node) => node.id !== id);
      graph.wires = graph.wires.filter((wire) => wire.from !== id && wire.to !== id);
      changed();
      say("Baustein entfernt. «Zurück» macht es rückgängig.");
    }

    function freeSpot(w, h) {
      const boxes = graph.nodes.filter((node) => node.kind === "fn").map(position);
      const columns = [.5, .22, .78, .36, .64, .08, .92];
      for (let y = 124; y <= height - h - 120; y += 48) {
        for (const column of columns) {
          const x = Math.min(Math.max(column * width - w / 2, 8), width - w - 8);
          if (!boxes.some((box) => x < box.x + box.w + 12 && x + w + 12 > box.x && y < box.y + box.h + 26 && y + h + 26 > box.y)) return { x, y };
        }
      }
      const offset = (graph.next % 8) * 22;
      return { x: 40 + offset, y: 130 + offset };
    }

    function addNode(fn, point) {
      const definition = FlowLib.F[fn];
      remember();
      const node = { id: `n${graph.next++}`, kind: "fn", fn };
      if (definition.param) node.value = definition.initial;
      const { w, h } = size(node);
      const spot = point ? { x: point.x - w / 2, y: point.y - h / 2 } : freeSpot(w, h);
      node.x = Math.round(spot.x);
      node.y = Math.round(spot.y);
      graph.nodes.push(node);
      Object.assign(node, { x: position(node).x, y: position(node).y });
      changed();
      say(`«${definition.label}» hinzugefügt. Verbinde nun die farbigen Anschlüsse.`);
    }

    function depths() {
      const memo = new Map();
      const depth = (id) => {
        if (memo.has(id)) return memo.get(id);
        memo.set(id, 1);
        const sources = graph.wires.filter((wire) => wire.to === id && nodeById(wire.from)?.kind === "fn");
        const value = 1 + Math.max(0, ...sources.map((wire) => depth(wire.from)));
        memo.set(id, value);
        return value;
      };
      graph.nodes.filter((node) => node.kind === "fn").forEach((node) => depth(node.id));
      // Feste Werte direkt über ihren ersten Abnehmer rücken.
      graph.nodes.filter((node) => node.kind === "fn" && FlowLib.F[node.fn].param).forEach((node) => {
        const consumers = graph.wires.filter((wire) => wire.from === node.id && nodeById(wire.to).kind === "fn");
        if (consumers.length) memo.set(node.id, Math.max(1, Math.min(...consumers.map((wire) => memo.get(wire.to))) - 1));
      });
      return memo;
    }

    // Bausteine gleicher Tiefe bilden eine Reihe; zu breite Reihen werden aufgeteilt (feste Werte zuerst).
    function rowsOf(candidates) {
      const level = depths();
      const layers = [];
      candidates.forEach((node) => { (layers[level.get(node.id) - 1] ||= []).push(node); });
      return layers.flatMap((nodes) => {
        const isValue = (node) => Boolean(FlowLib.F[node.fn].param);
        const rows = [[]];
        let used = 0;
        [...nodes].sort((a, b) => isValue(b) - isValue(a)).forEach((node) => {
          const w = size(node).w + 8;
          if (used + w > width && used) {
            rows.push([]);
            used = 0;
          }
          rows.at(-1).push(node);
          used += w;
        });
        return rows;
      });
    }

    function autoLayout(all) {
      const layers = rowsOf(graph.nodes.filter((node) => node.kind === "fn" && (all || node.x === undefined)));
      const top = 118, bottom = height - 130;
      const step = layers.length > 1 ? Math.min(112, (bottom - top - 72) / (layers.length - 1)) : 0;
      const start = layers.length > 1 ? top + (bottom - top - 72 - step * (layers.length - 1)) / 2 : (top + bottom - 72) / 2;
      layers.forEach((nodes, row) => {
        const sourceX = (wire) => {
          const source = nodeById(wire.from);
          return source.kind === "input" || Number.isFinite(source.x) ? portPoint(source, "out", wire.out).x : width / 2;
        };
        const average = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : width / 2;
        const anchor = (node) => {
          if (FlowLib.F[node.fn].param) {
            // Neben die übrigen Quellen des Abnehmers, auf die Seite des belegten Anschlusses.
            const use = graph.wires.find((wire) => wire.from === node.id);
            if (!use) return width / 2;
            const others = graph.wires.filter((wire) => wire.to === use.to && wire.from !== node.id);
            return average(others.map(sourceX)) + (use.in - .5) * 120;
          }
          return average(graph.wires.filter((wire) => wire.to === node.id).map(sourceX));
        };
        const ordered = nodes.map((node) => [anchor(node), node]).sort((a, b) => a[0] - b[0]).map((item) => item[1]);
        const total = ordered.reduce((sum, node) => sum + size(node).w, 0);
        const gap = (width - total) / (ordered.length + 1);
        let x = Math.max(4, gap);
        ordered.forEach((node, index) => {
          node.x = Math.round(x);
          // Enge Reihen versetzen, damit sich Bausteine nicht verdecken.
          node.y = Math.round(start + row * step + (gap < 4 ? (index % 2) * 40 : 0));
          x += size(node).w + Math.max(4, gap);
        });
      });
    }

    function evaluator() {
      return FlowCore.createEvaluator(task, graph, task.tests[caseIndex]);
    }

    function render() {
      if (graph.nodes.some((node) => node.kind === "fn" && !Number.isFinite(node.x))) autoLayout(false);
      const focused = document.activeElement?.closest?.("[data-key]");
      const key = focused && container.contains(focused) ? focused.dataset.key : null;
      layer.replaceChildren(...graph.nodes.map(renderNode));
      paint();
      undoButton.disabled = !history.length;
      redoButton.disabled = !future.length;
      if (key) layer.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
    }

    function renderNode(node) {
      const box = position(node);
      const definition = node.kind === "fn" ? FlowLib.F[node.fn] : null;
      const card = el("div", `fe-node fe-${node.kind}`);
      card.dataset.id = node.id;
      Object.assign(card.style, { left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` });
      const pins = pinsOf(node);
      if (definition) {
        card.style.setProperty("--cat", FlowLib.cats[definition.cat].color);
        card.tabIndex = 0;
        card.dataset.key = `node:${node.id}`;
        card.setAttribute("aria-label", `Baustein ${definition.label}. Entf löscht ihn, Pfeiltasten verschieben ihn.`);
        const head = el("div", "fe-title", definition.label);
        head.title = FlowLib.help[node.fn][0];
        card.append(head);
        if (definition.param) {
          const input = el("input", "fe-value");
          input.value = node.value;
          input.setAttribute("aria-label", definition.param === "n" ? "Zahl" : "Text");
          if (definition.param === "n") input.inputMode = "decimal";
          else input.placeholder = "Text …";
          let before;
          input.addEventListener("focus", () => { before = snapshot(); });
          input.addEventListener("input", () => {
            node.value = input.value;
            paint();
            onChange(graph);
          });
          input.addEventListener("change", () => {
            if (before && before !== snapshot()) remember(before);
            before = snapshot();
            undoButton.disabled = !history.length;
          });
          card.append(input);
        }
        const remove = button("fe-remove", "×", `${definition.label} entfernen`, () => removeNode(node.id));
        card.append(remove);
      } else {
        const pin = node.kind === "input" ? pins.outputs[0] : pins.inputs[0];
        card.style.setProperty("--cat", typeColor[pin.type]);
        const head = el("div", "fe-title", pin.name);
        const kind = el("small", "", `${node.kind === "input" ? "Eingabe" : "Ausgabe"} · ${FlowCore.typeName[pin.type]}`);
        const value = el("div", "fe-io-value");
        card.append(...(node.kind === "input" ? [kind, head, value] : [head, value, kind]));
      }
      [["in", pins.inputs], ["out", pins.outputs]].forEach(([direction, list]) => {
        list.forEach((pin, index) => {
          const port = button(`fe-port fe-port-${direction}`, "", `${direction === "in" ? "Eingang" : "Ausgang"} ${pin.name} (${FlowCore.typeName[pin.type]})${definition ? ` von ${definition.label}` : ""}`);
          port.dataset.id = node.id;
          port.dataset.direction = direction;
          port.dataset.index = index;
          port.dataset.key = `${node.id}:${direction}:${index}`;
          port.style.left = `${(index + .5) / list.length * 100}%`;
          port.style.setProperty("--port", typeColor[pin.type]);
          port.title = `${pin.name}: ${FlowCore.typeName[pin.type]}`;
          port.addEventListener("click", (event) => {
            if (event.detail === 0) choose(endpoint(port));
          });
          card.append(port);
          if (definition && list.length > 1) {
            const label = el("span", `fe-pin-label fe-pin-${direction}`, pin.name);
            label.style.left = port.style.left;
            card.append(label);
          }
        });
      });
      return card;
    }

    // Verbindungen, Werte und Anschlusszustände aktualisieren, ohne Eingabefelder neu aufzubauen.
    function paint() {
      const run = evaluator();
      wires.replaceChildren();
      graph.wires.forEach((wire) => {
        const from = nodeById(wire.from), to = nodeById(wire.to);
        const d = path(portPoint(from, "out", wire.out), portPoint(to, "in", wire.in));
        const color = typeColor[pinsOf(from).outputs[wire.out].type];
        const group = svg("g", { class: "fe-wire" });
        const hit = svg("path", { d, class: "fe-wire-hit" });
        hit.append(svg("title", {}));
        hit.firstChild.textContent = "Klicken zum Trennen";
        hit.addEventListener("click", () => {
          remember();
          graph.wires = graph.wires.filter((item) => item !== wire);
          changed();
          say("Verbindung getrennt.");
        });
        group.append(svg("path", { d, class: "fe-wire-line", stroke: color }), hit);
        wires.append(group);
      });

      const want = FlowCore.expected(task, task.tests[caseIndex]);
      const results = run.outputs();
      layer.querySelectorAll(".fe-node").forEach((card) => {
        const node = nodeById(card.dataset.id);
        card.querySelectorAll(".fe-port").forEach((port) => {
          const index = Number(port.dataset.index);
          const used = graph.wires.some((wire) => port.dataset.direction === "in" ? wire.to === node.id && wire.in === index : wire.from === node.id && wire.out === index);
          port.classList.toggle("is-used", used);
          port.classList.toggle("is-pending", pending?.id === node.id && pending.direction === port.dataset.direction && pending.index === index);
        });
        if (node.kind === "input") {
          const raw = task.tests[caseIndex][node.ref];
          const chip = card.querySelector(".fe-io-value");
          chip.textContent = short(raw, Math.floor(size(node).w / 8.5));
          chip.title = FlowCore.literal(raw);
        } else if (node.kind === "output") {
          const index = task.outputs.findIndex((pin) => pin.name === node.ref);
          const result = results[index];
          const chip = card.querySelector(".fe-io-value");
          const ok = !result.error && FlowCore.same(result.value, want[index]);
          chip.textContent = result.error ? "?" : `${ok ? "✓" : "✗"} ${short(result.value, Math.floor(size(node).w / 9.5))}`;
          chip.title = result.error ? result.error : `Ergebnis ${FlowCore.literal(result.value)} · erwartet ${FlowCore.literal(want[index])}`;
          card.classList.toggle("is-ok", ok);
          card.classList.toggle("is-wrong", !ok && !result.error);
        } else {
          card.querySelectorAll(".fe-result, .fe-warning").forEach((item) => item.remove());
          const result = run.node(node.id);
          card.classList.toggle("has-error", Boolean(result.error) && result.error !== "Noch nicht verbunden");
          if (result.error) {
            if (result.error !== "Noch nicht verbunden") {
              const warning = el("span", "fe-warning", "!");
              warning.title = result.error;
              card.append(warning);
            }
          } else if (!FlowLib.F[node.fn].param) {
            result.values.forEach((value, index) => {
              const chip = el("span", "fe-result", short(value, 12));
              chip.title = FlowCore.literal(value);
              chip.style.left = `${(index + .5) / result.values.length * 100}%`;
              card.append(chip);
            });
          }
        }
      });
      markTargets(pending);
    }

    const endpoint = (port) => ({ id: port.dataset.id, direction: port.dataset.direction, index: Number(port.dataset.index) });

    function markTargets(from) {
      layer.querySelectorAll(".fe-port").forEach((port) => {
        const fits = Boolean(from) && !problem(from, endpoint(port));
        port.classList.toggle("is-target", fits);
      });
    }

    function choose(point) {
      if (pending && !(pending.id === point.id && pending.direction === point.direction && pending.index === point.index)) {
        if (pending.direction !== point.direction) {
          const before = snapshot();
          if (connect(pending, point)) {
            remember(before);
            changed();
          }
          return;
        }
        pending = point;
      } else pending = pending ? null : point;
      paint();
      say(pending ? "Anschluss gewählt – klicke jetzt auf einen leuchtenden Anschluss." : "");
    }

    const toStage = (event) => {
      const rect = stage.getBoundingClientRect();
      return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
    };

    function nearestTarget(from, point) {
      let best = null, distance = SNAP;
      let blocked = null;
      graph.nodes.forEach((node) => {
        const pins = pinsOf(node);
        const direction = from.direction === "out" ? "in" : "out";
        pins[direction === "in" ? "inputs" : "outputs"].forEach((_, index) => {
          const spot = portPoint(node, direction, index);
          const d = Math.hypot(spot.x - point.x, spot.y - point.y);
          const candidate = { id: node.id, direction, index };
          if (d < distance && !problem(from, candidate)) {
            best = candidate;
            distance = d;
          } else if (d < 18 && problem(from, candidate)) blocked = candidate;
        });
      });
      if (best) return { target: best };
      // Auf den Baustein fallen lassen: erster freier passender Anschluss.
      const node = [...graph.nodes].reverse().find((item) => {
        const box = position(item);
        return item.id !== from.id && point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
      });
      if (node) {
        const direction = from.direction === "out" ? "in" : "out";
        const list = pinsOf(node)[direction === "in" ? "inputs" : "outputs"];
        const candidates = list.map((_, index) => ({ id: node.id, direction, index }));
        const free = (c) => direction === "out" || !graph.wires.some((wire) => wire.to === c.id && wire.in === c.index);
        const target = candidates.find((c) => free(c) && !problem(from, c)) || candidates.find((c) => !problem(from, c));
        if (target) return { target };
        blocked ||= candidates[0];
      }
      return { blocked };
    }

    function previewWire(from, point) {
      wires.querySelector(".fe-preview")?.remove();
      const start = portPoint(nodeById(from.id), from.direction, from.index);
      wires.append(svg("path", { class: "fe-preview", d: from.direction === "out" ? path(start, point) : path(point, start) }));
    }

    layer.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      const port = event.target.closest(".fe-port");
      const card = event.target.closest(".fe-node");
      const client = { x: event.clientX, y: event.clientY };
      if (port) {
        event.preventDefault();
        const point = endpoint(port);
        const wire = point.direction === "in" && !pending && graph.wires.find((item) => item.to === point.id && item.in === point.index);
        drag = { type: "wire", from: point, clicked: point, wire, client, moved: false, before: snapshot() };
      } else if (card && !event.target.closest("input, .fe-remove")) {
        const node = nodeById(card.dataset.id);
        if (node.kind !== "fn") return;
        event.preventDefault();
        card.focus({ preventScroll: true });
        const start = toStage(event);
        const box = position(node);
        drag = { type: "node", node, card, dx: start.x - box.x, dy: start.y - box.y, client, moved: false, before: snapshot() };
      } else return;
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", cancel);
    });

    function move(event) {
      if (!drag) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.client.x, event.clientY - drag.client.y) < 5) return;
      const point = toStage(event);
      if (drag.type === "node") {
        drag.moved = true;
        drag.node.x = point.x - drag.dx;
        drag.node.y = point.y - drag.dy;
        const box = position(drag.node);
        Object.assign(drag.node, { x: Math.round(box.x), y: Math.round(box.y) });
        Object.assign(drag.card.style, { left: `${drag.node.x}px`, top: `${drag.node.y}px` });
        drag.card.classList.add("is-dragging");
        paint();
        return;
      }
      if (!drag.moved) {
        drag.moved = true;
        pending = null;
        if (drag.wire) {
          // Vom belegten Eingang wegziehen: Kabel lösen und am Ursprung weiterführen.
          graph.wires = graph.wires.filter((item) => item !== drag.wire);
          drag.from = { id: drag.wire.from, direction: "out", index: drag.wire.out };
        }
        paint();
        markTargets(drag.from);
      }
      const { target } = nearestTarget(drag.from, point);
      drag.target = target;
      layer.querySelectorAll(".fe-port.is-snap").forEach((item) => item.classList.remove("is-snap"));
      if (target) layer.querySelector(`[data-key="${CSS.escape(`${target.id}:${target.direction}:${target.index}`)}"]`)?.classList.add("is-snap");
      previewWire(drag.from, target ? portPoint(nodeById(target.id), target.direction, target.index) : point);
    }

    function stopListening() {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", cancel);
    }

    function cancel() {
      stopListening();
      if (drag) graph = JSON.parse(drag.before);
      drag = null;
      render();
    }

    function release(event) {
      stopListening();
      const done = drag;
      drag = null;
      if (!done) return;
      if (done.type === "node") {
        done.card.classList.remove("is-dragging");
        if (done.moved) {
          remember(done.before);
          changed();
        }
        return;
      }
      if (!done.moved) {
        choose(done.clicked);
        return;
      }
      const { target, blocked } = nearestTarget(done.from, toStage(event));
      if (target) connect(done.from, target);
      else if (blocked) say(problem(done.from, blocked), "bad");
      else if (done.wire) say("Verbindung getrennt.");
      else say("Lass das Kabel auf einem leuchtenden Anschluss oder Baustein los.");
      if (snapshot() !== done.before) {
        remember(done.before);
        changed();
      } else render();
    }

    stage.addEventListener("pointerdown", (event) => {
      if (!pending || event.target.closest(".fe-node")) return;
      pending = null;
      paint();
      say("");
    });

    layer.addEventListener("keydown", (event) => {
      if (event.target.matches("input")) return;
      const card = event.target.closest(".fe-fn");
      if (!card) return;
      const node = nodeById(card.dataset.id);
      if ((event.key === "Delete" || event.key === "Backspace") && event.target === card) {
        event.preventDefault();
        removeNode(node.id);
        return;
      }
      const moves = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (!moves[event.key] || event.target !== card) return;
      event.preventDefault();
      remember();
      const step = event.shiftKey ? 40 : 10;
      node.x += moves[event.key][0] * step;
      node.y += moves[event.key][1] * step;
      const box = position(node);
      Object.assign(node, { x: box.x, y: box.y });
      changed();
    });

    container.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        pending = null;
        paint();
        say("");
      }
      if (!(event.ctrlKey || event.metaKey) || event.target.matches("input")) return;
      const key = event.key.toLowerCase();
      if (key === "z" && !event.shiftKey) travel(history, future);
      else if (key === "y" || (key === "z" && event.shiftKey)) travel(future, history);
      else return;
      event.preventDefault();
    });

    function renderPalette() {
      const section = (title, names, compact) => {
        if (!names.length) return [];
        const group = el("div", compact ? "fe-group compact" : "fe-group");
        group.append(...names.map((name) => {
          const definition = FlowLib.F[name];
          const card = el("div", "fe-block");
          card.style.setProperty("--cat", FlowLib.cats[definition.cat].color);
          card.append(paletteChip(name));
          if (compact) card.title = FlowLib.help[name][0];
          else card.append(el("p", "", FlowLib.help[name][0]));
          const example = FlowCore.example(name);
          if (example) card.append(el("code", "", example));
          return card;
        }));
        return [el("h3", "fe-heading", title), group];
      };
      const built = blocks.filter((name) => FlowLib.F[name].cat === "module");
      palette.replaceChildren(
        ...section("Grundfunktionen", blocks.filter((name) => !built.includes(name))),
        ...section("Deine gebauten Funktionen", built, true)
      );
    }

    function paletteChip(name) {
      const definition = FlowLib.F[name];
      const chip = button("fe-chip", definition.label);
      chip.title = "Auf die Fläche ziehen oder anklicken";
      chip.addEventListener("click", (event) => {
        if (event.detail === 0) addNode(name);
      });
      chip.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        const start = { x: event.clientX, y: event.clientY };
        let ghost = null;
        const follow = (moveEvent) => {
          if (!ghost && Math.hypot(moveEvent.clientX - start.x, moveEvent.clientY - start.y) < 6) return;
          if (!ghost) {
            ghost = el("div", "fe-ghost", definition.label);
            ghost.style.background = FlowLib.cats[definition.cat].color;
            document.body.append(ghost);
          }
          ghost.style.left = `${moveEvent.clientX}px`;
          ghost.style.top = `${moveEvent.clientY}px`;
        };
        const finish = (endEvent) => {
          window.removeEventListener("pointermove", follow);
          window.removeEventListener("pointerup", finish);
          window.removeEventListener("pointercancel", finish);
          ghost?.remove();
          if (endEvent.type === "pointercancel") return;
          if (!ghost) {
            addNode(name);
            return;
          }
          const rect = viewport.getBoundingClientRect();
          if (endEvent.clientX >= rect.left && endEvent.clientX <= rect.right && endEvent.clientY >= rect.top && endEvent.clientY <= rect.bottom) addNode(name, toStage(endEvent));
        };
        window.addEventListener("pointermove", follow);
        window.addEventListener("pointerup", finish);
        window.addEventListener("pointercancel", finish);
      });
      return chip;
    }

    // Feste logische Breite: ein Graph sieht auf jedem Bildschirm gleich aus und wird nur skaliert.
    function fittingScale() {
      return Math.min(1.2, Math.max(.6, viewport.clientWidth / width));
    }

    function resize() {
      if (!task || !viewport.clientWidth) return;
      scale = fittingScale();
      Object.assign(stage.style, { width: `${width}px`, height: `${height}px`, transform: `scale(${scale})`, left: `${Math.max(0, (viewport.clientWidth - width * scale) / 2)}px` });
      viewport.style.height = `${height * scale}px`;
      wires.setAttribute("viewBox", `0 0 ${width} ${height}`);
      render();
    }
    let observed = 0;
    new ResizeObserver(() => {
      if (viewport.clientWidth && viewport.clientWidth !== observed) {
        observed = viewport.clientWidth;
        resize();
      }
    }).observe(viewport);

    function setCase(index, notify) {
      caseIndex = index;
      caseSelect.value = index;
      paint();
      if (notify) onCase(index);
    }

    return {
      load(nextTask, nextGraph, options) {
        task = nextTask;
        graph = nextGraph;
        blocks = options.blocks;
        caseIndex = 0;
        history = [];
        future = [];
        pending = null;
        const solution = FlowCore.buildSolution(task);
        const saved = graph;
        graph = solution;
        const rows = rowsOf(solution.nodes.filter((node) => node.kind === "fn")).length;
        graph = saved;
        height = Math.min(1200, Math.max(560, rows * 108 + 290));
        caseSelect.replaceChildren(...task.tests.map((input, index) => {
          const values = task.inputs.map((pin) => `${pin.name}=${short(input[pin.name], 14)}`).join(", ");
          const option = el("option", "", `Test ${index + 1}: ${values}`);
          option.value = index;
          return option;
        }));
        renderPalette();
        say("Ziehe Bausteine auf die Fläche (oder klicke sie an) und verbinde die farbigen Anschlüsse.");
        resize();
      },
      setCase: (index) => setCase(index, false),
      get graph() { return graph; },
      get caseIndex() { return caseIndex; }
    };
  }

  return { create, typeColor };
})();
