// Dashboard-Karten aus den App-Definitionen erzeugen.
(() => {
  const grid = document.querySelector("#app-grid");
  const text = (tag, className, content) => {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = content;
    return element;
  };
  const apps = [
    ...Object.entries(FlowApps).map(([key, app]) => ({ ...app, href: `./apps/lab.html?app=${key}`, count: app.tasks.length, about: app.tagline })),
    { ...ClassicApps.asm, about: "Programmiere in Assembler und sieh Speicher und ALU bei der Arbeit zu." },
    { ...ClassicApps.binary, about: "Rechne zwischen Dezimal-, Binär- und Hexadezimalzahlen." },
    { ...ClassicApps.logic, about: "Schalte Eingänge um und fülle Wahrheitstabellen aus." },
    { ...ClassicApps.quiz, about: "Kurze Fragen zu Bits, Netzen, Python, Hashes und KI." }
  ];
  grid.replaceChildren(...apps.map((app) => {
    const card = document.createElement("a");
    card.className = "app-card";
    card.href = app.href || `./apps/${app.page}`;
    const icon = text("span", "app-icon green", app.icon);
    icon.setAttribute("aria-hidden", "true");
    card.append(icon, text("span", "app-topic", app.topic), text("h3", "", app.name), text("p", "", app.about),
      text("span", "card-link", `${app.count || app.levels.length} Aufgaben →`));
    return card;
  }));
})();
