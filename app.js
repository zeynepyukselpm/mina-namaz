const STORAGE_KEY = "mina_namaz_state_v3";
const REMINDER_TEXT = "Bugün işaretleme yapmayı unuttun galiba 🌸";
const VAKITLER = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"];

const VECIZELER = [
  { text: "“Cesed-i insan; havaya, suya, gıdaya muhtaç olduğu gibi, ruh-u insan da namaza muhtaçtır.”", source: "Sözler, Dokuzuncu Söz" },
  { text: "“Namaz, müminin miracı ve kalbinin huzurudur.”", source: "İslamiyet Vecizeleri" },
  { text: "“Vakitli kılınan namaz, ömrün bereketidir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Kaza namazı borcu, omuzda emanet; edası ise kalbe ferahlıktır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Bir tek vakit bile olsa atılan adım, dağ gibi birikmiş yükü eritir.”", source: "İslamiyet Vecizeleri" },
  { text: "“İbadette devamlılık, az da olsa kalıcı bir nur bırakır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Secde, kulun Rabbine en yakın olduğu makamdır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Gönül takviminde en kıymetli sayfa, namazla dolandır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Sabırla tutulan çetele, yarın huzur olarak geri döner.”", source: "İslamiyet Vecizeleri" },
  { text: "“Namaz, dünyevi telaşların içinde açılan manevi bir penceredir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Niyet samimi ise, küçük bir gayret bile büyük kapılar açar.”", source: "İslamiyet Vecizeleri" },
  { text: "“Zaman akıp gider; onu kalıcı kılan secdedir.”", source: "İslamiyet Vecizeleri" },
  { text: "“İnsan unutan bir varlıktır; çetele, unutmamak için bir vesiledir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Her yeni gün, geçmişi telafi etmek için verilmiş bir fırsattır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Kalbin pasını silen en saf su, abdest ve namazdır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Kaza borcunu küçümseme; damlalar gölü doldurur.”", source: "İslamiyet Vecizeleri" },
  { text: "“Namaz, kulun Rabbine verdiği sözü tazelemesidir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Huzur dışarıda aranmaz; secdeye varıldığında bulunur.”", source: "İslamiyet Vecizeleri" },
  { text: "“Bir günlük kaza, bir adımlık hafifliktir.”", source: "İslamiyet Vecizeleri" },
  { text: "“İhlas, az ameli çoğaltır; gaflet, çok ameli eksiltir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Vakitler emanettir; namaz, o emaneti sahibine teslim etmektir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Secdeye eğilen baş, hiçbir zalimin önünde eğilmez.”", source: "İslamiyet Vecizeleri" },
  { text: "“Kulluğun en güzel nişanı, istikamettir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Namazsız geçen saatler, ruhun yorgunluğunu artırır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Bugün attığın bir adım, yarının pişmanlığını önler.”", source: "İslamiyet Vecizeleri" },
  { text: "“Dua ve namaz, fırtınada sığınılan limandır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Nefis ertelemeyi sever; iman hemen başlamayı.”", source: "İslamiyet Vecizeleri" },
  { text: "“Her vakit, yeni bir başlangıç müjdesidir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Göz aydınlığı, namazın içinde saklıdır.”", source: "İslamiyet Vecizeleri" },
  { text: "“Düzenli kayıt, gevşekliği çözer; nizamı kurar.”", source: "İslamiyet Vecizeleri" },
  { text: "“Rabbine yönelen kalp, yalnız kalmaz.”", source: "İslamiyet Vecizeleri" },
  { text: "“Kaza namazı, geçmişe atılan şefkatli bir köprüdür.”", source: "İslamiyet Vecizeleri" },
  { text: "“Az olsun, öz olsun; yeter ki kesilmesin.”", source: "İslamiyet Vecizeleri" },
  { text: "“Vaktin kıymetini bilenin, ömrü ziyan olmaz.”", source: "İslamiyet Vecizeleri" },
  { text: "“Namaz, ömrün en anlamlı ritmidir.”", source: "İslamiyet Vecizeleri" },
  { text: "“Tevbe ve secde, kapısı hiç kapanmayan iki rahmettir.”", source: "İslamiyet Vecizeleri" }
];

function formatDateTime(date = new Date()) {
  const tarih = date.toLocaleDateString("tr-TR");
  const saat = date.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  return `${tarih} ${saat}`;
}

