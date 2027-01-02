const StarProgress = (() => {
  const key = "informatik-stars-v1";
  let stars = {};
  let storageWarningShown = false;
  function reportStorageError(error) {
    console.warn("Sitzungssterne konnten nicht gespeichert oder geladen werden:", error);
    if (storageWarningShown) return;
    storageWarningShown = true;
    const warning = document.createElement("p");
    warning.setAttribute("role", "alert");
    warning.className = "exercise-panel";
    warning.textContent = "Sterne konnten nicht aus dem Sitzungsspeicher geladen oder darin gespeichert werden. Neue Sterne bleiben möglicherweise nur bis zum Verlassen dieser Seite erhalten.";
    document.querySelector("main").prepend(warning);
  }
  const nameKey = "informatik-name";
  let name = "";
  const listeners = [];
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) stars = parsed;
    }
    name = sessionStorage.getItem(nameKey) || "";
  } catch (error) {
    reportStorageError(error);
  }

  // Die Aufgaben der Bau-Apps wurden neu aufgebaut; alte Sterne gehören zu anderen Aufgaben.
  const slot = (topic) => ["binary", "logic", "quiz"].includes(topic) ? topic : `${topic}-2`;

  function solved(topic) {
    return Array.isArray(stars[slot(topic)]) ? stars[slot(topic)] : [];
  }

  function persist() {
    try {
      sessionStorage.setItem(key, JSON.stringify(stars));
      sessionStorage.setItem(nameKey, name);
    } catch (error) {
      reportStorageError(error);
    }
    listeners.forEach((listener) => listener());
  }

  // Speicherstand im Link: base64url(JSON).Prüfsumme. Pro App eine Bitmaske der gelösten Aufgaben.
  function checksum(text) {
    let hash = 2166136261;
    for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    return hash.toString(36);
  }

  function encode() {
    const done = {};
    Object.entries(stars).forEach(([topic, ids]) => {
      const mask = (Array.isArray(ids) ? ids : []).filter((id) => Number.isInteger(id) && id >= 0 && id < 52).reduce((sum, id) => sum + 2 ** id, 0);
      if (mask) done[topic] = mask.toString(36);
    });
    const bytes = new TextEncoder().encode(JSON.stringify({ v: 1, n: name, d: done }));
    const body = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `${body}.${checksum(body)}`;
  }

  // Liest einen Code oder ganzen Link und ergänzt den vorhandenen Stand (nichts geht verloren).
  function load(input) {
    const code = String(input).trim().replace(/^.*#s=/, "");
    const [body, sum] = code.split(".");
    if (!body || checksum(body) !== sum) throw new Error("Dieser Speicher-Link ist unvollständig oder beschädigt.");
    const binary = atob(body.replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0))));
    if (data?.v !== 1 || typeof data.d !== "object") throw new Error("Unbekanntes Format des Speicher-Links.");
    Object.entries(data.d).forEach(([topic, text]) => {
      let mask = parseInt(text, 36);
      const ids = new Set(Array.isArray(stars[topic]) ? stars[topic] : []);
      for (let id = 0; mask > 0; id += 1, mask = Math.floor(mask / 2)) if (mask % 2) ids.add(id);
      stars[topic] = [...ids];
    });
    if (typeof data.n === "string" && data.n) name = data.n.slice(0, 60);
    persist();
  }

  return {
    has: (topic, id) => solved(topic).includes(id),
    count: (topic) => solved(topic).length,
    award(topic, id) {
      if (solved(topic).includes(id)) return false;
      stars[slot(topic)] = [...solved(topic), id];
      persist();
      return true;
    },
    encode,
    load,
    link: () => `${new URL("report.html", StarProgress.base).href}#s=${encode()}`,
    get name() { return name; },
    set name(value) {
      name = String(value).slice(0, 60);
      persist();
    },
    reset() {
      stars = {};
      name = "";
      persist();
    },
    onChange: (listener) => listeners.push(listener),
    base: document.currentScript?.src
  };
})();

