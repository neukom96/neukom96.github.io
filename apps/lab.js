const appKey = new URLSearchParams(location.search).get("app");
const app = FlowApps[Object.hasOwn(FlowApps, appKey) ? appKey : "py"];
const $ = (selector) => document.querySelector(selector);
const storageKey = (index) => `informatik-graph2-${app.key}-${index}`;
const graphs = new Map();
const hintsShown = new Map();
let taskIndex = 0;

document.title = `${app.name} | Grundlagenfach Informatik`;
document.documentElement.style.setProperty("--app", app.color);
$("#app-icon").textContent = app.icon;
$("#app-name").textContent = app.name;
$("#app-topic").textContent = app.topic;
$("#app-tagline").textContent = app.tagline;

const editor = FlowEditor.create($("#editor"), {
  onChange(graph) {
    graphs.set(taskIndex, graph);
    saveGraph();
    evaluate();
  },
  onCase: () => evaluate(false)
});

function saveGraph() {
  try {
    sessionStorage.setItem(storageKey(taskIndex), JSON.stringify(graphs.get(taskIndex)));
  } catch (error) {
    console.warn("Bausteine konnten nicht gespeichert werden:", error);
  }
}

// Gespeicherte Graphen prüfen: nur bekannte Bausteine und Anschlüsse werden geladen.
function loadGraph(index) {
  const task = app.tasks[index];
  if (graphs.has(index)) return graphs.get(index);
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey(index)) || "null");
    if (saved) {
      const ids = new Map(saved.nodes.map((node) => [node.id, node]));
      const valid = FlowCore.emptyGraph(task).nodes.every((node) => ids.has(node.id)) &&
        saved.nodes.every((node) => node.kind !== "fn" || (FlowLib.F[node.fn] && Number.isFinite(node.x) && Number.isFinite(node.y))) &&
        saved.wires.every((wire) => ids.has(wire.from) && ids.has(wire.to) &&
          FlowCore.pins(task, ids.get(wire.from)).outputs[wire.out] && FlowCore.pins(task, ids.get(wire.to)).inputs[wire.in]);
      if (valid) return saved;
    }
  } catch (error) {
    console.warn("Gespeicherte Bausteine sind ungültig und werden verworfen:", error);
  }
  return FlowCore.emptyGraph(task);
}

const moduleTitle = (name) => app.tasks[app.unlock[name]]?.title;
function lockedModules() {
  return new Map(Object.entries(app.unlock).filter(([, index]) => !StarProgress.has(app.key, index)).map(([name]) => [name, moduleTitle(name)]));
}

function paletteFor(task) {
  return FlowCore.palette(app, app.tasks.indexOf(task), lockedModules());
}

function renderTasks() {
  const nav = $("#task-list");
  nav.replaceChildren();
  Object.entries(Levels).forEach(([level, info]) => {
    const entries = app.tasks.map((task, index) => [task, index]).filter(([task]) => task.level === Number(level));
    if (!entries.length) return;
    const group = document.createElement("div");
    group.className = `task-group level-${level}`;
    const heading = document.createElement("h3");
    const solved = entries.filter(([, index]) => StarProgress.has(app.key, index)).length;
    heading.textContent = `${info.name} · ${info.points} P · ${solved}/${entries.length}`;
    group.append(heading);
    entries.forEach(([task, index]) => {
      const button = createTaskTab({ topic: app.key, index, title: task.title, active: index === taskIndex, level: task.level });
      button.dataset.index = index;
      button.addEventListener("click", () => {
        selectTask(index);
        nav.querySelector(`[data-index="${index}"]`).focus();
      });
      group.append(button);
    });
    nav.append(group);
  });
  const points = app.tasks.reduce((sum, task, index) => sum + (StarProgress.has(app.key, index) ? Levels[task.level].points : 0), 0);
  const max = app.tasks.reduce((sum, task) => sum + Levels[task.level].points, 0);
  $("#app-score").textContent = `★ ${StarProgress.count(app.key)}/${app.tasks.length} · ${points}/${max} Punkte`;
  $("#app-bar").style.width = `${points / max * 100}%`;
}

