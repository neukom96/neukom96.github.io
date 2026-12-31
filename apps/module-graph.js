const graphFunctions = {
  subtract: { label: "Subtrahieren", inputs: ["1. Zahl (von)", "2. Zahl (abziehen)"], run: (a, b) => a - b },
  add: { label: "Addieren", inputs: ["1. Summand", "2. Summand"], run: (a, b) => a + b },
  multiply: { label: "Multiplizieren", inputs: ["1. Faktor", "2. Faktor"], run: (a, b) => a * b },
  double: { label: "Verdoppeln", inputs: ["Zahl"], run: (a) => 2 * a }
};

function createModuleGraph(onChange) {
  const canvas = document.querySelector("#graph-canvas");
  const nodeLayer = document.querySelector("#graph-nodes");
  const wireLayer = document.querySelector("#graph-wires");
  const palette = document.querySelector("#graph-palette");
  const instructions = document.querySelector("#graph-instructions");
  const states = new Map();
  let state;
  let task;
  let selectedOutput = null;
  let draggedType = null;

  function evaluate(input) {
    function evaluateNode(id, visiting) {
      if (id.startsWith("input-")) return { value: input[id.slice(6)] };
      if (visiting.has(id)) return { error: "Kreis in der Verbindung" };
      const node = state.nodes.find((item) => item.id === id);
      if (!node) return { error: "Feld noch leer" };
      const definition = graphFunctions[node.type];
      const next = new Set(visiting);
      next.add(id);
      const values = definition.inputs.map((_, index) => {
        const wire = state.wires.find((item) => item.to === id && item.input === index);
        return wire ? evaluateNode(wire.from, next) : { error: "Feld noch leer" };
      });
      const missing = values.find((result) => result.error);
      return missing || { value: definition.run(...values.map((result) => result.value)) };
    }

    const output = state.wires.find((wire) => wire.to === "output");
    return output ? evaluateNode(output.from, new Set()) : { error: "Feld noch leer" };
  }

  function drawWires() {
    const bounds = canvas.getBoundingClientRect();
    wireLayer.setAttribute("viewBox", `0 0 ${canvas.clientWidth} ${canvas.clientHeight}`);
    wireLayer.replaceChildren();
    state.wires.forEach((wire, index) => {
      const from = nodeLayer.querySelector(`[data-graph-from="${wire.from}"]`);
      const to = nodeLayer.querySelector(`[data-graph-to="${wire.to}"][data-graph-input="${wire.input}"]`);
      if (!from || !to) return;
      const start = from.getBoundingClientRect();
      const end = to.getBoundingClientRect();
      const x1 = start.left + start.width / 2 - bounds.left;
      const y1 = start.top + start.height / 2 - bounds.top;
      const x2 = end.left + end.width / 2 - bounds.left;
      const y2 = end.top + end.height / 2 - bounds.top;
      const curve = Math.max(30, Math.abs(y2 - y1) / 2);
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", `M ${x1} ${y1} C ${x1} ${y1 + curve}, ${x2} ${y2 - curve}, ${x2} ${y2}`);
      path.setAttribute("class", "graph-wire");
      path.setAttribute("role", "button");
      path.setAttribute("tabindex", "0");
      path.setAttribute("aria-label", `Verbindung ${index + 1} entfernen`);
      const remove = () => {
        state.wires.splice(index, 1);
        render();
        onChange();
      };
      path.addEventListener("click", remove);
      path.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          remove();
        }
      });
      wireLayer.append(path);
    });
  }

  function createsCycle(from, to) {
    const pending = [to];
    const visited = new Set();
    while (pending.length) {
      const current = pending.pop();
      if (current === from) return true;
      if (visited.has(current)) continue;
      visited.add(current);
      state.wires.filter((wire) => wire.from === current).forEach((wire) => pending.push(wire.to));
    }
    return false;
  }

  function outputPort(id) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "graph-port graph-output-port";
    button.dataset.graphFrom = id;
    button.textContent = "Ausgang ●";
    button.setAttribute("aria-label", `Ausgang von ${nodeName(id)} auswählen`);
    button.classList.toggle("is-selected", selectedOutput === id);
    button.addEventListener("click", () => {
      selectedOutput = selectedOutput === id ? null : id;
      nodeLayer.querySelectorAll("[data-graph-from]").forEach((port) => {
        port.classList.toggle("is-selected", port.dataset.graphFrom === selectedOutput);
      });
      instructions.textContent = selectedOutput
        ? `Ausgang von ${nodeName(id)} gewählt. Wähle den passenden Eingang.`
        : "Wähle einen Ausgang und danach den passenden Eingang.";
    });
    return button;
  }

  function nodeName(id) {
    if (id.startsWith("input-")) return `Eingabe ${id.slice(6)}`;
    if (id === "output") return "Ausgabe";
    const node = state.nodes.find((item) => item.id === id);
    return node ? graphFunctions[node.type].label : id;
  }

  function inputPort(id, index, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "graph-port";
    button.dataset.graphTo = id;
    button.dataset.graphInput = String(index);
    button.textContent = `● ${label}`;
    button.setAttribute("aria-label", `${label} von ${nodeName(id)} verbinden`);
    button.classList.toggle("is-connected", state.wires.some((wire) => wire.to === id && wire.input === index));
    button.addEventListener("click", () => {
      if (!selectedOutput) {
        instructions.textContent = "Wähle zuerst einen Ausgang.";
        return;
      }
      if (createsCycle(selectedOutput, id)) {
        instructions.textContent = "Diese Verbindung würde einen Kreis erzeugen.";
        return;
      }
      state.wires = state.wires.filter((wire) => wire.to !== id || wire.input !== index);
      state.wires.push({ from: selectedOutput, to: id, input: index });
      selectedOutput = null;
      instructions.textContent = "Verbindung erstellt. Ein Ausgang darf mehrfach verbunden werden. Klicke eine Linie an, um sie zu entfernen.";
      render();
      onChange();
      nodeLayer.querySelector(`[data-graph-to="${id}"][data-graph-input="${index}"]`)?.focus();
    });
    return button;
  }

  function createBox(id, title, x, y, kind) {
    const box = document.createElement("article");
    box.className = `graph-node ${kind}`;
    box.dataset.graphNode = id;
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
    const header = document.createElement("div");
    header.className = "graph-node-header";
    const name = document.createElement("strong");
    name.textContent = title;
    header.append(name);
    box.append(header);
    return { box, header };
  }

  function addMoveHandler(header, box, node) {
    header.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button")) return;
      event.preventDefault();
      const startX = event.clientX;
      const startY = event.clientY;
      const originX = node.x;
      const originY = node.y;
      header.setPointerCapture(event.pointerId);
      const move = (moveEvent) => {
        node.x = Math.max(0, Math.min(554, originX + moveEvent.clientX - startX));
        node.y = Math.max(125, Math.min(430, originY + moveEvent.clientY - startY));
        box.style.left = `${node.x}px`;
        box.style.top = `${node.y}px`;
        drawWires();
      };
      const stop = () => {
        header.removeEventListener("pointermove", move);
        header.removeEventListener("pointerup", stop);
        header.removeEventListener("pointercancel", stop);
      };
      header.addEventListener("pointermove", move);
      header.addEventListener("pointerup", stop);
      header.addEventListener("pointercancel", stop);
    });
  }

  function render() {
    nodeLayer.replaceChildren();
    task.graph.inputs.forEach((id, index) => {
      const source = createBox(`input-${id}`, `Eingabe ${id}`, 35 + index * 240, 15, "is-input");
      const value = document.createElement("span");
      value.className = "graph-value";
      value.textContent = `Beispiel: ${task.tests[0].input[id]}`;
      source.box.append(value, outputPort(`input-${id}`));
      nodeLayer.append(source.box);
    });
    state.nodes.forEach((node) => {
      const definition = graphFunctions[node.type];
      const { box, header } = createBox(node.id, definition.label, node.x, node.y, "is-function");
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "graph-remove";
      remove.textContent = "×";
      remove.setAttribute("aria-label", `${definition.label} entfernen`);
      remove.addEventListener("click", () => {
        state.nodes = state.nodes.filter((item) => item.id !== node.id);
        state.wires = state.wires.filter((wire) => wire.from !== node.id && wire.to !== node.id);
        if (selectedOutput === node.id) selectedOutput = null;
        render();
        onChange();
      });
      header.append(remove);
      addMoveHandler(header, box, node);
      const inputs = document.createElement("div");
      inputs.className = "graph-inputs";
      definition.inputs.forEach((label, index) => inputs.append(inputPort(node.id, index, label)));
      box.append(inputs, outputPort(node.id));
      nodeLayer.append(box);
    });
    const target = createBox("output", "Ausgabe", 277, 545, "is-output");
    target.box.append(inputPort("output", 0, "Ergebnis"));
    const result = evaluate(task.tests[0].input);
    const value = document.createElement("span");
    value.className = "graph-value";
    value.textContent = `Beispiel: ${result.error ? "–" : result.value}`;
    target.box.append(value);
    nodeLayer.append(target.box);
    drawWires();
  }

  function addNode(type, x, y) {
    if (!Object.prototype.hasOwnProperty.call(graphFunctions, type)) {
      instructions.textContent = "Unbekannte Funktion.";
      return;
    }
    const count = state.nodes.length;
    state.nodes.push({
      id: `function-${state.nextId++}`,
      type,
      x: Math.max(0, Math.min(554, x ?? 35 + count % 3 * 190)),
      y: Math.max(125, Math.min(430, y ?? 140 + Math.floor(count / 3) * 145))
    });
    render();
    onChange();
  }

  Object.entries(graphFunctions).forEach(([type, definition]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "module-choice";
    button.draggable = true;
    button.dataset.graphFunction = type;
    const name = document.createElement("strong");
    name.textContent = definition.label;
    const detail = document.createElement("small");
    detail.textContent = `${definition.inputs.length} ${definition.inputs.length === 1 ? "Eingang" : "Eingänge"}`;
    button.append(name, detail);
    button.addEventListener("click", () => addNode(type));
    button.addEventListener("dragstart", (event) => {
      draggedType = type;
      event.dataTransfer.setData("text/plain", type);
      event.dataTransfer.effectAllowed = "copy";
    });
    button.addEventListener("dragend", () => { draggedType = null; });
    palette.append(button);
  });
  canvas.addEventListener("dragover", (event) => {
    if (draggedType) event.preventDefault();
  });
  canvas.addEventListener("drop", (event) => {
    event.preventDefault();
    const bounds = canvas.getBoundingClientRect();
    const type = event.dataTransfer.getData("text/plain");
    draggedType = null;
    addNode(type, event.clientX - bounds.left - 83, event.clientY - bounds.top - 20);
  });
  document.querySelector("#clear-graph").addEventListener("click", () => {
    state.nodes = [];
    state.wires = [];
    selectedOutput = null;
    render();
    onChange();
  });
  window.addEventListener("resize", () => {
    if (state && !document.querySelector("#graph-layout").hidden) drawWires();
  });

  return {
    activate(index, nextTask) {
      if (!states.has(index)) states.set(index, { nodes: [], wires: [], nextId: 0 });
      state = states.get(index);
      task = nextTask;
      selectedOutput = null;
      instructions.textContent = "Wähle einen Ausgang und danach den passenden Eingang. Ein Ausgang darf mehrfach verbunden werden. Klicke eine Linie an, um sie zu entfernen.";
      render();
    },
    evaluate
  };
}
