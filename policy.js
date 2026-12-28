const language = document.querySelector("#language");
const copy = [...document.querySelectorAll("[data-en]")].map(el => [el, el.textContent]);
let english = !navigator.language.toLowerCase().startsWith("zh");
try {
  const saved = localStorage.getItem("ebbit.language");
  if (saved === "en" || saved === "zh") english = saved === "en";
} catch {}
function applyLanguage() {
  document.documentElement.lang = english ? "en" : "zh-CN";
  language.textContent = english ? "中文" : "English";
  language.lang = english ? "zh-CN" : "en";
  copy.forEach(([el,zh])=>el.textContent=english ? el.dataset.en : zh);
}
language.onclick=()=>{
  english=!english;
  try {localStorage.setItem("ebbit.language",english?"en":"zh")} catch {}
  applyLanguage();
};
applyLanguage();
