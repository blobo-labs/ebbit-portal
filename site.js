// A fixed Sunday sample. Quota windows are independent of the local token totals.
// https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits
// https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan
const demoClients = [
  {id:"codex", name:"ChatGPT / Codex", source:"Codex", accounts:[
    {label:"Pro · A7F2", recorded:"14:30", limits:[["week",76,"12/30 09:00"]], days:[136,68,192,147,224,98,166]},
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

const icon = id => `<img alt="" width="24" height="24" src="./assets/${id}.png">`;
const line = (left,right) => `<div class="line"><span>${left}</span><span>${right}</span></div>`;
const traffic = {codex:[124,842], "claude-code":[86,435], kiro:[35,196],trae:[25,114],"trae-intl":[12,48]};
const selected=new Set(["codex","claude-code","kiro","CPU","MEM"]);
const speeds={codex:["24.8","846"],"claude-code":["12.6","316"],kiro:["4.2","52.3"],trae:["5.8","73.4"],"trae-intl":["2.1","14.5"]};
const bar=document.querySelector("#statusbar");
let metrics=[];
function updateBar(){
  const rate=(up,down,unit="KB/s")=>`<span class="rates">↑ ${up} <small>KB/s</small><br>↓ ${down} <small>${unit}</small></span>`;
  bar.innerHTML=Object.keys(speeds).filter(id=>selected.has(id)).map(id=>
    `<span>${icon(id)}${rate(...speeds[id])}</span>`).join("")+
    metrics.filter(([key])=>selected.has(key)).map(([key,,value,short])=>
      `<span>${key==="NET"?rate("124","3.2","MB/s"):`<span class="metric">${short||value}<small>${key}</small></span>`}</span>`).join("")||"Ebbit";
}
bar.onclick=()=>{
  const panel=document.querySelector("#panel");
  panel.hidden=!panel.hidden;
  bar.setAttribute("aria-expanded",!panel.hidden);
};
function check(id,label){
  return `<input type="checkbox" data-cell="${id}" aria-label="${t("在菜单栏显示 ","Show in menu bar: ")+label}" ${selected.has(id)?"checked":""}>`;
}
document.querySelector("#screen").addEventListener("change",e=>{
  const key=e.target.dataset.cell;
  if(!key)return;
  if(e.target.checked)selected.add(key);else selected.delete(key);
  updateBar();
});
function heading(id,name,brief,context,note){
  return `<summary><span class="grip">≡</span>${icon(id)}${name}<span class="chevron">›</span><small>${brief}</small><button class="refresh" aria-label="${t("刷新","Refresh")}">↻</button>${check(id,name)}</summary>
    <div class="source-note">${line(context,`<button popovertarget="usage-note" data-note="${note}">${t("额度规则","Quota rules")} ⓘ</button>`)}</div>`;
}
list.addEventListener("click",e=>{
  const btn=e.target.closest("button");
  if(btn?.dataset.note)document.querySelector("#usage-note").textContent=btn.dataset.note;
  if(btn?.classList.contains("refresh")){
    e.preventDefault();
    btn.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:550});
  }
});
function daily(id){
  const metric=(arrow,label,amount)=>`<div><span><b>${arrow}</b> ${label}</span><strong>${amount} <small>MB</small></strong></div>`;
  return `<div class="daily">${metric("↑",t("今日上传","Uploaded today"),traffic[id][0])}${metric("↓",t("今日下载","Downloaded today"),traffic[id][1])}</div>`;
}
function renderWidgets() {
  const top = demoClients[0];
  const totals = [0,1].map(i=>sum(Object.values(traffic).map(row=>row[i])));
  const [up,down]=traffic[top.id];
  const widgetRow = (id,name,[up,down])=>line(icon(id)+name,`↑ ${up} MB　↓ ${down} MB`);
  document.querySelector("#traffic-widget").innerHTML =
    line("<strong>"+t("今日 AI 流量","AI traffic today")+"</strong>","12/27 · 14:30")+
    `<b>↑ ${totals[0]} MB　 ↓ ${(totals[1]/1000).toFixed(2)} GB</b>`+
    [...demoClients,{id:"kiro",name:"Kiro"}].map(c=>widgetRow(c.id,c.name,traffic[c.id])).join("");
  document.querySelector("#account-widget").innerHTML =
    line(icon(top.id)+"<strong>Codex</strong>",t("每周剩余","Weekly quota left"))+
    top.accounts.map(a=>{
      const left = a.limits.find(([type])=>type==="week")[1];
      return line(a.label,`<span class="track"><i style="width:${left}%"></i></span>${left}%`);
    }).join("")+line(t("今日流量","Traffic today"),`↑ ${up} MB　↓ ${down} MB`);
}
function render() {
  renderWidgets();
  const expanded = [...list.children].map(row=>row.open);
  list.replaceChildren();
  demoClients.forEach((client,index)=>{
    const card = document.createElement("details");
    card.open = expanded[index] ?? index===0;
    const today = sum(client.accounts.map(a=>a.days.at(-1)));
    const context=index===0?t("3 个账号 · 当前使用 ","3 accounts · Current ")+client.accounts[0].label:t("Claude Code · 本机会话","Claude Code · Local sessions");
    card.innerHTML=heading(client.id,client.name,today+"K Token",context,t("额度按账号和周期分别显示，灰色进度条代表上次记录。","Limits are separate for each account and period. Gray bars show saved readings."));
    if(index===0){
      const overview=document.createElement("div");
      overview.className="overview";
      overview.innerHTML=line(t("今日本机用量","Local usage today"),t("12 月 27 日","Dec 27"))+`<strong>${formatCount(today*1000)}</strong> Token`;
      const shares = document.createElement("div");
      shares.className="shares";
      const legend = document.createElement("div");
      legend.className="legend";
      client.accounts.forEach((a,i)=>{
        const pct=a.days.at(-1)/today*100;
        shares.innerHTML+=`<i style="width:${pct}%"></i>`;
        const button=document.createElement("button");
        button.textContent=a.label.split(" · ")[0]+" "+pct.toFixed(2)+"%";
        button.onclick=()=>card.querySelectorAll("article")[i].focus();
        legend.append(button);
      });
      overview.append(shares,legend);card.append(overview);
    }
    client.accounts.forEach((account,i)=>{
      const group=document.createElement("article");
      group.tabIndex=-1;
      const fresh=i===0;
      const status=fresh ? `<button class="forecast" popovertarget="usage-note">${t("预计够用","On track")} ⓘ</button>`
        : account.recorded ? `<span class="stale">◷ ${t("待更新","Awaiting update")}</span>` : t("暂无额度记录","No quota recorded");
      const mark=account.label.startsWith("Plus")?"P+":account.label[0];
      const stamp=account.recorded?(fresh?t("数据采集于 ","Read at "):t("上次更新 ","As of "))+account.recorded:"";
      group.innerHTML=line(`<i>${mark}</i><b>${account.label}</b>`,status)
        +line(t("今日 ","Today ")+"<b>"+formatCount(account.days.at(-1)*1000)+"</b> Token",stamp);
      if(fresh) group.querySelector("button").onclick=()=>{
        document.querySelector("#usage-note").textContent=index===0
          ? t("每周额度 · 按近期消耗速度，预计 12/30 09:00 重置时剩余 58%。","Weekly quota · At this pace, about 58% will remain at reset on Dec 30 at 09:00.")
          : t("5 小时额度 · 按近期消耗速度，预计 18:00 重置时剩余 20%。","5-hour quota · At this pace, about 20% will remain at the 18:00 reset.");
      };
      for(const [type,left,reset] of account.limits){
        const period=type==="week"?t("每周","Weekly"):t("5 小时","5 hr");
        group.insertAdjacentHTML("beforeend",`<div class="limit">${line(period,"<b>"+t("剩余 "+left+"%",left+"% left")+"</b>"+reset+t(" 重置"," reset"))}
          <span class="track"><i style="width:${left}%"></i></span></div>`);
      }
      card.append(group);
    });
    card.insertAdjacentHTML("beforeend",daily(client.id));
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
      const picker=document.getElementById("accounts");
      picker.replaceChildren(new Option(t("全部账号","All accounts")),...client.accounts.map(a=>new Option(a.label)));
      picker.onchange=()=>{filter=picker.selectedIndex-1;selectedBar=null;drawTrend()};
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
    {id:"trae", name:"Trae CN", plan:t("账号 · 83A2","Account · 83A2"), source:t("官方 CLI · 钱包与订阅","Official CLI · Wallet and subscription"),
     amount:t("钱包剩余 866.11 积分","866.11 wallet credits left"),
     subscription:t("订阅剩余 72% · 01/08 到期","Subscription 72% left · Ends Jan 8"),
     note:t("钱包积分和订阅额度分开计算，订阅到期日不是积分重置日。Lite 不统计 Trae 本机 Token。","Wallet credits and subscription quota are separate. The subscription end date is not a credit reset. Lite does not count local Trae tokens.")},
    {id:"trae-intl", name:"Trae Global", plan:"Pro · 42B1", source:t("官网账号 · 美元额度","Web account · USD allowance"),
     amount:t("剩余 $12.80 / $20.00","Remaining $12.80 / $20.00"), reset:"01/03 09:00",
     note:t("Lite 只能查询 Trae 额度。Full 可按天统计这台 Mac 上保留的 Trae 项目记录。","Lite shows Trae quota. Full can chart daily tokens from Trae projects saved on this Mac.")}
  ];
  balances.forEach(({id,name,plan,source,amount,reset,subscription,note},i)=>{
    const card=document.createElement("details");
    card.open=expanded[demoClients.length+i] ?? false;
    card.innerHTML=heading(id,name,amount,source,note)+`
      <div class="demo-account"><div class="line"><b>${plan}</b><small>${t("读取于 ","Checked ")}12/27 14:20</small></div>
      <div>${amount}</div><small>${subscription ?? (t("重置时间 ","Resets ") + reset)}</small></div>
      ${daily(id)}<button class="show-trend" popovertarget="usage-note">${t("Token 趋势","Token trends")}</button>`;
    card.querySelector(".show-trend").onclick=()=>document.querySelector("#usage-note").textContent=note;
    list.append(card);
  });
}

function choose(group,change) {
  const buttons=[...document.querySelectorAll("#"+group+" button")];
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute("aria-pressed",b===button));
    change(i);
  });
  buttons[0].click();
}
let startup=false;
function renderApps(){
  const names=[["codex","ChatGPT / Codex","3.7 GB"],["claude-code","Claude","2.8 GB"],["kiro","Kiro","2.6 GB"],["trae","Trae CN","2.4 GB"],["trae-intl","Trae Global","1.8 GB"]];
  const apps=document.querySelector("#app-list");
  const search=t("搜索应用","Search apps");
  apps.innerHTML=`<input type="search" aria-label="${search}" placeholder="${search}">`+
    names.map(([id,name,size],i)=>line(icon(id)+name,startup?
      `<input type="checkbox" role="switch" aria-label="${name}" ${i%2?"":"checked"}>`:
      size+`<button popovertarget="usage-note">${t("卸载","Uninstall")}</button>`)).join("");
  apps.querySelector("input").oninput=e=>{
    for(const row of apps.querySelectorAll(".line"))row.hidden=!row.firstChild.textContent.toLowerCase().includes(e.target.value.toLowerCase());
  };
  apps.querySelectorAll("button").forEach(button=>button.onclick=()=>{
    document.querySelector("#usage-note").textContent=t("示例演示不会删除应用。使用 Ebbit 时，可在卸载前核对应用和关联文件。","This preview won’t delete apps. In Ebbit, review the app and related files before uninstalling.");
  });
}
function renderPanels(){
  renderApps();
  metrics=[
    ["CPU",t("CPU 占用","CPU usage"),"24%"],["GPU",t("GPU 占用","GPU usage"),"12%"],
    ["MEM",t("内存占用","Memory usage"),"58%"],["SSD",t("磁盘占用","Disk usage"),"63%"],
    ["SEN",t("CPU 温度","CPU temperature"),"53°C"],["RPM",t("风扇转速","Fan speed"),"1520"],
    ["Heat",t("散热压力","Thermal pressure"),t("正常","Nominal")],["NET",t("系统网速","Network speed"),"↑ 124 KB/s　↓ 3.2 MB/s"],
    ["UP",t("运行时间","Uptime"),t("3 天 6 小时","3d 6h"),"3d 6h"]
  ];
  document.querySelector("#system").innerHTML=metrics.map(([key,name,value])=>line("≡　"+name,value+check(key,name))).join("");
  updateBar();
  const files=[[["Studio.mov","8.6 GB"],["Archive.zip","5.2 GB"],["Prototype.dmg","3.7 GB"]],[["Demo.mp4","868 MB"],["Samples.wav","540 MB"]],[["Photos.zip","324 MB"]]];
  document.querySelector("#files").innerHTML=`<div id="sizes"><button>${t("1 GB 以上","1 GB or more")}</button><button>500 MB – 1 GB</button><button>100 MB – 500 MB</button></div><div id="results"></div>`;
  choose("sizes",i=>document.querySelector("#results").innerHTML=files[i].map(row=>line(...row)).join(""));
}
document.querySelector("#theme").onclick=()=>document.querySelector("#panel").classList.toggle("light");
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
  document.querySelectorAll("#period button").forEach((button,i)=>button.setAttribute("aria-pressed",i===range));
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
// BEGIN public catalog
const catalogByEdition = [
  [
    ["codex","Codex",true,true,"yes","builtin"],
    ["claude-code","Claude Code",true,true,"record","builtin"],
    ["antigravity","Antigravity",true,true,"model","desktop"],
    ["dsh","DeepSeek Harness",true,true,"balance","builtin"],
    ["trae","Trae CN",true,false,"walletPlan","builtin"],
    ["trae-intl","Trae Global",true,false,"dollarQuota","builtin"],
    ["workbuddy","WorkBuddy",true,true,null,"builtin"],
    ["workbuddy-ai","WorkBuddy AI",true,true,null,"builtin"],
    ["codebuddy","WorkBuddy Code",true,true,null,"builtin"],
    ["grok-build","Grok Build",true,false,"yes","desktop"],
    ["grok-bot","Grok Bot",true,false,"shared","desktop"],
    ["doubao","Doubao",true,false,"link","builtin"],
    ["minimax","MiniMax Code",true,false,"miniPlan","desktop"],
    ["junie","JetBrains AI · Junie",true,true,"license","desktop"],
    ["comate","Baidu Comate",true,false,"webCredits","desktop"],
    ["qianwen","Qianwen",true,false,"activity","desktop"],
    ["ima","Tencent ima",true,false,"activity","desktop"],
    ["manus","Manus",true,false,"webCredits","desktop"],
    ["hermes-desktop","Hermes Desktop",true,true,"models","desktop"],
    ["cline","Cline Desktop",true,true,"cost","desktop"],
    ["kilo","Kilo Desktop",true,true,"cost","desktop"],
    ["copilot","GitHub Copilot",true,true,"cliUsage","none"],
    ["qwen","Qwen Code",true,true,null,"none"],
    ["kimi","Kimi / Kimi Code",true,true,null,"desktop"],
    ["opencode","OpenCode",true,true,"models","desktop"],
    ["openclaw","OpenClaw",true,true,"models","desktop"],
    ["qoder","Qoder",true,false,"webCredits","desktop"],
    ["kiro","Kiro",true,false,"planCredits","desktop"],
    ["gemini","Gemini",true,false,"prompts","desktop"],
    ["microsoft-copilot","Microsoft Copilot",true,false,"profile","desktop"],
    ["claude-duet","Claude Duet",true,false,"claudePlan","desktop"],
    ["aionui","AionUi",false,false,null,"desktop"],
    ["amp","Amp",false,false,null,"desktop"],
    ["anythingllm","AnythingLLM",false,false,null,"desktop"],
    ["lm-studio-bionic","LM Studio Bionic",false,false,null,"desktop"],
    ["boltai","BoltAI",false,false,null,"desktop"],
    ["chatbox","Chatbox AI",false,false,null,"desktop"],
    ["chatglm","ChatGLM",false,false,null,"desktop"],
    ["chatwise","ChatWise",false,false,null,"desktop"],
    ["cherry-studio","Cherry Studio",false,false,null,"desktop"],
    ["devin","Devin Desktop",false,false,null,"desktop"],
    ["goose","goose",false,false,null,"desktop"],
    ["granola","Granola",false,false,null,"desktop"],
    ["jan","Jan",false,false,null,"desktop"],
    ["lm-studio","LM Studio",false,false,null,"desktop"],
    ["lobehub","LobeHub",false,false,null,"desktop"],
    ["macwhisper","MacWhisper",false,false,null,"desktop"],
    ["vibe","Mistral Vibe",false,false,null,"desktop"],
    ["msty","Msty Studio",false,false,null,"desktop"],
    ["open-webui","Open WebUI Desktop",false,false,null,"desktop"],
    ["openchamber","OpenChamber",false,false,null,"desktop"],
    ["paseo","Paseo",false,false,null,"desktop"],
    ["perplexity","Perplexity",false,false,null,"desktop"],
    ["poe","Poe",false,false,null,"desktop"],
    ["superwhisper","Superwhisper",false,false,null,"desktop"],
    ["t3code","T3 Code",false,false,null,"desktop"],
    ["yuanbao","Tencent Yuanbao",false,false,null,"desktop"],
    ["warp","Warp",false,false,null,"desktop"],
    ["wispr-flow","Wispr Flow",false,false,null,"desktop"],
    ["zed","Zed",false,false,null,"desktop"]
  ],
  [
    ["codex","Codex",true,true,"yes","builtin"],
    ["claude-code","Claude Code",true,true,"record","builtin"],
    ["antigravity","Antigravity",true,true,"model","desktop"],
    ["dsh","DeepSeek Harness",true,true,"balance","builtin"],
    ["trae","Trae CN",true,true,"walletPlan","builtin"],
    ["trae-intl","Trae Global",true,true,"dollarQuota","builtin"],
    ["workbuddy","WorkBuddy",true,true,"credits","builtin"],
    ["workbuddy-ai","WorkBuddy AI",true,true,"credits","builtin"],
    ["codebuddy","WorkBuddy Code",true,true,"credits","builtin"],
    ["grok-build","Grok Build",true,false,"yes","desktop"],
    ["grok-bot","Grok Bot",true,false,"shared","desktop"],
    ["doubao","Doubao",true,false,"member","builtin"],
    ["minimax","MiniMax Code",true,false,"miniPlan","desktop"],
    ["junie","JetBrains AI · Junie",true,true,"license","desktop"],
    ["comate","Baidu Comate",true,false,"webCredits","desktop"],
    ["qianwen","Qianwen",true,false,"activity","desktop"],
    ["ima","Tencent ima",true,false,"activity","desktop"],
    ["manus","Manus",true,false,"webCredits","desktop"],
    ["hermes-desktop","Hermes Desktop",true,true,"models","desktop"],
    ["cline","Cline Desktop",true,true,"cost","desktop"],
    ["kilo","Kilo Desktop",true,true,"cost","desktop"],
    ["copilot","GitHub Copilot",true,true,"cliUsage","none"],
    ["qwen","Qwen Code",true,true,null,"none"],
    ["kimi","Kimi / Kimi Code",true,true,null,"desktop"],
    ["opencode","OpenCode",true,true,"models","desktop"],
    ["openclaw","OpenClaw",true,true,"models","desktop"],
    ["qoder","Qoder",true,false,"webCredits","desktop"],
    ["kiro","Kiro",true,false,"planCredits","desktop"],
    ["gemini","Gemini",true,false,"prompts","desktop"],
    ["microsoft-copilot","Microsoft Copilot",true,false,"profile","desktop"],
    ["claude-duet","Claude Duet",true,false,"claudePlan","desktop"],
    ["aionui","AionUi",false,false,null,"desktop"],
    ["amp","Amp",false,false,null,"desktop"],
    ["anythingllm","AnythingLLM",false,false,null,"desktop"],
    ["lm-studio-bionic","LM Studio Bionic",false,false,null,"desktop"],
    ["boltai","BoltAI",false,false,null,"desktop"],
    ["chatbox","Chatbox AI",false,false,null,"desktop"],
    ["chatglm","ChatGLM",false,false,null,"desktop"],
    ["chatwise","ChatWise",false,false,null,"desktop"],
    ["cherry-studio","Cherry Studio",false,false,null,"desktop"],
    ["devin","Devin Desktop",false,false,null,"desktop"],
    ["goose","goose",false,false,null,"desktop"],
    ["granola","Granola",false,false,null,"desktop"],
    ["jan","Jan",false,false,null,"desktop"],
    ["lm-studio","LM Studio",false,false,null,"desktop"],
    ["lobehub","LobeHub",false,false,null,"desktop"],
    ["macwhisper","MacWhisper",false,false,null,"desktop"],
    ["vibe","Mistral Vibe",false,false,null,"desktop"],
    ["msty","Msty Studio",false,false,null,"desktop"],
    ["open-webui","Open WebUI Desktop",false,false,null,"desktop"],
    ["openchamber","OpenChamber",false,false,null,"desktop"],
    ["paseo","Paseo",false,false,null,"desktop"],
    ["perplexity","Perplexity",false,false,null,"desktop"],
    ["poe","Poe",false,false,null,"desktop"],
    ["superwhisper","Superwhisper",false,false,null,"desktop"],
    ["t3code","T3 Code",false,false,null,"desktop"],
    ["yuanbao","Tencent Yuanbao",false,false,null,"desktop"],
    ["warp","Warp",false,false,null,"desktop"],
    ["wispr-flow","Wispr Flow",false,false,null,"desktop"],
    ["zed","Zed",false,false,null,"desktop"]
  ],
  [
    ["codex","Codex",true,true,null,"none"],
    ["claude-code","Claude Code",true,true,null,"none"],
    ["antigravity","Antigravity",true,true,null,"none"],
    ["dsh","DeepSeek Harness",true,true,null,"none"],
    ["trae","Trae CN",true,true,null,"none"],
    ["trae-intl","Trae Global",true,true,null,"none"],
    ["workbuddy","WorkBuddy",true,true,null,"none"],
    ["workbuddy-ai","WorkBuddy AI",true,true,null,"none"],
    ["codebuddy","WorkBuddy Code",true,true,null,"none"],
    ["grok-build","Grok Build",true,false,"yes","none"],
    ["grok-bot","Grok Bot",true,false,"shared","none"],
    ["doubao","Doubao",true,false,"member","none"]
  ]
];
// END public catalog
const namesZh = {comate:"百度 Comate", qianwen:"千问", ima:"腾讯 ima", doubao:"豆包", yuanbao:"腾讯元宝", chatglm:"智谱清言"};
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
function clientName(id, name) {
  return t(namesZh[id] || name, name);
}
function renderHistoryComparison() {
  const forEdition = edition => catalogByEdition[edition].filter(([, , , history]) => history);
  const lite = forEdition(0);
  const full = forEdition(1);
  const liteIds = new Set(lite.map(([id]) => id));
  const extra = full.filter(([id]) => !liteIds.has(id)).map(([id, name]) => clientName(id, name));
  const count = n => t(n + " 个客户端", n + (n === 1 ? " client" : " clients"));
  const names = english ? new Intl.ListFormat("en").format(extra) : extra.join("、");
  document.getElementById("history-lite").textContent = count(lite.length);
  document.getElementById("history-full").textContent = count(full.length) +
    (names ? t("，含 ", ", including ") + names : "");
}
function renderCatalog() {
  const windows = platform === 2;
  const quotas = {
    license: t("许可证与 AI 积分","License and AI credits"), yes: t("额度","Quota"), record: t("额度记录","Saved quota"), model: t("模型额度","Model quota"),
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
  const items = catalogByEdition[platform];
  const usage = [], traffic = [];
  for (const [id, name, hasUsage, hasTokens, quota, speed] of items) {
    const item = document.createElement("li");
    item.dataset.id = id;
    item.dataset.speed = speed;
    const title = clientName(id, name);
    const icon = document.createElement("picture");
    const image = new Image(36, 36);
    image.alt = "";
    const combined = !windows && id === "codex";
    image.src = combined ? "./assets/openai.svg" : "./assets/" + id + ".png";
    icon.append(image);
    item.append(icon);
    if (!hasUsage) {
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
      tag(speed === "builtin" ? t("流量","Traffic") : t("桌面流量","Desktop traffic"), "speed");
    }
    if (!windows && (id==="codex" || id==="claude-code")) tag(t("额度预测","Forecast"), "quota");
    if (quota) tag(quotas[quota], ["link", "profile", "prompts", "activity"].includes(quota) ? "external" : "quota");
    if (hasTokens && id === "junie") tag(t("CLI Token 趋势","CLI token trends"), "history");
    else if (hasTokens && id === "kimi") tag(t("Kimi Code Token 趋势","Kimi Code token trends"), "history");
    else if (hasTokens) tag(combined ? t("Codex Token 趋势","Codex token trends") : t("Token 趋势","Token trends"), "history");
    item.append(label, features);
    usage.push(item);
  }
  const count=items.filter(([, , ,history])=>history).length;
  document.querySelector("#coverage").textContent=windows
    ? t("开发中 · "+usage.length+" 个客户端，其中 "+count+" 个支持本机 Token 趋势。网速为整机读数。","In development · "+usage.length+" clients, including "+count+" with local token history. Network speeds are system-wide.")
    : t(usage.length+" 个用量客户端，其中 "+count+" 个支持本机 Token 趋势。流量包含实时网速和今日上传、下载。",usage.length+" usage clients, including "+count+" with local token history. Traffic includes live speeds and daily uploads and downloads.");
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
  renderPanels();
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

choose("tabs",i=>{
  const screen=document.querySelector("#screen");
  [...screen.children].forEach((view,n)=>view.hidden=n!==i);
  screen.scrollTop=0;
});
choose("management",i=>{ startup=i===1; renderApps(); });
const waves=document.querySelector("#waves");
for(let i=0;i<52;i++){
  const curve=document.createElementNS(waves.namespaceURI,"path");
  curve.setAttribute("d",`M-20 ${305+i*4} C330 ${645-i*4} 538 ${170+i*7} 831 ${295+i*4} S1170 ${460-i*6} 1460 ${45+i*4}`);
  waves.append(curve);
}
