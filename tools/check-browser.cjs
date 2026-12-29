// Run against a loopback preview only. No access to the live site or external assets.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const versions = require("../releases/selected.json");
const base = "http://127.0.0.1:" + Number(process.argv[2]) + "/ebbit-portal/";

async function checkDemo(page) {
  for (const [index, edition] of ["lite", "full", "windows"].entries()) {
    await page.locator("#platforms button").nth(index).click();
    const rows = require("../releases/" + edition + "-" + versions[edition] + ".json").clients;
    const expected = rows.map(row => [row.id, row.usage, row.history, row.traffic,
      "./assets/" + (row.id === "codex" && edition !== "windows" ? "openai.svg" : row.icon + ".png")]);
    const actual = await page.locator("#catalog li").evaluateAll(items => items.map(el => [
      el.dataset.id, el.parentNode.id === "usage-grid", !!el.querySelector(".history"),
      el.dataset.speed, el.querySelector("img").getAttribute("src")
    ]));
    assert.deepEqual(actual.sort(), expected.sort());
    assert.ok(await page.locator("#catalog a").evaluateAll(links =>
      links.length > 0 && links.every(link => link.protocol === "https:" && link.hostname)));
    const totals = await page.locator("#coverage").textContent();
    assert.deepEqual(totals.match(/\d+/g).map(Number),
      [rows.filter(x => x.usage).length, rows.filter(x => x.history).length]);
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
