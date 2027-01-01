const gateSelect = document.querySelector("#gate-select");
const gateFormula = document.querySelector("#gate-formula");
const logicOutput = document.querySelector("#logic-output");
const logicExplanation = document.querySelector("#logic-explanation");
const bits = { a: false, b: false };
const gateDescriptions = {
  AND: { formula: "A UND B", explanation: "UND gibt nur dann 1 aus, wenn beide Eingänge 1 sind." },
  OR: { formula: "A ODER B", explanation: "ODER gibt 1 aus, wenn mindestens ein Eingang 1 ist." },
  XOR: { formula: "A XOR B", explanation: "XOR gibt 1 aus, wenn die Eingänge verschieden sind." }
};

function updateLogic() {
  const gate = gateSelect.value;
  const description = gateDescriptions[gate];
  let output = false;
  if (gate === "AND") output = bits.a && bits.b;
  if (gate === "OR") output = bits.a || bits.b;
  if (gate === "XOR") output = bits.a !== bits.b;

  gateFormula.textContent = description.formula;
  logicOutput.textContent = output ? "1" : "0";
  logicExplanation.replaceChildren();
  logicExplanation.append(description.formula);
  const detail = document.createElement("span");
  detail.textContent = description.explanation;
  logicExplanation.append(detail);
}

document.querySelectorAll(".bit-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const bit = button.dataset.bit;
    bits[bit] = !bits[bit];
    button.setAttribute("aria-checked", String(bits[bit]));
    button.textContent = bits[bit] ? "1" : "0";
    updateLogic();
  });
});

gateSelect.addEventListener("change", updateLogic);
updateLogic();

const logicTasks = [
  { title: "UND", description: "Der Ausgang ist 1, wenn beide Eingänge 1 sind.", expected: (a, b) => a && b },
  { title: "ODER", description: "Der Ausgang ist 1, wenn mindestens ein Eingang 1 ist.", expected: (a, b) => a || b },
  { title: "XOR", description: "Der Ausgang ist 1, wenn die Eingänge verschieden sind.", expected: (a, b) => a !== b },
  { title: "NAND", description: "Kehre das Ergebnis von UND um.", expected: (a, b) => !(a && b) },
  { title: "NOR", description: "Kehre das Ergebnis von ODER um.", expected: (a, b) => !(a || b) },
  { title: "XNOR", description: "Der Ausgang ist 1, wenn beide Eingänge gleich sind.", expected: (a, b) => a === b },
  { title: "Knobelaufgabe: Implikation", description: "A → B ist nur falsch, wenn A = 1 und B = 0.", expected: (a, b) => !a || b },
  { title: "Knobelaufgabe: Sperre", description: "Der Ausgang ist 1, wenn A = 1 und B = 0.", expected: (a, b) => a && !b },
  { title: "Mehrheitsentscheid", description: "Drei Eingänge: Der Ausgang ist 1, wenn mindestens zwei Eingänge 1 sind.", inputs: 3, expected: (a, b, c) => a + b + c >= 2 },
  { title: "Profi: Parität", description: "Der Ausgang ist 1, wenn eine ungerade Anzahl der drei Eingänge 1 ist.", inputs: 3, expected: (a, b, c) => (a + b + c) % 2 === 1 },
  { title: "Profi: Multiplexer", description: "C wählt aus: Bei C = 0 wird A ausgegeben, bei C = 1 wird B ausgegeben.", inputs: 3, expected: (a, b, c) => c ? b : a }
];
const casesFor = (task) => Array.from({ length: 2 ** (task.inputs || 2) }, (_, row) =>
  Array.from({ length: task.inputs || 2 }, (_, bit) => Boolean(row >> ((task.inputs || 2) - 1 - bit) & 1)));
const logicAnswers = logicTasks.map((task) => casesFor(task).map(() => ""));
let logicTaskIndex = 0;

function renderLogicTabs() {
  const tabs = document.querySelector("#logic-tabs");
  tabs.replaceChildren();
  logicTasks.forEach((task, index) => {
    const button = createTaskTab({ topic: "logic", index, title: task.title, active: index === logicTaskIndex });
    button.addEventListener("click", () => {
      logicTaskIndex = index;
      renderLogicTask();
      tabs.children[index].focus();
    });
    tabs.append(button);
  });
  document.querySelector("#logic-stars").textContent = `★ ${StarProgress.count("logic")} / ${logicTasks.length}`;
}

function checkLogicTask() {
  const task = logicTasks[logicTaskIndex];
  const logicCases = casesFor(task);
  let correct = 0;
  document.querySelectorAll("#logic-cases .exercise-case").forEach((row, index) => {
    const answer = logicAnswers[logicTaskIndex][index];
    const isCorrect = answer !== "" && Number(answer) === Number(task.expected(...logicCases[index]));
    if (isCorrect) correct += 1;
    row.querySelector(".case-status").textContent = !answer ? "Offen" : isCorrect ? "✓ Richtig" : "✗ Noch nicht";
    row.querySelector(".case-status").className = `case-status ${!answer ? "" : isCorrect ? "case-pass" : "case-fail"}`;
  });
  if (correct === logicCases.length) StarProgress.award("logic", logicTaskIndex);
  document.querySelector("#logic-task-feedback").textContent = `${correct} von ${logicCases.length} richtig${correct === logicCases.length ? " · Stern erhalten!" : ""}`;
  renderLogicTabs();
}

function renderLogicTask() {
  const task = logicTasks[logicTaskIndex];
  document.querySelector("#logic-task-title").textContent = task.title;
  document.querySelector("#logic-task-description").textContent = task.description;
  const cases = document.querySelector("#logic-cases");
  cases.replaceChildren();
  casesFor(task).forEach((values, index) => {
    const row = document.createElement("div");
    row.className = "exercise-case";
    const label = document.createElement("label");
    const assignment = values.map((value, bit) => `${"ABC"[bit]} = ${Number(value)}`).join(", ");
    label.textContent = `${assignment} →`;
    const select = document.createElement("select");
    select.className = "select-field";
    select.setAttribute("aria-label", `Ausgang für ${assignment}`);
    [["", "?"], ["0", "0"], ["1", "1"]].forEach(([value, text]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      select.append(option);
    });
    select.value = logicAnswers[logicTaskIndex][index];
    select.addEventListener("change", () => {
      logicAnswers[logicTaskIndex][index] = select.value;
      checkLogicTask();
    });
    const status = document.createElement("span");
    status.className = "case-status";
    label.append(select);
    row.append(label, status);
    cases.append(row);
  });
  checkLogicTask();
}
renderLogicTask();
