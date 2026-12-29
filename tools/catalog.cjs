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
    const {id, name, icon, usage, history, note, traffic} = row;
    assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert(!ids.has(id), id);
    ids.add(id);
    assert.equal(icon, id);
    assert(fs.existsSync(path.join(root, "assets", icon+".png")), id);
    assert(links.includes('"'+id+'":'), id);
    assert(typeof name === "string" && name.trim());
    assert(typeof usage === "boolean" && typeof history === "boolean");
    assert(["desktop", "builtin", "none"].includes(traffic));
    assert(usage || (!history && note === null && traffic !== "none"));
    assert(edition !== "windows" || (usage && traffic === "none"));
    assert(note === null || (/^[a-zA-Z]+$/.test(note) && labels.includes(note+": t(")), id);
    return "    "+JSON.stringify([id, name, usage, history, note, traffic]);
  });
  return "  [\n"+lines.join(",\n")+"\n  ]";
}

const start = "// BEGIN public catalog";
const end = "// END public catalog";
const a = source.indexOf(start), b = source.indexOf(end);
assert(a >= 0 && b > a);
const generated = "const catalogByEdition = [\n"+editions.map(table).join(",\n")+"\n];\n";
const next = source.slice(0, a)+start+"\n"+generated+source.slice(b);
if (process.argv[2] === "--write") {
  fs.writeFileSync(path.join(root, "site.js"), next);
} else {
  assert(next === source, "Stale catalog. Run node tools/catalog.cjs --write");
}
