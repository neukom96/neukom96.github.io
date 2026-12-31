const canvas = document.querySelector("#crypto-canvas");
const nodeLayer = document.querySelector("#crypto-nodes");
const wireLayer = document.querySelector("#crypto-wires");
const plaintextInput = document.querySelector("#plaintext");
const resultOutput = document.querySelector("#crypto-result");
const numberOutput = document.querySelector("#crypto-number-result");
const feedback = document.querySelector("#crypto-feedback");
const feedbackText = feedback.querySelector("span:last-child");
const trace = document.querySelector("#crypto-trace");
const testCasesBody = document.querySelector("#crypto-test-cases");
const testSummary = document.querySelector("#test-summary");
const testsPanel = document.querySelector(".crypto-tests");
const connections = [];
const modules = [];
const cryptoTasks = [
  { title: "Buchstaben als Zahlen", description: "Verbinde die Eingabe mit Buchstabe → Zahl und gib die Zahlen aus.", path: ["encode"], shifts: [], expected: ["0 1 2", "23 24 25", "7 0 11 11 14", "7 8 !"] },
  { title: "Zahlen verschieben", description: "Wandle Buchstaben in Zahlen um und addiere 3 modulo 26. Gib die Zahlen aus.", path: ["encode", "shift"], shifts: [3], expected: ["3 4 5", "0 1 2", "10 3 14 14 17", "10 11 !"] },
  { title: "Zurück zu Buchstaben", description: "Wandle Buchstaben in Zahlen und ohne Verschiebung wieder zurück.", path: ["encode", "decode"], shifts: [], expected: ["ABC", "XYZ", "HALLO", "HI!"] },
  { title: "Verschiebung +1", description: "Baue eine Chiffre mit Verschiebung +1.", path: ["encode", "shift", "decode"], shifts: [1], expected: ["BCD", "YZA", "IBMMP", "IJ!"] },
  { title: "Verschiebung +3", description: "Baue eine Chiffre mit Verschiebung +3.", path: ["encode", "shift", "decode"], shifts: [3], expected: ["DEF", "ABC", "KDOOR", "KL!"] },
  { title: "Rückwärts verschieben", description: "Verschiebe die Buchstaben mit der bekannten Konstante −1.", path: ["encode", "shift", "decode"], shifts: [-1], expected: ["ZAB", "WXY", "GZKKN", "GH!"] },
  { title: "Knobelaufgabe: halbes Alphabet", description: "Verschiebe jeden Buchstaben um 13 Positionen.", path: ["encode", "shift", "decode"], shifts: [13], expected: ["NOP", "KLM", "UNYYB", "UV!"] },
  { title: "Knobelaufgabe: zwei Schritte", description: "Verschiebe zuerst um +5 und anschliessend um +8. Nutze dafür zwei verbundene Verschiebungsmodule.", path: ["encode", "shift", "shift", "decode"], shifts: [5, 8], expected: ["NOP", "KLM", "UNYYB", "UV!"] }
];
const cryptoInputs = ["ABC", "XYZ", "HALLO", "HI!"];
let cryptoTaskIndex = 0;
let nextId = 1;
let selectedOutput = null;
let dragType = null;
let dragNode = null;
let pointerOffset = { x: 0, y: 0 };

const moduleInfo = {
  encode: {
    title: "Buchstabe → Zahl",
    description: "A = 0, B = 1, …, Z = 25",
    inputType: "letters",
    outputType: "numbers"
  },
  shift: {
    title: "Konstante addieren",
    description: "Verschieben mit Restklasse modulo 26",
    inputType: "numbers",
    outputType: "numbers"
  },
  decode: {
    title: "Zahl → Buchstabe",
    description: "0 = A, 1 = B, …, 25 = Z",
    inputType: "numbers",
    outputType: "letters"
  }
};

function createModule(type, x, y, shift = 3) {
  if (!moduleInfo[type]) return;
  const bounds = canvas.getBoundingClientRect();
  const id = `module-${nextId++}`;
  modules.push({
    id,
    type,
    x: Math.max(125, Math.min(bounds.width - 125, x)),
    y: Math.max(145, y),
    shift
  });
  updateCanvasSize();
  renderTopology();
  updatePipeline();
}