const Levels = {
  1: { name: "Start", points: 1 },
  2: { name: "Basis", points: 2 },
  3: { name: "Fortgeschritten", points: 3 },
  4: { name: "Profi", points: 5 }
};

// Stufen der Apps ohne Arbeitsfläche (Reihenfolge wie die Aufgaben dort).
const ClassicApps = {
  binary: { name: "Bit-Blitz", icon: "💡", page: "binary-converter.html", topic: "Zahlen & Daten", levels: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4] },
  logic: { name: "Logik-Lichter", icon: "🚦", page: "logic-lab.html", topic: "Logik & Schaltungen", levels: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4] },
  quiz: { name: "Hirnsprint", icon: "🏁", page: "informatics-quiz.html", topic: "Wissen testen", levels: [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4] },
  asm: { name: "CPU-Cockpit", icon: "🖥️", page: "asm.html", topic: "Computerarchitektur", levels: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 4] }
};

function totalPoints() {
  const apps = [...Object.entries(ClassicApps).map(([key, app]) => [key, app.levels]),
    ...(typeof FlowApps === "undefined" ? [] : Object.entries(FlowApps).map(([key, app]) => [key, app.tasks.map((task) => task.level)]))];
  return apps.reduce((sum, [key, levels]) => sum + levels.reduce((part, level, index) => part + (StarProgress.has(key, index) ? Levels[level].points : 0), 0), 0);
}

// Speicherstand aus dem Link übernehmen.
(() => {
  const apply = () => {
    if (!location.hash.startsWith("#s=")) return;
    let message = "Dein Stand wurde aus dem Link geladen.";
    try {
      StarProgress.load(location.hash);
    } catch (error) {
      message = error.message;
    }
    history.replaceState(null, "", location.pathname + location.search);
    const note = document.createElement("p");
    note.setAttribute("role", "status");
    note.className = "load-note";
    note.textContent = message;
    document.querySelector("main")?.prepend(note);
  };
  apply();
  window.addEventListener("hashchange", apply);
})();

// Kopfzeile: Punktestand und Weg zum Zeugnis.
(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const chip = document.createElement("a");
  chip.className = "points-chip";
  chip.href = new URL("report.html", StarProgress.base).href;
  const update = () => {
    const stars = Object.entries(ClassicApps).map(([key]) => StarProgress.count(key))
      .concat(typeof FlowApps === "undefined" ? [] : Object.keys(FlowApps).map((key) => StarProgress.count(key)))
      .reduce((a, b) => a + b, 0);
    const points = totalPoints();
    chip.textContent = `★ ${stars} · ${points} ${points === 1 ? "Punkt" : "Punkte"} · Speichern`;
  };
  update();
  StarProgress.onChange(update);
  header.querySelector(".header-note")?.remove();
  header.append(chip);
})();

function createTaskTab({ topic, index, title, active, locked = false, kind = "Aufgabe", level = ClassicApps[topic]?.levels[index] }) {
  const solved = StarProgress.has(topic, index);
  const button = document.createElement("button");
  button.type = "button";
  button.className = `task-tab${title ? " has-title" : ""}`;
  button.classList.toggle("is-solved", solved);
  button.classList.toggle("is-locked", locked);
  button.setAttribute("aria-current", active ? "step" : "false");
  button.setAttribute("aria-label", `${kind} ${index + 1}${title ? `: ${title}` : ""}, ${solved ? "Stern erhalten" : "noch kein Stern"}${locked ? ", gesperrt" : ""}`);
  const label = document.createElement("span");
  label.className = "task-tab-label";
  label.textContent = `${index + 1}${title ? `. ${title}` : ""}${locked ? " · gesperrt" : ""}`;
  const star = document.createElement("span");
  star.className = "task-tab-star";
  star.setAttribute("aria-hidden", "true");
  star.textContent = solved ? "★" : "☆";
  button.append(label, star);
  if (level) {
    button.classList.add(`level-${level}`);
    button.title = `Stufe ${Levels[level].name} · ${Levels[level].points} ${Levels[level].points === 1 ? "Punkt" : "Punkte"}`;
  }
  return button;
}
