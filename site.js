const clients = [
  ["codex", "Codex", "5 小时剩余", 76, [124,72,220,108,65,191,103,136,68,192,147,224,98,168]],
  ["claude-code", "Claude Code", "本周剩余", 48, [80,93,48,110,52,131,90,113,185,135,72,94,148,215]],
  ["trae", "Trae CN", "订阅剩余", 85, [149,118,74,92,133,162,85,185,130,85,98,183,124,66]]
];
const period = document.querySelector("#period");
const list = document.querySelector("#clients");
const bars = document.querySelector("#bars");
let selected = 0;
clients.forEach(([icon, name, label, remaining], index) => {
  const row = document.createElement("button");
  row.innerHTML = '<img alt="" width="26" height="26" src="./assets/' + icon + '.png"><b>' + name +
    '</b><small>' + label + '</small><span class="track"><i style="width:' + remaining + '%"></i></span><b>' + remaining + '%</b>';
  row.onclick = () => { selected = index; render(); };
  list.append(row);
});
function total(values) {
  return (values.reduce((a,b) => a+b, 0) * 1000).toLocaleString("en-US");
}
const traeWeek = clients.find(([id]) => id === "trae")[4].slice(-7);
document.querySelector("#trae-total").textContent = total(traeWeek);
for (const value of traeWeek) {
  const bar = document.createElement("i");
  bar.style.height = value / Math.max(...traeWeek) * 100 + "%";
  document.querySelector(".spark").append(bar);
}
function render() {
  const [, name,,, data] = clients[selected];
  const values = data.slice(-Number(period.value));
  [...list.children].forEach((item, i) => item.setAttribute("aria-pressed", i === selected));
  document.querySelector("#chart-title").textContent = name + t(" · Token"," · Tokens");
  document.querySelector("#total").textContent = total(values);
  bars.replaceChildren();
  values.forEach((value, i) => {
    const days = values.length - 1 - i;
    const label = days ? days + t("天前","d ago") : t("今天","Today");
    const bar = document.createElement("div");
    bar.style.setProperty("--height", value / Math.max(...values) * 90 + "%");
    bar.title = label + " · " + value + t(",000 Token",",000 tokens");
    bar.setAttribute("aria-label", bar.title);
    bar.innerHTML = "<span></span><small>" + (values.length === 7 || i === 0 || i === 13 ? label : "") + "</small>";
    bars.append(bar);
  });
}
period.onchange = render;

const language = document.getElementById("language");
const pageTitle = document.title;
const description = document.querySelector("meta[name=description]");
const pageDescription = description.content;
const localized = [...document.querySelectorAll("[data-en]")].map(el => [el, el.textContent]);
const labels = [...document.querySelectorAll("[data-label]")].map(el => [el, el.ariaLabel]);
let english = !navigator.language.toLowerCase().startsWith("zh");
try {
  const saved = localStorage.getItem("ebbit.language");
  if (saved === "en" || saved === "zh") english = saved === "en";
} catch { /* Language switching also works when storage is blocked. */ }
const t = (zh, en) => english ? en : zh;