function updateCanvasSize() {
  const modulesBottom = modules.reduce((bottom, module) => Math.max(bottom, module.y + 112), 0);
  const height = Math.max(720, modulesBottom + 120);
  canvas.style.height = `${height}px`;
  document.querySelector("#crypto-output").style.top = `${height - 95}px`;
}

function makeNode(module) {
  const info = moduleInfo[module.type];
  const node = document.createElement("article");
  node.className = "crypto-module-node";
  node.dataset.nodeId = module.id;
  node.style.left = `${module.x}px`;
  node.style.top = `${module.y}px`;
  node.setAttribute("aria-label", info.title);

  const header = document.createElement("div");
  header.className = "crypto-node-header";
  header.innerHTML = `<span class="crypto-node-title">${info.title}</span>`;
  const tools = document.createElement("div");
  tools.className = "crypto-node-tools";
  const number = document.createElement("span");
  number.className = "crypto-node-number";
  number.textContent = `#${modules.indexOf(module) + 1}`;
  const remove = document.createElement("button");
  remove.className = "crypto-remove-node";
  remove.type = "button";
  remove.dataset.removeNode = module.id;
  remove.setAttribute("aria-label", `${info.title} entfernen`);
  remove.textContent = "×";
  tools.append(number, remove);
  header.append(tools);

  const body = document.createElement("div");
  body.className = "crypto-node-body";
  const description = document.createElement("p");
  description.className = "crypto-node-description";
  description.textContent = info.description;
  body.append(description);

  if (module.type === "shift") {
    const setting = document.createElement("label");
    setting.className = "crypto-node-setting";
    setting.append("Konstante");
    const input = document.createElement("input");
    input.className = "crypto-shift-value";
    input.type = "number";
    input.min = "-25";
    input.max = "25";
    input.step = "1";
    input.value = module.shift === null ? "" : String(module.shift);
    input.setAttribute("aria-label", "Konstante für die Verschiebung");
    input.dataset.shiftNode = module.id;
    setting.append(input, document.createTextNode(" (mod 26)"));
    body.append(setting);
  } else {
    const value = document.createElement("p");
    value.className = "crypto-node-result";
    value.dataset.nodeResult = module.id;
    value.textContent = "—";
    body.append(value);
  }
  const error = document.createElement("p");
  error.className = "crypto-node-error";
  error.dataset.nodeError = module.id;
  body.append(error);

  const inputPort = document.createElement("button");
  inputPort.className = "crypto-port crypto-input-port";
  inputPort.type = "button";
  inputPort.dataset.nodeId = module.id;
  inputPort.dataset.port = "input";
  inputPort.setAttribute("aria-label", `Eingang von ${info.title} auswählen`);
  const outputPort = document.createElement("button");
  outputPort.className = "crypto-port crypto-output-port";
  outputPort.type = "button";
  outputPort.dataset.nodeId = module.id;
  outputPort.dataset.port = "output";
  outputPort.setAttribute("aria-label", `Ausgang von ${info.title} auswählen`);
  node.append(header, body, inputPort, outputPort);
  return node;
}

function renderTopology() {
  nodeLayer.replaceChildren(...modules.map(makeNode));
  selectedOutput = null;
  updateSelectedPort();
  renderWires();
}

function portCenter(nodeId, port) {
  const element = canvas.querySelector(`[data-node-id="${nodeId}"][data-port="${port}"]`);
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  const canvasRect = canvas.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2 - canvasRect.left,
    y: rect.top + rect.height / 2 - canvasRect.top
  };
}

function renderWires() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  wireLayer.setAttribute("viewBox", `0 0 ${width} ${height}`);
  wireLayer.replaceChildren();
  connections.forEach((connection, index) => {
    const start = portCenter(connection.from, "output");
    const end = portCenter(connection.to, "input");
    if (!start || !end) return;
    const curve = Math.max(25, Math.abs(end.y - start.y) * 0.45);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.classList.add("crypto-wire");
    path.setAttribute("d", `M ${start.x} ${start.y} C ${start.x} ${start.y + curve}, ${end.x} ${end.y - curve}, ${end.x} ${end.y}`);
    path.dataset.connectionIndex = String(index);
    path.setAttribute("aria-label", "Verbindung entfernen");
    wireLayer.append(path);
  });
}

