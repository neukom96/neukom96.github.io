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
  try {
    const saved = sessionStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) stars = parsed;
    }
  } catch (error) {
    reportStorageError(error);
  }

  function solved(topic) {
    return Array.isArray(stars[topic]) ? stars[topic] : [];
  }

  return {
    has: (topic, id) => solved(topic).includes(id),
    count: (topic) => solved(topic).length,
    award(topic, id) {
      if (solved(topic).includes(id)) return;
      stars[topic] = [...solved(topic), id];
      try {
        sessionStorage.setItem(key, JSON.stringify(stars));
      } catch (error) {
        reportStorageError(error);
      }
    }
  };
})();

function createTaskTab({ topic, index, title, active, locked = false, kind = "Aufgabe" }) {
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
  return button;
}