const usageGrid = document.getElementById("usage-grid");
const speedList = document.getElementById("speed-list");
const platforms = [...document.querySelectorAll("#platforms button")];
let platform = 0;
// Quota columns correspond to Lite, Full and Windows. A link to the provider
// does not count as a quota reading. Token history is independent of quota.
const usageClients = [
  ["codex", "Codex", ["yes","yes",null], "all"],
  ["claude-code", "Claude Code", ["record","record",null], "all"],
  ["antigravity", "Antigravity", ["model","model",null], "all"],
  ["dsh", "DeepSeek Harness", ["balance","balance",null], "all"],
  ["trae", "Trae CN", ["credits","credits",null], "full-win"],
  ["trae-intl", "Trae Global", ["yes","yes",null], "full-win"],
  ["workbuddy", "WorkBuddy", [null,"credits",null], "all"],
  ["workbuddy-ai", "WorkBuddy AI", [null,"credits",null], "all"],
  ["codebuddy", "WorkBuddy Code", [null,"credits",null], "all"],
  ["grok-build", "Grok Build", ["yes","yes","yes"]],
  ["grok-bot", "Grok Bot", ["shared","shared","shared"]],
  ["doubao", "Doubao", ["link","member","member"]]
];
// Additional macOS usage cards. History is independent of account credits.
const macUsageClients = [
  ["qianwen", "Qianwen", ["activity","activity"]],
  ["ima", "Tencent ima", ["activity","activity"]],
  ["manus", "Manus", ["webCredits","webCredits"]],
  ["hermes-desktop", "Hermes Desktop", ["models","models"], "mac"],
  ["cline", "Cline Desktop", ["cost","cost"], "mac"],
  ["kilo", "Kilo Desktop", ["cost","cost"], "mac"],
  ["copilot", "GitHub Copilot", ["cliUsage","cliUsage"], "mac"],
  ["qwen", "Qwen Code", [null,null], "mac"],
  ["kimi", "Kimi / Kimi Code", [null,null], "mac"],
  ["opencode", "OpenCode", ["models","models"], "mac"],
  ["openclaw", "OpenClaw", ["models","models"], "mac"],
  ["qoder", "Qoder", ["webCredits","webCredits"]],
  ["kiro", "Kiro", ["planCredits","planCredits"]],
  ["gemini", "Gemini", ["prompts","prompts"]],
  ["microsoft-copilot", "Microsoft Copilot", ["profile","profile"]],
  ["claude-duet", "Claude Duet", ["claudePlan","claudePlan"]]
];
const usageOnly = new Set(["copilot","qwen"]);
const builtInSpeed = new Set(["claude-code","codex","workbuddy","workbuddy-ai","codebuddy","trae","trae-intl","dsh","doubao"]);
const namesZh = {qianwen:"千问", ima:"腾讯 ima", trae:"Trae 国内版", "trae-intl":"Trae 国际版", doubao:"豆包", yuanbao:"腾讯元宝", chatglm:"智谱清言"};
// Desktop bundles are eligible after signature recognition. CLI-only and
// extension-only detection entries do not qualify as speed support.
const speedClients = [
  ["aionui", "AionUi"],
  ["amp", "Amp"],
  ["anythingllm", "AnythingLLM"],
  ["lm-studio-bionic", "LM Studio Bionic"],
  ["boltai", "BoltAI"],
  ["chatbox", "Chatbox AI"],
  ["chatglm", "ChatGLM"],
  ["chatwise", "ChatWise"],
  ["cherry-studio", "Cherry Studio"],
  ["devin", "Devin Desktop"],
  ["goose", "goose"],
  ["granola", "Granola"],
  ["jan", "Jan"],
  ["lm-studio", "LM Studio"],
  ["lobehub", "LobeHub"],
  ["macwhisper", "MacWhisper"],
  ["vibe", "Mistral Vibe"],
  ["msty", "Msty Studio"],
  ["open-webui", "Open WebUI Desktop"],
  ["openchamber", "OpenChamber"],
  ["paseo", "Paseo"],
  ["perplexity", "Perplexity"],
  ["poe", "Poe"],
  ["superwhisper", "Superwhisper"],
  ["t3code", "T3 Code"],
  ["yuanbao", "Tencent Yuanbao"],
  ["warp", "Warp"],
  ["wispr-flow", "Wispr Flow"],
  ["zed", "Zed"],
];
// Keep client links on official homepages, including shared brand domains.
const officialSites = {
  "qianwen": "https://www.qianwen.com/download",
  "ima": "https://ima.qq.com/",
  "manus": "https://manus.im/desktop",
  "qwen": "https://github.com/QwenLM/qwen-code",
  "copilot": "https://github.com/features/copilot",
  "aionui": "https://www.aionui.com/",
  "amp": "https://ampcode.com/",
  "antigravity": "https://antigravity.google/",
  "anythingllm": "https://anythingllm.com/",
  "boltai": "https://boltai.com/",
  "chatbox": "https://chatboxai.app/",
  "chatglm": "https://chatglm.cn/",
  "chatgpt": "https://chatgpt.com/",
  "chatwise": "https://chatwise.app/",
  "cherry-studio": "https://www.cherryai.com.cn/",
  "claude-code": "https://claude.com/",
  "claude-duet": "https://claude.com/product/claude-duet",
  "cline": "https://cline.bot/",
  "codebuddy": "https://www.codebuddy.cn/",
  "codex": "https://openai.com/",
  "devin": "https://devin.ai/",
  "doubao": "https://www.doubao.com/",
  "dsh": "https://www.deepseek.com/",
  "gemini": "https://gemini.google.com/",
  "goose": "https://goose-docs.ai/",
  "granola": "https://www.granola.ai/",
  "grok-bot": "https://grok.com/",
  "grok-build": "https://grok.com/",
  "hermes-desktop": "https://hermesagent.com/",
  "jan": "https://www.jan.ai/",
  "kilo": "https://kilo.ai/",
  "kimi": "https://www.kimi.com/",
  "kiro": "https://kiro.dev/",
  "lm-studio": "https://lmstudio.ai/",
  "lm-studio-bionic": "https://lmstudio.ai/",
  "lobehub": "https://lobehub.com/",
  "macwhisper": "https://www.macwhisper.com/",
  "microsoft-copilot": "https://copilot.com/",
  "msty": "https://msty.ai/",
  "open-webui": "https://openwebui.com/",
  "openchamber": "https://openchamber.dev/",
  "openclaw": "https://openclaw.ai/",
  "opencode": "https://opencode.ai/",
  "paseo": "https://paseo.sh/",
  "perplexity": "https://www.perplexity.ai/",
  "poe": "https://poe.com/",
  "qoder": "https://qoder.com/",
  "superwhisper": "https://superwhisper.com/",
  "t3code": "https://t3.codes/",
  "trae": "https://www.trae.cn/",
  "trae-intl": "https://www.trae.ai/",
  "vibe": "https://mistral.ai/",
  "warp": "https://www.warp.dev/",
  "wispr-flow": "https://wisprflow.ai/",
  "workbuddy": "https://www.workbuddy.cn/",
  "workbuddy-ai": "https://www.workbuddy.ai/",
  "yuanbao": "https://yuanbao.tencent.com/",
  "zed": "https://zed.dev/"
};
function productLink(id, text) {
  const link = document.createElement("a");
  link.href = officialSites[id];
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = text;
  return link;
}
function renderCatalog() {
  const windows = platform === 2;
  const quotas = {
    yes: t("额度","Quota"), record: t("额度记录","Saved quota"), model: t("模型额度","Model quota"),
    balance: t("余额","Balance"), credits: t("积分","Credits"), shared: t("共享额度","Shared quota"),
    member: t("会员额度","Member quota"), link: t("额度官网入口","Quota link"),
    cost: t("记录费用","Recorded cost"), cliUsage: t("CLI 积分消耗","CLI credits used"),
    activity: t("前台时长与次数","Time and activations"),
    models: t("模型与费用","Models and cost"), webCredits: t("官网积分","Web credits"),
    planCredits: t("套餐积分","Plan credits"), prompts: t("缓存提问次数","Cached prompts"),
    profile: t("账号记录","Local profile"), claudePlan: t("Claude 共享额度","Shared Claude quota")
  };
  const items = windows ? usageClients : usageClients.concat(macUsageClients, speedClients);
  const usage = [], traffic = [];
  for (const [id, name, byEdition, history] of items) {
    const quota = byEdition?.[platform];
    const hasTokens = history === "all" || (history === "mac" && !windows) || (history === "full-win" && platform !== 0);
    const item = document.createElement("li");
    item.dataset.id = id;
    item.dataset.speed = windows || usageOnly.has(id) ? "none" : builtInSpeed.has(id) ? "builtin" : "desktop";
    const title = t(namesZh[id] || name, name);
    const icon = document.createElement("picture");
    const image = new Image(36, 36);
    image.alt = "";
    const combined = !windows && id === "codex";
    image.src = combined ? "./assets/openai.svg" : "./assets/" + id + ".png";
    icon.append(image);
    item.append(icon);
    if (!byEdition) {
      item.append(productLink(id, title));
      traffic.push(item);
      continue;
    }
    const label = document.createElement("strong");
    if (combined) {
      label.append(productLink("chatgpt", "ChatGPT"), " / ", productLink("codex", "Codex"));
    } else {
      label.append(productLink(id, title));
    }
    const features = document.createElement("div");
    function tag(text, type) {
      const badge = document.createElement("span");
      badge.className = type;
      badge.textContent = text;
      features.append(badge);
    }
    if (item.dataset.speed !== "none") {
      tag(builtInSpeed.has(id) ? t("网速","Speed") : t("桌面版网速","Desktop speed"), "speed");
    }
    if (quota) tag(quotas[quota], ["link", "profile", "prompts", "activity"].includes(quota) ? "external" : "quota");
    if (id === "kimi") tag(t("Kimi Code Token 历史","Kimi Code token history"), "history");
    else if (hasTokens) tag(combined ? t("Codex Token 历史","Codex token history") : t("Token 历史","Token history"), "history");
    item.append(label, features);
    usage.push(item);
  }
  usageGrid.replaceChildren(...usage);
  speedList.replaceChildren(...traffic);
  document.getElementById("speed-group").hidden = !traffic.length;
  platforms.forEach((button, i) => button.setAttribute("aria-pressed", i === platform));
}
platforms.forEach((button, i) => {
  button.onclick = () => { platform = i; renderCatalog(); };
});
function applyLanguage() {
  document.documentElement.lang = t("zh-CN","en");
  document.title = t(pageTitle, "Ebbit · AI usage for macOS and Windows");
  description.content = t(pageDescription, "Explore AI quotas and token history in Ebbit Lite and Full for Mac, and preview the upcoming Windows edition.");
  localized.forEach(([el, zh]) => el.textContent = t(zh, el.dataset.en));
  labels.forEach(([el, zh]) => el.setAttribute("aria-label", t(zh, el.dataset.label)));
  language.textContent = t("English","中文");
  language.lang = t("en","zh-CN");
  language.setAttribute("aria-label", t("Switch to English","切换至简体中文"));
  const fields = [t("5 小时剩余","5h left"),t("本周剩余","Week left"),t("订阅剩余","Plan left")];
  list.querySelectorAll("small").forEach((el, i) => el.textContent = fields[i]);
  renderCatalog();
  render();
}
language.onclick = () => {
  english = !english;
  try { localStorage.setItem("ebbit.language", t("zh","en")); } catch {}
  applyLanguage();
};
applyLanguage();


const waves = document.querySelector("#waves");
for (let i = 0; i < 44; i++) {
  const curve = document.createElementNS(waves.namespaceURI, "path");
  curve.setAttribute("d", "M-50 " + (270+i*5) + " C340 " + (730-i*4) + " 470 " + (170+i*10) +
    " 808 " + (380+i*3) + " S1190 " + (80+i*9) + " 1500 " + (62+i*3));
  waves.append(curve);
}