function selectTask(index) {
  taskIndex = index;
  const task = app.tasks[index];
  const graph = loadGraph(index);
  graphs.set(index, graph);
  const badge = $("#task-level");
  badge.textContent = `Stufe ${Levels[task.level].name} · ${Levels[task.level].points} ${task.level === 1 ? "Punkt" : "Punkte"}`;
  badge.className = `level-badge level-${task.level}`;
  $("#task-title").textContent = `${index + 1}. ${task.title}`;
  $("#task-text").textContent = task.text;
  const sample = task.tests[0];
  $("#task-example").textContent = `Beispiel: ${task.inputs.map((pin) => `${pin.name} = ${clip(sample[pin.name])}`).join(", ")} → ${FlowCore.expected(task, sample).map((value, i) => `${task.outputs[i].name} = ${clip(value)}`).join(", ")}`;
  $("#task-signature").textContent = `def ${task.fn}(${task.inputs.map((pin) => `${pin.name}: ${pythonType(pin.type)}`).join(", ")}) -> ${task.outputs.map((pin) => pythonType(pin.type)).join(", ")}`;
  history.replaceState(null, "", `?app=${app.key}&aufgabe=${index + 1}`);
  renderHints();
  renderBuildNote();
  editor.load(task, graph, { blocks: paletteFor(task) });
  renderTasks();
  evaluate();
}

// Zeigt, welche Funktion entsteht und welche für die Lösung noch fehlt.
function renderBuildNote() {
  const note = $("#task-build");
  const task = app.tasks[taskIndex];
  const label = FlowLib.F[task.fn].label;
  const lines = [[StarProgress.has(app.key, taskIndex) ? `✅ Du hast «${label}» gebaut. Du findest sie in den anderen Aufgaben.` : `🛠 Neue Funktion: Löse die Aufgabe, dann erhältst du «${label}» als Baustein.`]];
  const locked = lockedModules();
  [...FlowCore.solutionBlocks(task).keys()].filter((name) => locked.has(name)).forEach((name) => {
    const link = document.createElement("a");
    link.href = `?app=${app.key}&aufgabe=${app.unlock[name] + 1}`;
    link.textContent = `Aufgabe ${app.unlock[name] + 1} «${moduleTitle(name)}»`;
    lines.push([`🔒 Dir fehlt noch «${FlowLib.F[name].label}». Baue sie zuerst in `, link, "."]);
  });
  note.replaceChildren(...lines.map((parts) => {
    const line = document.createElement("span");
    line.append(...parts);
    return line;
  }));
}

function clip(value) {
  const text = FlowCore.literal(value);
  return text.length > 90 ? `${text.slice(0, 89)}…` : text;
}

function pythonType(type) {
  return { n: "int", b: "bool", s: "str", l: "list", t: "list[dict]" }[type];
}

function renderHints() {
  const task = app.tasks[taskIndex];
  const count = hintsShown.get(taskIndex) || 0;
  const list = $("#hints");
  const hints = [
    task.hint,
    `Du brauchst: ${[...FlowCore.solutionBlocks(task)].map(([name, amount]) => `${amount}× «${FlowLib.F[name].label}»${lockedModules().has(name) ? " (noch nicht gebaut)" : ""}`).join(", ")}.`
  ];
  list.replaceChildren(...hints.slice(0, count).map((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    return item;
  }));
  const button = $("#hint-button");
  button.hidden = count >= hints.length;
  button.textContent = count ? "Noch ein Tipp" : "Tipp anzeigen";
}

$("#hint-button").addEventListener("click", () => {
  hintsShown.set(taskIndex, (hintsShown.get(taskIndex) || 0) + 1);
  renderHints();
});

