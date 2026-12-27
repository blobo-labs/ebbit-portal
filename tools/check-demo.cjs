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
    for (const [, left] of account.limits) assert(left >= 0 && left <= 100, key);
    assert.equal(account.days.length, 7);
  }
}
