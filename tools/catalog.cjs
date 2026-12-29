// Build without network requests or access to an Ebbit source checkout.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const root = path.join(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const selected = JSON.parse(read("releases/selected.json"));
const source = read("site.js");
const editions = ["lite", "full", "windows"];
const links = source.slice(source.indexOf("const officialSites ="), source.indexOf("function productLink"));
const labels = source.slice(source.indexOf("const quotas ="), source.indexOf("const items =", source.indexOf("const quotas =")));
const keys = (value, expected) => assert.deepEqual(Object.keys(value).sort(), expected.sort());
keys(selected, [...editions]);

// The audit is versioned separately so the original release exports stay immutable.
const audit = JSON.parse(read("releases/capabilities.json"));
assert.deepEqual(audit.versions, selected, "Recheck the client audit for the selected releases");
const headers = [...read("index.html").matchAll(/<th scope="col" data-feature="([a-z]+)"/g)];
// Balance stays in the audit and is shown in the DeepSeek Harness note.
const publicColumns = audit.columns.filter(feature => feature !== "balance");
assert.deepEqual(headers.map(match => match[1]), publicColumns);
const coverage = new Map([
  ["all", editions], ["mac", ["lite", "full"]], ["full", ["full"]],
  ["full+win", ["full", "windows"]], ["vendor", []], ["-", []], ["?", []]
]);
const present = new Map();
const brands = new Map();
const totals = {supported: 0, unavailable: 0, vendor: 0, absent: 0, unknown: 0};
function capabilities(row, edition) {
  const codes = audit.clients[row.id];
  assert.equal(codes?.length, audit.columns.length, row.id);
  if (!present.has(row.id)) present.set(row.id, new Set());
  present.get(row.id).add(edition);
  const states = codes.map(code => {
    assert(coverage.has(code), row.id + " " + code);
    if (coverage.get(code).includes(edition)) return "supported";
    if (code === "-") return "absent";
    if (code === "vendor") return "vendor";
    return code === "?" ? "unknown" : "unavailable";
  });
  for (const state of states) totals[state]++;
  const has = feature => states[audit.columns.indexOf(feature)] === "supported";
  const context = edition + " " + row.id;
  assert(["mac", "?"].includes(codes[audit.columns.indexOf("tasks")]), context + " task status");
  assert.equal(has("tokens"), row.history, context);
  assert.equal(has("traffic"), row.traffic !== "none", context);
  assert.equal(has("balance"), row.note === "balance", context);
  // Only separately reported plan credits qualify. Some readers expose a combined balance.
  const planCredits = row.note === "planCredits" || row.note === "copilotPlan" ||
    (row.note === "webCredits" && ["manus", "comate"].includes(row.id));
  assert.equal(has("credits"), planCredits, context);
  assert.equal(has("quota"), ["yes", "record", "claudeStatus", "model", "walletPlan", "dollarQuota", "shared",
    "member", "miniPlan", "claudePlan", "geminiPlan", "copilotPlan"].includes(row.note), context);
  assert.equal(has("forecast"), edition !== "windows" && ["codex", "claude-code", "claude-duet", "gemini", "antigravity", "copilot"].includes(row.id), context);
  assert(!has("forecast") || has("quota"), context);
  // Qoder shows the personal pool reset even though its balance can include add-ons.
  assert(!has("reset") || has("quota") || has("credits") || (row.id === "qoder" && row.note === "webCredits"), context);
  assert(row.usage || audit.columns.every(feature => feature === "traffic" || !has(feature)), context);
  return publicColumns.map(feature => states[audit.columns.indexOf(feature)]);
}

function table(edition) {
  const version = selected[edition];
  assert.match(version, /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/);
  const data = JSON.parse(read(`releases/${edition}-${version}.json`));
  keys(data, ["schema", "edition", "version", "clients"]);
  assert.equal(data.schema, 1);
  assert.equal(data.edition, edition);
  assert.equal(data.version, version);
  assert(data.clients.length > 0);
  const ids = new Set();
  const lines = data.clients.map(row => {
    keys(row, ["id", "name", "icon", "usage", "history", "note", "traffic"]);
    // This Windows export predates a note key for the optional Claude Code status line.
    if (edition === "windows" && version === "WR2-dev-2e446e7" && row.id === "claude-code" && row.note === null) {
      row = {...row, note: "claudeStatus"};
    }
    const {id, name, icon, usage, history, note, traffic} = row;
    assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert(!ids.has(id), id);
    ids.add(id);
    if (!brands.has(id)) brands.set(id, name);
    assert.equal(icon, id);
    assert(fs.existsSync(path.join(root, "assets", icon+".png")), id);
    assert(links.includes('"'+id+'":'), id);
    assert(typeof name === "string" && name.trim());
    assert(typeof usage === "boolean" && typeof history === "boolean");
    assert(["desktop", "builtin", "none"].includes(traffic));
    assert(usage || (!history && note === null && traffic !== "none"));
    assert(edition !== "windows" || (usage && traffic === "none"));
    assert(note === null || (/^[a-zA-Z]+$/.test(note) && labels.includes(note+": t(")), id);
    return "    "+JSON.stringify([id, name, usage, history, note, traffic, capabilities(row, edition)]);
  });
  return "  [\n"+lines.join(",\n")+"\n  ]";
}

const start = "// BEGIN public catalog";
const end = "// END public catalog";
const a = source.indexOf(start), b = source.indexOf(end);
assert(a >= 0 && b > a);
const generated = "const catalogByEdition = [\n"+editions.map(table).join(",\n")+"\n];\n";
keys(audit.clients, [...present.keys()]);
const summary = read("CAPABILITIES.md").split("\n").find(line => line.startsWith("完整数据中"));
assert.deepEqual(summary?.match(/\d+(?= 格)/g)?.map(Number), Object.values(totals), "Audit summary must include all nine columns");
for (const [id, codes] of Object.entries(audit.clients)) {
  for (const code of codes) {
    for (const edition of coverage.get(code)) assert(present.get(id).has(edition), id + " missing in " + edition);
  }
}
// The report and the public matrix must agree on every status, including unknowns.
const labelsByCode = {all:"三版", mac:"Mac", full:"Full", "full+win":"Full、Win", vendor:"外部", "-":"–", "?":"?"};
const report = read("CAPABILITIES.md").split("\n").filter(line => line.startsWith("| "))
  .map(line => line.slice(2,-2).split(" | ")).filter(row => row.length === audit.columns.length + 2 && row[0] !== "客户端");
const localNames = {codex:"ChatGPT / Codex", comate:"百度 Comate", qianwen:"千问", ima:"腾讯 ima",
  doubao:"豆包", yuanbao:"腾讯元宝", chatglm:"智谱清言"};
const clients = Object.entries(audit.clients);
assert.equal(report.length, clients.length);
for (const [index, [id, codes]] of clients.entries()) {
  const row = report[index];
  assert.equal(row[0], localNames[id] ?? brands.get(id), id + " audit identity");
  assert.deepEqual(row.slice(1, -1), codes.map(code => labelsByCode[code]), id + " audit mismatch");
  if (codes.includes("vendor") || codes.includes("-")) assert(row.at(-1).includes("https://"), id + " missing source");
}
const next = source.slice(0, a)+start+"\n"+generated+source.slice(b);
if (process.argv[2] === "--write") {
  fs.writeFileSync(path.join(root, "site.js"), next);
} else {
  assert(next === source, "Stale catalog. Run node tools/catalog.cjs --write");
}
