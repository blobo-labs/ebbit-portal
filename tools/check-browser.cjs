// Run against a loopback preview only. No access to the live site or external assets.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const versions = require("../releases/selected.json");
const audit = require("../releases/capabilities.json");
const includesEdition = {lite: ["mac", "all"], full: ["mac", "full", "full+win", "all"], windows: ["all", "full+win"]};
const base = "http://127.0.0.1:" + Number(process.argv[2]) + "/ebbit-portal/";

async function checkDemo(page) {
  let firstColumn;
  const clients = require("../releases/lite-" + versions.lite + ".json").clients;
  for (const [index, edition] of ["lite", "full", "windows"].entries()) {
    await page.locator("#platforms button").nth(index).click();
    const rows = require("../releases/" + edition + "-" + versions[edition] + ".json").clients;
    const windows = edition === "windows";
    const expected = clients.map(row => {
      const states = audit.clients[row.id].filter((_, i) => audit.columns[i] !== "balance").map(code => {
        if (includesEdition[edition].includes(code)) return "supported";
        return code === "?" ? "unknown" : code === "-" ? "absent" : code === "vendor" ? "vendor" : "unavailable";
      });
      return [row.id, states, "./assets/" + (row.id === "codex" ? "openai.svg" : row.icon + ".png")];
    });
    const headings = await page.locator("#catalog thead th[data-feature]").evaluateAll(items =>
      items.map(item => item.dataset.feature));
    assert.deepEqual(headings, ["quota", "forecast", "credits", "reset", "accounts", "tokens", "traffic", "tasks"]);
    const actual = await page.locator("#catalog tbody tr").evaluateAll(items => items.map(el =>
      [el.dataset.id, [...el.querySelectorAll("td")].map(cell => cell.className),
        el.querySelector("img").getAttribute("src")]));
    const column = await page.locator("#catalog tbody th").evaluateAll(nodes => nodes.map(th => th.innerHTML));
    firstColumn ??= column;
    assert.deepEqual(column, firstColumn);
    const ids = actual.map(row => row[0]);
    assert.deepEqual(ids.slice(0, 8), [
      "codex", "antigravity", "gemini", "copilot", "microsoft-copilot", "claude-code", "claude-duet", "kiro"
    ]);
    for (const family of [
      ["muse","muse-code"], ["claude-code","claude-duet"], ["antigravity","gemini"], ["trae","trae-intl","doubao"],
      ["workbuddy","workbuddy-ai","codebuddy","ima","yuanbao"], ["grok-build","grok-bot"],
      ["qianwen","qwen","qoder"], ["copilot","microsoft-copilot"], ["lm-studio","lm-studio-bionic"]
    ]) {
      const start = ids.indexOf(family[0]);
      assert.deepEqual(ids.slice(start, start + family.length), family);
    }
    const byID = (a,b) => a[0].localeCompare(b[0]);
    assert.deepEqual(actual.slice().sort(byID), expected.sort(byID));
    assert.equal(await page.locator("#catalog .client-info").count(), clients.length);
    const info = page.locator('#catalog [data-id="gemini"] .client-info');
    const note = page.locator("#client-note");
    const tasksInfo = page.locator("#tasks-info");
    await tasksInfo.click();
    await note.waitFor({state:"visible", timeout:2000});
    assert.equal(await note.locator("strong").textContent(), await tasksInfo.textContent());
    assert.match(await note.locator("p").textContent(), windows
      ? /Windows.*Lite.*Full/ : /菜单栏.*执行中.*结束.*回复|menu bar.*running.*ended.*input/);
    await page.keyboard.press("Escape");
    const creditsInfo = page.locator("#credits-info");
    await creditsInfo.hover();
    await note.waitFor({state:"visible", timeout:2000});
    assert.match(await note.locator("p").textContent(), /另购积分|Purchases/);
    assert.equal(await note.locator("strong").textContent(), await creditsInfo.textContent());
    await page.keyboard.press("Escape");
    await creditsInfo.focus();
    await page.keyboard.press("Enter");
    assert.ok(await note.isVisible());
    await page.keyboard.press("Escape");
    await page.locator("#accounts-info").hover();
    await note.waitFor({state:"visible", timeout:2000});
    assert.match(await note.locator("p").textContent(), windows ? /切换账号|Switch accounts/ : /已识别账号|recognized account/);
    await page.keyboard.press("Escape");
    await page.locator('#catalog [data-id="dsh"] .client-info').hover();
    await note.waitFor({state:"visible", timeout:2000});
    assert.match(await note.locator("p").textContent(), windows
      ? /Windows 版暂不支持查看账户余额|not yet on Windows/
      : /按账号和币种查看账户余额|account balances by account and currency/);
    await page.keyboard.press("Escape");
    await info.hover();
    await note.waitFor({state:"visible", timeout:2000});
    const bounds = await note.boundingBox();
    assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= page.viewportSize().width);
    assert.ok(bounds.y + bounds.height <= page.viewportSize().height, "Gemini note fits viewport");
    await note.hover();
    await page.mouse.move(1, 1);
    await note.waitFor({state:"hidden", timeout:2000});
    await info.click();
    assert.ok(await note.isVisible());
    assert.equal(await note.locator("strong").textContent(), "Gemini");
    assert.match(await note.locator("p").textContent(), windows ? /尚未接入|not supported/ : /提问次数|Prompts/);
    await page.keyboard.press("Escape");
    assert.ok(!await note.isVisible());
    const questions = ["codex", "claude-code", "workbuddy", "codebuddy", "workbuddy-ai", "kimi"];
    const tasks = [...questions, "gemini", "antigravity", "dsh", "kiro", "junie", "cline", "copilot", "qwen",
      "opencode", "kilo", "openclaw", "hermes-desktop"];
    const clientNotes = await page.locator("#catalog .client-info").evaluateAll(buttons => buttons.map(button => {
      button.click();
      const pop = document.querySelector("#client-note");
      const detail = pop.matches(":popover-open") ? pop.querySelector("p").textContent : "";
      pop.hidePopover();
      return [button.closest("tr").dataset.id, detail];
    }));
    for (const [id, detail] of clientNotes) {
      assert.ok(detail.length > 1, id);
      if (id === "codex") assert.match(detail, /美国|US ChatGPT/);
      if (id === "anythingllm") {
        assert.match(detail, /Docker/);
        assert.doesNotMatch(detail, /离线|offline/);
      }
      if (id === "gemini" && !windows) {
        assert.match(detail, /Gemini\.app 普通聊天.*蓝色.*生成中.*绿色.*已完成.*正常结束.*10 秒|regular chats in Gemini\.app.*blue.*generating.*green.*finished.*green for 10 seconds.*ends normally/);
        assert.match(detail, /不读取聊天正文|without reading chat text/);
      } else {
        assert.equal(/执行中|is running/.test(detail), !windows && tasks.includes(id), id);
        assert.doesNotMatch(detail, /Gemini\.app 普通聊天|regular chats in Gemini\.app/);
      }
      assert.equal(/等待回复|needs a reply/.test(detail), !windows && questions.includes(id), id);
      if (!windows && id === "copilot") assert.match(detail, /任务状态仅限 GitHub Copilot CLI|Task status covers GitHub Copilot CLI only/);
    }
    const totalsByFeature = headings.map((_, i) => actual.filter(([, cells]) => cells[i] === "supported").length);
    assert.deepEqual(totalsByFeature, {
      lite: [11, 6, 4, 13, 15, 23, 60, 18], full: [12, 6, 4, 13, 15, 25, 60, 18], windows: [4, 0, 0, 1, 7, 9, 0, 0]
    }[edition]);
    const supportedIDs = feature => actual.filter(([, cells]) =>
      cells[headings.indexOf(feature)] === "supported").map(([id]) => id).sort();
    assert.deepEqual(supportedIDs("tasks"), windows ? [] : tasks.sort());
    const credits = ["copilot", "comate", "manus", "kiro"];
    assert.deepEqual(supportedIDs("credits"), windows ? [] : credits.sort());
    const quotas = ["claude-code", "grok-build", "grok-bot"];
    if (!windows) quotas.push("copilot", "codex", "antigravity", "gemini", "trae", "trae-intl", "minimax", "claude-duet");
    if (edition !== "lite") quotas.push("doubao");
    assert.deepEqual(supportedIDs("quota"), quotas.sort());
    assert.deepEqual(supportedIDs("forecast"), windows ? [] : ["antigravity", "claude-code", "claude-duet", "codex", "copilot", "gemini"]);
    assert.deepEqual(supportedIDs("tokens"), rows.filter(row => row.history).map(row => row.id).sort());
    const traffic = rows.filter(row => row.traffic !== "none").map(row => row.id);
    assert.deepEqual(supportedIDs("traffic"), traffic.sort());
    const stateFor = id => actual.find(([client]) => client === id)[1];
    const mac = windows ? "unavailable" : "supported";
    assert.deepEqual(stateFor("muse"), ["vendor", "unknown", "absent", "vendor", "unknown", "unknown", mac, "unknown"]);
    assert.deepEqual(stateFor("muse-code"), ["vendor", "unknown", "absent", "vendor", "unknown", mac, "unknown", "unknown"]);
    for (const id of ["goose", "grok-build", "kiro", "qoder", "vibe"])
      assert.equal(stateFor(id)[5], windows ? "unavailable" : "supported", id);
    for (const id of ["codex", "claude-code", "antigravity", "grok-bot", "gemini"])
      assert.equal(stateFor(id)[2], "absent");
    for (const id of ["trae", "minimax", "workbuddy", "workbuddy-ai", "qoder", "devin", "perplexity"])
      assert.equal(stateFor(id)[2], "unknown");
    for (const id of ["junie", "codebuddy"]) assert.equal(stateFor(id)[2], "vendor");
    assert.equal(stateFor("cline")[0], "unknown");
    assert.deepEqual(stateFor("gemini"), [mac, mac, "absent", mac, mac, mac, mac, mac]);
    assert.deepEqual(actual.filter(([, cells]) => cells[4] === "vendor").map(([id]) => id).sort(),
      ["openchamber", "openclaw", "paseo", "t3code"]);
    assert.equal(await page.locator("#catalog td.vendor").count(), 60);
    assert.equal(await page.locator("#catalog td.unavailable").count(), [3, 0, 132][index]);
    assert.equal(stateFor("anythingllm")[4], "absent");
    assert.equal(stateFor("openchamber")[1], "unknown");
    assert.equal(stateFor("lobehub")[5], "vendor");
    assert.equal(stateFor("chatglm")[2], "unknown");
    assert.equal(stateFor("chatbox")[0], "unknown");
    assert.equal(stateFor("trae")[3], "unknown");
    for (const feature of ["forecast", "accounts"])
      assert.equal(stateFor("claude-duet")[headings.indexOf(feature)], windows ? "unavailable" : "supported");
    assert.deepEqual(stateFor("claude-code"), ["supported", mac, "absent", "supported", "supported", "supported", mac, mac]);
    await page.locator('#catalog [data-id="claude-code"] .client-info').click();
    await note.waitFor({state:"visible", timeout:2000});
    const claudeNote = await note.locator("p").textContent();
    assert.match(claudeNote, windows
      ? /本机统计.*状态栏脚本.*剩余额度及重置时间|local tracking.*status line script.*remaining quota and reset times/
      : /Claude 桌面版.*重置时间.*状态栏|reset times.*Claude desktop.*status line/);
    assert.match(claudeNote, /不含 Claude 桌面聊天|excluding Claude desktop chats/);
    await page.keyboard.press("Escape");
    if (!windows) {
      for (const [id, pattern] of Object.entries({
        copilot: /桌面版.*官方 Copilot CLI.*VS Code 内置 Copilot 运行时.*不含编辑器共享进程.*独立窗口登录 GitHub.*每分钟自动刷新.*账号.*重置时间.*积分.*30 分钟.*CLI 和 VS Code|desktop app.*signed Copilot CLI.*VS Code’s bundled Copilot runtime.*Shared editor processes are excluded.*Sign in to GitHub.*separate window.*refreshes.*account.*reset times.*every minute.*credits.*30 minutes.*CLI and VS Code/,
        antigravity: /按模型组.*预测|model group.*forecasts/, gemini: /5 小时.*切换.*提问次数.*Gemini CLI.*不含桌面或网页|five-hour.*Switching.*Prompts.*Gemini CLI.*excluding desktop and web/,
        muse: /每周额度|weekly allowance/, "muse-code": /子代理|subagents/,
        goose: /本机用量账本|local usage ledger/, "grok-build": /已完成轮次|completed Grok Build turns/,
        vibe: /跨日会话|same day/, kiro: /Kiro CLI/, qoder: /部分托管模型|Some managed models/
      })) {
        await page.locator(`#catalog [data-id="${id}"] .client-info`).click();
        await note.waitFor({state:"visible", timeout:2000});
        assert.match(await note.locator("p").textContent(), pattern);
        await page.keyboard.press("Escape");
      }
      await page.locator('#catalog [data-id="claude-duet"] .client-info').hover();
      await note.waitFor({state:"visible", timeout:2000});
      const duetNote = await note.locator("p").textContent();
      assert.match(duetNote, /历史账号.*重置时间.*同一账号和组织.*整个套餐|account history.*reset times.*same account and organization.*whole plan/);
      assert.match(duetNote, /无法确认 Duet|Duet sign-in is unverified/);
      await page.keyboard.press("Escape");
    }
    assert.deepEqual(supportedIDs("reset"), windows ? ["claude-code"] : [
      "copilot", "codex", "claude-code", "claude-duet", "antigravity", "gemini", "trae-intl", "grok-build", "grok-bot", "minimax", "manus", "qoder", "kiro"
    ].sort());
    const accounts = ["codex", "claude-code", "trae", "trae-intl", "workbuddy", "workbuddy-ai", "codebuddy"];
    if (!windows) accounts.push("copilot", "claude-duet", "antigravity", "gemini", "dsh", "grok-build", "grok-bot", "kiro");
    assert.deepEqual(supportedIDs("accounts"), accounts.sort());
    assert.ok(await page.locator("#catalog td").evaluateAll(cells => cells.every(cell => {
      if (cell.className === "unknown") return getComputedStyle(cell, "::before").content === "none" && cell.hasAttribute("aria-label");
      const legend = document.querySelector("#capability-key ." + cell.className);
      const dot = getComputedStyle(cell, "::before");
      if (cell.className === "absent") {
        return dot.content === '"-"' && getComputedStyle(legend, "::before").content === dot.content &&
          cell.getAttribute("aria-label") === legend.textContent;
      }
      return dot.width === dot.height && parseFloat(dot.width) > 0 && dot.borderRadius === "50%" &&
        dot.backgroundColor === getComputedStyle(legend, "::before").backgroundColor &&
        cell.getAttribute("aria-label") === legend.textContent;
    })));
    assert.equal(await page.locator("#catalog thead th:visible").count(), 9);
    assert.ok(await page.locator(".catalog-scroll").evaluate(box => {
      if (box.getBoundingClientRect().right > innerWidth + 1) return false;
      box.scrollLeft = box.scrollWidth;
      const first = box.querySelector("thead th:first-child").getBoundingClientRect();
      const last = box.querySelector("thead th:last-child").getBoundingClientRect();
      box.scrollLeft = 0;
      return first.left >= 0 && last.right <= innerWidth + 1;
    }));
    assert.ok(await page.locator("#catalog a").evaluateAll(links =>
      links.length > 0 && links.every(link => link.protocol === "https:" && link.hostname)));
    const totals = await page.locator("#coverage").textContent();
    assert.deepEqual(totals.match(/\d+/g).map(Number),
      [rows.length, rows.filter(x => x.history).length,
        ...(windows ? [] : [traffic.length, tasks.length])]);
    await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
  }
  for (const i of [1, 2, 3, 0]) {
    const tab = page.locator("#tabs button").nth(i);
    await tab.click();
    assert.equal(await tab.getAttribute("aria-pressed"), "true");
    assert.deepEqual(await page.locator("#screen > :visible").evaluateAll(els => els.map(el => el.id)),
      [["clients", "system", "apps", "files"][i]]);
  }
  for (const control of ["theme", "statusbar"]) {
    const attribute = control === "theme" ? "class" : "hidden";
    const panel = page.locator("#panel");
    const before = await panel.getAttribute(attribute);
    await page.locator("#" + control).click();
    assert.notEqual(await panel.getAttribute(attribute), before);
    await page.locator("#" + control).click();
    assert.equal(await panel.getAttribute(attribute), before);
  }
}

