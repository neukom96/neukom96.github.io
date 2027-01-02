(() => {
  const $ = (selector) => document.querySelector(selector);
  const element = (tag, className = "", text = "") => {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  };
  const points = (level) => `${Levels[level].points} ${Levels[level].points === 1 ? "Punkt" : "Punkte"}`;
  const SPEEDS = [1500, 900, 500, 250, 110, 35];
  const { OPS, SIZE, tasks } = Asm;
  const storageKey = (index) => `informatik-asm-${index}`;
  const programs = new Map();
  const hinted = new Set();

  let taskIndex = 0;
  let task = tasks[0];
  let program = [];
  let inputs = {};
  let bytes = null;     // übersetzter Maschinencode
  let revealed = 0;     // Zeilen, deren Code schon angezeigt wird
  let machine = null;   // erst nach «In den Speicher schreiben»
  let written = SIZE;   // Zellen, die beim Schreiben schon angekommen sind
  let last = null;      // letzter Mikroschritt
  let runTimer = 0;
  let animation = 0;

  function loadProgram(index) {
    if (programs.has(index)) return programs.get(index);
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey(index)) || "[]");
      const valid = Array.isArray(saved) && saved.length <= SIZE && saved.every((line) => Number.isInteger(line.id) && Object.hasOwn(OPS, line.op) &&
        (line.arg === null || Number.isInteger(line.arg?.line) || Number.isInteger(line.arg?.cell)));
      if (valid) return saved;
    } catch (error) {
      console.warn("Gespeichertes Programm wird verworfen:", error);
    }
    return [];
  }

  function availableOps() {
    return tasks.slice(0, taskIndex + 1).flatMap((item) => item.intro);
  }

  const nextId = () => program.reduce((max, line) => Math.max(max, line.id), 0) + 1;

  function changed() {
    programs.set(taskIndex, program);
    try {
      sessionStorage.setItem(storageKey(taskIndex), JSON.stringify(program));
    } catch (error) {
      console.warn("Programm konnte nicht gespeichert werden:", error);
    }
    invalidate();
    status(program.length ? "Programm geändert – übersetze es neu." : "");
    renderProgram();
    renderMachine();
    evaluate();
  }

  function invalidate() {
    stopRun();
    clearInterval(animation);
    bytes = null;
    revealed = 0;
    machine = null;
    written = SIZE;
    last = null;
  }

  function status(text, kind = "") {
    $("#asm-status").textContent = text;
    $("#asm-status").className = `asm-status ${kind}`;
  }

  function insertLine(op, at = program.length) {
    if (program.length >= SIZE) return status(`Mehr als ${SIZE} Befehle passen nicht in den Speicher.`, "bad");
    program.splice(at, 0, { id: nextId(), op, arg: null });
    changed();
  }

  function moveLine(from, to) {
    if (to < 0 || to >= program.length || from === to) return;
    program.splice(to, 0, ...program.splice(from, 1));
    changed();
  }

  function removeLine(index) {
    const [gone] = program.splice(index, 1);
    // Sprünge auf die gelöschte Zeile zeigen auf die nachrückende.
    program.forEach((line) => {
      if (line.arg?.line === gone.id) line.arg = program[index] ? { line: program[index].id } : { cell: index };
    });
    changed();
  }

  // Ziehen mit Maus oder Finger: neue Befehle aus der Palette oder Zeilen verschieben.
  function draggable(handle, label, drop) {
    handle.addEventListener("pointerdown", (start) => {
      if (start.button) return;
      let ghost = null;
      let target = null;
      const list = $("#program");
      const marker = element("li", "asm-marker");
      const move = (event) => {
        if (!ghost) {
          if (Math.hypot(event.clientX - start.clientX, event.clientY - start.clientY) < 6) return;
          ghost = element("div", "asm-ghost", label);
          document.body.append(ghost);
        }
        ghost.style.left = `${event.clientX}px`;
        ghost.style.top = `${event.clientY}px`;
        const box = list.getBoundingClientRect();
        marker.remove();
        target = null;
        if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top - 30 || event.clientY > box.bottom + 40) return;
        const rows = [...list.querySelectorAll(".asm-line")];
        const index = rows.findIndex((row) => event.clientY < row.getBoundingClientRect().top + row.offsetHeight / 2);
        target = index < 0 ? rows.length : index;
        list.insertBefore(marker, rows[target] || null);
      };
      const end = (event) => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", end);
        window.removeEventListener("pointercancel", end);
        marker.remove();
        if (!ghost) return;
        ghost.remove();
        handle.dataset.dragged = "1";
        setTimeout(() => delete handle.dataset.dragged);
        if (target !== null && event.type === "pointerup") drop(target);
      };
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    });
  }

  function renderPalette() {
    const help = $("#op-help");
    help.textContent = "";
    $("#palette").replaceChildren(...availableOps().map((name) => {
      const chip = element("button", `asm-op group-${OPS[name].group}`, name);
      chip.type = "button";
      chip.title = OPS[name].help;
      chip.setAttribute("aria-label", `${name} einfügen. ${OPS[name].help}`);
      const explain = () => { help.textContent = `${name} – ${OPS[name].help}`; };
      chip.addEventListener("pointerenter", explain);
      chip.addEventListener("focus", explain);
      chip.addEventListener("click", () => {
        if (chip.dataset.dragged) return;
        explain();
        insertLine(name);
      });
      draggable(chip, name, (at) => insertLine(name, at));
      return chip;
    }));
  }

  function operandSelect(line, index) {
    const kind = OPS[line.op].arg;
    const select = element("select", "asm-arg");
    select.setAttribute("aria-label", `${kind === "num" ? "Zahl" : kind === "jump" ? "Sprungziel" : "Adresse"} von Zeile ${index}`);
    const value = Asm.resolveArg(program, line.arg);
    select.append(new Option("?", ""));
    for (let n = 0; n < SIZE; n += 1) {
      let text = `${n}`;
      if (kind !== "num") {
        const variable = task.vars.find((item) => item.addr === n);
        if (variable) text += ` · ${variable.name}`;
        else if (program[n]) text += ` · ${program[n].op}`;
        else if (kind === "adr") text += " · frei";
      }
      select.append(new Option(text, n));
    }
    select.value = value ?? "";
    select.classList.toggle("is-missing", value === null);
    select.addEventListener("change", () => {
      const n = Number(select.value);
      line.arg = select.value === "" ? null : kind !== "num" && program[n] ? { line: program[n].id } : { cell: n };
      changed();
      $("#program").children[index]?.querySelector("select").focus();
    });
    return select;
  }

  function renderProgram() {
    const list = $("#program");
    const focused = document.activeElement?.closest?.(".asm-line")?.dataset.id;
    const action = document.activeElement?.dataset.action;
    list.replaceChildren(...program.map((line, index) => {
      const row = element("li", "asm-line");
      row.dataset.id = line.id;
      const address = element("span", "asm-address", `${index}`);
      const grip = element("span", `asm-op group-${OPS[line.op].group}`, line.op);
      grip.title = `${OPS[line.op].help} (ziehen zum Verschieben)`;
      draggable(grip, line.op, (at) => moveLine(index, at > index ? at - 1 : at));
      const source = element("span", "asm-source");
      source.append(grip);
      if (OPS[line.op].arg) source.append(operandSelect(line, index));
      const code = element("code", "asm-code");
      if (bytes && index < revealed) {
        const text = Asm.bits(bytes[index]);
        code.append(element("span", "op-bits", text.slice(0, 4)), element("span", "arg-bits", text.slice(4)));
      } else code.textContent = "–";
      const buttons = element("span", "asm-buttons");
      [["up", "↑", "nach oben", () => moveLine(index, index - 1)], ["down", "↓", "nach unten", () => moveLine(index, index + 1)], ["remove", "×", "löschen", () => removeLine(index)]].forEach(([key, symbol, label, run]) => {
        const button = element("button", "", symbol);
        button.type = "button";
        button.dataset.action = key;
        button.setAttribute("aria-label", `Zeile ${index} ${label}`);
        button.addEventListener("click", run);
        buttons.append(button);
      });
      row.append(address, source, code, buttons);
      return row;
    }));
    if (!program.length) list.append(element("li", "asm-empty", "Noch leer – ziehe den ersten Befehl hierher."));
    if (focused && action) list.querySelector(`[data-id="${focused}"] [data-action="${action}"]`)?.focus();
    $("#load").disabled = !bytes || revealed < bytes.length;
    $("#clear").disabled = !program.length;
    markLine();
  }

  function markLine() {
    const current = machine && !machine.halted ? (machine.phase === 0 ? machine.pc : machine.pc - 1) : -1;
    $("#program").querySelectorAll(".asm-line").forEach((row, index) => row.classList.toggle("is-current", index === current));
  }

  function translate() {
    invalidate();
    const result = Asm.assemble(program, task);
    if (result.errors.length) {
      status(result.errors[0], "bad");
      renderProgram();
      renderMachine();
      return;
    }
    bytes = result.bytes;
    status("Übersetzt: Die ersten 4 Bit sind der Befehl (Opcode), die letzten 4 die Adresse oder Zahl.", "good");
    renderMachine();
    animate(bytes.length, (count) => {
      revealed = count;
      renderProgram();
    });
  }

  function animate(total, show) {
    clearInterval(animation);
    let count = 0;
    show(0);
    animation = setInterval(() => {
      count += 1;
      if (count >= total) clearInterval(animation);
      show(count);
    }, 120);
  }

  function freshMachine() {
    stopRun();
    last = null;
    machine = Asm.createMachine(Asm.image(bytes, task, inputs));
  }

  function writeMemory() {
    freshMachine();
    status("Das Programm steht jetzt im Speicher. Starte es oder gehe Schritt für Schritt.", "good");
    animate(bytes.length, (count) => {
      written = count < bytes.length ? count : SIZE;
      renderMachine();
    });
  }

  function renderInputs() {
    const box = $("#inputs");
    const fields = task.vars.filter((item) => item.input).map((item) => {
      const label = element("label", "", `${item.name} =`);
      const field = element("input");
      field.type = "number";
      field.min = 0;
      field.max = 255;
      field.value = inputs[item.name];
      field.addEventListener("change", () => {
        inputs[item.name] = Math.min(255, Math.max(0, Math.round(Number(field.value) || 0)));
        field.value = inputs[item.name];
        if (machine) freshMachine();
        written = SIZE;
        clearInterval(animation);
        renderMachine();
        evaluate();
      });
      label.append(field);
      return label;
    });
    box.replaceChildren(element("span", "", "Eingaben:"), ...fields);
  }

  function svg(tag, attributes = {}, text = "") {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    node.textContent = text;
    return node;
  }

  const rowY = (address) => 66 + address * 32; // Mitte einer Speicherzeile in der Grafik

  // Welche Daten wandern in diesem Schritt wohin? Jede Stufe besteht aus gleichzeitigen Päckchen.
  function signalStages() {
    const packet = (kind, label, points) => ({ kind, label: `${label}`, points });
    const address = (from, n) => packet("address", n, [[from, 88], [from, 74], [392, 74], [392, rowY(n) - 5], [440, rowY(n) - 5]]);
    const read = (n, x, y, label) => packet("data", label, [[440, rowY(n) + 5], [418, rowY(n) + 5], [418, 214], [x, 214], [x, y]]);
    const toAlu = (y) => [
      packet("internal", last.alu.x, [[98, 312], [98, 340], [150, 385]]),
      packet("internal", y, [[266, 312], [266, 340], [218, 385]])
    ];
    const result = () => [
      [packet("internal", last.alu.result, [[184, 410], [184, 450]])],
      [packet("internal", last.alu.result, [[138, 455], [26, 455], [26, 276], [32, 276]])]
    ];
    if (last.phase === 0) {
      if (last.read === undefined) return [];
      return [[address(98, last.read)], [read(last.read, 266, 164, Asm.bits(machine.ir))]];
    }
    if (last.phase !== 2) return [];
    const { name, arg } = Asm.decode(machine.ir);
    switch (name) {
      case "LDA": return [[address(266, arg)], [read(arg, 98, 240, machine.a)]];
      case "STA": return [[address(266, arg)], [packet("data", machine.a, [[98, 240], [98, 214], [418, 214], [418, rowY(arg) + 5], [440, rowY(arg) + 5]])]];
      case "LDI": return [[packet("data", arg, [[266, 164], [266, 214], [98, 214], [98, 240]])]];
      case "ADD":
      case "SUB":
      case "AND": return [[address(266, arg)], [read(arg, 266, 240, last.alu.y)], toAlu(last.alu.y), ...result()];
      case "INC":
      case "DEC": return [toAlu(1), ...result()];
      case "JMP":
      case "JZ":
      case "JC": return name === "JMP" || (name === "JZ" ? machine.z : machine.c) ? [[packet("control", arg, [[196, 126], [164, 126]])]] : [];
      case "OUT": return [[packet("data", machine.a, [[32, 290], [14, 290], [14, 552], [24, 552]])]];
      default: return [];
    }
  }

  let signalFrame = 0;
  function clearSignals() {
    cancelAnimationFrame(signalFrame);
    $("#signals").replaceChildren();
  }

  // Leitet die Päckchen nacheinander durch die Leitungen; der Weg bleibt bis zum nächsten Schritt markiert.
  function playSignals(stages, duration, done) {
    clearSignals();
    const layer = $("#signals");
    const time = duration / Math.max(1, stages.length);
    const playStage = (number) => {
      if (number >= stages.length) return done();
      const moving = stages[number].map((packet) => {
        const path = svg("path", { class: `signal ${packet.kind}`, d: `M${packet.points.map((point) => point.join(" ")).join("L")}` });
        const dot = svg("g", { class: `packet ${packet.kind}` });
        const width = Math.max(28, packet.label.length * 8.5 + 12);
        dot.append(svg("rect", { x: -width / 2, y: -11, width, height: 22, rx: 11 }), svg("text", { y: 5 }, packet.label));
        layer.append(path, dot);
        return { path, dot, length: path.getTotalLength() };
      });
      const place = (progress) => moving.forEach(({ path, dot, length }) => {
        const point = path.getPointAtLength(length * progress);
        dot.setAttribute("transform", `translate(${point.x} ${point.y})`);
      });
      const finish = () => {
        moving.forEach(({ dot }) => dot.remove());
        playStage(number + 1);
      };
      if (time < 60) return finish();
      const start = performance.now();
      const frame = (now) => {
        const progress = Math.min(1, Math.max(0, now - start) / (time * .85));
        place(progress);
        if (now - start < time) signalFrame = requestAnimationFrame(frame);
        else finish();
      };
      place(0);
      signalFrame = requestAnimationFrame(frame);
    };
    playStage(0);
  }

  function register(id, value, note = "") {
    const box = $(id);
    box.querySelector(".reg-value").textContent = value;
    const detail = box.querySelector(".reg-note");
    if (detail) detail.textContent = note;
  }

  function renderOutput(values) {
    const group = $("#output");
    const shown = values.slice(-8);
    const items = shown.flatMap((value, index) => [
      svg("rect", { class: "out-chip", x: 36 + index * 39, y: 546, width: 36, height: 30, rx: 7 }),
      svg("text", { class: "out-value", x: 54 + index * 39, y: 566 }, value)
    ]);
    if (values.length > shown.length) items.push(svg("text", { class: "out-more", x: 344, y: 534 }, `… ${values.length} Werte`));
    if (!values.length) items.push(svg("text", { class: "out-empty", x: 40, y: 566 }, "noch nichts"));
    group.replaceChildren(...items);
  }

  function renderMemory() {
    const m = machine;
    const live = m && written === SIZE && !m.halted;
    const length = bytes ? bytes.length : 0;
    const memory = m ? m.memory : Asm.image([], task, inputs);
    $("#memory").replaceChildren(...[...Array(SIZE).keys()].map((address) => {
      const variable = task.vars.find((item) => item.addr === address);
      const isCode = Boolean(m && address < length && address < written);
      const value = address < written || variable ? memory[address] : 0;
      const y = rowY(address);
      const row = svg("g", { class: "cell" });
      row.classList.toggle("is-code", isCode);
      row.classList.toggle("is-var", Boolean(variable));
      row.classList.toggle("is-pc", Boolean(live && address === m.pc));
      row.classList.toggle("is-read", last?.read === address);
      row.classList.toggle("is-write", last?.write === address || (written < SIZE && address === written - 1));
      const text = Asm.bits(value);
      const bits = svg("text", { class: "cell-bits", x: 478, y: y + 5 });
      bits.append(...(isCode ? [svg("tspan", { class: "op-bits" }, text.slice(0, 4)), svg("tspan", { class: "arg-bits", dx: 4 }, text.slice(4))] : [text]));
      row.append(
        svg("path", { class: "stub address", d: `M392 ${y - 5}H440` }),
        svg("path", { class: "stub data", d: `M418 ${y + 5}H440` }),
        svg("rect", { x: 446, y: y - 14, width: 220, height: 28, rx: 7 }),
        svg("text", { class: "cell-address", x: 461, y: y + 5 }, address),
        bits,
        svg("text", { class: "cell-value", x: 582, y: y + 5 }, value),
        svg("text", { class: "cell-meaning", x: 592, y: y + 5 }, variable ? variable.name : isCode ? Asm.disassemble(value) : "")
      );
      return row;
    }));
  }

  function renderControls() {
    const ready = machine && written === SIZE;
    const live = ready && !machine.halted;
    $("#run").disabled = !live;
    $("#step").disabled = !live || Boolean(runTimer);
    $("#reset").disabled = !ready;
    $("#run").textContent = runTimer ? "❚❚ Pause" : "▶ Start";
    [0, 1, 2].forEach((phase) => $(`#phase-${phase}`).classList.toggle("is-active", last?.phase === phase));
    $("#explain").textContent = last?.text || (ready ? "Bereit. Der Befehlszähler zeigt auf Zelle 0." : "Übersetze dein Programm und schreibe es in den Speicher.");
    $("#explain").classList.toggle("bad", Boolean(machine?.error));
  }

  function renderMachine() {
    if (!last) clearSignals();
    else {
      cancelAnimationFrame(signalFrame);
      $("#signals").querySelectorAll(".packet").forEach((dot) => dot.remove());
    }
    const m = machine;
    const alu = last?.alu;
    const fetched = m && m.steps + m.phase > 0;
    register("#reg-pc", m ? m.pc : "–");
    register("#reg-ir", fetched ? Asm.bits(m.ir) : "–", fetched ? Asm.disassemble(m.ir) : "");
    register("#reg-a", m ? m.a : "–", m ? Asm.bits(m.a) : "");
    register("#alu-b", alu ? alu.y : "–", alu ? Asm.bits(alu.y) : "");
    register("#alu-result", alu ? alu.result : "–");
    $("#alu-op").textContent = alu ? `${alu.x} ${alu.op} ${alu.y}` : "ALU";
    $("#alu").classList.toggle("is-working", Boolean(alu));
    ["z", "c"].forEach((flag) => {
      $(`#flag-${flag} text`).textContent = `${flag.toUpperCase()} = ${m?.[flag] ?? 0}`;
      $(`#flag-${flag}`).classList.toggle("is-set", Boolean(m?.[flag]));
    });
    $("#reg-pc").classList.toggle("is-active", last?.phase === 0);
    $("#reg-ir").classList.toggle("is-active", last?.phase === 0 || last?.phase === 1);
    $("#reg-a").classList.toggle("is-active", Boolean(last?.phase === 2 && (alu || /^(LDA|LDI|OUT|STA)/.test(Asm.disassemble(m?.ir ?? 0)))));
    renderOutput(m?.out || []);
    renderMemory();
    renderControls();
    markLine();
  }

  function doStep() {
    // Falls das vorige Päckchen noch unterwegs ist, zuerst dessen Endzustand zeigen.
    if (last) renderMachine();
    last = Asm.step(machine);
    if (!machine.halted && machine.steps >= 2000) {
      machine.halted = true;
      machine.error = "Abgebrochen nach 2000 Befehlen – vermutlich eine Endlosschleife.";
      last = { phase: 2, text: machine.error };
    }
    if (machine.halted) stopRun();
    renderControls();
    markLine();
    const duration = runTimer ? SPEEDS[$("#speed").value - 1] : 900;
    playSignals(signalStages(), duration * .9, renderMachine);
  }

  function tick() {
    runTimer = setTimeout(tick, SPEEDS[$("#speed").value - 1]);
    doStep();
  }

  function stopRun() {
    clearTimeout(runTimer);
    runTimer = 0;
  }

  const listText = (values) => values.length ? values.join(", ") : "nichts";
  const inputText = (values) => Object.entries(values).map(([name, value]) => `${name} = ${value}`).join(", ");
  const resultText = (result) => [
    ...(task.out ? [`Ausgabe ${listText(result.out)}`] : []),
    ...Object.entries(result.memory).map(([name, value]) => `${name} = ${value}`)
  ].join(" · ");

  function evaluate() {
    const results = Asm.runTests(program, task);
    const passed = results.filter((result) => result.pass).length;
    const all = passed === results.length;
    if (all && StarProgress.award("asm", taskIndex)) {
      celebrate();
      renderTasks();
    }
    $("#tests tbody").replaceChildren(...results.map((result, index) => {
      const row = element("tr", result.pass ? "pass" : result.got ? "fail" : "open");
      const number = element("button", "", `${index + 1}`);
      number.type = "button";
      number.setAttribute("aria-label", `Eingaben von Test ${index + 1} in den Rechner übernehmen`);
      const first = element("td");
      first.append(number);
      const got = result.got ? `${resultText(result.got)}${result.error ? ` · ${result.error}` : ""}` : "–";
      row.append(first, ...[inputText(result.inputs), resultText(result.want), got, result.pass ? "✓" : result.got ? "✗" : "…"].map((text) => {
        const cell = element("td", "", text);
        cell.title = text;
        return cell;
      }));
      row.addEventListener("click", () => {
        inputs = { ...result.inputs };
        if (machine) freshMachine();
        renderInputs();
        renderMachine();
      });
      return row;
    }));
    const problem = program.length ? results.find((result) => !result.got)?.error : "";
    $("#test-summary").textContent = all ? `Alle ${results.length} Tests bestanden – Stern erhalten!` :
      `${passed} von ${results.length} Tests bestanden${problem ? ` · ${problem}` : ""}`;
    $("#test-summary").classList.toggle("good", all);
    $("#success").hidden = !all;
    const next = nextTask();
    $("#next-button").hidden = next === null;
    $("#success-text").textContent = next === null ? "Alle Aufgaben gelöst – du bist CPU-Profi! 🏆" : "Super gelöst!";
  }

  function nextTask() {
    const order = [...tasks.keys()];
    return [...order.slice(taskIndex + 1), ...order.slice(0, taskIndex)].find((index) => !StarProgress.has("asm", index)) ?? null;
  }

  function celebrate() {
    const toast = $("#toast");
    toast.textContent = `★ +${points(task.level)}`;
    toast.classList.add("show");
    clearTimeout(celebrate.timer);
    celebrate.timer = setTimeout(() => toast.classList.remove("show"), 3000);
  }

  function renderTasks() {
    const nav = $("#task-list");
    nav.replaceChildren();
    Object.entries(Levels).forEach(([level, info]) => {
      const entries = [...tasks.entries()].filter(([, item]) => item.level === Number(level));
      const group = element("div", `task-group level-${level}`);
      const solved = entries.filter(([index]) => StarProgress.has("asm", index)).length;
      group.append(element("h3", "", `${info.name} · ${info.points} P · ${solved}/${entries.length}`));
      entries.forEach(([index, item]) => {
        const button = createTaskTab({ topic: "asm", index, title: item.title, active: index === taskIndex, level: item.level });
        button.dataset.index = index;
        button.addEventListener("click", () => {
          selectTask(index);
          nav.querySelector(`[data-index="${index}"]`).focus();
        });
        group.append(button);
      });
      nav.append(group);
    });
    const sum = (filter) => tasks.reduce((total, item, index) => total + (filter(index) ? Levels[item.level].points : 0), 0);
    const own = sum((index) => StarProgress.has("asm", index));
    const max = sum(() => true);
    $("#app-score").textContent = `★ ${StarProgress.count("asm")}/${tasks.length} · ${own}/${max} Punkte`;
    $("#app-bar").style.width = `${own / max * 100}%`;
  }

  function renderIntro() {
    const box = $("#task-intro");
    box.hidden = !task.intro.length;
    box.replaceChildren(element("span", "", "🆕 Neue Befehle:"), ...task.intro.map((name) => {
      const line = element("span", "asm-intro");
      line.append(element("b", "", name), ` ${OPS[name].help}`);
      return line;
    }));
  }

  function renderHint() {
    const shown = hinted.has(taskIndex);
    $("#hints").replaceChildren(...(shown ? [element("li", "", task.hint)] : []));
    $("#hint-button").hidden = shown;
  }

  function selectTask(index) {
    invalidate();
    taskIndex = index;
    task = tasks[index];
    program = loadProgram(index);
    programs.set(index, program);
    inputs = Object.fromEntries(task.vars.filter((item) => item.input).map((item) => [item.name, task.tests[0][item.name]]));
    $("#task-level").textContent = `Stufe ${Levels[task.level].name} · ${points(task.level)}`;
    $("#task-level").className = `level-badge level-${task.level}`;
    $("#task-title").textContent = `${index + 1}. ${task.title}`;
    $("#task-text").textContent = task.text;
    $("#task-example").textContent = `Beispiel: ${inputText(task.tests[0])} → ${resultText(Asm.expected(task, task.tests[0]))}`;
    history.replaceState(null, "", `?aufgabe=${index + 1}`);
    status("");
    renderIntro();
    renderHint();
    renderPalette();
    renderProgram();
    renderInputs();
    renderMachine();
    renderTasks();
    evaluate();
  }

  $("#assemble").addEventListener("click", translate);
  $("#load").addEventListener("click", writeMemory);
  $("#clear").addEventListener("click", () => {
    program = [];
    changed();
  });
  $("#step").addEventListener("click", doStep);
  $("#run").addEventListener("click", () => {
    if (runTimer) stopRun();
    else tick();
    renderMachine();
  });
  $("#reset").addEventListener("click", () => {
    freshMachine();
    renderMachine();
  });
  $("#hint-button").addEventListener("click", () => {
    hinted.add(taskIndex);
    renderHint();
  });
  $("#next-button").addEventListener("click", () => {
    const next = nextTask();
    if (next === null) return;
    selectTask(next);
    $("#task-title").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  const requested = Number(new URLSearchParams(location.search).get("aufgabe")) - 1;
  const firstOpen = tasks.findIndex((item, index) => !StarProgress.has("asm", index));
  selectTask(tasks[requested] ? requested : Math.max(0, firstOpen));
})();