function updateSelectedPort() {
  canvas.querySelectorAll(".crypto-port").forEach((port) => {
    port.classList.toggle("is-selected", port.dataset.nodeId === selectedOutput && port.dataset.port === "output");
  });
}

function isCycle(from, to) {
  let current = to;
  const visited = new Set();
  while (current !== "output" && !visited.has(current)) {
    if (current === from) return true;
    visited.add(current);
    current = connections.find((connection) => connection.from === current)?.to;
    if (!current) return false;
  }
  return current === from;
}

function connectNodes(from, to) {
  if (!from || from === "output" || from === to || isCycle(from, to)) {
    setFeedback("Diese Verbindung würde keinen gültigen Signalfluss ergeben.", "error");
    return;
  }
  for (let index = connections.length - 1; index >= 0; index -= 1) {
    if (connections[index].from === from || connections[index].to === to) connections.splice(index, 1);
  }
  connections.push({ from, to });
  renderWires();
  updatePipeline();
}

function encodeLetters(tokens) {
  return tokens.map((token) => {
    if (token.kind !== "letter") return token;
    return { kind: "number", value: token.value.charCodeAt(0) - 65 };
  });
}

function decodeNumbers(tokens) {
  return tokens.map((token) => {
    if (token.kind !== "number") return token;
    const normalized = ((token.value % 26) + 26) % 26;
    return { kind: "letter", value: String.fromCharCode(65 + normalized) };
  });
}

function formatTokens(tokens) {
  if (tokens.every((token) => token.kind === "letter" || token.kind === "literal")) {
    return tokens.map((token) => token.value).join("");
  }
  return tokens.map((token) => token.kind === "number" ? String(token.value) : token.value).join(" ");
}

function inputTokens(text) {
  return Array.from(text.toUpperCase(), (character) => {
    if (/^[A-Z]$/.test(character)) return { kind: "letter", value: character };
    return { kind: "literal", value: character };
  });
}

function processModule(module, tokens) {
  if (module.type === "encode") return encodeLetters(tokens);
  if (module.type === "shift") {
    if (!Number.isInteger(module.shift) || module.shift < -25 || module.shift > 25) {
      throw new Error("Gib eine ganze Konstante von −25 bis 25 ein.");
    }
    return tokens.map((token) => token.kind === "number"
      ? { kind: "number", value: ((token.value + module.shift) % 26 + 26) % 26 }
      : token);
  }
  return decodeNumbers(tokens);
}

function evaluate(text) {
  const byId = new Map(modules.map((module) => [module.id, module]));
  const resultById = new Map();
  const errors = new Map();
  const path = [];
  let current = "input";
  let tokens = inputTokens(text);
  let valueType = "letters";
  const visited = new Set();
  while (current !== "output") {
    const next = connections.find((connection) => connection.from === current)?.to;
    if (!next || visited.has(next)) return { complete: false, tokens: null, errors, resultById, path };
    visited.add(next);
    if (next === "output") {
      if (path.length === 0) return { complete: false, tokens: null, errors, resultById, path };
      return { complete: true, tokens, outputType: valueType, errors, resultById, path };
    }
    const module = byId.get(next);
    if (!module) return { complete: false, tokens: null, errors, resultById, path };
    try {
      if (moduleInfo[module.type].inputType !== valueType) {
        throw new Error(`Eingang erwartet ${moduleInfo[module.type].inputType === "letters" ? "Buchstaben" : "Zahlen"}.`);
      }
      tokens = processModule(module, tokens);
      valueType = moduleInfo[module.type].outputType;
      resultById.set(module.id, tokens);
      path.push(module.id);
      current = next;
    } catch (error) {
      errors.set(module.id, error.message);
      return { complete: false, tokens: null, errors, resultById, path };
    }
  }
  return { complete: false, tokens: null, errors, resultById, path };
}

