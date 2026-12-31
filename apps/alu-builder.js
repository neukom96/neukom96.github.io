const gates = {
  AND: { label: "UND", arity: 2 },
  OR: { label: "ODER", arity: 2 },
  XOR: { label: "XOR", arity: 2 },
  NOT: { label: "NICHT", arity: 1 }
};

const challenges = [
  {
    title: "Halbaddierer",
    level: "Aufgabe 1 · Einstieg",
    description: "Addiere zwei Bits. Baue einen Ausgang für die Summe und einen für den Übertrag.",
    hint: "Tipp: Die Summe ist 1, wenn genau ein Eingang 1 ist. Ein Übertrag entsteht, wenn beide Eingänge 1 sind.",
    inputs: ["A", "B"],
    outputs: [
      { id: "S", label: "Summe S" },
      { id: "C", label: "Übertrag C" }
    ],
    moduleId: "HALF_ADDER",
    expected: ({ A, B }) => ({ S: A !== B, C: A && B })
  },
  {
    title: "Volladdierer",
    level: "Aufgabe 2 · Aufbau",
    description: "Baue einen Volladdierer aus zwei freigeschalteten Halbaddierer-Modulen und einem ODER-Gatter.",
    hint: "Tipp: Verbinde A und B mit dem ersten Halbaddierer. Dessen Summe und Cin gehen in den zweiten Halbaddierer. Verknüpfe die beiden Überträge mit ODER.",
    inputs: ["A", "B", "Cin"],
    outputs: [
      { id: "S", label: "Summe S" },
      { id: "Cout", label: "Übertrag Cout" }
    ],
    moduleId: "FULL_ADDER",
    expected: ({ A, B, Cin }) => {
      const total = Number(A) + Number(B) + Number(Cin);
      return { S: total % 2 === 1, Cout: total >= 2 };
    }
  },
  {
    title: "2-Bit-Ripple-Addierer",
    level: "Aufgabe 3 · Zusammensetzen",
    description: "Verbinde die Bausteine aus den vorherigen Aufgaben zu einem 2-Bit-Addierer. Der Übertrag der unteren Stelle wird zum Carry-in der oberen Stelle.",
    hint: "Tipp: Nutze einen Halbaddierer für A0 und B0. Verbinde dessen Übertrag mit dem Carry-in eines Volladdierer-Moduls für A1 und B1.",
    inputs: ["A0", "B0", "A1", "B1"],
    outputs: [
      { id: "S0", label: "Summe S0" },
      { id: "S1", label: "Summe S1" },
      { id: "Cout", label: "Übertrag Cout" }
    ],
    expected: ({ A0, B0, A1, B1 }) => {
      const total = Number(A0) + Number(B0) + 2 * Number(A1) + 2 * Number(B1);
      return { S0: total % 2 === 1, S1: Math.floor(total / 2) % 2 === 1, Cout: total >= 4 };
    }
  },
  {
    title: "1-Bit-ALU",
    level: "Aufgabe 4 · Knobelaufgabe",
    description: "Baue die Schaltungen für UND, ODER, XOR und Addition inklusive Übertrag. Nutze das Volladdierer-Modul aus der vorherigen Aufgabe.",
    hint: "Tipp: Das Volladdierer-Modul liefert Summe und Übertrag. Die übrigen Ergebnisse benötigen jeweils nur ein Gatter.",
    inputs: ["A", "B", "Cin"],
    outputs: [
      { id: "AND", label: "UND-Ergebnis" },
      { id: "OR", label: "ODER-Ergebnis" },
      { id: "XOR", label: "XOR-Ergebnis" },
      { id: "S", label: "Additionssumme S" },
      { id: "Cout", label: "Additionsübertrag Cout" }
    ],
    expected: ({ A, B, Cin }) => {
      const total = Number(A) + Number(B) + Number(Cin);
      return { AND: A && B, OR: A || B, XOR: A !== B, S: total % 2 === 1, Cout: total >= 2 };
    }
  },
  {
    title: "Halbsubtrahierer",
    level: "Aufgabe 5 · Subtraktion",
    description: "Berechne A − B als Differenzbit und Ausleihbit.",
    hint: "Die Differenz entspricht XOR. Ein Ausleihen ist nötig, wenn A = 0 und B = 1.",
    inputs: ["A", "B"],
    outputs: [{ id: "D", label: "Differenz D" }, { id: "Borrow", label: "Ausleihe" }],
    expected: ({ A, B }) => ({ D: A !== B, Borrow: !A && B })
  },
  {
    title: "2-Bit-Vergleich",
    level: "Aufgabe 6 · Knobelaufgabe",
    description: "Vergleiche A1A0 und B1B0. Gib aus, ob sie gleich sind und ob A grösser als B ist.",
    hint: "Vergleiche zuerst die höherwertigen Bits. Nur bei Gleichheit entscheiden die unteren Bits.",
    inputs: ["A1", "A0", "B1", "B0"],
    outputs: [{ id: "EQ", label: "A = B" }, { id: "GT", label: "A > B" }],
    expected: ({ A1, A0, B1, B0 }) => {
      const a = 2 * Number(A1) + Number(A0);
      const b = 2 * Number(B1) + Number(B0);
      return { EQ: a === b, GT: a > b };
    }
  },
  {
    title: "Multiplexer",
    level: "Aufgabe 7 · Knobelaufgabe",
    description: "Wähle mit SEL einen von zwei Eingängen: Bei 0 kommt A, bei 1 kommt B zum Ausgang.",
    hint: "Schalte die beiden Signalwege mit SEL und NICHT SEL frei und verbinde sie mit ODER.",
    inputs: ["A", "B", "SEL"],
    outputs: [{ id: "Y", label: "Ausgang Y" }],
    expected: ({ A, B, SEL }) => ({ Y: SEL ? B : A })
  },
  {
    title: "2-Bit-Addierer mit Carry-in",
    level: "Aufgabe 8 · Knobelaufgabe",
    description: "Addiere zwei 2-Bit-Zahlen und einen zusätzlichen Carry-in. Gib beide Summenbits und den Übertrag aus.",
    hint: "Verbinde zwei Volladdierer und leite den unteren Übertrag an den oberen Carry-in weiter.",
    inputs: ["A0", "B0", "A1", "B1", "Cin"],
    outputs: [{ id: "S0", label: "Summe S0" }, { id: "S1", label: "Summe S1" }, { id: "Cout", label: "Übertrag Cout" }],
    expected: ({ A0, B0, A1, B1, Cin }) => {
      const total = Number(A0) + Number(B0) + 2 * Number(A1) + 2 * Number(B1) + Number(Cin);
      return { S0: total % 2 === 1, S1: Math.floor(total / 2) % 2 === 1, Cout: total >= 4 };
    }
  }
];

