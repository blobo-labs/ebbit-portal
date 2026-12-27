// A fixed Sunday sample. Quota windows are independent of the local token totals.
// https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
// https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan
const demoClients = [
  {id:"codex", name:"ChatGPT / Codex", source:"Codex", accounts:[
    {label:"Pro · A7F2", recorded:"14:30", limits:[["week",76,"12/30 09:00"]], days:[136,68,192,147,224,98,168]},
    {label:"Plus · 3C8B", recorded:"13:12", limits:[["5h",35,"12/27 16:20"],["week",82,"01/01 12:00"]], days:[38,115,46,84,53,92,60]},
    // Standard seat. Premium has a weekly window only.
    {label:"Business · F681", seat:"standard", recorded:"10:46", limits:[["5h",94,"12/27 15:30"],["week",23,"12/28 08:00"]], days:[90,142,109,195,256,119,24]}
  ]},
  {id:"claude-code", name:"Claude", source:"Claude Code", accounts:[
    {label:"Pro · 75DE", recorded:"14:27", limits:[["5h",62,"12/27 18:00"],["week",48,"12/29 09:00"]], days:[113,185,135,72,94,148,215]},
    {label:"Max · 09A4", recorded:"11:54", limits:[["5h",88,"12/27 15:45"],["week",71,"12/31 10:00"]], days:[58,36,102,32,61,95,49]},
    {label:"Free · 6CA0", limits:[], days:[8,2,0,7,2,5,3]}
  ]}
];
const list = document.querySelector("#clients");
const trend = document.querySelector("#trend");
const bars = document.querySelector("#bars");
const formatCount = value => value.toLocaleString("en-US");
const sum = values => values.reduce((a,b) => a+b, 0);
// The two feature previews use the same accounts and reporting week as the hero.
const codexAccounts = demoClients.find(client=>client.id==="codex").accounts;
const codexWeek = codexAccounts[0].days.map((_,day)=>sum(codexAccounts.map(account=>account.days[day])));
document.querySelector("#feature-total").textContent = formatCount(sum(codexWeek)*1000);
for (const value of codexWeek) {
  const bar = document.createElement("i");
  bar.style.height = value / Math.max(...codexWeek) * 100 + "%";
  document.querySelector("#feature-week").append(bar);
}
for (const account of codexAccounts) {
  const weekly = account.limits.find(([type])=>type==="week");
  if (!weekly) continue;
  const row = document.createElement("div");
  row.className = "pair";
  row.innerHTML = `<span>${account.label}</span><b>${weekly[1]}%</b>`;
  document.querySelector("#weekly-accounts").append(row);
}
// Store daily input, output and cache hits, then aggregate the same records for each range.
for (const client of demoClients) {
  client.accounts.forEach((account, index) => {
    account.history = Array.from({length:726}, (_,i) => {
      const date = new Date(Date.UTC(2025,0,1+i));
      const tokens = 1000*(i>=719 ? account.days[i-719] : 20+(i*37+index*71)%160);
      const input = Math.round(tokens*(72+(i+index)%14)/100);
      return {date, input, output:tokens-input, cached:Math.round(input*(34+(i*7+index)%40)/100)};
    });
  });
}
function render() {
  const expanded = [...list.children].map(row=>row.open);
  list.replaceChildren();
  demoClients.forEach((client,index)=>{
    const card = document.createElement("details");
    card.open = expanded[index] ?? index===0;
    const today = sum(client.accounts.map(a=>a.days.at(-1)))*1000;
    card.innerHTML = `<summary><img width="24" height="24" alt="" src="./assets/${client.id}.png">${client.name}</summary>
      <div class="source-note">${index===0 ? t("当前账号为官方额度 · 其他按记录显示","Live quota for current account · Saved records for others") : t("按会话归属账号 · 额度按最近记录显示","Accounts by session · Last recorded quota")}</div>
      <div class="local-total">${t("今日"+(index===0?" Codex · 本机":" Claude Code"),client.source+" today")} <b>${formatCount(today)} Token</b></div>`;
    client.accounts.forEach(account=>{
      const group = document.createElement("div");
      group.className = "demo-account";
      group.innerHTML = `<div class="line"><b>${account.label}</b>${account.recorded ? `<small>${t("记录于 ","Recorded ")}12/27 ${account.recorded}</small>` : ""}</div>
        <div>${t("今日 ","Today ")}${formatCount(account.days.at(-1)*1000)} Token</div>`;
      if (!account.limits.length) {
        const note = document.createElement("span");
        note.textContent = t("免费版暂无可用的额度记录","No quota records for Free");
        group.append(note);
      }
      account.limits.forEach(([windowType,remaining,reset])=>{
        const row = document.createElement("div");
        row.className = "window";
        row.innerHTML = `<span>${windowType==="week"?t("每周","Weekly"):t("5 小时","5 hr")}</span>
          <span class="track"><i style="width:${remaining}%"></i></span>
          <span>${t("剩余 ","Left ")}${remaining}%</span><span>${reset}${t(" 重置"," reset")}</span>`;
        group.append(row);
      });
      card.append(group);
    });
    const action = document.createElement("button");
    action.className = "show-trend";
    action.textContent = t("Token 趋势","Token trends");
    action.setAttribute("aria-controls","trend");
    action.onclick = ()=>{
      active = client;
      filter = -1;
      range = 0;
      selectedBar = null;
      document.querySelector("#chart-title").textContent = client.name+t(" · Token 趋势"," · Token trends");
      segments("accounts",[t("全部账号","All accounts"),...client.accounts.map(a=>a.label)],i=>filter=i-1);
      segments("period",t(["今日","7 日","周","月","年"],["Today","7 days","Week","Month","Year"]),i=>range=i);
      drawTrend();
      trend.showPopover();
    };
    card.append(action);
    list.append(card);
  });
  const balances = [
    {id:"kiro", name:"Kiro", plan:"Pro · C4D2", source:t("Kiro IDE · 本机积分记录","Kiro IDE · Cached credits"),
     amount:t("剩余 640 / 1,000 积分","640 / 1,000 credits left"), reset:"01/01 08:00",
     note:t("Kiro IDE 的积分记录不含每日 Token 数，无法从积分推算 Token 趋势。","Kiro IDE credits cannot be converted to daily token counts.")},
    {id:"trae", name:t("Trae 国内版","Trae CN"), plan:t("账号 · 83A2","Account · 83A2"), source:t("官方 CLI · 钱包与订阅","Official CLI · Wallet and subscription"),
     amount:t("钱包剩余 866.11 积分","866.11 wallet credits left"),
     subscription:t("订阅剩余 72% · 01/08 到期","Subscription 72% left · Ends Jan 8"),
     note:t("钱包积分和订阅额度分开计算，订阅到期日不是积分重置日。Lite 不统计 Trae 本机 Token。","Wallet credits and subscription quota are separate. The subscription end date is not a credit reset. Lite does not count local Trae tokens.")},
    {id:"trae-intl", name:t("Trae 国际版","Trae Global"), plan:"Pro · 42B1", source:t("官网账号 · 美元额度","Web account · USD allowance"),
     amount:t("剩余 $12.80 / $20.00","Remaining $12.80 / $20.00"), reset:"01/03 09:00",
     note:t("Lite 只能查询 Trae 额度。Full 可按天统计这台 Mac 上保留的 Trae 项目记录。","Lite shows Trae quota. Full can chart daily tokens from Trae projects saved on this Mac.")}
  ];
  balances.forEach(({id,name,plan,source,amount,reset,subscription,note},i)=>{
    const card=document.createElement("details");
    card.open=expanded[demoClients.length+i] ?? false;
    card.innerHTML=`<summary><img width="24" height="24" alt="" src="./assets/${id}.png">${name}</summary>
      <div class="source-note">${source}</div>
      <div class="demo-account"><div class="line"><b>${plan}</b><small>${t("读取于 ","Checked ")}12/27 14:20</small></div>
      <div>${amount}</div><small>${subscription ?? (t("重置时间 ","Resets ") + reset)}</small></div>
      <button class="show-trend" popovertarget="usage-note">${t("Token 趋势","Token trends")}</button>`;
    card.querySelector("button").onclick=()=>document.querySelector("#usage-note").textContent=note;
    list.append(card);
  });
}
let active, filter, range, selectedBar;
function segments(id, labels, change) {
  const group = document.getElementById(id);
  group.replaceChildren();
  labels.forEach((label,i)=>{
    const button=document.createElement("button");
    button.textContent=label;
    button.onclick=()=>{change(i);selectedBar=null;drawTrend()};
    group.append(button);
  });
}
function drawTrend() {
  for (const [id,current] of [["accounts",filter+1],["period",range]]) {
    [...document.getElementById(id).children].forEach((button,i)=>button.setAttribute("aria-pressed",i===current));
  }
  const count = [1,7,7,12,2][range];
  const bins = Array.from({length:count},()=>({input:0,output:0,cached:0}));
  const accounts = filter<0 ? active.accounts : [active.accounts[filter]];
  for (const account of accounts) {
    account.history.forEach(({date,input,output,cached},i)=>{
      const year = date.getUTCFullYear();
      const daysAgo = account.history.length-1-i;
      const index = [-daysAgo,6-daysAgo,6-Math.floor(daysAgo/7),year===2026?date.getUTCMonth():-1,year-2025][range];
      if(index<0)return;
      bins[index].input+=input;
      bins[index].output+=output;
      bins[index].cached+=cached;
    });
  }
  const headings = t(["今日用量","本周 · 12/21 – 12/27","近 7 周 · 每周一开始","2026 年 · 按月","所有年份 · 按年"],
    ["Today’s usage","This week · Dec 21–27","Last 7 weeks · Starting Monday","2026 · Monthly","All years · Yearly"]);
  const weekly=["11/9","11/16","11/23","11/30","12/7","12/14","12/21"];
  const label = i => ["",t("一二三四五六日"[i],["Mon","Tue","Wed","Thu","Fri","Sat","Sun"][i]),weekly[i],i+1,2025+i][range];
  const rows = selectedBar===null ? bins : [bins[selectedBar]];
  const input=sum(rows.map(r=>r.input)),output=sum(rows.map(r=>r.output)),cached=sum(rows.map(r=>r.cached));
  document.querySelector("#period-name").textContent=selectedBar===null?headings[range]:[null,"12/"+(21+selectedBar),weekly[selectedBar],t((selectedBar+1)+" 月","Month "+(selectedBar+1)),2025+selectedBar][range];
  document.querySelector("#total").textContent=formatCount(input+output);
  const hint=document.querySelector("#bar-hint");
  hint.hidden=!range || selectedBar!==null;
  document.querySelector("#show-total").hidden=selectedBar===null;
  bars.hidden=!range;
  bars.replaceChildren();
  const peak=Math.max(...bins.map(r=>r.input+r.output));
  if(range)bins.forEach(({input,output},i)=>{
    const button=document.createElement("button");
    button.style.setProperty("--height",(input+output)/peak*94+"%");
    button.title=label(i)+" · "+formatCount(input+output)+" Token";
    button.setAttribute("aria-label",button.title);
    button.setAttribute("aria-pressed",i===selectedBar);
    button.innerHTML="<span></span><small>"+label(i)+"</small>";
    button.onclick=()=>{selectedBar=selectedBar===i?null:i;drawTrend();bars.children[i].focus({preventScroll:true})};
    bars.append(button);
  });
  const metrics=document.querySelector("#metrics");
  metrics.replaceChildren();
  [formatCount(input),formatCount(output),formatCount(cached),(cached/input*100).toFixed(1)+"%"].forEach((value,i)=>{
    const item=document.createElement("div");
    item.innerHTML="<small>"+t(["输入","输出","缓存命中","缓存命中率"],["Input","Output","Cache hits","Hit rate"])[i]+"</small><b>"+value+"</b>";
    metrics.append(item);
  });
}
document.querySelector("#show-total").onclick=()=>{selectedBar=null;drawTrend()};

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
  ["trae", "Trae CN", ["walletPlan","walletPlan",null], "full-win"],
  ["trae-intl", "Trae Global", ["dollarQuota","dollarQuota",null], "full-win"],
  ["workbuddy", "WorkBuddy", [null,"credits",null], "all"],
  ["workbuddy-ai", "WorkBuddy AI", [null,"credits",null], "all"],
  ["codebuddy", "WorkBuddy Code", [null,"credits",null], "all"],
  ["grok-build", "Grok Build", ["yes","yes","yes"]],
  ["grok-bot", "Grok Bot", ["shared","shared","shared"]],
  ["doubao", "Doubao", ["link","member","member"]]
];
// Additional macOS usage cards. History is independent of account credits.
const macUsageClients = [
  ["minimax", "MiniMax Code", ["miniPlan","miniPlan"]],
  ["junie", "JetBrains AI · Junie", [null,null], "mac"],
  ["comate", "Baidu Comate", ["webCredits","webCredits"]],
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
const namesZh = {comate:"百度 Comate", qianwen:"千问", ima:"腾讯 ima", trae:"Trae 国内版", "trae-intl":"Trae 国际版", doubao:"豆包", yuanbao:"腾讯元宝", chatglm:"智谱清言"};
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
  "minimax": "https://code.minimax.cn/",
  "comate": "https://comate.baidu.com/zh/download/ai-ide",
  "junie": "https://junie.jetbrains.com/docs/junie-cli.html",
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
function supportsHistory(history, edition) {
  return history === "all" || (history === "mac" && edition !== 2) || (history === "full-win" && edition !== 0);
}
function clientName(id, name) {
  return t(namesZh[id] || name, name);
}
function renderHistoryComparison() {
  const clients = usageClients.concat(macUsageClients);
  const forEdition = edition => clients.filter(([, , , history]) => supportsHistory(history, edition));
  const lite = forEdition(0);
  const full = forEdition(1);
  const extra = full.filter(client => !lite.includes(client)).map(([id, name]) => clientName(id, name));
  const count = n => t(n + " 个客户端", n + (n === 1 ? " client" : " clients"));
  const names = english ? new Intl.ListFormat("en").format(extra) : extra.join("、");
  document.getElementById("history-lite").textContent = count(lite.length);
  document.getElementById("history-full").textContent = count(full.length) +
    (names ? t("，含 ", ", including ") + names : "");
}
function renderCatalog() {
  const windows = platform === 2;
  const quotas = {
    yes: t("额度","Quota"), record: t("额度记录","Saved quota"), model: t("模型额度","Model quota"),
    walletPlan: t("积分与订阅额度","Credits and plan quota"), dollarQuota: t("美元额度","USD allowance"),
    balance: t("余额","Balance"), credits: t("积分","Credits"), shared: t("共享额度","Shared quota"),
    member: t("会员额度","Member quota"), link: t("额度官网入口","Quota link"),
    cost: t("记录费用","Recorded cost"), cliUsage: t("CLI 积分消耗","CLI credits used"),
    miniPlan: t("中国站套餐额度","China plan quota"),
    activity: t("前台时长与次数","Time and activations"),
    models: t("模型与费用","Models and cost"), webCredits: t("官网积分","Web credits"),
    planCredits: t("套餐积分","Plan credits"), prompts: t("缓存提问次数","Cached prompts"),
    profile: t("账号记录","Local profile"), claudePlan: t("Claude 共享额度","Shared Claude quota")
  };
  const items = windows ? usageClients : usageClients.concat(macUsageClients, speedClients);
  const usage = [], traffic = [];
  for (const [id, name, byEdition, history] of items) {
    const quota = byEdition?.[platform];
    const hasTokens = supportsHistory(history, platform);
    const item = document.createElement("li");
    item.dataset.id = id;
    item.dataset.speed = windows || usageOnly.has(id) ? "none" : builtInSpeed.has(id) ? "builtin" : "desktop";
    const title = clientName(id, name);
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
    if (hasTokens && id === "junie") tag(t("CLI Token 历史","CLI token history"), "history");
    else if (hasTokens && id === "kimi") tag(t("Kimi Code Token 历史","Kimi Code token history"), "history");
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
  document.querySelectorAll("[popover]:popover-open").forEach(el=>el.hidePopover());
  renderCatalog();
  renderHistoryComparison();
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