function toDisplay(tokens, outputType) {
  const letters = outputType === "letters";
  return {
    primary: letters
      ? tokens.map((token) => token.value).join("")
      : tokens.map((token) => token.kind === "number" ? String(token.value) : token.value).join(" "),
    numbers: letters
      ? ""
      : `Zahlenfolge: ${tokens.map((token) => token.kind === "number" ? token.value : "·").join(" ")}`
  };
}

function renderTrace(text) {
  trace.replaceChildren();
  const evaluation = evaluate(text);
  if (!evaluation.complete) return evaluation;
  evaluation.path.forEach((id) => {
    const module = modules.find((item) => item.id === id);
    const tokens = evaluation.resultById.get(id);
    if (!tokens) return;
    const row = document.createElement("div");
    row.className = "crypto-trace-step";
    const label = document.createElement("span");
    label.textContent = module.type === "shift"
      ? `${moduleInfo[module.type].title} (${module.shift >= 0 ? "+" : ""}${module.shift})`
      : moduleInfo[module.type].title;
    const value = document.createElement("strong");
    value.textContent = formatTokens(tokens);
    row.append(label, value);
    trace.append(row);
  });
  return evaluation;
}

function setFeedback(message, type = "") {
  feedback.classList.toggle("is-error", type === "error");
  feedback.classList.toggle("is-success", type === "success");
  feedbackText.textContent = message;
}

function updateTestCases() {
  const task = cryptoTasks[cryptoTaskIndex];
  let passed = 0;
  testCasesBody.replaceChildren();
  cryptoInputs.forEach((input, index) => {
    const expected = task.expected[index];
    const evaluation = evaluate(input);
    const actual = evaluation.complete ? toDisplay(evaluation.tokens, evaluation.outputType).primary : "—";
    const isPass = actual === expected;
    if (isPass) passed += 1;
    const row = document.createElement("tr");
    [input, expected, actual].forEach((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.append(cell);
    });
    const statusCell = document.createElement("td");
    const status = document.createElement("span");
    status.className = `crypto-case-status ${isPass ? "is-pass" : "is-fail"}`;
    const icon = document.createElement("span");
    icon.className = "crypto-case-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = isPass ? "✓" : "×";
    status.append(icon, document.createTextNode(isPass ? "Stimmt" : "Abweichung"));
    statusCell.append(status);
    row.append(statusCell);
    testCasesBody.append(row);
  });
  testSummary.textContent = `${passed} von ${cryptoInputs.length} richtig`;
  testsPanel.classList.toggle("crypto-tests-all-pass", passed === cryptoInputs.length);
  testsPanel.classList.toggle("crypto-tests-some-fail", passed < cryptoInputs.length);
}

function renderCryptoTabs() {
  const tabs = document.querySelector("#crypto-tabs");
  tabs.replaceChildren();
  cryptoTasks.forEach((task, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "task-tab";
    button.classList.toggle("is-solved", StarProgress.has("crypto", index));
    button.setAttribute("aria-current", index === cryptoTaskIndex ? "step" : "false");
    button.setAttribute("aria-label", `Aufgabe ${index + 1}: ${task.title}`);
    button.textContent = `${index + 1}${StarProgress.has("crypto", index) ? " ★" : ""}`;
    button.addEventListener("click", () => {
      cryptoTaskIndex = index;
      renderCryptoTask();
      tabs.children[index].focus();
    });
    tabs.append(button);
  });
  document.querySelector("#crypto-stars").textContent = `★ ${StarProgress.count("crypto")} / ${cryptoTasks.length}`;
}

function renderCryptoTask() {
  const task = cryptoTasks[cryptoTaskIndex];
  document.querySelector("#crypto-task-title").textContent = task.title;
  document.querySelector("#crypto-task-description").textContent = task.description;
  document.querySelector("#crypto-task-feedback").textContent = "";
  renderCryptoTabs();
  updateTestCases();
}