function evaluate(mayAward = true) {
  const task = app.tasks[taskIndex];
  const graph = editor.graph;
  const results = FlowCore.runTests(task, graph);
  const passed = results.filter((result) => result.pass).length;
  const all = passed === results.length;
  if (all && mayAward && StarProgress.award(app.key, taskIndex)) {
    celebrate();
    renderTasks();
  }

  const body = $("#tests tbody");
  const head = $("#tests thead tr");
  head.replaceChildren(...["Test", ...task.inputs.map((pin) => pin.name), ...task.outputs.map((pin) => `erwartet ${pin.name}`), ...task.outputs.map((pin) => `dein ${pin.name}`), ""].map((text) => {
    const cell = document.createElement("th");
    cell.textContent = text;
    return cell;
  }));
  body.replaceChildren(...results.map((result, index) => {
    const row = document.createElement("tr");
    row.className = result.pass ? "pass" : result.got.some((item) => !item.error) ? "fail" : "open";
    if (index === editor.caseIndex) row.setAttribute("aria-selected", "true");
    const number = document.createElement("button");
    number.type = "button";
    number.textContent = `${index + 1}`;
    number.setAttribute("aria-label", `Test ${index + 1} auf der Arbeitsfläche anzeigen`);
    const first = document.createElement("td");
    first.append(number);
    const cells = [
      ...task.inputs.map((pin) => FlowCore.literal(result.input[pin.name])),
      ...result.want.map((value) => FlowCore.literal(value)),
      ...result.got.map((item) => item.error ? "–" : FlowCore.literal(item.value)),
      result.pass ? "✓" : result.got.some((item) => !item.error) ? "✗" : "…"
    ].map((text, column) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      const got = column - task.inputs.length - task.outputs.length;
      if (got >= 0 && result.got[got]?.error) cell.title = result.got[got].error;
      return cell;
    });
    row.append(first, ...cells);
    row.addEventListener("click", () => {
      editor.setCase(index);
      evaluate(false);
      body.children[index].querySelector("button").focus({ preventScroll: true });
    });
    return row;
  }));

  const errors = results[editor.caseIndex].got.map((item) => item.error).filter((error) => error && error !== "Noch nicht verbunden");
  $("#test-summary").textContent = all ? `Alle ${results.length} Tests bestanden – Stern erhalten!` :
    `${passed} von ${results.length} Tests bestanden${errors.length ? ` · ${errors[0]}` : ""}`;
  $("#test-summary").classList.toggle("good", all);
  $("#code").textContent = FlowCore.toPython(task, graph);
  $("#success").hidden = !all;
  const next = nextTask();
  $("#next-button").hidden = next === null;
  $("#success-text").textContent = all && next === null ? "Alle Aufgaben dieser App gelöst – grossartig! 🏆" : "Super gelöst!";
}

function nextTask() {
  const order = app.tasks.map((task, index) => index).sort((a, b) => app.tasks[a].level - app.tasks[b].level || a - b);
  const start = order.indexOf(taskIndex);
  return [...order.slice(start + 1), ...order.slice(0, start)].find((index) => !StarProgress.has(app.key, index)) ?? null;
}

function celebrate() {
  const level = Levels[app.tasks[taskIndex].level];
  const toast = $("#toast");
  toast.textContent = `★ +${level.points} ${level.points === 1 ? "Punkt" : "Punkte"} · Neue Funktion freigeschaltet: ${FlowLib.F[app.tasks[taskIndex].fn].label}`;
  toast.classList.add("show");
  clearTimeout(celebrate.timer);
  celebrate.timer = setTimeout(() => toast.classList.remove("show"), 3500);
  renderBuildNote();
}

$("#next-button").addEventListener("click", () => {
  const next = nextTask();
  if (next !== null) {
    selectTask(next);
    $("#task-title").scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

const requested = Number(new URLSearchParams(location.search).get("aufgabe")) - 1;
const firstOpen = app.tasks.findIndex((task, index) => !StarProgress.has(app.key, index));
selectTask(app.tasks[requested] ? requested : Math.max(0, firstOpen));
