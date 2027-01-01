// Alle Bausteine der Arbeitsfläche. Typen: n Zahl, b Wahrheitswert, s Text, l Liste, t Tabelle, a beliebig.
class FlowError extends Error {}

const FlowLib = (() => {
  const F = {};
  const cats = {
    const: { label: "Werte", color: "#6b7a90" },
    math: { label: "Rechnen", color: "#3569b3" },
    compare: { label: "Vergleichen", color: "#8a56ac" },
    logic: { label: "Logik", color: "#a8466b" },
    text: { label: "Text", color: "#c06b1f" },
    list: { label: "Listen", color: "#14807a" },
    data: { label: "Daten", color: "#2f7d46" },
    net: { label: "Netzwerk", color: "#2a6f97" },
    code: { label: "Codieren", color: "#7a5c2e" },
    gate: { label: "Gatter", color: "#3569b3" },
    module: { label: "Eigene Module", color: "#b07c16" }
  };

  const finite = (x) => {
    if (!Number.isFinite(x)) throw new FlowError("Das Ergebnis ist keine Zahl.");
    return x;
  };
  const divisor = (b) => {
    if (b === 0) throw new FlowError("Division durch 0 ist nicht erlaubt.");
    return b;
  };
  const nonEmpty = (l) => {
    if (!l.length) throw new FlowError("Die Liste ist leer.");
    return l;
  };
  const int = (x, min, max) => {
    if (!Number.isInteger(x) || x < min || x > max) throw new FlowError(`Erwartet eine ganze Zahl von ${min} bis ${max}.`);
    return x;
  };
  const letter = (s) => {
    if (!/^[A-Z]$/.test(s)) throw new FlowError("Erwartet genau einen Grossbuchstaben A–Z.");
    return s.charCodeAt(0) - 65;
  };
  const numbers = (l) => {
    if (l.some((x) => typeof x !== "number")) throw new FlowError("Die Liste darf nur Zahlen enthalten.");
    return l;
  };

  // def(name, cat, label, inputs, outputs, run, py, extra)
  function def(name, cat, label, inputs, outputs, run, py, extra = {}) {
    const parse = (spec) => spec === "" ? [] : spec.split(",").map((part) => {
      const [pin, type] = part.split(":");
      return { name: pin.trim(), type };
    });
    F[name] = { name, cat, label, inputs: parse(inputs), outputs: parse(outputs), run, py, ...extra };
  }

  def("zahl", "const", "Zahl", "", "wert:n", null, null, { param: "n", initial: "2" });
  def("text", "const", "Text", "", "wert:s", null, null, { param: "s", initial: "" });

  def("add", "math", "a + b", "a:n,b:n", "r:n", (a, b) => finite(a + b), (a, b) => `${a} + ${b}`);
  def("sub", "math", "a − b", "a:n,b:n", "r:n", (a, b) => finite(a - b), (a, b) => `${a} - ${b}`);
  def("mul", "math", "a × b", "a:n,b:n", "r:n", (a, b) => finite(a * b), (a, b) => `${a} * ${b}`);
  def("div", "math", "a / b", "a:n,b:n", "r:n", (a, b) => finite(a / divisor(b)), (a, b) => `${a} / ${b}`);
  def("floordiv", "math", "a // b", "a:n,b:n", "r:n", (a, b) => Math.floor(a / divisor(b)), (a, b) => `${a} // ${b}`);
  def("mod", "math", "a % b (Rest)", "a:n,b:n", "r:n", (a, b) => ((a % divisor(b)) + b) % b, (a, b) => `${a} % ${b}`);
  def("power", "math", "a ** b", "a:n,b:n", "r:n", (a, b) => finite(a ** b), (a, b) => `${a} ** ${b}`);
  def("abs", "math", "abs(x)", "x:n", "r:n", (x) => Math.abs(x), (x) => `abs(${x})`);
  def("min", "math", "min(a, b)", "a:n,b:n", "r:n", (a, b) => Math.min(a, b), (a, b) => `min(${a}, ${b})`);
  def("max", "math", "max(a, b)", "a:n,b:n", "r:n", (a, b) => Math.max(a, b), (a, b) => `max(${a}, ${b})`);
  def("round1", "math", "round(x, 1)", "x:n", "r:n", (x) => Math.round(x * 10 + 1e-9) / 10, (x) => `round(${x}, 1)`);

  def("gt", "compare", "a > b", "a:n,b:n", "r:b", (a, b) => a > b, (a, b) => `${a} > ${b}`);
  def("ge", "compare", "a >= b", "a:n,b:n", "r:b", (a, b) => a >= b, (a, b) => `${a} >= ${b}`);
  def("lt", "compare", "a < b", "a:n,b:n", "r:b", (a, b) => a < b, (a, b) => `${a} < ${b}`);
  def("eq", "compare", "a == b", "a:a,b:a", "r:b", (a, b) => a === b, (a, b) => `${a} == ${b}`);
  def("and", "logic", "a and b", "a:b,b:b", "r:b", (a, b) => Boolean(a && b), (a, b) => `${a} and ${b}`);
  def("or", "logic", "a or b", "a:b,b:b", "r:b", (a, b) => Boolean(a || b), (a, b) => `${a} or ${b}`);
  def("not", "logic", "not x", "x:b", "r:b", (x) => !x, (x) => `not ${x}`);
  def("if", "logic", "wenn – dann – sonst", "bedingung:b,dann:a,sonst:a", "r:a", null, (c, a, b) => `${a} if ${c} else ${b}`, { lazy: true });

  def("upper", "text", "s.upper()", "s:s", "r:s", (s) => s.toUpperCase(), (s) => `${s}.upper()`);
  def("lower", "text", "s.lower()", "s:s", "r:s", (s) => s.toLowerCase(), (s) => `${s}.lower()`);
  def("concat", "text", "a + b (Text)", "a:s,b:s", "r:s", (a, b) => a + b, (a, b) => `${a} + ${b}`);
  def("repeat", "text", "s × n", "s:s,n:n", "r:s", (s, n) => s.repeat(int(n, 0, 50)), (s, n) => `${s} * ${n}`);
  def("length", "text", "len(x)", "x:a", "r:n", (x) => {
    if (typeof x !== "string" && !Array.isArray(x)) throw new FlowError("len() braucht Text oder eine Liste.");
    return Array.from(x).length;
  }, (x) => `len(${x})`);
  def("reverse", "text", "s[::-1]", "s:s", "r:s", (s) => Array.from(s).reverse().join(""), (s) => `${s}[::-1]`);
  def("first", "text", "s[:n] (Anfang)", "s:s,n:n", "r:s", (s, n) => s.slice(0, int(n, 0, 100)), (s, n) => `${s}[:${n}]`);
  def("rest", "text", "s[n:] (Rest)", "s:s,n:n", "r:s", (s, n) => s.slice(int(n, 0, 100)), (s, n) => `${s}[${n}:]`);
  def("last", "text", "s[-1] (letztes)", "s:s", "r:s", (s) => s.slice(-1), (s) => `${s}[-1:]`);
  def("step", "text", "s[start::2]", "s:s,start:n", "r:s", (s, k) => Array.from(s).filter((_, i) => i >= int(k, 0, 100) && (i - k) % 2 === 0).join(""), (s, k) => `${s}[${k}::2]`);
  def("count", "text", "s.count(z)", "s:s,z:s", "r:n", (s, z) => z === "" ? 0 : s.split(z).length - 1, (s, z) => `${s}.count(${z})`);
  def("contains", "text", "teil in s", "teil:s,s:s", "r:b", (t, s) => s.includes(t), (t, s) => `${t} in ${s}`);
  def("replace", "text", "s.replace(alt, neu)", "s:s,alt:s,neu:s", "r:s", (s, a, b) => a === "" ? s : s.split(a).join(b), (s, a, b) => `${s}.replace(${a}, ${b})`);
  def("str", "text", "str(x)", "x:a", "r:s", (x) => typeof x === "boolean" ? (x ? "True" : "False") : String(x), (x) => `str(${x})`);
  def("split", "text", "s.split()", "s:s", "r:l", (s) => s.split(/\s+/).filter(Boolean), (s) => `${s}.split()`);
  def("join", "text", "sep.join(liste)", "liste:l,sep:s", "r:s", (l, sep) => l.join(sep), (l, sep) => `${sep}.join(${l})`);

  def("sum", "list", "sum(liste)", "liste:l", "r:n", (l) => numbers(l).reduce((t, x) => t + x, 0), (l) => `sum(${l})`);
  def("lmax", "list", "max(liste)", "liste:l", "r:n", (l) => Math.max(...numbers(nonEmpty(l))), (l) => `max(${l})`);
  def("lmin", "list", "min(liste)", "liste:l", "r:n", (l) => Math.min(...numbers(nonEmpty(l))), (l) => `min(${l})`);
  def("sorted", "list", "sorted(liste)", "liste:l", "r:l", (l) => [...numbers(l)].sort((a, b) => a - b), (l) => `sorted(${l})`);
  def("lreverse", "list", "liste[::-1]", "liste:l", "r:l", (l) => [...l].reverse(), (l) => `${l}[::-1]`);
  def("item", "list", "liste[i]", "liste:l,i:n", "r:a", (l, i) => {
    nonEmpty(l);
    return l[int(i, -l.length, l.length - 1) < 0 ? l.length + i : i];
  }, (l, i) => `${l}[${i}]`);
  def("take", "list", "liste[:n]", "liste:l,n:n", "r:l", (l, n) => l.slice(0, int(n, 0, 100)), (l, n) => `${l}[:${n}]`);
  def("range", "list", "range 1…n", "n:n", "r:l", (n) => Array.from({ length: int(n, 0, 200) }, (_, i) => i + 1), (n) => `list(range(1, ${n} + 1))`);
  def("append", "list", "liste + [x]", "liste:l,x:a", "r:l", (l, x) => [...l, x], (l, x) => `${l} + [${x}]`);
  def("map_add", "list", "jedes x + n", "liste:l,n:n", "r:l", (l, n) => numbers(l).map((x) => x + n), (l, n) => `[x + ${n} for x in ${l}]`);
  def("map_mul", "list", "jedes x × n", "liste:l,n:n", "r:l", (l, n) => numbers(l).map((x) => x * n), (l, n) => `[x * ${n} for x in ${l}]`);
  def("map_mod", "list", "jedes x % n", "liste:l,n:n", "r:l", (l, n) => numbers(l).map((x) => ((x % divisor(n)) + n) % n), (l, n) => `[x % ${n} for x in ${l}]`);
  def("map_sq", "list", "jedes x²", "liste:l", "r:l", (l) => numbers(l).map((x) => x * x), (l) => `[x ** 2 for x in ${l}]`);
  def("keep_gt", "list", "nur x > n", "liste:l,n:n", "r:l", (l, n) => numbers(l).filter((x) => x > n), (l, n) => `[x for x in ${l} if x > ${n}]`);
  def("keep_even", "list", "nur gerade", "liste:l", "r:l", (l) => numbers(l).filter((x) => x % 2 === 0), (l) => `[x for x in ${l} if x % 2 == 0]`);
  def("zip_add", "list", "a[i] + Schlüssel[i] (wiederholt)", "a:l,k:l", "r:l", (a, k) => { nonEmpty(k); return numbers(a).map((x, i) => x + numbers(k)[i % k.length]); }, (a, k) => `[x + ${k}[i % len(${k})] for i, x in enumerate(${a})]`);
  def("zip_sub", "list", "a[i] − Schlüssel[i] (wiederholt)", "a:l,k:l", "r:l", (a, k) => { nonEmpty(k); return numbers(a).map((x, i) => x - numbers(k)[i % k.length]); }, (a, k) => `[x - ${k}[i % len(${k})] for i, x in enumerate(${a})]`);
  def("zip_mul", "list", "a[i] × b[i]", "a:l,b:l", "r:l", (a, b) => {
    if (a.length !== b.length) throw new FlowError("Beide Listen müssen gleich lang sein.");
    return numbers(a).map((x, i) => x * numbers(b)[i]);
  }, (a, b) => `[x * y for x, y in zip(${a}, ${b})]`);
  def("zip_xor", "list", "a[i] XOR Schlüssel[i]", "a:l,k:l", "r:l", (a, k) => { nonEmpty(k); return numbers(a).map((x, i) => x ^ numbers(k)[i % k.length]); }, (a, k) => `[x ^ ${k}[i % len(${k})] for i, x in enumerate(${a})]`);

  def("letternum", "code", "Buchstabe → Zahl", "z:s", "r:n", letter, (z) => `ord(${z}) - ord("A")`);
  def("numletter", "code", "Zahl → Buchstabe", "n:n", "r:s", (n) => String.fromCharCode(65 + int(n, 0, 25)), (n) => `chr(${n} + ord("A"))`);
  def("letters", "code", "Wort → Zahlen", "wort:s", "r:l", (s) => Array.from(s).map(letter), (s) => `[ord(z) - ord("A") for z in ${s}]`);
  def("word", "code", "Zahlen → Wort", "liste:l", "r:s", (l) => l.map((n) => String.fromCharCode(65 + int(n, 0, 25))).join(""), (l) => `"".join(chr(n + ord("A")) for n in ${l})`);
  def("sub_from", "code", "n − jedes x", "n:n,liste:l", "r:l", (n, l) => numbers(l).map((x) => n - x), (n, l) => `[${n} - x for x in ${l}]`);
  def("utf8", "code", "UTF-8 Bytes", "s:s", "r:l", (s) => Array.from(new TextEncoder().encode(s)), (s) => `list(${s}.encode("utf-8"))`);
  def("hex2", "code", "Zahl → 2× Hex", "n:n", "r:s", (n) => int(n, 0, 255).toString(16).padStart(2, "0").toUpperCase(), (n) => `format(${n}, "02X")`);
  def("bin8", "code", "Zahl → 8 Bit", "n:n", "r:s", (n) => int(n, 0, 255).toString(2).padStart(8, "0"), (n) => `format(${n}, "08b")`);
  def("frombin", "code", "Binärtext → Zahl", "s:s", "r:n", (s) => {
    if (!/^[01]{1,16}$/.test(s)) throw new FlowError("Erwartet nur 0 und 1.");
    return parseInt(s, 2);
  }, (s) => `int(${s}, 2)`);
  def("fromhex", "code", "Hextext → Zahl", "s:s", "r:n", (s) => {
    if (!/^[0-9A-Fa-f]{1,6}$/.test(s)) throw new FlowError("Erwartet eine Hexzahl.");
    return parseInt(s, 16);
  }, (s) => `int(${s}, 16)`);
  def("hexlist", "code", "Bytes → Hexliste", "liste:l", "r:l", (l) => l.map((n) => int(n, 0, 255).toString(16).padStart(2, "0").toUpperCase()), (l) => `[format(b, "02X") for b in ${l}]`);
  def("binlist", "code", "Bytes → Bitliste", "liste:l", "r:l", (l) => l.map((n) => int(n, 0, 255).toString(2).padStart(8, "0")), (l) => `[format(b, "08b") for b in ${l}]`);

  const column = (rows, key) => {
    if (rows.length && !(key in rows[0])) throw new FlowError(`Es gibt keine Spalte «${key}».`);
    return key;
  };
  def("where_eq", "data", "WHERE spalte = wert", "tabelle:t,spalte:s,wert:a", "r:t", (r, k, v) => (column(r, k), r.filter((row) => row[k] === v)), (r, k, v) => `[z for z in ${r} if z[${k}] == ${v}]`);
  def("where_lt", "data", "WHERE spalte < zahl", "tabelle:t,spalte:s,zahl:n", "r:t", (r, k, v) => (column(r, k), r.filter((row) => row[k] < v)), (r, k, v) => `[z for z in ${r} if z[${k}] < ${v}]`);
  def("where_gt", "data", "WHERE spalte > zahl", "tabelle:t,spalte:s,zahl:n", "r:t", (r, k, v) => (column(r, k), r.filter((row) => row[k] > v)), (r, k, v) => `[z for z in ${r} if z[${k}] > ${v}]`);
  def("order_asc", "data", "ORDER BY ASC", "tabelle:t,spalte:s", "r:t", (r, k) => (column(r, k), [...r].sort((a, b) => a[k] > b[k] ? 1 : a[k] < b[k] ? -1 : 0)), (r, k) => `sorted(${r}, key=lambda z: z[${k}])`);
  def("order_desc", "data", "ORDER BY DESC", "tabelle:t,spalte:s", "r:t", (r, k) => (column(r, k), [...r].sort((a, b) => a[k] < b[k] ? 1 : a[k] > b[k] ? -1 : 0)), (r, k) => `sorted(${r}, key=lambda z: z[${k}], reverse=True)`);
  def("limit", "data", "LIMIT n", "tabelle:t,n:n", "r:t", (r, n) => r.slice(0, int(n, 0, 100)), (r, n) => `${r}[:${n}]`);
  def("select", "data", "SELECT spalte", "tabelle:t,spalte:s", "r:l", (r, k) => (column(r, k), r.map((row) => row[k])), (r, k) => `[z[${k}] for z in ${r}]`);
  def("rows", "data", "COUNT(*)", "tabelle:t", "r:n", (r) => r.length, (r) => `len(${r})`);
  def("join_on", "data", "JOIN … ON spalte", "links:t,rechts:t,spalte:s", "r:t", (a, b, k) => {
    column(a, k);
    column(b, k);
    return a.flatMap((x) => b.filter((y) => y[k] === x[k]).map((y) => ({ ...x, ...y })));
  }, (a, b, k) => `[{**x, **y} for x in ${a} for y in ${b} if x[${k}] == y[${k}]]`);

  const dnsTable = { "schule.example": "192.0.2.35", "bibliothek.example": "198.51.100.42", "labor.example": "203.0.113.8" };
  def("dns", "net", "DNS-Auflösung", "name:s", "ip:s", (name) => {
    if (!Object.hasOwn(dnsTable, name)) throw new FlowError("Für diesen Namen gibt es keinen DNS-Eintrag.");
    return dnsTable[name];
  }, (n) => `dns(${n})`);
  def("ipsplit", "net", "IP → 4 Oktette", "ip:s", "o1:n,o2:n,o3:n,o4:n", (ip) => {
    const parts = ip.split(".");
    if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) throw new FlowError("Ungültige IPv4-Adresse.");
    return parts.map(Number);
  }, (ip) => `map(int, ${ip}.split("."))`);
  def("ipjoin", "net", "4 Oktette → IP", "o1:n,o2:n,o3:n,o4:n", "ip:s", (...o) => o.map((x) => int(x, 0, 255)).join("."), (a, b, c, d) => `f"{${a}}.{${b}}.{${c}}.{${d}}"`);
  def("band", "net", "a & b (bitweise)", "a:n,b:n", "r:n", (a, b) => int(a, 0, 255) & int(b, 0, 255), (a, b) => `${a} & ${b}`);
  def("bor", "net", "a | b (bitweise)", "a:n,b:n", "r:n", (a, b) => int(a, 0, 255) | int(b, 0, 255), (a, b) => `${a} | ${b}`);

  const bit = (x) => x ? 1 : 0;
  def("AND", "gate", "UND", "a:n,b:n", "r:n", (a, b) => bit(a && b), (a, b) => `${a} & ${b}`);
  def("OR", "gate", "ODER", "a:n,b:n", "r:n", (a, b) => bit(a || b), (a, b) => `${a} | ${b}`);
  def("XOR", "gate", "XOR", "a:n,b:n", "r:n", (a, b) => bit(!a !== !b), (a, b) => `${a} ^ ${b}`);
  def("NOT", "gate", "NICHT", "a:n", "r:n", (a) => bit(!a), (a) => `1 - ${a}`);
  def("NAND", "gate", "NAND", "a:n,b:n", "r:n", (a, b) => bit(!(a && b)), (a, b) => `1 - (${a} & ${b})`);
  def("HA", "module", "Halbaddierer", "a:n,b:n", "s:n,c:n", (a, b) => [bit(!a !== !b), bit(a && b)], (a, b) => `halbaddierer(${a}, ${b})`);
  def("FA", "module", "Volladdierer", "a:n,b:n,cin:n", "s:n,cout:n", (a, b, c) => [(a + b + c) % 2, bit(a + b + c >= 2)], (a, b, c) => `volladdierer(${a}, ${b}, ${c})`);
  def("MUX", "module", "Multiplexer", "a:n,b:n,sel:n", "y:n", (a, b, s) => s ? b : a, (a, b, s) => `mux(${a}, ${b}, ${s})`);
  def("ADD2", "module", "2-Bit-Addierer", "a1:n,a0:n,b1:n,b0:n,cin:n", "s1:n,s0:n,cout:n", (a1, a0, b1, b0, c) => {
    const total = 2 * (a1 + b1) + a0 + b0 + c;
    return [(total >> 1) & 1, total & 1, total >> 2];
  }, (...a) => `add_2bit(${a.join(", ")})`);

  def("neuron", "module", "Neuron", "x1:n,x2:n,w1:n,w2:n,s:n", "y:n", (x1, x2, w1, w2, s) => bit(x1 * w1 + x2 * w2 >= s), (...a) => `neuron(${a.join(", ")})`);
  def("step_fn", "compare", "Schwelle: x ≥ s → 1", "x:n,s:n", "y:n", (x, s) => bit(x >= s), (x, s) => `1 if ${x} >= ${s} else 0`);
  def("relu", "math", "ReLU: max(0, x)", "x:n", "r:n", (x) => Math.max(0, x), (x) => `max(0, ${x})`);

  def("maximum2", "module", "mein max2", "a:n,b:n", "r:n", (a, b) => Math.max(a, b), (a, b) => `max2(${a}, ${b})`);
  def("is_even", "module", "ist_gerade", "x:n", "r:b", (x) => x % 2 === 0, (x) => `ist_gerade(${x})`);
  def("caesar", "module", "Caesar-Wort", "wort:s,k:n", "r:s", (w, k) => Array.from(w).map((c) => String.fromCharCode(65 + (((letter(c) + k) % 26) + 26) % 26)).join(""), (w, k) => `caesar(${w}, ${k})`);

  return { F, cats };
})();
