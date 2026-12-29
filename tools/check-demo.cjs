// Run with node tools/check-demo.cjs before publishing changes to the sample plans.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const script = fs.readFileSync(path.join(__dirname, "../site.js"), "utf8");
const data = script.slice(0, script.indexOf("const list ="));
const clients = JSON.parse(vm.runInNewContext(data + "JSON.stringify(demoClients)"));
const windows = {
  "codex/Pro": ["week"],
  "codex/Plus": ["5h", "week"],
  "codex/Business/standard": ["5h", "week"],
  "codex/Business/premium": ["week"],
  "claude-code/Pro": ["5h", "week"],
  "claude-code/Max": ["5h", "week"],
  "claude-code/Free": []
};
for (const client of clients) {
  for (const account of client.accounts) {
    const key = [client.id, account.label.split(" · ")[0], account.seat].filter(Boolean).join("/");
    assert.deepEqual(account.limits.map(([type]) => type), windows[key], key);
    for (const [, left, reset] of account.limits) {
      assert(left >= 0 && left <= 100, key);
      assert.equal(Boolean(reset), client.id === "codex", key + " reset availability");
    }
    assert.equal(account.days.length, 7);
  }
}

// Overview compares one window across accounts, never different billing units.
const codex = clients.find(client=>client.id==="codex");
assert(codex.accounts.length > 1);
for (const account of codex.accounts) assert(account.limits.some(([type])=>type==="week"));
const balances = script.slice(script.indexOf("const balances ="),script.indexOf("balances.forEach"));
const examples = JSON.parse(vm.runInNewContext("const t = zh=>zh;"+balances+"JSON.stringify(balances)"));
const cn = examples.find(row=>row.id==="trae");
const global = examples.find(row=>row.id==="trae-intl");
assert.match(cn.amount,/积分/);
assert.match(cn.subscription,/%.*到期/);
assert.equal(cn.reset,undefined);
assert.match(global.amount,/\$[0-9.]+ \/ \$[0-9.]+/);
assert.match(global.source,/美元/);

// The same products must keep their names in the demo and both catalog languages.
const catalog = script.slice(script.indexOf("const catalogByEdition ="),script.indexOf("function productLink"));
const helpers = script.slice(script.indexOf("function clientName"),script.indexOf("function renderHistoryComparison"));
for (const english of [false,true]) {
  const rows = vm.runInNewContext(catalog+helpers+`
    catalogByEdition[1].filter(row=>row[2]).map(([id,name,,history])=>({
      id, name:clientName(id,name), lite:catalogByEdition[0].some(row=>row[0]===id && row[3]), full:history
    }))`,{t:(zh,en)=>english?en:zh});
  assert.equal(new Set(rows.map(row=>row.id)).size,rows.length);
  for(const [id,name] of Object.entries({trae:"Trae CN","trae-intl":"Trae Global",workbuddy:"WorkBuddy","workbuddy-ai":"WorkBuddy AI"})){
    assert.equal(rows.find(row=>row.id===id).name,name);
  }
  for(const demo of [cn,global]){
    const row=rows.find(row=>row.id===demo.id);
    assert.equal(row.name,demo.name);
    assert(!row.lite && row.full);
  }
}
