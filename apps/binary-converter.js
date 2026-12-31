const decimalInput = document.querySelector("#decimal-input");
const binaryInput = document.querySelector("#binary-input");
const binaryFeedback = document.querySelector("#binary-feedback");

function setDecimalValue(value) {
  decimalInput.value = String(value);
  binaryInput.value = value.toString(2).padStart(8, "0");
  binaryFeedback.textContent = `${value} im Zehnersystem entspricht ${binaryInput.value} im Binärsystem.`;
}

decimalInput.addEventListener("input", () => {
  const rawValue = decimalInput.value.trim();
  if (rawValue === "") {
    binaryInput.value = "";
    binaryFeedback.textContent = "Gib eine ganze Zahl zwischen 0 und 255 ein.";
    return;
  }

  const value = Number(rawValue);
  if (!Number.isInteger(value) || value < 0 || value > 255) {
    binaryInput.value = "";
    binaryFeedback.textContent = "Bitte gib eine ganze Zahl zwischen 0 und 255 ein.";
    return;
  }

  setDecimalValue(value);
});

binaryInput.addEventListener("input", () => {
  const rawValue = binaryInput.value.trim();
  if (rawValue === "") {
    decimalInput.value = "";
    binaryFeedback.textContent = "Gib eine Binärzahl mit 1 bis 8 Bits ein.";
    return;
  }

  if (!/^[01]{1,8}$/.test(rawValue)) {
    decimalInput.value = "";
    binaryFeedback.textContent = "Eine Binärzahl besteht aus 1 bis 8 Nullen und Einsen.";
    return;
  }

  const value = Number.parseInt(rawValue, 2);
  decimalInput.value = String(value);
  binaryFeedback.textContent = `${rawValue} im Binärsystem entspricht ${value} im Zehnersystem.`;
});

document.querySelector("#random-number").addEventListener("click", () => {
  setDecimalValue(Math.floor(Math.random() * 256));
});

const binaryTasks = [
  { title: "Kleine Zahlen", description: "Wandle jede Dezimalzahl in eine Binärzahl mit 8 Bits um.", values: [0, 1, 5], mode: "toBinary" },
  { title: "Zweierpotenzen", description: "Wandle die Zahlen in 8-Bit-Binärzahlen um.", values: [8, 16, 32], mode: "toBinary" },
  { title: "Stellenwerte", description: "Wandle jede Binärzahl in eine Dezimalzahl um.", values: [3, 10, 21], mode: "toDecimal" },
  { title: "Grössere Zahlen", description: "Wandle jede Dezimalzahl in eine 8-Bit-Binärzahl um.", values: [42, 127, 128], mode: "toBinary" },
  { title: "Bis 255", description: "Wandle die Binärzahlen in Dezimalzahlen um.", values: [64, 170, 255], mode: "toDecimal" },
  { title: "Gemischte Stellen", description: "Wandle die Dezimalzahlen in 8-Bit-Binärzahlen um.", values: [85, 173, 254], mode: "toBinary" },
  { title: "Knobelaufgabe: eins addieren", description: "Addiere 1 und gib das Ergebnis mit 8 Bits an.", values: [7, 63, 254], mode: "increment" },
  { title: "Knobelaufgabe: Bits umkehren", description: "Kehre jedes Bit der 8-Bit-Zahl um und gib die neue 8-Bit-Zahl an.", values: [0, 170, 240], mode: "invert" }
];
const binaryAnswers = binaryTasks.map((task) => task.values.map(() => ""));
let binaryTaskIndex = 0;

function renderBinaryTabs() {
  const tabs = document.querySelector("#binary-tabs");
  tabs.replaceChildren();
  binaryTasks.forEach((task, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "task-tab";
    button.classList.toggle("is-solved", StarProgress.has("binary", index));
    button.setAttribute("aria-current", index === binaryTaskIndex ? "step" : "false");
    button.setAttribute("aria-label", `Aufgabe ${index + 1}: ${task.title}`);
    button.textContent = `${index + 1}${StarProgress.has("binary", index) ? " ★" : ""}`;
    button.addEventListener("click", () => {
      binaryTaskIndex = index;
      renderBinaryTask();
      tabs.children[index].focus();
    });
    tabs.append(button);
  });
  document.querySelector("#binary-stars").textContent = `★ ${StarProgress.count("binary")} / ${binaryTasks.length}`;
}

function binaryExpected(task, value) {
  if (task.mode === "toDecimal") return String(value);
  const result = task.mode === "increment" ? value + 1 : task.mode === "invert" ? value ^ 255 : value;
  return result.toString(2).padStart(8, "0");
}

function checkBinaryTask() {
  const task = binaryTasks[binaryTaskIndex];
  let correct = 0;
  document.querySelectorAll("#binary-cases .exercise-case").forEach((row, index) => {
    const answer = binaryAnswers[binaryTaskIndex][index].trim();
    const isCorrect = answer === binaryExpected(task, task.values[index]);
    if (isCorrect) correct += 1;
    row.querySelector(".case-status").textContent = !answer ? "Offen" : isCorrect ? "✓ Richtig" : "✗ Noch nicht";
    row.querySelector(".case-status").className = `case-status ${!answer ? "" : isCorrect ? "case-pass" : "case-fail"}`;
  });
  if (correct === task.values.length) StarProgress.award("binary", binaryTaskIndex);
  document.querySelector("#binary-task-feedback").textContent = `${correct} von ${task.values.length} richtig${correct === task.values.length ? " · Stern erhalten!" : ""}`;
  renderBinaryTabs();
}

function renderBinaryTask() {
  const task = binaryTasks[binaryTaskIndex];
  document.querySelector("#binary-task-title").textContent = task.title;
  document.querySelector("#binary-task-description").textContent = task.description;
  const cases = document.querySelector("#binary-cases");
  cases.replaceChildren();
  task.values.forEach((value, index) => {
    const row = document.createElement("div");
    row.className = "exercise-case";
    const label = document.createElement("label");
    const binary = value.toString(2).padStart(8, "0");
    const prompt = task.mode === "toDecimal" || task.mode === "invert" ? binary : task.mode === "increment" ? `${value} + 1` : String(value);
    label.textContent = `${prompt} →`;
    const input = document.createElement("input");
    input.className = "text-field";
    input.type = "text";
    input.inputMode = "numeric";
    input.autocomplete = "off";
    input.setAttribute("aria-label", `Antwort zu ${prompt}`);
    input.value = binaryAnswers[binaryTaskIndex][index];
    input.addEventListener("input", () => {
      binaryAnswers[binaryTaskIndex][index] = input.value;
      checkBinaryTask();
    });
    const status = document.createElement("span");
    status.className = "case-status";
    label.append(input);
    row.append(label, status);
    cases.append(row);
  });
  checkBinaryTask();
}
renderBinaryTask();