document.querySelector("#check-crypto-task").addEventListener("click", () => {
  const task = cryptoTasks[cryptoTaskIndex];
  const evaluations = cryptoInputs.map((input) => evaluate(input));
  const path = evaluations[0].path.map((id) => modules.find((module) => module.id === id));
  const types = path.map((module) => module.type);
  const shifts = path.filter((module) => module.type === "shift").map((module) => module.shift);
  const correctPath = JSON.stringify(types) === JSON.stringify(task.path) && JSON.stringify(shifts) === JSON.stringify(task.shifts);
  const correctOutputs = evaluations.every((evaluation, index) =>
    evaluation.complete && toDisplay(evaluation.tokens, evaluation.outputType).primary === task.expected[index]
  );
  const message = document.querySelector("#crypto-task-feedback");
  if (correctPath && correctOutputs) {
    StarProgress.award("crypto", cryptoTaskIndex);
    message.textContent = "Geschafft! Alle Testfälle und der geforderte Aufbau stimmen. Stern erhalten!";
    renderCryptoTabs();
  } else {
    message.textContent = "Noch nicht ganz: Prüfe die Testfälle und die geforderten Bausteine und Konstanten.";
  }
});

function updatePipeline() {
  document.querySelector("#crypto-task-feedback").textContent = "";
  const text = plaintextInput.value;
  const evaluation = renderTrace(text);
  nodeLayer.querySelectorAll(".crypto-module-node").forEach((node) => {
    const error = evaluation.errors.get(node.dataset.nodeId);
    const value = evaluation.resultById.get(node.dataset.nodeId);
    node.classList.toggle("is-invalid", Boolean(error));
    node.querySelector("[data-node-error]").textContent = error || "";
    const result = node.querySelector("[data-node-result]");
    if (result) result.textContent = value ? formatTokens(value) : "—";
  });
  if (evaluation.complete) {
    const display = toDisplay(evaluation.tokens, evaluation.outputType);
    resultOutput.textContent = display.primary;
    numberOutput.textContent = display.numbers;
    setFeedback("Signalfluss vollständig – die Ausgabe wird live berechnet.", "success");
  } else {
    resultOutput.textContent = "Verbindungen prüfen";
    numberOutput.textContent = "";
    const errorMessage = evaluation.errors.size
      ? [...evaluation.errors.values()][0]
      : "Verbinde Eingabe, Module und Ausgabe zu einer durchgehenden Kette.";
    setFeedback(errorMessage, evaluation.errors.size ? "error" : "");
  }
  updateTestCases();
}

function removeModule(id) {
  const index = modules.findIndex((module) => module.id === id);
  if (index === -1) return;
  modules.splice(index, 1);
  for (let connectionIndex = connections.length - 1; connectionIndex >= 0; connectionIndex -= 1) {
    if (connections[connectionIndex].from === id || connections[connectionIndex].to === id) connections.splice(connectionIndex, 1);
  }
  updateCanvasSize();
  renderTopology();
  updatePipeline();
}

function addModuleAtDefaultPosition(type) {
  const position = modules.length;
  const bounds = canvas.getBoundingClientRect();
  createModule(type, bounds.width / 2, 150 + position * 145);
}

document.querySelectorAll("[data-add-type]").forEach((button) => {
  button.addEventListener("click", () => addModuleAtDefaultPosition(button.dataset.addType));
});

document.querySelectorAll(".crypto-module-card").forEach((card) => {
  card.addEventListener("dragstart", (event) => {
    dragType = card.dataset.moduleType;
    event.dataTransfer.setData("text/plain", dragType);
    event.dataTransfer.effectAllowed = "copy";
  });
  card.addEventListener("dragend", () => {
    dragType = null;
    canvas.classList.remove("crypto-drop-target");
  });
});

canvas.addEventListener("dragover", (event) => {
  if (!dragType) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  canvas.classList.add("crypto-drop-target");
});
canvas.addEventListener("dragleave", (event) => {
  if (!canvas.contains(event.relatedTarget)) canvas.classList.remove("crypto-drop-target");
});
canvas.addEventListener("drop", (event) => {
  event.preventDefault();
  canvas.classList.remove("crypto-drop-target");
  const type = event.dataTransfer.getData("text/plain");
  const bounds = canvas.getBoundingClientRect();
  createModule(type, event.clientX - bounds.left, event.clientY - bounds.top - 55);
  dragType = null;
});