const taskProgress = document.querySelector("#task-progress");
const taskProgressFill = document.querySelector("#task-progress-fill");
const challengeList = document.querySelector("#challenge-list");
const challengeTitle = document.querySelector("#challenge-title");
const challengeLevel = document.querySelector("#challenge-level");
const challengeDescription = document.querySelector("#challenge-description");
const challengeHint = document.querySelector("#challenge-hint");
const challengeStatus = document.querySelector("#challenge-status");
const componentPalette = document.querySelector("#component-palette");
const circuitCanvas = document.querySelector("#circuit-canvas");
const circuitNodes = document.querySelector("#circuit-nodes");
const circuitInputs = document.querySelector("#circuit-inputs");
const circuitOutputs = document.querySelector("#circuit-outputs");
const wireLayer = document.querySelector("#wire-layer");
const inputsContainer = document.querySelector("#alu-inputs");
const aluModeWrap = document.querySelector("#alu-mode-wrap");
const aluMode = document.querySelector("#alu-mode");
const aluOutput = document.querySelector("#alu-output");
const aluOutputLabel = document.querySelector("#alu-output-label");
const truthTable = document.querySelector("#truth-table");
const challengeFeedback = document.querySelector("#challenge-feedback");
const completed = new Set();
const moduleCatalog = new Map();
const circuitStates = challenges.map((challenge) => ({
  nodes: [
    ...challenge.inputs.map((input) => ({
      id: `in-${input}`,
      type: "INPUT",
      input,
      x: 0,
      y: 25
    })),
    ...challenge.outputs.map((output) => ({
      id: `out-${output.id}`,
      type: "OUTPUT",
      outputId: output.id,
      x: 0,
      y: 0
    }))
  ],
  wires: []
}));
const inputValues = Object.fromEntries(
  [...new Set(challenges.flatMap((challenge) => challenge.inputs))].map((input) => [input, false])
);
let activeChallenge = 0;
let nextNodeId = 0;
let dragState = null;
let pendingOutput = null;
let suppressOutputClick = null;

function currentState() {
  return circuitStates[activeChallenge];
}

function challengeLocked(index) {
  return index > 0 && !completed.has(index - 1);
}

function renderChallengeNavigation() {
  challengeList.replaceChildren();
  challenges.forEach((challenge, index) => {
    const button = createTaskTab({ topic: "alu", index, title: challenge.title, active: index === activeChallenge, locked: challengeLocked(index) });
    button.addEventListener("click", () => {
      selectChallenge(index);
      challengeList.children[index].focus();
    });
    challengeList.append(button);
  });
  taskProgress.textContent = `${completed.size} von ${challenges.length} Aufgaben gelöst`;
  document.querySelector("#alu-stars").textContent = `★ ${StarProgress.count("alu")} / ${challenges.length} Sterne · nur in diesem Tab. Schaltungen und Freischaltungen werden beim Neuladen zurückgesetzt.`;
  taskProgressFill.style.width = `${completed.size / challenges.length * 100}%`;
}

