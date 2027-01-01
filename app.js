const VAKITLER = [
  { key: "sabah", label: "Sabah" },
  { key: "ogle", label: "Öğle" },
  { key: "ikindi", label: "İkindi" },
  { key: "aksam", label: "Akşam" },
  { key: "yatsi", label: "Yatsı" },
  { key: "vitir", label: "Vitir" }
];

const VECIZELER = [
  { text: "“Cesed-i insan; havaya, suya, gıdaya muhtaç olduğu gibi, ruh-u insan da namaza muhtaçtır.”", source: "Sözler, Fihrist, Dokuzuncu Söz" },
  { text: "“Namaz, kalbin gıdası ve ruhun miracıdır; vaktinde kılınan her namaz ömre bereket katar.”", source: "Namazın Ehemmiyeti" },
  { text: "“İnsan şu âlemde misafirdir; namaz ise o misafirin Sahibine arz-ı şükranıdır.”", source: "Sözler" },
  { text: "“Bir dakikalık tefekkür ve vaktinde kılınan bir vakit namaz, gafletin ağırlığını dağıtır.”", source: "Mektubat" },
  { text: "“Kaza namazları birikmiş bir emanet gibidir; her gün eklenen küçük bir adım yükü hafifletir.”", source: "Namaz Çetelesi" },
  { text: "“Namazda acele değil huzur, çoklukta değil devamlılık bereket getirir.”", source: "Lem'alar" }
];

const MONTHS = [
  { value: "", label: "Ay" },
  { value: "1", label: "Ocak" }, { value: "2", label: "Şubat" }, { value: "3", label: "Mart" },
  { value: "4", label: "Nisan" }, { value: "5", label: "Mayıs" }, { value: "6", label: "Haziran" },
  { value: "7", label: "Temmuz" }, { value: "8", label: "Ağustos" }, { value: "9", label: "Eylül" },
  { value: "10", label: "Ekim" }, { value: "11", label: "Kasım" }, { value: "12", label: "Aralık" }
];

const STORAGE_KEY = "mina_namaz_v4_state";

function defaultState() {
  const vakit = {};
  for (const v of VAKITLER) {
    vakit[v.key] = { done: 0, history: [], lastAt: null };
  }
  return {
    vakit,
    streak: 0,
    lastMarkDate: null,
    reminderEnabled: true,
    reminderDismissedDate: null,
    name: "",
    calc: {
      gender: "female",
      start: { day: "", month: "", year: "" },
      end: { day: "", month: "", year: "" },
      hayizDays: 0
    }
  };
}

function todayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayIndexSinceEpoch() {
  const now = new Date();
  const utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor(utc / 86400000);
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      vakit: { ...base.vakit, ...(parsed.vakit || {}) },
      calc: {
        ...base.calc,
        ...(parsed.calc || {}),
        start: { ...base.calc.start, ...((parsed.calc && parsed.calc.start) || {}) },
        end: { ...base.calc.end, ...((parsed.calc && parsed.calc.end) || {}) }
      }
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
let cloudSession=window.MINA_FIREBASE?{blocked:true,save(){}}:null;
function saveState() {
  if(cloudSession){cloudSession.save();return;}
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function buildDateSelects() {
  const currentYear = new Date().getFullYear();
  const years = [""];
  for (let y = currentYear; y >= 1950; y--) years.push(String(y));

  const days = [""];
  for (let d = 1; d <= 31; d++) days.push(String(d));

  const fill = (id, items, mapFn) => {
    const el = document.getElementById(id);
    el.innerHTML = items.map(mapFn).join("");
  };

  fill("start-day", days, (d) => `<option value="${d}">${d || "Gün"}</option>`);
  fill("end-day", days, (d) => `<option value="${d}">${d || "Gün"}</option>`);
  fill("start-month", MONTHS, (m) => `<option value="${m.value}">${m.label}</option>`);
  fill("end-month", MONTHS, (m) => `<option value="${m.value}">${m.label}</option>`);
  fill("start-year", years, (y) => `<option value="${y}">${y || "Yıl"}</option>`);
  fill("end-year", years, (y) => `<option value="${y}">${y || "Yıl"}</option>`);

  const hayizEl = document.getElementById("hayiz-days");
  hayizEl.innerHTML = [0, 3, 4, 5, 6, 7, 8, 9, 10]
    .map((n) => `<option value="${n}">${n === 0 ? "0 gün (düşülmez)" : `${n} gün`}</option>`)
    .join("");
}

function parseDateParts(p) {
  if (!p.day || !p.month || !p.year) return null;
  const d = new Date(Number(p.year), Number(p.month) - 1, Number(p.day));
  if (
    d.getFullYear() !== Number(p.year) ||
    d.getMonth() !== Number(p.month) - 1 ||
    d.getDate() !== Number(p.day)
  ) return null;
  return d;
}

function computeCalcDays() {
  const s = parseDateParts(state.calc.start);
  const e = parseDateParts(state.calc.end);
  if (!s || !e || e < s) {
    return { rawDays: 0, monthsCount: 0, hayizDeduction: 0, netDays: 0 };
  }
  const dateNumber = d => Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()) / 86400000;
  const rawDays = dateNumber(e) - dateNumber(s) + 1;
  const monthsCount = Math.max(1, Math.round(rawDays / 30.4375));
  const hayizDays = state.calc.gender === "female" ? Number(state.calc.hayizDays || 0) : 0;
  const hayizDeduction = Math.min(rawDays, hayizDays * monthsCount);
  const netDays = Math.max(0, rawDays - hayizDeduction);
  return { rawDays, monthsCount, hayizDeduction, netDays };
}

function syncCalcUI() {
  const isFemale = state.calc.gender === "female";
  document.getElementById("gender-female").classList.toggle("active", isFemale);
  document.getElementById("gender-male").classList.toggle("active", !isFemale);
  document.getElementById("hayiz-box").classList.toggle("hidden", !isFemale);

  document.getElementById("start-day").value = state.calc.start.day || "";
  document.getElementById("start-month").value = state.calc.start.month || "";
  document.getElementById("start-year").value = state.calc.start.year || "";
  document.getElementById("end-day").value = state.calc.end.day || "";
  document.getElementById("end-month").value = state.calc.end.month || "";
  document.getElementById("end-year").value = state.calc.end.year || "";
  document.getElementById("hayiz-days").value = String(state.calc.hayizDays || 0);

  const res = computeCalcDays();
  const complete = [state.calc.start,state.calc.end].every(p=>p.day && p.month && p.year);
  document.getElementById("open-chart").disabled = !res.netDays;
  document.getElementById("calc-note").textContent = !complete ? "Başlangıç ve bitiş tarihlerini seç." :
    !res.rawDays ? "Tarihleri kontrol et. Bitiş tarihi başlangıçtan önce olamaz." :
    !res.netDays ? "Düşülen günlerden sonra hesaplanacak vakit kalmadı." : "";
  renderProgress();
  document.getElementById("calc-net-days").textContent = `${res.netDays} gün`;
  document.getElementById("calc-months").textContent = `${res.monthsCount} ay`;
  document.getElementById("calc-total-vakit").textContent = `${res.netDays * VAKITLER.length} vakit`;

}

const startKey = "mina_vecize_ilk_gun";
const firstDay = Number(localStorage.getItem(startKey)) || dayIndexSinceEpoch();
localStorage.setItem(startKey, String(firstDay));

function renderVecize() {
  const idx = Math.max(0, dayIndexSinceEpoch() - (state.quoteStart ?? firstDay)) % VECIZELER.length;
  const item = VECIZELER[idx];
  document.getElementById("vecize-text").textContent = item.text;
  document.getElementById("vecize-source").textContent = item.source;
}

function renderReminder() {
  const now = new Date();
  const after21 = now.getHours() >= 21;
  const today = todayKey();
  const markedToday = state.lastMarkDate === today;
  const dismissedToday = state.reminderDismissedDate === today;
  const banner = document.getElementById("reminder-banner");
  banner.classList.toggle("hidden", !(state.reminderEnabled && after21 && !markedToday && !dismissedToday));
  document.getElementById("toggle-reminder").checked = Boolean(state.reminderEnabled);

  if (!banner.classList.contains("hidden")) notifyOnce(today);
  const notifEl = document.getElementById("notif-status");
  if (!("Notification" in window)) {
    notifEl.textContent = "Bu cihazda desteklenmiyor";
  } else if (Notification.permission === "granted") {
    notifEl.textContent = "İzin verildi";
  } else if (Notification.permission === "denied") {
    notifEl.textContent = "İzin reddedildi";
  } else {
    notifEl.textContent = "İzin bekleniyor";
  }
}

function renderProgress(){
  const days=computeCalcDays().netDays;
  const total=days*VAKITLER.length;
  const counts=VAKITLER.map(v=>Number(state.vakit[v.key].done)||0);
  const marked=counts.reduce((sum,n)=>sum+n,0);
  const done=counts.reduce((sum,n)=>sum+Math.min(n,days),0);
  byId("progress-box").hidden=!total;
  byId("summary-label").textContent=total?"Toplam kaza ilerlemesi":"Toplam kılınan kaza namazı";
  byId("total").textContent=total?done+" / "+total+" vakit":marked+" vakit";
  if(!total)return;
  const pct=100*done/total;
  const formatted=pct>0&&pct<.01?"%0,01’den az":pct>99.99&&pct<100?"%99,99’dan fazla":"%"+pct.toLocaleString("tr-TR",{maximumFractionDigits:2});
  byId("percent").textContent=formatted+" tamamlandı";
  byId("meter-fill").style.width=pct+"%";
  byId("meter-fill").style.minWidth=done?"2px":"0";
  byId("remaining").textContent=done===total?"✓ Tümü tamamlandı":(total-done)+" vakit kaldı";
  byId("extra-marks").hidden=marked===done;
  byId("extra-marks").textContent=(marked-done)+" ek işaretleme saklandı. Her vakit için en fazla "+days+" gün sayılır.";
}

function renderAll() {
  renderVecize();
  renderReminder();

  document.querySelector(".greeting-guest").textContent=state.name || "Misafir";
  const days=computeCalcDays().netDays;
  document.getElementById("vakit-list").innerHTML=VAKITLER.map(({key,label})=>{
    const {done,lastAt}=state.vakit[key];

    const d=lastAt && done ? new Date(lastAt) : null;
    const day=d && (todayKey(d)===todayKey()?"Bugün":d.toLocaleDateString("tr-TR",{day:"numeric",month:"short",year:"numeric"}));
    const time=d && d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit",hour12:false});
    return `<div class="vakit-card">
      <div class="vakit-head"><span class="vakit-name">${label}</span><span class="vakit-count">${Number(done)}${days?" / "+days:" vakit"}</span></div>
      <div class="vakit-sub">${d?`<span class="stamp ${day==="Bugün"?"fresh":""}">${day==="Bugün"?"Bugün işaretlendi":day} • <strong>${time}</strong></span>`:done?"Önceki saat kaydedilmemiş":"Henüz işaretleme yapılmadı"}</div>
      <div class="vakit-actions"><button class="add" data-add="${key}" type="button">+1 Kıldım</button>
      <button data-undo="${key}" ${done?"":"disabled"} type="button">−1 Geri al</button></div></div>`;
  }).join("");
  renderProgress();
  document.getElementById("marked-days").textContent=state.streak+" gün";
  document.getElementById("hero-status").textContent=state.lastMarkDate===todayKey()?"Bugün işaretleme yapıldı":"Bugün henüz işaretleme yok";
  document.getElementById("btn-daily-undo").disabled=!VAKITLER.every(v=>state.vakit[v.key].done);
}

function changeMarks(list,add){
  const now=new Date().toISOString();
  const today=todayKey();
  const hadMark=state.lastMarkDate===today;
  for(const {key} of list){
    const v=state.vakit[key];
    if(!v.history) v.history=v.done && v.lastAt?[v.lastAt]:[];
    if(add){ v.history.push(now); v.done++; }
    else if(v.done){v.history.pop();v.done--;}
    v.lastAt=v.history.at(-1)||null;
  }
  const latest=VAKITLER.map(v=>state.vakit[v.key]).filter(v=>v.done && v.lastAt).map(v=>v.lastAt).sort().pop();
  state.lastMarkDate=latest?todayKey(new Date(latest)):null;
  state.streak=Math.max(0,state.streak+Number(state.lastMarkDate===today)-Number(hadMark));
  saveState();renderAll();syncPush();
}


document.addEventListener("click", (e) => {
  if(e.target.id==="open-chart"){document.querySelector('[data-tab="cetele"]').click();window.scrollTo(0,0);return;}
  const tabBtn = e.target.closest(".nav-btn");
  if (tabBtn) {
    const tab = tabBtn.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === tabBtn));
    document.getElementById("tab-cetele").classList.toggle("hidden", tab !== "cetele");
    document.getElementById("tab-hesap").classList.toggle("hidden", tab !== "hesap");
    document.getElementById("tab-ayar").classList.toggle("hidden", tab !== "ayar");
    if (tab === "hesap") syncCalcUI();
    if (tab === "cetele") renderAll();
    return;
  }

  if (e.target.id === "dismiss-reminder") { state.reminderDismissedDate = todayKey(); saveState(); renderReminder(); return; }

  if (e.target.id === "gender-female") { state.calc.gender = "female"; saveState(); syncCalcUI(); return; }
  if (e.target.id === "gender-male") { state.calc.gender = "male"; saveState(); syncCalcUI(); return; }

  const key = e.target.dataset.add || e.target.dataset.undo;
  const all = ["btn-daily-add","btn-daily-undo"].includes(e.target.id);
  if (key || all) return changeMarks(all ? VAKITLER : VAKITLER.filter(v=>v.key===key), !!e.target.dataset.add || e.target.id==="btn-daily-add");
  if (e.target.id === "btn-notif-perm" && "Notification" in window) {
    enableNotifications();
    return;
  }

  if (e.target.id === "btn-reset-all") {
    if (cloudSession || !confirm("Bu cihazdaki misafir kayıtları silinsin mi?")) return;
    document.getElementById("name").value = "";
    state = defaultState();
    state.reminderEnabled=false;
    saveState();
    syncCalcUI();
    renderAll();
  }
});

