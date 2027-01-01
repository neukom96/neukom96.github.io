const reportApps = [
  ...Object.entries(FlowApps).map(([key, app]) => ({ key, name: app.name, icon: app.icon, page: `lab.html?app=${key}`, levels: app.tasks.map((task) => task.level) })),
  ...Object.entries(ClassicApps).map(([key, app]) => ({ key, ...app }))
];
const byId = (id) => document.getElementById(id);

function renderReport() {
  let points = 0, maximum = 0, stars = 0;
  byId("report-rows").replaceChildren(...reportApps.map((app) => {
    const solved = app.levels.map((_, index) => StarProgress.has(app.key, index));
    const sum = (filter) => app.levels.reduce((total, level, index) => total + (filter(index) ? Levels[level].points : 0), 0);
    const own = sum((index) => solved[index]);
    const all = sum(() => true);
    points += own;
    maximum += all;
    stars += solved.filter(Boolean).length;

    const row = document.createElement("tr");
    const link = document.createElement("a");
    link.href = app.page;
    link.textContent = `${app.icon} ${app.name}`;
    const first = document.createElement("td");
    first.append(link);
    const cells = [1, 2, 3, 4].map((level) => {
      const total = app.levels.filter((item) => item === level).length;
      return `${app.levels.filter((item, index) => item === level && solved[index]).length}/${total}`;
    });
    row.append(first, ...[...cells, `${own}/${all}`].map((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      return cell;
    }));
    return row;
  }));
  byId("report-grade").textContent = Math.min(6, 1 + 5 * points / (.8 * maximum)).toFixed(1);
  byId("report-points").textContent = `${points} / ${maximum}`;
  byId("report-stars").textContent = `${stars} / ${reportApps.reduce((total, app) => total + app.levels.length, 0)}`;
  byId("report-link").value = StarProgress.link();
}

byId("report-name").value = StarProgress.name;
byId("report-name").addEventListener("input", (event) => { StarProgress.name = event.target.value; });

byId("report-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("report-link").value);
    byId("report-message").textContent = "Link kopiert ✓";
  } catch {
    byId("report-link").select();
    byId("report-message").textContent = "Kopieren nicht möglich – der Link ist markiert, kopiere ihn selbst.";
  }
});

byId("report-load").addEventListener("click", () => {
  try {
    StarProgress.load(byId("report-code").value);
    byId("report-name").value = StarProgress.name;
    byId("report-message").textContent = "Stand geladen ✓";
  } catch (error) {
    byId("report-message").textContent = error.message;
  }
});

byId("report-reset").addEventListener("click", () => {
  if (!confirm("Wirklich alle Sterne und Punkte dieses Tabs löschen?")) return;
  StarProgress.reset();
  byId("report-name").value = "";
  byId("report-message").textContent = "Zurückgesetzt.";
});

StarProgress.onChange(renderReport);
// Ein eingefügter #s=-Link wird von stars.js geladen.
window.addEventListener("hashchange", () => { byId("report-name").value = StarProgress.name; });
renderReport();