function selectChallenge(index) {
  activeChallenge = index;
  const challenge = challenges[index];
  const locked = challengeLocked(index);
  challengeTitle.textContent = challenge.title;
  challengeLevel.textContent = challenge.level;
  challengeDescription.textContent = challenge.description;
  challengeHint.textContent = challenge.hint;
  challengeStatus.textContent = locked ? "Gesperrt" : completed.has(index) ? "Gelöst" : "Noch offen";
  challengeStatus.classList.toggle("is-complete", completed.has(index));
  challengeFeedback.textContent = locked
    ? `Löse zuerst Aufgabe ${index}, um diese Aufgabe freizuschalten.`
    : completed.has(index)
    ? "Diese Schaltung ist korrekt. Du kannst sie weiter verändern und erneut testen."
    : "Ziehe Gatter und freigeschaltete Module zwischen die festen Ein- und Ausgänge.";
  document.querySelector("#check-circuit").disabled = locked;
  document.querySelector("#clear-circuit").disabled = locked;
  circuitCanvas.inert = locked;
  aluModeWrap.hidden = index !== 3;
  pendingOutput = null;
  renderChallengeNavigation();
  renderComponentPalette();
  renderCircuit();
  renderInputs();
  updateCircuit();
}

function paletteDefinitions() {
  const gateComponents = Object.entries(gates).map(([id, gate]) => ({
    value: `GATE:${id}`,
    label: gate.label,
    accessibleLabel: `${gate.label}-Gatter`,
    kind: "gate"
  }));
  const modules = Array.from(moduleCatalog, ([id, module]) => ({
    value: `MODULE:${id}`,
    label: module.label,
    accessibleLabel: module.label,
    kind: "module"
  }));
  return [...gateComponents, ...modules];
}

function renderComponentPalette() {
  componentPalette.replaceChildren();
  paletteDefinitions().forEach((component) => {
    const button = document.createElement("button");
    button.className = `palette-item ${component.kind}-item`;
    button.type = "button";
    button.disabled = challengeLocked(activeChallenge);
    button.dataset.componentType = component.value;
    button.setAttribute("aria-label", `Ziehe ${component.accessibleLabel} auf die Arbeitsfläche. Mit Enter hinzufügen.`);
    button.setAttribute("aria-keyshortcuts", "Enter Space");
    button.innerHTML = `<span class="palette-grip" aria-hidden="true">⠿</span><span>${component.label}</span>`;
    componentPalette.append(button);
  });
}

function renderCircuit() {
  const state = currentState();
  const width = circuitCanvas.clientWidth;
  const inputNodes = state.nodes.filter((node) => node.type === "INPUT");
  const outputNodes = state.nodes.filter((node) => node.type === "OUTPUT");
  const outputGap = 14;
  const outputWidth = Math.min(
    174,
    (width - 32 - outputGap * Math.max(outputNodes.length - 1, 0)) / outputNodes.length
  );
  const outputRowWidth = outputWidth * outputNodes.length + outputGap * (outputNodes.length - 1);
  const outputStart = (width - outputRowWidth) / 2;
  inputNodes.forEach((node, index) => {
    const gap = (width - 174 * inputNodes.length) / (inputNodes.length + 1);
    node.x = gap * (index + 1) + 174 * index;
    node.y = 25;
  });
  outputNodes.forEach((node, index) => {
    node.width = outputWidth;
    node.x = outputStart + (outputWidth + outputGap) * index;
    node.y = circuitCanvas.clientHeight - 120;
  });
  circuitNodes.replaceChildren();
  circuitInputs.replaceChildren();
  circuitOutputs.replaceChildren();
  circuitInputs.style.zIndex = "3";
  circuitOutputs.style.zIndex = "3";
  state.nodes.filter((node) => node.type === "GATE" || node.type === "MODULE").forEach((node) => circuitNodes.append(renderNode(node)));
  inputNodes.forEach((node) => circuitInputs.append(renderNode(node)));
  outputNodes.forEach((node) => circuitOutputs.append(renderNode(node)));
  renderWires();
}