canvas.addEventListener("click", (event) => {
  const removeButton = event.target.closest("[data-remove-node]");
  if (removeButton) {
    removeModule(removeButton.dataset.removeNode);
    return;
  }
  const port = event.target.closest(".crypto-port");
  if (!port) return;
  if (port.dataset.port === "output") {
    selectedOutput = port.dataset.nodeId;
    updateSelectedPort();
    return;
  }
  if (selectedOutput) {
    connectNodes(selectedOutput, port.dataset.nodeId);
    selectedOutput = null;
    updateSelectedPort();
  }
});

wireLayer.addEventListener("click", (event) => {
  const path = event.target.closest("[data-connection-index]");
  if (!path) return;
  connections.splice(Number(path.dataset.connectionIndex), 1);
  renderWires();
  updatePipeline();
});

nodeLayer.addEventListener("input", (event) => {
  const input = event.target.closest("[data-shift-node]");
  if (!input) return;
  const module = modules.find((item) => item.id === input.dataset.shiftNode);
  const parsed = input.value.trim() === "" ? NaN : Number(input.value);
  if (Number.isInteger(parsed) && parsed >= -25 && parsed <= 25) {
    module.shift = parsed;
    input.removeAttribute("aria-invalid");
  } else {
    module.shift = null;
    input.setAttribute("aria-invalid", "true");
  }
  updatePipeline();
});

plaintextInput.addEventListener("input", updatePipeline);

nodeLayer.addEventListener("pointerdown", (event) => {
  const header = event.target.closest(".crypto-node-header");
  if (!header || event.target.closest("button") || event.button !== 0) return;
  const nodeElement = header.closest(".crypto-module-node");
  const module = modules.find((item) => item.id === nodeElement.dataset.nodeId);
  const bounds = canvas.getBoundingClientRect();
  const nodeBounds = nodeElement.getBoundingClientRect();
  dragNode = module;
  pointerOffset = {
    x: event.clientX - nodeBounds.left - nodeBounds.width / 2,
    y: event.clientY - nodeBounds.top
  };
  header.setPointerCapture(event.pointerId);
  header.addEventListener("pointermove", moveNode);
  header.addEventListener("pointerup", stopNodeDrag, { once: true });
  header.addEventListener("pointercancel", stopNodeDrag, { once: true });
  function moveNode(moveEvent) {
    if (!dragNode) return;
    const currentBounds = canvas.getBoundingClientRect();
    dragNode.x = Math.max(125, Math.min(currentBounds.width - 125, moveEvent.clientX - currentBounds.left - pointerOffset.x));
    dragNode.y = Math.max(145, Math.min(Math.max(590, canvas.clientHeight - 40), moveEvent.clientY - currentBounds.top - pointerOffset.y));
    nodeElement.style.left = `${dragNode.x}px`;
    nodeElement.style.top = `${dragNode.y}px`;
    updateCanvasSize();
    renderWires();
  }
  function stopNodeDrag() {
    dragNode = null;
    header.removeEventListener("pointermove", moveNode);
  }
});

document.querySelector("#reset-crypto").addEventListener("click", () => {
  modules.splice(0, modules.length);
  connections.splice(0, connections.length);
  nextId = 1;
  plaintextInput.value = "HALLO WELT";
  updateCanvasSize();
  const center = canvas.clientWidth / 2;
  createModule("encode", center, 150);
  createModule("shift", center, 300, 3);
  createModule("decode", center, 450);
  connections.push(
    { from: "input", to: "module-1" },
    { from: "module-1", to: "module-2" },
    { from: "module-2", to: "module-3" },
    { from: "module-3", to: "output" }
  );
  renderTopology();
  updatePipeline();
});

window.addEventListener("resize", () => {
  modules.forEach((module) => {
    module.x = Math.max(125, Math.min(canvas.clientWidth - 125, module.x));
    const node = nodeLayer.querySelector(`[data-node-id="${module.id}"]`);
    if (node) node.style.left = `${module.x}px`;
  });
  renderWires();
});

document.querySelector("#reset-crypto").click();
renderCryptoTask();