async function main() {
  const browser = await chromium.launch({channel: "chrome"});
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({viewport: {width, height: 900}, locale: "zh-CN"});
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });
      page.on("requestfailed", r => { if (r.url().startsWith(base)) errors.push(r.url() + " " + r.failure()?.errorText); });
      page.on("response", r => { if (r.status() >= 400) errors.push(r.url()); });
      await page.route("**/*", route => route.request().url().startsWith(base) ? route.continue() : route.abort());
      async function checkImages() {
        // A new document can cancel the previous favicon request after the last img decodes.
        await page.evaluate(async () => {
          const icon = new Image();
          icon.src = document.querySelector('link[rel="icon"]').href;
          await Promise.all([...document.images, icon].map(img => img.decode()));
        });
        await page.waitForLoadState("networkidle");
      }
      async function checkPage(path, lang) {
        await page.waitForURL(base + path, { waitUntil: "load" });
        assert.equal(page.url(), base + path);
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        const title = (await page.locator("h1").textContent()).trim();
        assert.match(title, lang === "en" ? /[a-zA-Z]{3}/ : /[一-龥]/);
        await checkImages();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        console.log(width, path || "home", lang, "OK");
      }
      await page.goto(base);
      for (const lang of ["zh-CN", "en"]) {
        if (lang === "en") await page.locator("#language").click();
        await checkPage("", lang);
        assert.ok(await page.locator('a[href^="#"]').evaluateAll(links =>
          links.length > 0 && links.every(a => document.getElementById(a.hash.slice(1)))));
        await checkDemo(page);
        for (const path of ["privacy.html", "terms.html"]) {
          const link = page.locator('footer a[href="./' + path + '"]');
          assert.equal(await link.count(), 1, path);
          await link.click();
          await checkPage(path, lang);
          await page.locator('footer a[href="./"]').click();
          await page.waitForURL(base, { waitUntil: "load" });
          assert.equal(page.url(), base);
          assert.equal(await page.locator("html").getAttribute("lang"), lang);
          await checkImages();
        }
      }
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