function renderNode(node) {
  const element = document.createElement("article");
  element.className = `circuit-node node-${node.type.toLowerCase()}`;
  element.dataset.nodeId = node.id;
  if (node.type === "INPUT") element.dataset.input = node.input;
  element.style.left = `${node.x}px`;
  element.style.top = `${node.y}px`;
  if (node.type === "OUTPUT") element.style.width = `${node.width}px`;

  const header = document.createElement("header");
  header.className = "node-header";
  const title = document.createElement("strong");
  title.textContent = node.type === "INPUT"
    ? `Eingang ${node.input}`
    : node.type === "GATE"
      ? `${gates[node.gate].label}-Gatter`
      : node.type === "MODULE"
        ? moduleCatalog.get(node.moduleId).label
        : challenges[activeChallenge].outputs.find((output) => output.id === node.outputId).label;
  header.append(title);
  if (node.type === "GATE" || node.type === "MODULE") {
    const remove = document.createElement("button");
    remove.className = "remove-node";
    remove.type = "button";
    remove.dataset.removeNode = node.id;
    remove.setAttribute("aria-label", `${title.textContent} entfernen`);
    remove.textContent = "×";
    header.append(remove);
  }
  element.append(header);

  const body = document.createElement("div");
  body.className = "node-body";
  if (node.type === "INPUT") {
    const value = document.createElement("span");
    value.className = "source-value";
    value.textContent = inputValues[node.input] ? "1" : "0";
    body.append(value, createPort(node.id, "output"));
  } else if (node.type === "GATE") {
    const inputs = document.createElement("div");
    inputs.className = "gate-inputs";
    for (let index = 0; index < gates[node.gate].arity; index += 1) {
      const input = document.createElement("div");
      input.className = "gate-input";
      input.append(createPort(node.id, "input", index));
      inputs.append(input);
    }
    body.append(inputs, createPort(node.id, "output"));
  } else if (node.type === "MODULE") {
    const module = moduleCatalog.get(node.moduleId);
    const inputs = document.createElement("div");
    inputs.className = "module-inputs";
    module.inputs.forEach((input, index) => {
      const portGroup = document.createElement("div");
      portGroup.className = "module-input";
      portGroup.append(createPort(node.id, "input", index));
      const label = document.createElement("span");
      label.className = "module-pin-label";
      label.textContent = input;
      portGroup.append(label);
      inputs.append(portGroup);
    });
    const outputs = document.createElement("div");
    outputs.className = "module-outputs";
    module.outputs.forEach((output, index) => {
      const portGroup = document.createElement("div");
      portGroup.className = "module-output";
      portGroup.append(createPort(node.id, "output", undefined, index));
      const label = document.createElement("span");
      label.className = "module-pin-label";
      label.textContent = output.id;
      portGroup.append(label);
      outputs.append(portGroup);
    });
    body.append(inputs, outputs);
  } else {
    const input = document.createElement("div");
    input.className = "output-input";
    input.append(createPort(node.id, "input", 0));
    const value = document.createElement("span");
    value.className = "output-value";
    value.dataset.outputValue = node.outputId;
    value.textContent = "–";
    input.append(value);
    body.append(input);
  }
  element.append(body);
  return element;
}

function createPort(nodeId, direction, inputIndex, outputIndex = 0) {
  const port = document.createElement("button");
  port.className = `circuit-port ${direction}-port`;
  port.type = "button";
  port.dataset.nodeId = nodeId;
  if (direction === "output") {
    port.dataset.outputPort = "out";
    port.dataset.outputIndex = String(outputIndex);
    const moduleNode = currentState().nodes.find((node) => node.id === nodeId && node.type === "MODULE");
    const outputLabel = moduleNode
      ? moduleCatalog.get(moduleNode.moduleId).outputs[outputIndex].label
      : `Ausgang von ${nodeId}`;
    port.setAttribute("aria-label", `${outputLabel} verbinden`);
  } else {
    port.dataset.inputPort = String(inputIndex);
    const moduleNode = currentState().nodes.find((node) => node.id === nodeId && node.type === "MODULE");
    const inputLabel = moduleNode
      ? moduleCatalog.get(moduleNode.moduleId).inputs[inputIndex]
      : `Eingang ${inputIndex + 1} von ${nodeId}`;
    port.setAttribute("aria-label", `${inputLabel} verbinden`);
    const connected = currentState().wires.some((wire) => (
      wire.to.nodeId === nodeId && wire.to.inputIndex === inputIndex
    ));
    if (connected) port.classList.add("is-connected");
  }
  port.addEventListener("click", () => {
    if (direction === "output") {
      const outputIndex = Number(port.dataset.outputIndex || 0);
      if (suppressOutputClick?.nodeId === nodeId && suppressOutputClick.outputIndex === outputIndex) {
        suppressOutputClick = null;
        return;
      }
      pendingOutput = pendingOutput?.nodeId === nodeId && pendingOutput.outputIndex === outputIndex
        ? null
        : { nodeId, outputIndex };
      updatePortSelection();
      challengeFeedback.textContent = pendingOutput
        ? "Ausgang gewählt. Klicke jetzt auf einen freien Eingang, um zu verbinden."
        : "Auswahl aufgehoben.";
    } else if (pendingOutput) {
      connectNodes(pendingOutput.nodeId, nodeId, inputIndex, pendingOutput.outputIndex);
      pendingOutput = null;
      updatePortSelection();
    }
  });
  return port;
}

function updatePortSelection() {
  circuitCanvas.querySelectorAll("[data-output-port]").forEach((port) => {
    port.classList.toggle(
      "is-selected",
      port.dataset.nodeId === pendingOutput?.nodeId
        && Number(port.dataset.outputIndex || 0) === pendingOutput?.outputIndex
    );
  });
}