function defaultState() {
  return {
    profile: "Misafir",
    counts: Object.fromEntries(VAKITLER.map((v) => [v, 0])),
    targets: Object.fromEntries(VAKITLER.map((v) => [v, 0])),
    lastByVakit: Object.fromEntries(VAKITLER.map((v) => [v, null])),
    streak: 0,
    lastDay: null,
    lastRecord: null,
    vecizeOffset: 0,
    reminderEnabled: true,
    notifiedDay: null,
    dismissedDay: null
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      profile: "Misafir",
      counts: { ...base.counts, ...(parsed.counts || {}) },
      targets: { ...base.targets, ...(parsed.targets || {}) },
      lastByVakit: { ...base.lastByVakit, ...(parsed.lastByVakit || {}) },
      streak: Number(parsed.streak || 0),
      lastDay: parsed.lastDay || null,
      lastRecord: parsed.lastRecord || null,
      vecizeOffset: Number(parsed.vecizeOffset || 0),
      reminderEnabled: parsed.reminderEnabled !== false,
      notifiedDay: parsed.notifiedDay || null,
      dismissedDay: parsed.dismissedDay || null
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();
let activeTab = "cetele";

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getCycleVecizeIndex() {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const cycleIndex = Math.floor(dayIndex / 36);
  const len = VECIZELER.length;
  return (((cycleIndex + (state.vecizeOffset || 0)) % len) + len) % len;
}

function checkReminder() {
  const now = new Date();
  const today = now.toLocaleDateString("tr-TR");
  const isAfter21 = now.getHours() >= 21;
  const markedToday = state.lastDay === today;

  const banner = document.getElementById("reminder-banner");
  const shouldShowBanner = Boolean(state.reminderEnabled && isAfter21 && !markedToday && state.dismissedDay !== today);
  banner?.classList.toggle("hidden", !shouldShowBanner);

  if (shouldShowBanner && state.notifiedDay !== today && "Notification" in window && Notification.permission === "granted") {
    try {
      new Notification("Mina Namaz", { body: REMINDER_TEXT, icon: "/icon-192.png?v=3" });
      state.notifiedDay = today;
      saveState();
    } catch {}
  }
}

function touchRecord(vakitName = null) {
  const now = new Date();
  const today = now.toLocaleDateString("tr-TR");
  const stamp = formatDateTime(now);

  if (state.lastDay !== today) {
    state.streak = (state.streak || 0) + 1;
    state.lastDay = today;
  }
  state.lastRecord = stamp;

  if (vakitName) {
    state.lastByVakit[vakitName] = stamp;
  } else {
    VAKITLER.forEach((v) => {
      state.lastByVakit[v] = stamp;
    });
  }
}

function addDailyKaza(delta) {
  let changed = false;
  VAKITLER.forEach((v) => {
    const nextVal = Math.max(0, (state.counts[v] || 0) + delta);
    if (nextVal !== state.counts[v]) changed = true;
    state.counts[v] = nextVal;
  });
  if (delta > 0 || changed) touchRecord(null);
  saveState();
  render();
}

function render() {
  const vIdx = getCycleVecizeIndex();
  const vecize = VECIZELER[vIdx];
  document.getElementById("vecize-text").textContent = vecize.text;
  document.getElementById("vecize-source").textContent = vecize.source;

  const totalDone = VAKITLER.reduce((sum, v) => sum + (state.counts[v] || 0), 0);
  const totalTarget = VAKITLER.reduce((sum, v) => sum + (state.targets[v] || 0), 0);
  const remaining = Math.max(0, totalTarget - totalDone);
  const pct = totalTarget > 0 ? Math.min(100, Math.round((totalDone / totalTarget) * 100)) : 0;

  document.getElementById("hero-remaining").textContent = `${remaining.toLocaleString("tr-TR")} vakit kaldı`;
  document.getElementById("hero-ratio").textContent = `${totalDone.toLocaleString("tr-TR")} / ${totalTarget.toLocaleString("tr-TR")} • Son: ${state.lastRecord || "Henüz yok"}`;
  document.getElementById("hero-pct").textContent = `%${pct} tamamlandı`;
  document.getElementById("hero-status").textContent = state.lastRecord ? `Son kayıt: ${state.lastRecord}` : "Bugün henüz işaretlenmedi";
  document.getElementById("hero-fill").style.width = `${pct}%`;
  document.getElementById("streak-pill").textContent = `🔥 ${state.streak || 0} gün seri`;

  const listEl = document.getElementById("vakit-list");
  if (listEl) {
    listEl.innerHTML = "";
    VAKITLER.forEach((v) => {
      const done = state.counts[v] || 0;
      const target = state.targets[v] || 0;
      const vPct = target > 0 ? Math.min(100, Math.round((done / target) * 100)) : 0;
      const lastVakit = state.lastByVakit?.[v];

      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <div class="vakit-head">
          <div class="vakit-name">${v}</div>
          <div class="vakit-ratio">${done.toLocaleString("tr-TR")} / ${target.toLocaleString("tr-TR")}</div>
        </div>
        <div class="vakit-bar"><div class="vakit-fill" style="width:${vPct}%"></div></div>
        <div class="vakit-sub">
          <span>${lastVakit ? `Son: ${lastVakit}` : "Henüz işaretleme yapılmadı"}</span>
          <span>%${vPct}</span>
        </div>
        <div class="vakit-actions">
          <button class="ok-btn" data-vakit="${v}" data-delta="1">+1 Kıldım</button>
          <button data-vakit="${v}" data-delta="-1">-1 Geri Al</button>
          <button data-vakit="${v}" data-target="1">Hedef +1</button>
        </div>
      `;
      listEl.appendChild(card);
    });

    listEl.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const v = btn.dataset.vakit;
        if (btn.dataset.target) {
          state.targets[v] = (state.targets[v] || 0) + 1;
        } else {
          const delta = Number(btn.dataset.delta);
          state.counts[v] = Math.max(0, (state.counts[v] || 0) + delta);
          if (delta > 0) touchRecord(v);
        }
        saveState();
        render();
      });
    });
  }

  const calcInputs = document.getElementById("calc-inputs");
  if (calcInputs && calcInputs.dataset.ready !== "1") {
    calcInputs.innerHTML = VAKITLER.map((v) => `
      <div class="field">
        <label for="target-${v}">${v} Kaza Hedefi</label>
        <input id="target-${v}" type="number" min="0" value="${state.targets[v] || 0}" />
      </div>
    `).join("");
    calcInputs.dataset.ready = "1";
  }

  const toggleEl = document.getElementById("toggle-reminder");
  if (toggleEl) toggleEl.checked = Boolean(state.reminderEnabled);

  document.getElementById("tab-cetele")?.classList.toggle("hidden", activeTab !== "cetele");
  document.getElementById("tab-hesap")?.classList.toggle("hidden", activeTab !== "hesap");
  document.getElementById("tab-ayar")?.classList.toggle("hidden", activeTab !== "ayar");
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === activeTab));

  checkReminder();
}

document.getElementById("dismiss-reminder")?.addEventListener("click", () => {
  state.dismissedDay = new Date().toLocaleDateString("tr-TR");
  saveState();
  checkReminder();
});

document.getElementById("btn-notif-perm")?.addEventListener("click", async () => {
  if (!("Notification" in window)) return;
  const perm = await Notification.requestPermission();
  const statusEl = document.getElementById("notif-status");
  if (statusEl) statusEl.textContent = perm === "granted" ? "Bildirim izni açık" : "Bildirim izni verilmedi";
  checkReminder();
});

document.getElementById("toggle-reminder")?.addEventListener("change", (e) => {
  state.reminderEnabled = Boolean(e.target.checked);
  saveState();
  checkReminder();
});

document.getElementById("btn-daily-add")?.addEventListener("click", () => addDailyKaza(1));
document.getElementById("btn-daily-undo")?.addEventListener("click", () => addDailyKaza(-1));

document.getElementById("vecize-prev")?.addEventListener("click", () => {
  state.vecizeOffset = (state.vecizeOffset || 0) - 1;
  saveState();
  render();
});

document.getElementById("vecize-next")?.addEventListener("click", () => {
  state.vecizeOffset = (state.vecizeOffset || 0) + 1;
  saveState();
  render();
});

document.getElementById("btn-save-targets")?.addEventListener("click", () => {
  VAKITLER.forEach((v) => {
    const val = Number(document.getElementById(`target-${v}`)?.value || 0);
    state.targets[v] = Math.max(0, val);
  });
  saveState();
  activeTab = "cetele";
  render();
});

document.getElementById("btn-reset-all")?.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  const calcInputs = document.getElementById("calc-inputs");
  if (calcInputs) calcInputs.dataset.ready = "0";
  render();
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    if (activeTab === "hesap") {
      VAKITLER.forEach((v) => {
        const el = document.getElementById(`target-${v}`);
        if (el) el.value = state.targets[v] || 0;
      });
    }
    render();
  });
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js?v=3").catch(() => {});
  });
}

setInterval(checkReminder, 60000);
render();
