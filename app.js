const VAKITLER = [
  { key: "sabah", label: "Sabah" },
  { key: "ogle", label: "Öğle" },
  { key: "ikindi", label: "İkindi" },
  { key: "aksam", label: "Akşam" },
  { key: "yatsi", label: "Yatsı" }
];

const VECIZELER = [
  { text: "“Cesed-i insan; havaya, suya, gıdaya muhtaç olduğu gibi, ruh-u insan da namaza muhtaçtır.”", source: "Sözler, Dokuzuncu Söz" },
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
    vakit[v.key] = { done: 0, target: 0, lastAt: null };
  }
  return {
    vakit,
    streak: 0,
    lastMarkDate: null,
    reminderEnabled: true,
    reminderDismissedDate: null,
    vecizeOffset: 0,
    calc: {
      gender: "female",
      start: { day: "", month: "", year: "" },
      end: { day: "", month: "", year: "" },
      hayizDays: 0
    }
  };
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dayIndexSinceEpoch() {
  const now = new Date();
  const utc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor(utc / 86400000);
}

function formatDateTime(iso) {
  if (!iso) return "Henüz işaretleme yapılmadı";
  const d = new Date(iso);
  return d.toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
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
function saveState() {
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
  const rawDays = Math.floor((e - s) / 86400000) + 1;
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
  document.getElementById("calc-net-days").textContent = `${res.netDays} gün`;
  document.getElementById("calc-months").textContent = `${res.monthsCount} ay`;
  document.getElementById("calc-total-vakit").textContent = `${res.netDays * 5} vakit`;

  const wrap = document.getElementById("calc-inputs");
  wrap.innerHTML = VAKITLER.map((v) => {
    const val = res.netDays > 0 ? res.netDays : state.vakit[v.key].target;
    return `
      <div class="calc-row">
        <label for="target-${v.key}">${v.label} Hedefi</label>
        <input id="target-${v.key}" type="number" min="0" value="${val}" />
      </div>
    `;
  }).join("");
}

function markStreak() {
  const today = todayKey();
  if (state.lastMarkDate !== today) {
    state.streak = (state.streak || 0) + 1;
    state.lastMarkDate = today;
  }
}

function renderVecize() {
  const idx = ((dayIndexSinceEpoch() + state.vecizeOffset) % VECIZELER.length + VECIZELER.length) % VECIZELER.length;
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

function renderAll() {
  renderVecize();
  renderReminder();

  let totalDone = 0;
  let totalTarget = 0;
  let latestIso = null;

  const list = document.getElementById("vakit-list");
  list.innerHTML = VAKITLER.map((v) => {
    const item = state.vakit[v.key];
    totalDone += Number(item.done || 0);
    totalTarget += Number(item.target || 0);
    if (item.lastAt && (!latestIso || item.lastAt > latestIso)) latestIso = item.lastAt;

    const pct = item.target > 0 ? Math.min(100, Math.round((item.done / item.target) * 100)) : 0;
    return `
      <div class="vakit-card">
        <div class="vakit-head">
          <span class="vakit-name">${v.label}</span>
          <span class="vakit-count">${item.done} / ${item.target}</span>
        </div>
        <div class="vakit-sub">
          <span>${formatDateTime(item.lastAt)}</span>
          <span>%${pct}</span>
        </div>
        <div class="vakit-actions">
          <button class="add" data-add="${v.key}" type="button">+1 Kıldım</button>
          <button data-undo="${v.key}" type="button">-1 Geri Al</button>
          <button data-target="${v.key}" type="button">Hedef +1</button>
        </div>
      </div>
    `;
  }).join("");

  const remaining = Math.max(0, totalTarget - totalDone);
  const pctTotal = totalTarget > 0 ? Math.min(100, Math.round((totalDone / totalTarget) * 100)) : 0;

  document.getElementById("hero-remaining").textContent = `${remaining} vakit kaldı`;
  document.getElementById("hero-ratio").textContent = `${totalDone} / ${totalTarget} • Son: ${latestIso ? formatDateTime(latestIso) : "Henüz yok"}`;
  document.getElementById("hero-fill").style.width = `${pctTotal}%`;
  document.getElementById("hero-pct").textContent = `%${pctTotal} tamamlandı`;
  document.getElementById("streak-pill").textContent = `🔥 ${state.streak || 0} gün seri`;
  document.getElementById("hero-status").textContent =
    state.lastMarkDate === todayKey() ? "Bugün işaretleme yapıldı" : "Bugün henüz işaretlenmedi";
}

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".nav-btn");
  if (tabBtn) {
    const tab = tabBtn.dataset.tab;
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === tabBtn));
    document.getElementById("tab-cetele").classList.toggle("hidden", tab !== "cetele");
    document.getElementById("tab-hesap").classList.toggle("hidden", tab !== "hesap");
    document.getElementById("tab-ayar").classList.toggle("hidden", tab !== "ayar");
    if (tab === "hesap") syncCalcUI();
    return;
  }

  if (e.target.id === "vecize-prev") { state.vecizeOffset -= 1; saveState(); renderVecize(); return; }
  if (e.target.id === "vecize-next") { state.vecizeOffset += 1; saveState(); renderVecize(); return; }
  if (e.target.id === "dismiss-reminder") { state.reminderDismissedDate = todayKey(); saveState(); renderReminder(); return; }

  if (e.target.id === "gender-female") { state.calc.gender = "female"; saveState(); syncCalcUI(); return; }
  if (e.target.id === "gender-male") { state.calc.gender = "male"; saveState(); syncCalcUI(); return; }

  if (e.target.id === "btn-daily-add") {
    const now = new Date().toISOString();
    for (const v of VAKITLER) { state.vakit[v.key].done += 1; state.vakit[v.key].lastAt = now; }
    markStreak(); saveState(); renderAll(); return;
  }
  if (e.target.id === "btn-daily-undo") {
    for (const v of VAKITLER) { state.vakit[v.key].done = Math.max(0, state.vakit[v.key].done - 1); }
    saveState(); renderAll(); return;
  }

  const addKey = e.target.dataset.add;
  if (addKey) { state.vakit[addKey].done += 1; state.vakit[addKey].lastAt = new Date().toISOString(); markStreak(); saveState(); renderAll(); return; }
  const undoKey = e.target.dataset.undo;
  if (undoKey) { state.vakit[undoKey].done = Math.max(0, state.vakit[undoKey].done - 1); saveState(); renderAll(); return; }
  const targetKey = e.target.dataset.target;
  if (targetKey) { state.vakit[targetKey].target += 1; saveState(); renderAll(); return; }

  if (e.target.id === "btn-save-targets") {
    for (const v of VAKITLER) {
      const inp = document.getElementById(`target-${v.key}`);
      state.vakit[v.key].target = Math.max(0, Number(inp.value || 0));
    }
    saveState(); renderAll();
    document.querySelector('.nav-btn[data-tab="cetele"]').click();
    return;
  }

  if (e.target.id === "btn-notif-perm" && "Notification" in window) {
    Notification.requestPermission().then(() => renderReminder());
    return;
  }

  if (e.target.id === "btn-reset-all") {
    localStorage.removeItem(STORAGE_KEY);
    state = defaultState();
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

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js?v=12").catch(() => {}));
}

buildDateSelects();
syncCalcUI();
renderAll();