function renderInputs() {
  inputsContainer.replaceChildren();
  challenges[activeChallenge].inputs.forEach((input) => {
    const control = document.createElement("div");
    control.className = "bit-control";
    control.append(document.createTextNode(`Eingang ${input}`));
    const button = document.createElement("button");
    button.className = "bit-toggle";
    button.type = "button";
    button.setAttribute("role", "switch");
    button.setAttribute("aria-label", `Eingang ${input}`);
    button.setAttribute("aria-checked", String(inputValues[input]));
    button.textContent = inputValues[input] ? "1" : "0";
    button.addEventListener("click", () => {
      inputValues[input] = !inputValues[input];
      button.setAttribute("aria-checked", String(inputValues[input]));
      button.textContent = inputValues[input] ? "1" : "0";
      circuitInputs.querySelectorAll(".node-input").forEach((node) => {
        if (node.dataset.input === input) node.querySelector(".source-value").textContent = inputValues[input] ? "1" : "0";
      });
      updateCircuit();
    });
    control.append(button);
    inputsContainer.append(control);
  });
}

function evaluateNode(nodeId, values, outputIndex = 0, visiting = new Set(), graph = currentState()) {
  const node = graph.nodes.find((candidate) => candidate.id === nodeId);
  const visitKey = `${nodeId}:${outputIndex}`;
  if (!node || visiting.has(visitKey)) return undefined;
  if (node.type === "INPUT") return outputIndex === 0 ? values[node.input] : undefined;

  visiting.add(visitKey);
  if (node.type === "OUTPUT") {
    const wire = graph.wires.find((connection) => (
      connection.to.nodeId === nodeId && connection.to.inputIndex === 0
    ));
    const value = wire
      ? evaluateNode(wire.from.nodeId, values, wire.from.outputIndex || 0, visiting, graph)
      : undefined;
    visiting.delete(visitKey);
    return value;
  }

  if (node.type === "MODULE") {
    const module = moduleCatalog.get(node.moduleId);
    const moduleInputs = module.inputs.map((_, inputIndex) => {
      const wire = graph.wires.find((connection) => (
        connection.to.nodeId === nodeId && connection.to.inputIndex === inputIndex
      ));
      return wire
        ? evaluateNode(wire.from.nodeId, values, wire.from.outputIndex || 0, visiting, graph)
        : undefined;
    });
    if (moduleInputs.some((value) => value === undefined) || !module.outputs[outputIndex]) {
      visiting.delete(visitKey);
      return undefined;
    }
    const moduleValues = Object.fromEntries(module.inputs.map((input, index) => [input, moduleInputs[index]]));
    const outputNode = module.graph.nodes.find((candidate) => (
      candidate.type === "OUTPUT" && candidate.outputId === module.outputs[outputIndex].id
    ));
    const value = outputNode
      ? evaluateNode(outputNode.id, moduleValues, 0, new Set(), module.graph)
      : undefined;
    visiting.delete(visitKey);
    return value;
  }

  if (node.type !== "GATE" || outputIndex !== 0) {
    visiting.delete(visitKey);
    return undefined;
  }
  const gateInputs = Array.from({ length: gates[node.gate].arity }, (_, inputIndex) => {
    const wire = graph.wires.find((connection) => (
      connection.to.nodeId === nodeId && connection.to.inputIndex === inputIndex
    ));
    return wire ? evaluateNode(wire.from.nodeId, values, wire.from.outputIndex || 0, visiting, graph) : undefined;
  });
  visiting.delete(visitKey);
  if (gateInputs.some((value) => value === undefined)) return undefined;
  if (node.gate === "AND") return gateInputs.every(Boolean);
  if (node.gate === "OR") return gateInputs.some(Boolean);
  if (node.gate === "XOR") return gateInputs.filter(Boolean).length % 2 === 1;
  return !gateInputs[0];
}

function evaluateCircuit(values) {
  return Object.fromEntries(challenges[activeChallenge].outputs.map((output) => {
    const outputNode = currentState().nodes.find((node) => node.type === "OUTPUT" && node.outputId === output.id);
    const wire = currentState().wires.find((connection) => (
      connection.to.nodeId === outputNode?.id && connection.to.inputIndex === 0
    ));
    return [output.id, wire ? evaluateNode(wire.from.nodeId, values, wire.from.outputIndex || 0) : undefined];
  }));
}

function allInputCombinations() {
  const inputs = challenges[activeChallenge].inputs;
  return Array.from({ length: 2 ** inputs.length }, (_, combination) => (
    Object.fromEntries(inputs.map((input, bit) => [input, Boolean(combination & (1 << (inputs.length - bit - 1)))]))
  ));
}

function formatBit(value) {
  return value === undefined ? "–" : value ? "1" : "0";
}

function renderTruthTable() {
  const challenge = challenges[activeChallenge];
  const headings = [...challenge.inputs, ...challenge.outputs.flatMap((output) => [`${output.id} Soll`, `${output.id} Ist`])];
  const head = document.createElement("thead");
  const headingRow = document.createElement("tr");
  headings.forEach((heading) => {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = heading;
    headingRow.append(cell);
  });
  head.append(headingRow);

  const body = document.createElement("tbody");
  allInputCombinations().forEach((values) => {
    const expected = challenge.expected(values);
    const actual = evaluateCircuit(values);
    const row = document.createElement("tr");
    challenge.inputs.forEach((input) => {
      const cell = document.createElement("td");
      cell.textContent = values[input] ? "1" : "0";
      row.append(cell);
    });
    challenge.outputs.forEach((output) => {
      [expected[output.id], actual[output.id]].forEach((value, index) => {
        const cell = document.createElement("td");
        cell.textContent = formatBit(value);
        if (index === 1 && value !== undefined && value !== expected[output.id]) cell.className = "is-wrong";
        row.append(cell);
      });
    });
    body.append(row);
  });
  truthTable.replaceChildren(head, body);
}