document.addEventListener("change", (e) => {
  const map = {
    "start-day": ["start", "day"],
    "start-month": ["start", "month"],
    "start-year": ["start", "year"],
    "end-day": ["end", "day"],
    "end-month": ["end", "month"],
    "end-year": ["end", "year"]
  };
  if (map[e.target.id]) {
    const [grp, prop] = map[e.target.id];
    state.calc[grp][prop] = e.target.value;
    saveState();
    syncCalcUI();
    return;
  }
  if (e.target.id === "hayiz-days") {
    state.calc.hayizDays = Number(e.target.value || 0);
    saveState();
    syncCalcUI();
    return;
  }
  if (e.target.id === "toggle-reminder") {
    state.reminderEnabled = e.target.checked;
    saveState();
    renderReminder();
  }
});

// Sunucu kurulursa HTTPS adresini buraya girin. Sonuna / eklemeyin.
const PUSH_URL="";
const byId=id=>document.getElementById(id);
const worker="serviceWorker" in navigator ? navigator.serviceWorker.register("./sw.js?v=18").then(()=>navigator.serviceWorker.ready).catch(()=>null):Promise.resolve(null);
let pending=false;
async function notifyOnce(day){
  if(cloudSession?.blocked || pending || !("Notification" in window) || Notification.permission!=="granted" || state.notified===day)return;
  pending=true;
  try{
    const reg=await worker;
    if(!state.reminderEnabled||state.lastMarkDate===day||state.reminderDismissedDate===day||todayKey()!==day)return;
    if(reg)await new Promise((resolve,reject)=>{
      const channel=new MessageChannel();
      const timer=setTimeout(reject,10000);
      channel.port1.onmessage=e=>{clearTimeout(timer);e.data?resolve():reject();};
      reg.active.postMessage({type:"remind",day},[channel.port2]);
    });
    else new Notification("Mina Namaz",{body:"Bugün işaretle yapmayı unuttun galiba 🌸",tag:"mina-"+day});
    state.notified=day; saveState();
  }catch{byId("notif-status").textContent="Sistem bildirimi gösterilemedi."}
  finally{pending=false;}
}
let updates=Promise.resolve();
function syncPush(){
  updates=updates.then(async()=>{
    const reg=await worker;
    if(!reg)return;
    const skip=state.lastMarkDate===todayKey() || state.reminderDismissedDate===todayKey();
    const cache=await caches.open("mina-settings-"+reg.scope);
    await cache.put("./reminder-state",new Response(JSON.stringify({enabled:state.reminderEnabled,skip:skip?todayKey():null})));
    if(!PUSH_URL || !reg.pushManager)return;
    const sub=await reg.pushManager.getSubscription();
    if(!sub)return;
    const enabled=state.reminderEnabled && Notification.permission==="granted";
    const r=await fetch(PUSH_URL+"/sync",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({sub,enabled,zone:Intl.DateTimeFormat().resolvedOptions().timeZone,skip:skip?todayKey():null}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Error();
    byId("delivery").textContent=enabled?"Kapalıyken bildirim etkin.":"Bildirimler kapalı.";
  }).catch(()=>{if(PUSH_URL)byId("delivery").textContent="Sunucuya ulaşılamadı. Bağlantını kontrol et."});
}
async function enableNotifications(){
  try{
    const permission=await Notification.requestPermission();
    renderReminder();
    if(permission!=="granted"||!PUSH_URL)return;
    const reg=await worker;
    if(!await reg.pushManager.getSubscription()){
      const r=await fetch(PUSH_URL+"/key");
      if(!r.ok)throw Error();
      await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:await r.text()});
    }
    syncPush();
  }catch{byId("delivery").textContent="Bildirimler etkinleştirilemedi. Cihaz izinlerini kontrol et."}
}
byId("name").value=state.name;
byId("profile").onsubmit=e=>{
  e.preventDefault();state.name=byId("name").value.trim();state.surname=byId("surname").value.trim();saveState();renderAll();
  if(!cloudSession)byId("saved").textContent="Kaydedildi.";
};
if(PUSH_URL)byId("delivery").textContent="Kapalıyken bildirim için izin verdiğinde bildirim aboneliğin, saat dilimin ve bugün hatırlatma gerekip gerekmediği sunucuya gönderilir.";
byId("toggle-reminder").addEventListener("change",()=>queueMicrotask(()=>setTimeout(syncPush,0)));
byId("dismiss-reminder").onclick=()=>setTimeout(syncPush,0);
byId("btn-reset-all").onclick=()=>setTimeout(syncPush,0);
let day=todayKey();
function refresh(){
  if(day!==todayKey()){day=todayKey();renderAll();syncPush();}
  else renderReminder();
}
function tick(){refresh();setTimeout(tick,60000-Date.now()%60000);}
window.addEventListener("focus",refresh);
window.addEventListener("online",syncPush);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh();});
window.addEventListener("storage",e=>{if(!cloudSession && e.key===STORAGE_KEY){state=loadState();byId("name").value=state.name;renderAll();syncCalcUI();}});
buildDateSelects();syncCalcUI();if(!window.MINA_FIREBASE){renderAll();syncPush();}tick();




