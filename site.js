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
    {label:"Pro · 75DE", recorded:"14:27", limits:[["5h",38],["week",48]], days:[113,185,135,72,94,148,215]},
    {label:"Max · 09A4", recorded:"11:54", limits:[["5h",88],["week",71]], days:[58,36,102,32,61,95,49]},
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
      const status=fresh ? `<button class="forecast" popovertarget="usage-note">${index===0?t("预计够用","On track"):t("约剩 45 分钟","~45 min left")} ⓘ</button>`
        : account.recorded ? `<span class="stale">◷ ${t("待更新","Awaiting update")}</span>` : t("暂无额度记录","No quota recorded");
      const mark=account.label.startsWith("Plus")?"P+":account.label[0];
      const stamp=account.recorded?(fresh?t("更新于 ","Updated "):t("上次更新 ","Last updated "))+account.recorded:"";
      group.innerHTML=line(`<i>${mark}</i><b>${account.label}</b>`,status)
        +line(t("今日 ","Today ")+"<b>"+formatCount(account.days.at(-1)*1000)+"</b> Token",stamp);
      if(fresh) group.querySelector("button").onclick=()=>{
        document.querySelector("#usage-note").textContent=index===0
          ? t("每周额度 · 按近期消耗速度，预计 12/30 09:00 重置时剩余 58%。","Weekly quota · At this pace, about 58% will remain at reset on Dec 30 at 09:00.")
          : t("5 小时额度 · 按近期消耗速度，预计还能用约 45 分钟。重置时间请查看 Claude 的用量设置。","5-hour quota · About 45 minutes left at this pace. Check Claude’s Usage settings for the reset time.");
      };
      for(const [type,left,reset] of account.limits){
        const period=type==="week"?t("每周","Weekly"):t("5 小时","5 hr");
        group.insertAdjacentHTML("beforeend",`<div class="limit">${line(period,"<b>"+t("剩余 "+left+"%",left+"% left")+"</b>"+(reset ? reset+t(" 重置"," reset") : ""))}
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

const catalog = document.getElementById("catalog");
const platforms = [...document.querySelectorAll("#platforms button")];
let platform = 0;
// BEGIN public catalog
const catalogByEdition = [
  [
    ["codex","Codex",true,true,"yes","builtin",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["claude-code","Claude Code",true,true,"record","builtin",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["antigravity","Antigravity",true,true,"model","desktop",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["dsh","DeepSeek Harness",true,true,"balance","builtin",["unknown","unknown","absent","unknown","supported","supported","supported","supported"]],
    ["trae","Trae CN",true,false,"walletPlan","builtin",["supported","unknown","unknown","unknown","supported","unavailable","supported","unknown"]],
    ["trae-intl","Trae Global",true,false,"dollarQuota","builtin",["supported","unknown","absent","supported","supported","unavailable","supported","unknown"]],
    ["workbuddy","WorkBuddy",true,true,null,"builtin",["vendor","unknown","unknown","vendor","supported","supported","supported","supported"]],
    ["workbuddy-ai","WorkBuddy AI",true,true,null,"builtin",["unknown","unknown","unknown","unknown","supported","supported","supported","supported"]],
    ["codebuddy","WorkBuddy Code",true,true,null,"builtin",["unknown","unknown","vendor","unknown","supported","supported","supported","supported"]],
    ["grok-build","Grok Build",true,true,"yes","desktop",["supported","unknown","absent","supported","supported","supported","supported","unknown"]],
    ["grok-bot","Grok Bot",true,false,"shared","desktop",["supported","unknown","absent","supported","supported","unknown","supported","unknown"]],
    ["doubao","Doubao",true,false,"link","builtin",["unavailable","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["minimax","MiniMax Code",true,false,"miniPlan","desktop",["supported","unknown","unknown","supported","unknown","unknown","supported","unknown"]],
    ["junie","JetBrains AI · Junie",true,true,"license","desktop",["unknown","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["comate","Baidu Comate",true,false,"webCredits","desktop",["unknown","unknown","supported","unknown","unknown","unknown","supported","unknown"]],
    ["qianwen","Qianwen",true,false,"activity","desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["ima","Tencent ima",true,false,"activity","desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["manus","Manus",true,false,"webCredits","desktop",["unknown","unknown","supported","supported","unknown","unknown","supported","unknown"]],
    ["hermes-desktop","Hermes Desktop",true,true,"models","desktop",["vendor","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["cline","Cline Desktop",true,true,"cost","desktop",["unknown","unknown","absent","unknown","unknown","supported","supported","supported"]],
    ["kilo","Kilo Desktop",true,true,"cost","desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","supported"]],
    ["copilot","GitHub Copilot",true,true,"copilotPlan","builtin",["supported","supported","supported","supported","supported","supported","supported","supported"]],
    ["qwen","Qwen Code",true,true,null,"none",["unknown","unknown","unknown","unknown","unknown","supported","unknown","supported"]],
    ["kimi","Kimi / Kimi Code",true,true,null,"desktop",["vendor","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["opencode","OpenCode",true,true,"models","desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","supported"]],
    ["openclaw","OpenClaw",true,true,"models","desktop",["vendor","unknown","unknown","vendor","vendor","supported","supported","supported"]],
    ["qoder","Qoder",true,true,"webCredits","desktop",["unknown","unknown","unknown","supported","unknown","supported","supported","unknown"]],
    ["kiro","Kiro",true,true,"planCredits","desktop",["unknown","unknown","supported","supported","supported","supported","supported","supported"]],
    ["gemini","Gemini",true,true,"geminiPlan","desktop",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["microsoft-copilot","Microsoft Copilot",true,false,"profile","desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["claude-duet","Claude Duet",true,false,"claudePlan","desktop",["supported","supported","absent","supported","supported","unknown","supported","unknown"]],
    ["aionui","AionUi",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]],
    ["amp","Amp",false,false,null,"desktop",["vendor","unknown","absent","unknown","unknown","vendor","supported","unknown"]],
    ["anythingllm","AnythingLLM",false,false,null,"desktop",["unknown","unknown","unknown","unknown","absent","unknown","supported","unknown"]],
    ["lm-studio-bionic","LM Studio Bionic",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]],
    ["boltai","BoltAI",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["chatbox","Chatbox AI",false,false,null,"desktop",["unknown","unknown","vendor","vendor","unknown","unknown","supported","unknown"]],
    ["chatglm","ChatGLM",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["chatwise","ChatWise",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["cherry-studio","Cherry Studio",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["devin","Devin Desktop",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","vendor","supported","unknown"]],
    ["muse","Muse",false,false,null,"desktop",["vendor","unknown","absent","vendor","unknown","unknown","supported","unknown"]],
    ["muse-code","Muse Code",true,true,null,"none",["vendor","unknown","absent","vendor","unknown","supported","unknown","unknown"]],
    ["goose","goose",true,true,null,"desktop",["absent","absent","absent","absent","unknown","supported","supported","unknown"]],
    ["granola","Granola",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["jan","Jan",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["lm-studio","LM Studio",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["lobehub","LobeHub",false,false,null,"desktop",["unknown","unknown","vendor","vendor","unknown","vendor","supported","unknown"]],
    ["macwhisper","MacWhisper",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["vibe","Mistral Vibe",true,true,null,"desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","unknown"]],
    ["msty","Msty Studio",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["open-webui","Open WebUI Desktop",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["openchamber","OpenChamber",false,false,null,"desktop",["vendor","unknown","vendor","vendor","vendor","vendor","supported","unknown"]],
    ["paseo","Paseo",false,false,null,"desktop",["vendor","unknown","vendor","vendor","vendor","vendor","supported","unknown"]],
    ["perplexity","Perplexity",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["poe","Poe",false,false,null,"desktop",["unknown","unknown","vendor","unknown","unknown","unknown","supported","unknown"]],
    ["superwhisper","Superwhisper",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["t3code","T3 Code",false,false,null,"desktop",["vendor","unknown","unknown","vendor","vendor","vendor","supported","unknown"]],
    ["yuanbao","Tencent Yuanbao",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["warp","Warp",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["wispr-flow","Wispr Flow",false,false,null,"desktop",["vendor","unknown","absent","vendor","unknown","unknown","supported","unknown"]],
    ["zed","Zed",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]]
  ],
  [
    ["codex","Codex",true,true,"yes","builtin",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["claude-code","Claude Code",true,true,"record","builtin",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["antigravity","Antigravity",true,true,"model","desktop",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["dsh","DeepSeek Harness",true,true,"balance","builtin",["unknown","unknown","absent","unknown","supported","supported","supported","supported"]],
    ["trae","Trae CN",true,true,"walletPlan","builtin",["supported","unknown","unknown","unknown","supported","supported","supported","unknown"]],
    ["trae-intl","Trae Global",true,true,"dollarQuota","builtin",["supported","unknown","absent","supported","supported","supported","supported","unknown"]],
    ["workbuddy","WorkBuddy",true,true,"credits","builtin",["vendor","unknown","unknown","vendor","supported","supported","supported","supported"]],
    ["workbuddy-ai","WorkBuddy AI",true,true,"credits","builtin",["unknown","unknown","unknown","unknown","supported","supported","supported","supported"]],
    ["codebuddy","WorkBuddy Code",true,true,"credits","builtin",["unknown","unknown","vendor","unknown","supported","supported","supported","supported"]],
    ["grok-build","Grok Build",true,true,"yes","desktop",["supported","unknown","absent","supported","supported","supported","supported","unknown"]],
    ["grok-bot","Grok Bot",true,false,"shared","desktop",["supported","unknown","absent","supported","supported","unknown","supported","unknown"]],
    ["doubao","Doubao",true,false,"member","builtin",["supported","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["minimax","MiniMax Code",true,false,"miniPlan","desktop",["supported","unknown","unknown","supported","unknown","unknown","supported","unknown"]],
    ["junie","JetBrains AI · Junie",true,true,"license","desktop",["unknown","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["comate","Baidu Comate",true,false,"webCredits","desktop",["unknown","unknown","supported","unknown","unknown","unknown","supported","unknown"]],
    ["qianwen","Qianwen",true,false,"activity","desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["ima","Tencent ima",true,false,"activity","desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["manus","Manus",true,false,"webCredits","desktop",["unknown","unknown","supported","supported","unknown","unknown","supported","unknown"]],
    ["hermes-desktop","Hermes Desktop",true,true,"models","desktop",["vendor","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["cline","Cline Desktop",true,true,"cost","desktop",["unknown","unknown","absent","unknown","unknown","supported","supported","supported"]],
    ["kilo","Kilo Desktop",true,true,"cost","desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","supported"]],
    ["copilot","GitHub Copilot",true,true,"copilotPlan","builtin",["supported","supported","supported","supported","supported","supported","supported","supported"]],
    ["qwen","Qwen Code",true,true,null,"none",["unknown","unknown","unknown","unknown","unknown","supported","unknown","supported"]],
    ["kimi","Kimi / Kimi Code",true,true,null,"desktop",["vendor","unknown","vendor","vendor","unknown","supported","supported","supported"]],
    ["opencode","OpenCode",true,true,"models","desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","supported"]],
    ["openclaw","OpenClaw",true,true,"models","desktop",["vendor","unknown","unknown","vendor","vendor","supported","supported","supported"]],
    ["qoder","Qoder",true,true,"webCredits","desktop",["unknown","unknown","unknown","supported","unknown","supported","supported","unknown"]],
    ["kiro","Kiro",true,true,"planCredits","desktop",["unknown","unknown","supported","supported","supported","supported","supported","supported"]],
    ["gemini","Gemini",true,true,"geminiPlan","desktop",["supported","supported","absent","supported","supported","supported","supported","supported"]],
    ["microsoft-copilot","Microsoft Copilot",true,false,"profile","desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["claude-duet","Claude Duet",true,false,"claudePlan","desktop",["supported","supported","absent","supported","supported","unknown","supported","unknown"]],
    ["aionui","AionUi",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]],
    ["amp","Amp",false,false,null,"desktop",["vendor","unknown","absent","unknown","unknown","vendor","supported","unknown"]],
    ["anythingllm","AnythingLLM",false,false,null,"desktop",["unknown","unknown","unknown","unknown","absent","unknown","supported","unknown"]],
    ["lm-studio-bionic","LM Studio Bionic",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]],
    ["boltai","BoltAI",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["chatbox","Chatbox AI",false,false,null,"desktop",["unknown","unknown","vendor","vendor","unknown","unknown","supported","unknown"]],
    ["chatglm","ChatGLM",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["chatwise","ChatWise",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["cherry-studio","Cherry Studio",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["devin","Devin Desktop",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","vendor","supported","unknown"]],
    ["muse","Muse",false,false,null,"desktop",["vendor","unknown","absent","vendor","unknown","unknown","supported","unknown"]],
    ["muse-code","Muse Code",true,true,null,"none",["vendor","unknown","absent","vendor","unknown","supported","unknown","unknown"]],
    ["goose","goose",true,true,null,"desktop",["absent","absent","absent","absent","unknown","supported","supported","unknown"]],
    ["granola","Granola",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["jan","Jan",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["lm-studio","LM Studio",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["lobehub","LobeHub",false,false,null,"desktop",["unknown","unknown","vendor","vendor","unknown","vendor","supported","unknown"]],
    ["macwhisper","MacWhisper",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["vibe","Mistral Vibe",true,true,null,"desktop",["vendor","unknown","absent","vendor","unknown","supported","supported","unknown"]],
    ["msty","Msty Studio",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["open-webui","Open WebUI Desktop",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","vendor","supported","unknown"]],
    ["openchamber","OpenChamber",false,false,null,"desktop",["vendor","unknown","vendor","vendor","vendor","vendor","supported","unknown"]],
    ["paseo","Paseo",false,false,null,"desktop",["vendor","unknown","vendor","vendor","vendor","vendor","supported","unknown"]],
    ["perplexity","Perplexity",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["poe","Poe",false,false,null,"desktop",["unknown","unknown","vendor","unknown","unknown","unknown","supported","unknown"]],
    ["superwhisper","Superwhisper",false,false,null,"desktop",["absent","absent","absent","absent","unknown","unknown","supported","unknown"]],
    ["t3code","T3 Code",false,false,null,"desktop",["vendor","unknown","unknown","vendor","vendor","vendor","supported","unknown"]],
    ["yuanbao","Tencent Yuanbao",false,false,null,"desktop",["unknown","unknown","unknown","unknown","unknown","unknown","supported","unknown"]],
    ["warp","Warp",false,false,null,"desktop",["vendor","unknown","unknown","vendor","unknown","unknown","supported","unknown"]],
    ["wispr-flow","Wispr Flow",false,false,null,"desktop",["vendor","unknown","absent","vendor","unknown","unknown","supported","unknown"]],
    ["zed","Zed",false,false,null,"desktop",["unknown","unknown","absent","unknown","unknown","unknown","supported","unknown"]]
  ],
  [
    ["codex","Codex",true,true,null,"none",["unavailable","unavailable","absent","unavailable","supported","supported","unavailable","unavailable"]],
    ["claude-code","Claude Code",true,true,"claudeStatus","none",["supported","unavailable","absent","supported","supported","supported","unavailable","unavailable"]],
    ["antigravity","Antigravity",true,true,null,"none",["unavailable","unavailable","absent","unavailable","unavailable","supported","unavailable","unavailable"]],
    ["dsh","DeepSeek Harness",true,true,null,"none",["unknown","unknown","absent","unknown","unavailable","supported","unavailable","unavailable"]],
    ["trae","Trae CN",true,true,null,"none",["unavailable","unknown","unknown","unknown","supported","supported","unavailable","unknown"]],
    ["trae-intl","Trae Global",true,true,null,"none",["unavailable","unknown","absent","unavailable","supported","supported","unavailable","unknown"]],
    ["workbuddy","WorkBuddy",true,true,null,"none",["vendor","unknown","unknown","vendor","supported","supported","unavailable","unavailable"]],
    ["workbuddy-ai","WorkBuddy AI",true,true,null,"none",["unknown","unknown","unknown","unknown","supported","supported","unavailable","unavailable"]],
    ["codebuddy","WorkBuddy Code",true,true,null,"none",["unknown","unknown","vendor","unknown","supported","supported","unavailable","unavailable"]],
    ["grok-build","Grok Build",true,false,"yes","none",["supported","unknown","absent","unavailable","unavailable","unavailable","unavailable","unknown"]],
    ["grok-bot","Grok Bot",true,false,"shared","none",["supported","unknown","absent","unavailable","unavailable","unknown","unavailable","unknown"]],
    ["doubao","Doubao",true,false,"member","none",["supported","unknown","unknown","unknown","unknown","unknown","unavailable","unknown"]]
  ]
];
// END public catalog
const namesZh = {comate:"百度 Comate", qianwen:"千问", ima:"腾讯 ima", doubao:"豆包", yuanbao:"腾讯元宝", chatglm:"智谱清言"};
const tokenScope = {
  "claude-code": ["Token 趋势仅统计本机 Claude Code 会话，不含 Claude 桌面聊天", "Token trends cover local Claude Code sessions only, excluding Claude desktop chats"],
  "gemini": ["Token 趋势仅统计本机 Gemini CLI 会话和子代理，不含桌面或网页聊天", "Token trends cover local Gemini CLI sessions and subagents only, excluding desktop and web chats"],
  "muse-code": ["按天汇总本机主会话和子代理记录的 Token，不含 Muse 桌面聊天", "Daily tokens include local sessions and subagents, excluding Muse desktop chats"],
  "goose": ["按天汇总本机用量账本中的 Token，旧版没有账本时不显示", "Daily tokens come from the local usage ledger. Older versions without a ledger have no trend"],
  "grok-build": ["仅统计 Grok Build 在本机保存了 Token 数的已完成轮次，不含 Grok Bot", "Only completed Grok Build turns with local token counts are included. Grok Bot is excluded"],
  "vibe": ["只统计在同一天开始和结束的本机会话，跨日会话不计入趋势", "Only local sessions that start and end on the same day count toward the trend"],
  "kiro": ["Token 趋势仅统计 Kiro CLI 保存的实际用量，不含 IDE 积分", "Token trends use measured Kiro CLI usage only. IDE credits are excluded"],
  "qoder": ["仅统计本机留有 Token 数的请求，部分托管模型只提供积分", "Only requests with local token counts are included. Some managed models report credits only"]
};
const vendorNotes = {
  "muse": ["每周额度和重置时间可在 Muse 内查看，另购的 Token 不计入套餐积分", "Check your weekly allowance and reset time in Muse. Extra tokens are separate from plan credits"],
  "muse-code": ["订阅用户可用 muse usage 查看 5 小时和每周额度及重置时间", "Subscribers can run muse usage to see five-hour and weekly limits and reset times"],
  "codex": ["美元余额仅适用于符合条件的美国 ChatGPT 账号", "USD balances apply to eligible US ChatGPT accounts"],
  "antigravity": ["美元预付余额需在 Workspace 管理控制台查看", "Prepaid USD balances are shown in the Workspace admin console"],
  "workbuddy": ["限免模型的免费额度与重置时间可在 WorkBuddy 模型选择器查看", "WorkBuddy shows free quota and reset times for eligible models in its model picker"],
  "junie": ["IDE 可查看额度恢复倒计时", "The IDE shows the reset countdown"],
  "hermes-desktop": ["部分套餐可在 Nous 查看订阅积分和重置时间", "Eligible Nous plans show subscription credits and resets"],
  "kilo": ["连接 ChatGPT 后可在 Kilo 命令行或 VS Code 查看额度和重置时间", "With ChatGPT linked, Kilo CLI and VS Code show limits and resets"],
  "kimi": ["会员页可查积分比例和刷新时间，额外用量包按人民币显示余额", "Membership settings show credit percentage and renewal time. Extra usage balances are shown in RMB"],
  "opencode": ["OpenCode Go 可查各周期已用比例和重置时间", "OpenCode Go reports usage percentages and reset times"],
  "openclaw": ["OpenClaw 可显示部分订阅的重置时间，管理员可分账号查看用量", "OpenClaw shows reset times for supported subscriptions. Admins can inspect separate accounts"],
  "microsoft-copilot": ["部分地区的 Premium 或 Pro 订阅可在设置中查看周限额，达到上限后会提示重置时间", "Eligible Premium and Pro plans show weekly limits in Settings and reset times when the limit is reached"],
  "amp": ["企业版可查剩余额度，授权的工作区成员可按人和日期查看 Token", "Enterprise users can check quota. Authorized workspace members can view daily tokens by user"],
  "anythingllm": ["仅指桌面版，Docker 版另有多用户功能", "Desktop only. Docker offers separate multi-user features"],
  "devin": ["在 Devin Desktop 查看额度和重置时间。美元余额仅指迁移的加量包，按 Token 计费的团队可查每日 Token", "Check quota and resets in Devin Desktop. USD balances apply to migrated add-ons. Token-billed teams can check daily tokens"],
  "lobehub": ["计划页可查重置时间，智能体统计可查每日 Token", "Check plan reset times and daily agent token charts"],
  "vibe": ["Vibe Code 可查周期用量和重置时间。组织账单显示预付余额，企业分析接口提供每日 Token", "Vibe Code shows plan usage and resets. Organizations can check prepaid balances. Enterprise analytics reports daily tokens"],
  "openchamber": ["统计页可查每日 Token。查看积分、余额和多账号用量需安装相应扩展", "Daily tokens appear in Stats. Credits, balances and account breakdowns require separate extensions"],
  "paseo": ["查看额度、重置时间、积分、美元余额、多账号和每日 Token 图需安装相应扩展", "Quota, reset times, credits, USD balances, accounts and daily tokens require separate plugins"],
  "perplexity": ["Pro 可在 Computer 用量表查看周余量和重置日期", "Pro shows the weekly allowance and reset date for Computer"],
  "warp": ["Warp Scale 可查团队剩余额度", "Scale shows the remaining team allowance"],
  "wispr-flow": ["免费版在桌面首页显示本周剩余字数，每周日太平洋时间零点重置", "The Free plan shows words left on the desktop home screen and resets Sunday at midnight Pacific time"],
  "codebuddy": ["在官网个人主页按资源包查看剩余积分", "Check credits by package on the official account page"],
  "chatbox": ["在许可证页面查看剩余点数和下次补充日期", "Check remaining points and the next reset on the license page"],
  "poe": ["在 Poe 设置中查看套餐和剩余点数", "Check your plan and remaining points in Poe settings"],
  "cherry-studio": ["在用量统计的每日热力图中选择 Token", "Select tokens on the daily activity heatmap in usage statistics"],
  "msty": ["在 Msty Studio 的 Insights 中查看每日 Token", "View daily tokens in Msty Studio Insights"],
  "aionui": ["仅预付模式提供账户余额", "Account balances apply to prepaid mode only"],
  "t3code": ["在 Usage 查看各账号的额度、重置时间和每日 Token", "Open Usage for account limits, reset times and daily tokens"],
  "open-webui": ["管理员可在 Analytics 中按时间查看 Token 用量", "Admins can view token usage over time in Analytics"]
};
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
  "muse": "https://ai.meta.com/muse/",
  "muse-code": "https://dev.meta.ai/docs/muse-code",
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
// Editorial order by vendor recognition among AI users. One row of IDs per vendor or project.
const clientFamilies = [
  ["codex"],
  ["antigravity", "gemini"],
  ["copilot", "microsoft-copilot"],
  ["claude-code", "claude-duet"],
  ["kiro"],
  ["muse", "muse-code"],
  ["workbuddy", "workbuddy-ai", "codebuddy", "ima", "yuanbao"],
  ["qianwen", "qwen", "qoder"],
  ["trae", "trae-intl", "doubao"],
  ["comate"],
  ["grok-build", "grok-bot"],
  ["dsh"],
  ["kimi"],
  ["minimax"],
  ["chatglm"],
  ["perplexity"],
  ["vibe"],
  ["manus"],
  ["junie"],
  ["poe"],
  ["devin"],
  ["openclaw"],
  ["opencode"],
  ["cline"],
  ["lm-studio", "lm-studio-bionic"],
  ["open-webui"],
  ["cherry-studio"],
  ["hermes-desktop"],
  ["amp"],
  ["kilo"],
  ["zed"],
  ["warp"],
  ["goose"],
  ["lobehub"],
  ["anythingllm"],
  ["chatbox"],
  ["jan"],
  ["granola"],
  ["wispr-flow"],
  ["macwhisper"],
  ["superwhisper"],
  ["msty"],
  ["boltai"],
  ["chatwise"],
  ["aionui"],
  ["t3code"],
  ["paseo"],
  ["openchamber"]
];
const editionRows = catalogByEdition.map(rows => new Map(rows.map(row => [row[0], row])));
const directory = new Map();
for (const rows of editionRows) {
  for (const [id, row] of rows) if (!directory.has(id)) directory.set(id, row);
}
// Keep newly added clients visible until their group is placed.
const clientOrder = new Set([...clientFamilies.flat().filter(id => directory.has(id)), ...directory.keys()]);
const clientNote = document.getElementById("client-note");
let noteAnchor, anchorRect;
let hideNoteTimer;
function hideClientNote() {
  clearTimeout(hideNoteTimer);
  clientNote.hidePopover();
}
function leaveClientNote() {
  clearTimeout(hideNoteTimer);
  hideNoteTimer = setTimeout(hideClientNote, 140);
}
clientNote.onpointerenter = () => clearTimeout(hideNoteTimer);
clientNote.onpointerleave = event => {
  if (event.pointerType === "mouse") leaveClientNote();
};
clientNote.onbeforetoggle = event => {
  if (event.newState === "closed") {
    clearTimeout(hideNoteTimer);
    noteAnchor?.removeAttribute("aria-describedby");
    noteAnchor = null;
  }
};
document.addEventListener("scroll", event => {
  if (!noteAnchor || event.target === clientNote) return;
  const current = noteAnchor.getBoundingClientRect();
  if (current.top !== anchorRect.top || current.left !== anchorRect.left) hideClientNote();
}, true);
window.addEventListener("resize", hideClientNote);

function bindNote(info, displayName, getDetail) {
  info.popoverTargetElement = clientNote;
  function showNote() {
    clearTimeout(hideNoteTimer);
    if (noteAnchor === info) return;
    hideClientNote();
    clientNote.querySelector("strong").textContent = displayName;
    clientNote.querySelector("p").textContent = getDetail();
    const rect = info.getBoundingClientRect();
    clientNote.showPopover();
    noteAnchor = info;
    anchorRect = rect;
    info.setAttribute("aria-describedby", clientNote.id);
    const {width, height} = clientNote.getBoundingClientRect();
    const x = Math.min(rect.left - 12, innerWidth - width - 10);
    const y = rect.bottom + 5 + height <= innerHeight - 10 ? rect.bottom + 5 : rect.top - height - 5;
    clientNote.style.left = Math.max(10, x) + "px";
    clientNote.style.top = Math.max(10, y) + "px";
  }
  info.onpointerenter = event => {
    if (event.pointerType === "mouse") showNote();
  };
  info.onpointerleave = event => {
    if (event.pointerType === "mouse") leaveClientNote();
  };
  info.onfocus = () => { if (info.matches(":focus-visible")) showNote(); };
  info.onblur = () => { if (noteAnchor === info) hideClientNote(); };
  info.onclick = event => {
    event.preventDefault();
    if (event.pointerType === "touch" && noteAnchor === info) hideClientNote();
    else showNote();
  };
}

// Task signals can come from a narrower source than tokens or traffic.
const taskSource = {
  codex: "Codex", kimi: "Kimi Code", junie: "Junie CLI", cline: "Cline CLI",
  copilot: "GitHub Copilot CLI", kiro: "Kiro IDE", kilo: "Kilo Code"
};
const taskQuestions = new Set(["codex", "claude-code", "workbuddy", "workbuddy-ai", "codebuddy", "kimi"]);
function taskNote(id) {
  if (id === "gemini") return t(
    "Gemini.app 普通聊天时，菜单栏蓝色表示「生成中」，绿色表示「已完成」。回复流正常结束后，绿色持续 10 秒。仅使用本机诊断日志中的状态标记，不读取聊天正文",
    "For regular chats in Gemini.app, blue means generating and green means finished. The menu bar icon stays green for 10 seconds when the reply stream ends normally. Ebbit checks local diagnostic markers without reading chat text"
  );
  const source = taskSource[id];
  const scope = source ? t(`任务状态仅限 ${source}。`, `Task status covers ${source} only. `) : "";
  if (!taskQuestions.has(id)) return scope + t("菜单栏仅提示执行中和本轮已结束", "The menu bar only shows when a task is running or a turn has finished");
  return scope + t("菜单栏提示执行中、本轮已结束和等待回复", "The menu bar shows when a task is running, has finished a turn or needs a reply")
    + (id === "kimi" ? t("，也会提示等待审批", " or approval") : "");
}

function renderCatalog() {
  hideClientNote();
  const windows = platform === 2;
  const quotas = {
    license: t("许可证和 AI 积分余额，未单列套餐积分","License and AI credit balance without a separate plan breakdown"),
    yes: t("剩余额度","Remaining quota"),
    record: t("可直接查看 Claude 桌面版记录的 5 小时和每周剩余额度及重置时间，也可通过 Claude Code 状态栏补充记录","View remaining quota and reset times for the 5-hour and weekly limits recorded by Claude desktop. The Claude Code status line can supply additional readings"),
    claudeStatus: t("开启本机统计并配置 Claude Code 状态栏脚本后，当天的用量卡片可显示 5 小时和每周剩余额度及重置时间，具体取决于套餐","Enable local tracking and set up the Claude Code status line script. Today’s usage card shows remaining quota and reset times for the 5-hour and weekly limits your plan reports"),
    model: t("通过官方 CLI 按模型组查看额度、重置时间和耗尽预测，Token 按本机合计","The official CLI provides quotas and resets by model group. Ebbit forecasts each group separately and totals tokens on this device"),
    walletPlan: t("钱包积分合计与订阅额度，未单列套餐积分","Wallet total and subscription allowance. Plan credits are not shown separately"),
    dollarQuota: t("以美元计价的套餐额度","Plan allowance in USD"),
    balance: t("可按账号和币种查看账户余额，Token 用量按本机合计","View account balances by account and currency. Token usage is totaled across this Mac"), credits: t("显示各资源包积分合计，未单列套餐积分","Combined credits across packages without a separate plan breakdown"),
    shared: t("仅在套餐支持时显示与 Grok Build 共享的周额度","Shows the shared weekly Grok Build quota on eligible plans"),
    member: t("会员额度","Membership quota"),
    link: t("需前往官网查看额度","Check quota on the official site"),
    cost: t("本机记录的费用","Costs recorded on this device"),
    copilotPlan: t("流量合计 GitHub Copilot 桌面版、官方 Copilot CLI 和 VS Code 内置 Copilot 运行时可确认的连接，不含编辑器共享进程。在独立窗口登录 GitHub 后，卡片每分钟自动刷新当前账号的额度和重置时间。仅显示可核实的套餐积分。预测需要至少 30 分钟的用量变化。Token 合计本机 CLI 和 VS Code 请求","Traffic includes verified connections from the GitHub Copilot desktop app, signed Copilot CLI and VS Code’s bundled Copilot runtime. Shared editor processes are excluded. Sign in to GitHub in a separate window. The card refreshes the current account’s quota and reset times every minute. Only verified plan credits appear. Forecasts need 30 minutes of usage changes. Tokens include CLI and VS Code requests"),
    miniPlan: t("中国站显示套餐额度，未订阅时的积分不计入本列","Shows China plan limits. Credits without a subscription are excluded"),
    activity: t("今日前台使用时长和次数","Time and visits in the foreground today"),
    models: t("使用的模型与费用","Models used and costs"),
    webCredits: t("可单独查看套餐积分","Plan credits are shown separately"),
    planCredits: t("套餐积分与重置时间","Plan credits and reset time"),
    geminiPlan: t("独立登录 Gemini 官网后，按账号查看 5 小时和每周额度。官网返回重置时间时可预测消耗。切换后保留已识别账号的上次记录。桌面提问次数单独统计","Sign in separately to see five-hour and weekly Gemini limits. Forecasts need a reset time. Switching retains readings for recognized accounts. Prompts from the desktop cache are counted separately"),
    prompts: t("本机记录的提问次数","Prompts recorded on this device"),
    profile: t("本机账号信息","Account details on this device"),
    claudePlan: t("可查看 Claude 桌面版的历史账号和重置时间。仅同一账号和组织共享额度。预测反映整个套餐的消耗，无法确认 Duet 当前登录的账号","View Claude desktop account history and reset times. Quota is shared only for the same account and organization. Forecasts cover the whole plan. Duet sign-in is unverified")
  };
  const key = document.getElementById("capability-key");
  function capability(row, state) {
    const cell = row.insertCell();
    cell.className = state;
    cell.setAttribute("aria-label", state === "unknown"
      ? t("本版不支持，客户端是否提供尚未确认", "Not supported in this edition. Client feature unconfirmed.")
      : key.querySelector("." + state).textContent);
  }
  const tasksInfo = document.getElementById("tasks-info");
  const taskColumn = tasksInfo.closest("th").cellIndex - 1;
  let taskCount = 0;
  const items = catalogByEdition[platform];
  const rows = document.createDocumentFragment();
  for (const id of clientOrder) {
    const [, name, , , , , baseline] = directory.get(id);
    const selected = editionRows[platform].get(id);
    // Unlisted clients have no support in this edition, even if another edition supports them.
    const states = selected?.[6] ?? baseline.map(state => state === "supported" ? "unavailable" : state);
    const showsTasks = states[taskColumn] === "supported";
    if (showsTasks) taskCount++;
    const item = document.createElement("tr");
    item.dataset.id = id;
    const heading = document.createElement("th");
    heading.scope = "row";
    const label = document.createElement("div");
    const title = clientName(id, name);
    const icon = document.createElement("picture");
    const image = new Image(36, 36);
    image.alt = "";
    const combined = id === "codex";
    image.src = combined ? "./assets/openai.svg" : "./assets/" + id + ".png";
    icon.append(image);
    const links = document.createElement("span");
    label.append(icon, links);
    heading.append(label);
    item.append(heading);
    if (combined) {
      links.append(productLink("chatgpt", "ChatGPT"), " / ", productLink("codex", "Codex"));
    } else {
      links.append(productLink(id, title));
    }
    const info = document.createElement("button");
    info.type = "button";
    info.className = "client-info";
    const displayName = links.textContent;
    info.setAttribute("aria-label", t("查看" + displayName + "说明", "About " + displayName));
    bindNote(info, displayName, () => {
      const notes = showsTasks ? [taskNote(id)] : [];
      const quota = selected?.[4];
      if (!selected) {
        notes.push(t("当前版本尚未接入此客户端", "This client is not supported in this edition yet"));
      } else if (!selected[2]) {
        notes.push(t("仅统计桌面应用的实时网速和今日上传、下载量", "Only live speeds and daily uploads and downloads for the desktop app are tracked"));
      } else if (quota) {
        notes.push(id === "qoder"
          ? t("可查看个人和共享积分池，未按积分来源拆分", "Personal and shared balances are shown without a breakdown by credit source")
          : quotas[quota]);
      }
      if (id === "dsh" && windows) notes.push(t("Windows 版暂不支持查看账户余额，Mac 版 Lite 和 Full 均支持", "Account balances are available in Lite and Full on Mac, but not yet on Windows"));
      if (id === "codex") notes.push(t("个人套餐另购的积分不计入「剩余积分」", "Credits purchased separately on personal plans are excluded"));
      if (states[0] === "absent") notes.push(t("短横线仅适用于离线使用本地模型时", "Dashes apply only when running local models offline"));
      if (vendorNotes[id]) notes.push(t(...vendorNotes[id]));
      if (selected?.[3]) {
        const source = combined ? "Codex" : id === "junie" ? t("命令行","CLI") : id === "kimi" ? "Kimi Code" : "";
        if (tokenScope[id]) notes.push(t(...tokenScope[id]));
        else if (source) notes.push(t(`仅统计 ${source} 的 Token`, `Tokens from ${source} only`));
        else if (windows || !quota) notes.push(t("可按天查看本机 Token 用量", "View daily token usage on this device"));
      }
      return notes.join(t("。", ". ")) + t("。", ".");
    });
    label.append(info);
    for (const state of states) capability(item, state);
    rows.append(item);
  }
  const historyCount = items.filter(([, , , history]) => history).length;
  const trafficCount = items.filter(([, , , , , speed]) => speed !== "none").length;
  const creditsInfo = document.getElementById("credits-info");
  bindNote(creditsInfo, creditsInfo.textContent, () => t(
    "套餐自带积分中还可使用的点数。不含另购积分、活动赠送的积分或账户余额。只显示合计时，不算支持。",
    "Points left from your plan only. Purchases, promotional bonuses and cash balances are excluded. A combined total alone doesn’t count."
  ));
  const accountsInfo = document.getElementById("accounts-info");
  bindNote(accountsInfo, accountsInfo.textContent, () => windows
    ? t("可切换账号，分别查看各账号的 Token 记录。", "Switch accounts to view each account’s token history.")
    : t("可分别查看已识别账号的历史记录。仅有团队或家庭成员报表不计入多账号。", "View separate history for each recognized account. Team and family reports alone do not qualify."));
  bindNote(tasksInfo, tasksInfo.textContent, () => windows
    ? t("Windows 版暂不支持任务状态提示。黄点表示 Mac 版 Lite 和 Full 支持。", "Task status is unavailable on Windows. Yellow dots indicate support in Lite and Full on Mac.")
    : t("将客户端设为在菜单栏显示，并允许 Ebbit 读取本机记录。蓝色表示执行中，绿色表示本轮正常结束，琥珀色表示等待你回复或确认。点客户端旁的 ⓘ 查看支持的状态。", "Show the client in the menu bar and allow Ebbit to read its local records. Blue means running, green means the turn ended normally, and amber means your input is needed. Select ⓘ next to a client for details."));
  document.querySelector("#coverage").textContent = windows
    ? t(`Windows 版开发中。已接入 ${items.length} 个客户端，${historyCount} 个支持 Token 趋势。仅支持整机网速。`,
        `Windows is in development. Of ${items.length} supported clients, ${historyCount} show token trends. Network speeds are system-wide.`)
    : t(`共 ${items.length} 个客户端，其中 ${historyCount} 个支持 Token 趋势，${trafficCount} 个支持流量统计，${taskCount} 个支持任务状态提示。`,
        `Of ${items.length} clients, ${historyCount} show token trends, ${trafficCount} show per-app traffic and ${taskCount} show task status in the menu bar.`);
  catalog.tBodies[0].replaceChildren(rows);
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