function updateCircuit() {
  const challenge = challenges[activeChallenge];
  const result = evaluateCircuit(inputValues);
  let outputId = challenge.outputs[0].id;
  let label = challenge.outputs[0].label;
  let detail = "Verbinde die Bausteine vollständig, um die Ausgänge zu berechnen.";

  if (activeChallenge === 3) {
    const operation = aluMode.value;
    outputId = operation === "ADD" ? "S" : operation;
    label = operation === "ADD" ? "Summe S" : `${operation} Ergebnis`;
    detail = operation === "ADD"
      ? `Übertrag Cout: ${formatBit(result.Cout)}`
      : `Eingangswerte: A = ${formatBit(inputValues.A)}, B = ${formatBit(inputValues.B)}`;
  } else if (challenge.outputs.length > 1) {
    label = challenge.outputs.map((output) => `${output.id} = ${formatBit(result[output.id])}`).join(" · ");
    detail = "Vergleiche die Ist-Werte mit den Soll-Werten in der Tabelle.";
  }

  aluOutput.textContent = formatBit(result[outputId]);
  aluOutputLabel.replaceChildren(label);
  const detailLine = document.createElement("span");
  detailLine.textContent = detail;
  aluOutputLabel.append(detailLine);
  circuitCanvas.querySelectorAll("[data-output-value]").forEach((node) => {
    node.textContent = formatBit(result[node.dataset.outputValue]);
  });
  renderTruthTable();
}

function createNode(componentType, x, y) {
  if (challengeLocked(activeChallenge)) return;
  const [type, value] = componentType.split(":");
  if (type === "MODULE" && !moduleCatalog.has(value)) return;
  const node = {
    id: `node-${nextNodeId++}`,
    type,
    x: Math.max(12, Math.min(x, circuitCanvas.clientWidth - 195)),
    y: Math.max(110, Math.min(y, circuitCanvas.clientHeight - 240))
  };
  if (type === "GATE") node.gate = value;
  if (type === "MODULE") node.moduleId = value;
  currentState().nodes.push(node);
  renderCircuit();
  updateCircuit();
}

function removeNode(nodeId) {
  const state = currentState();
  const node = state.nodes.find((candidate) => candidate.id === nodeId);
  if (!node || (node.type !== "GATE" && node.type !== "MODULE")) return;
  state.nodes = state.nodes.filter((candidate) => candidate.id !== nodeId);
  state.wires = state.wires.filter((wire) => wire.from.nodeId !== nodeId && wire.to.nodeId !== nodeId);
  renderCircuit();
  updateCircuit();
}

function wouldCreateCycle(sourceId, targetId) {
  const visited = new Set();
  const hasPath = (nodeId) => {
    if (nodeId === sourceId) return true;
    if (visited.has(nodeId)) return false;
    visited.add(nodeId);
    return currentState().wires
      .filter((wire) => wire.from.nodeId === nodeId)
      .some((wire) => hasPath(wire.to.nodeId));
  };
  return hasPath(targetId);
}

function connectNodes(sourceId, targetId, inputIndex, outputIndex = 0) {
  if (challengeLocked(activeChallenge)) {
    challengeFeedback.textContent = `Löse zuerst Aufgabe ${activeChallenge}, um diese Aufgabe freizuschalten.`;
    return;
  }
  const source = currentState().nodes.find((node) => node.id === sourceId);
  const target = currentState().nodes.find((node) => node.id === targetId);
  if (!source || !target || source.type === "OUTPUT" || target.type === "INPUT" || sourceId === targetId) return;
  const arity = target.type === "OUTPUT"
    ? 1
    : target.type === "MODULE"
      ? moduleCatalog.get(target.moduleId).inputs.length
      : gates[target.gate].arity;
  const sourceOutputCount = source.type === "MODULE" ? moduleCatalog.get(source.moduleId).outputs.length : 1;
  if (inputIndex < 0 || inputIndex >= arity || outputIndex < 0 || outputIndex >= sourceOutputCount) return;
  if (wouldCreateCycle(sourceId, targetId)) {
    challengeFeedback.textContent = "Diese Verbindung würde einen Kreis erzeugen. Schaltungen müssen ohne Rückkopplung aufgebaut sein.";
    return;
  }

  const wire = currentState().wires.find((connection) => (
    connection.to.nodeId === targetId && connection.to.inputIndex === inputIndex
  ));
  if (wire) {
    wire.from.nodeId = sourceId;
    wire.from.outputIndex = outputIndex;
  } else {
    currentState().wires.push({
      id: `wire-${sourceId}-${targetId}-${inputIndex}`,
      from: { nodeId: sourceId, outputIndex },
      to: { nodeId: targetId, inputIndex }
    });
  }
  challengeFeedback.textContent = "Verbindung hergestellt. Baue die restlichen Anschlüsse und prüfe die Schaltung.";
  renderCircuit();
  updateCircuit();
}

function portPosition(nodeId, direction, inputIndex = 0, outputIndex = 0) {
  const node = circuitCanvas.querySelector(`[data-node-id="${nodeId}"]`);
  const port = direction === "output"
    ? node?.querySelector(`[data-output-port][data-output-index="${outputIndex}"]`)
    : node?.querySelector(`[data-input-port="${inputIndex}"]`);
  if (!port) return null;
  const portRect = port.getBoundingClientRect();
  const canvasRect = circuitCanvas.getBoundingClientRect();
  return {
    x: portRect.left + portRect.width / 2 - canvasRect.left,
    y: portRect.top + portRect.height / 2 - canvasRect.top
  };
}

function createWirePath(start, end, className) {
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  const verticalCurve = Math.max(36, Math.abs(end.y - start.y) * .45);
  path.setAttribute("d", `M ${start.x} ${start.y} C ${start.x} ${start.y + verticalCurve}, ${end.x} ${end.y - verticalCurve}, ${end.x} ${end.y}`);
  path.setAttribute("class", className);
  return path;
}

function renderWires() {
  wireLayer.setAttribute("width", String(circuitCanvas.clientWidth));
  wireLayer.setAttribute("height", String(circuitCanvas.clientHeight));
  wireLayer.setAttribute("viewBox", `0 0 ${circuitCanvas.clientWidth} ${circuitCanvas.clientHeight}`);
  wireLayer.replaceChildren();
  currentState().wires.forEach((wire) => {
    const start = portPosition(wire.from.nodeId, "output", 0, wire.from.outputIndex || 0);
    const end = portPosition(wire.to.nodeId, "input", wire.to.inputIndex);
    if (!start || !end) return;
    const path = createWirePath(start, end, "circuit-wire");
    path.dataset.wireId = wire.id;
    path.setAttribute("role", "button");
    path.setAttribute("aria-label", "Verbindung entfernen");
    path.setAttribute("tabindex", "0");
    path.addEventListener("click", () => removeWire(wire.id));
    path.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        removeWire(wire.id);
      }
    });
    wireLayer.append(path);
  });
}

function removeWire(wireId) {
  currentState().wires = currentState().wires.filter((wire) => wire.id !== wireId);
  renderCircuit();
  updateCircuit();
}

function showWirePreview(clientX, clientY) {
  wireLayer.querySelector(".wire-preview")?.remove();
  if (dragState?.kind !== "wire") return;
  const start = portPosition(dragState.sourceId, "output", 0, dragState.outputIndex);
  if (!start) return;
  const rect = circuitCanvas.getBoundingClientRect();
  const preview = createWirePath(start, { x: clientX - rect.left, y: clientY - rect.top }, "wire-preview");
  wireLayer.append(preview);
}

function showDragGhost(label, clientX, clientY) {
  let ghost = document.querySelector("#drag-ghost");
  if (!ghost) {
    ghost = document.createElement("div");
    ghost.id = "drag-ghost";
    ghost.className = "drag-ghost";
    document.body.append(ghost);
  }
  ghost.textContent = label;
  ghost.style.left = `${clientX + 12}px`;
  ghost.style.top = `${clientY + 12}px`;
  ghost.hidden = false;
}

function hideDragGhost() {
  const ghost = document.querySelector("#drag-ghost");
  if (ghost) ghost.hidden = true;
}

componentPalette.addEventListener("pointerdown", (event) => {
  const item = event.target.closest("[data-component-type]");
  if (!item || event.button !== 0) return;
  event.preventDefault();
  dragState = { kind: "place", componentType: item.dataset.componentType, label: item.innerText.trim() };
  showDragGhost(dragState.label, event.clientX, event.clientY);
});

componentPalette.addEventListener("keydown", (event) => {
  const item = event.target.closest("[data-component-type]");
  if (!item || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  const offset = currentState().nodes.filter((node) => node.type === "GATE" || node.type === "MODULE").length;
  createNode(item.dataset.componentType, 35 + (offset % 4) * 195, 145 + Math.floor(offset / 4) * 135);
});

circuitCanvas.addEventListener("pointerdown", (event) => {
  const outputPort = event.target.closest("[data-output-port]");
  if (outputPort && event.button === 0) {
    event.preventDefault();
    suppressOutputClick = null;
    dragState = {
      kind: "wire",
      sourceId: outputPort.dataset.nodeId,
      outputIndex: Number(outputPort.dataset.outputIndex || 0)
    };
    pendingOutput = null;
    showWirePreview(event.clientX, event.clientY);
  }
});

circuitNodes.addEventListener("pointerdown", (event) => {
  const header = event.target.closest(".node-header");
  if (!header || event.target.closest("button") || event.button !== 0) return;
  const nodeElement = header.closest("[data-node-id]");
  const node = currentState().nodes.find((candidate) => candidate.id === nodeElement.dataset.nodeId);
  if (!node || (node.type !== "GATE" && node.type !== "MODULE")) return;
  event.preventDefault();
  dragState = {
    kind: "move",
    nodeId: node.id,
    startX: event.clientX,
    startY: event.clientY,
    nodeX: node.x,
    nodeY: node.y
  };
});

circuitNodes.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-node]");
  if (removeButton) removeNode(removeButton.dataset.removeNode);
});

document.addEventListener("pointermove", (event) => {
  if (!dragState) return;
  if (dragState.kind === "place") {
    showDragGhost(dragState.label, event.clientX, event.clientY);
  } else if (dragState.kind === "wire") {
    showWirePreview(event.clientX, event.clientY);
  } else if (dragState.kind === "move") {
    const node = currentState().nodes.find((candidate) => candidate.id === dragState.nodeId);
    const element = circuitNodes.querySelector(`[data-node-id="${dragState.nodeId}"]`);
    if (!node || !element || (node.type !== "GATE" && node.type !== "MODULE")) return;
    node.x = Math.max(12, Math.min(dragState.nodeX + event.clientX - dragState.startX, circuitCanvas.clientWidth - 195));
    node.y = Math.max(110, Math.min(dragState.nodeY + event.clientY - dragState.startY, circuitCanvas.clientHeight - 240));
    element.style.left = `${node.x}px`;
    element.style.top = `${node.y}px`;
    renderWires();
  }
});

document.addEventListener("pointerup", (event) => {
  if (!dragState) return;
  if (dragState.kind === "place") {
    const rect = circuitCanvas.getBoundingClientRect();
    if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
      createNode(dragState.componentType, event.clientX - rect.left - 80, event.clientY - rect.top - 30);
    }
    hideDragGhost();
  } else if (dragState.kind === "wire") {
    const inputPort = event.target.closest("[data-input-port]");
    if (inputPort) {
      connectNodes(dragState.sourceId, inputPort.dataset.nodeId, Number(inputPort.dataset.inputPort), dragState.outputIndex);
      suppressOutputClick = { nodeId: dragState.sourceId, outputIndex: dragState.outputIndex };
    } else {
      pendingOutput = { nodeId: dragState.sourceId, outputIndex: dragState.outputIndex };
      challengeFeedback.textContent = "Ausgang gewählt. Ziehe die Verbindung zu einem freien Eingang oder klicke den Eingang an.";
      suppressOutputClick = { nodeId: dragState.sourceId, outputIndex: dragState.outputIndex };
    }
    wireLayer.querySelector(".wire-preview")?.remove();
  }
  dragState = null;
});

document.addEventListener("pointercancel", () => {
  dragState = null;
  hideDragGhost();
  wireLayer.querySelector(".wire-preview")?.remove();
});

document.querySelector("#clear-circuit").addEventListener("click", () => {
  const state = currentState();
  state.nodes = state.nodes.filter((node) => node.type !== "GATE" && node.type !== "MODULE");
  state.wires = [];
  pendingOutput = null;
  renderCircuit();
  updateCircuit();
  challengeFeedback.textContent = "Arbeitsfläche geleert. Ziehe neue Bausteine auf das Feld.";
});

function registerCompletedModule(challenge) {
  if (!challenge.moduleId) return null;
  const state = currentState();
  const module = {
    id: challenge.moduleId,
    label: `${challenge.title}-Modul`,
    inputs: [...challenge.inputs],
    outputs: challenge.outputs.map((output) => ({ ...output })),
    graph: {
      nodes: state.nodes.map((node) => ({ ...node })),
      wires: state.wires.map((wire) => ({
        ...wire,
        from: { ...wire.from },
        to: { ...wire.to }
      }))
    }
  };
  moduleCatalog.set(module.id, module);
  return module;
}

document.querySelector("#check-circuit").addEventListener("click", () => {
  const challenge = challenges[activeChallenge];
  const isCorrect = allInputCombinations().every((values) => {
    const expected = challenge.expected(values);
    const actual = evaluateCircuit(values);
    return challenge.outputs.every((output) => actual[output.id] === expected[output.id]);
  });

  if (isCorrect) {
    completed.add(activeChallenge);
    StarProgress.award("alu", activeChallenge);
    const module = registerCompletedModule(challenge);
    challengeFeedback.textContent = module
      ? `Geschafft! Das ${module.label} ist jetzt freigeschaltet und in weiteren Aufgaben verwendbar.`
      : "Geschafft! Deine Verbindungen liefern für alle Eingangskombinationen das richtige Ergebnis.";
    challengeStatus.textContent = "Gelöst";
    challengeStatus.classList.add("is-complete");
    renderChallengeNavigation();
    renderComponentPalette();
  } else {
    challengeFeedback.textContent = "Noch nicht ganz: Prüfe, ob alle Gatter-Eingänge verbunden sind und vergleiche die Ist-Werte mit den Soll-Werten.";
  }
});

aluMode.addEventListener("change", updateCircuit);
window.addEventListener("resize", renderCircuit);
selectChallenge(0);
