const STORAGE_KEY = "mina_namaz_state_v3";

const VAKITLER = [
  { id: "sabah", name: "Sabah" },
  { id: "ogle", name: "Öğle" },
  { id: "ikindi", name: "İkindi" },
  { id: "aksam", name: "Akşam" },
  { id: "yatsi", name: "Yatsı" },
  { id: "vitr", name: "Vitir" }
];

const RISALE_VECIZELER = [
  { text: "Cesed-i insan; havaya, suya, gıdaya muhtaç olduğu gibi, ruh-u insan da namaza muhtaçtır.", source: "Sözler, Fihrist, Dokuzuncu Söz" },
  { text: "Kâinatta en yüksek hakikat imandır. İmandan sonra namazdır. Namaz kılmayan haindir; hainin hükmü merduttur.", source: "Tarihçe-i Hayat, Isparta Hayatı" },
  { text: "Namazda ruhun ve kalbin ve aklın büyük bir rahatı vardır. Hem cisme de o kadar ağır bir iş değildir.", source: "Sözler, Dördüncü Söz" },
  { text: "Namaz kılanın diğer mübah dünyevî amelleri, güzel bir niyetle ibadet hükmünü alır.", source: "Sözler, Dördüncü Söz" },
  { text: "Bir tek saat, beş vakit namaza abdestle kâfi gelir.", source: "Sözler, Dördüncü Söz" },
  { text: "Acaba yirmi üç saatini şu kısacık hayat-ı dünyeviyeye sarf eden ve o uzun hayat-ı ebediyeye bir tek saatini sarf etmeyen, ne kadar zarar eder!", source: "Sözler, Dördüncü Söz" },
  { text: "Namazın mânâsı, Cenâb-ı Hakkı tesbih ve tâzim ve şükürdür.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Tesbih ve tekbir ve hamd, namazın çekirdekleri hükmündedirler.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Namaz; bütün ibadâtın envâını şâmil bir fihriste-i nûrâniyesidir.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Gecede teheccüd ise, kabir gecesinde ve berzah karanlığında ne kadar lüzumlu bir ışık olduğunu bildirir.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Asıl vazife-i fıtrat ve esas-ı ubûdiyet ve kat'i borç olan farz namaz, şu vakitlerde lâyıktır.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Beş vakit, herbiri birer inkılâb-ı azîmin işârâtı ve icraat-ı cesîme-i Rabbâniyenin emârâtıdır.", source: "Sözler, Dokuzuncu Söz" },
  { text: "Namaz, kul ile Allah arasında yüksek bir nispet ve ulvî bir münasebettir.", source: "İşaratü'l-İ'caz" },
  { text: "Namaz, Hâlık-ı Zülcelâl tarafından tayin edilen vakitlerde mânevî huzuruna yapılan bir dâvettir.", source: "İşaratü'l-İ'caz" },
  { text: "Namaz, kalblerde azamet-i İlâhiyeyi tesbit ve idame için yegâne İlâhî bir vesiledir.", source: "İşaratü'l-İ'caz" },
  { text: "Tembellikle namazı terk eden veyahut kıymetini bilmeyen, ne kadar cahil olduğunu bilâhare anlar.", source: "İşaratü'l-İ'caz" },
  { text: "Namaz; savm, hac, zekât ve sair hakikatleri hâvi bir fihristedir.", source: "İşaratü'l-İ'caz" },
  { text: "A'mâl-i bedeniyenin fihristesi, namazdır.", source: "İşaratü'l-İ'caz" },
  { text: "Namazdan, ibadetten dünyevî maksatlar niyet edilse, yalnız onlar için yapılsa, o namaz battal olur.", source: "Emirdağ Lâhikası-I" },
  { text: "Kur'ân'ın en sarih ve en kat'î emri olan 'salât' gibi ferâizi imtisal etmeniz lâzımdır.", source: "Mesnevi-i Nuriye" },
  { text: "Namaz, mü'minin miracıdır ve Mi'rac-ı Ekberin cilvesine mazhardır.", source: "Şualar" },
  { text: "Şükrün envâı var. O nevilerin en câmii ve fihriste-i umumiyesi, namazdır.", source: "Mektubat" },
  { text: "Namazı terk eden adam, mevcudatın hukukuna ehemmiyetli bir tecavüz eder.", source: "Lem'alar" },
  { text: "Şer'an yedi yaşına gelen bir çocuğa namaz gibi farzlara teşvikkârâne alıştırmak gerekir.", source: "Emirdağ Lâhikası-II" },
  { text: "Ömrün azdır; elbette onun yirmi dörtten birisini ebedî saadete sarf etmek şevk verir.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Kalbimin gıdası, ruhumun âb-ı hayatı olan namaz seni usandırmamak gerektir.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Gelecek günlerdeki ibadet vazifesini bugün tasavvur edip sabırsızlık göstermek kâr-ı akıl mıdır?", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Âkıl isen, ibadet cihetinde yalnız bugünü düşün.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Ey sersem nefsim! Acaba şu vazife-i ubûdiyet neticesiz midir?", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Kabirde gıda ve ziya, mahşerde sened ve berat, Sırat'ta nur olacak namaz neticesiz midir?", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Namazı kılsan, o namazınla o âlemin Sâni-i Zülcelâline müteveccih olsan, âlemin tenevvür eder.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Her yeni gün sana bir yeni âlemin kapısıdır; namazsız geçerse zulümatlı gider.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Farz namazı terk etsen, sa'yin semeresi dünyevî bir nafakaya münhasır kalır.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "İstirahat vaktini namaza sarf etsen, iki maden-i mânevî bulursun.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Namazı terk eden ne kadar büyük bir hasâret eder ve iflâs eder.", source: "Sözler, Yirmi Birinci Söz" },
  { text: "Hakikî ömrünü bulunduğun gün bil; günün bir saatini sandukça-i uhreviyeye at.", source: "Sözler, Yirmi Birinci Söz" }
];

function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTime(iso) {
  if (!iso) return null;
  const dt = new Date(iso);
  return dt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
}

function formatDateTime(iso) {
  if (!iso) return "Henüz işaretleme yapılmadı";
  const dt = new Date(iso);
  return `${dt.toLocaleDateString("tr-TR", { day: "2-digit", month: "short", year: "numeric" })}, ${formatTime(iso)}`;
}

function defaultState() {
  const vakitState = {};
  for (const v of VAKITLER) {
    vakitState[v.id] = { done: 0, total: 0, lastMarkedAt: null };
  }
  return {
    profile: { name: "Misafir", email: "", provider: "guest", lastSyncAt: null },
    cloudEndpoint: "",
    calc: { gender: "female", birthYear: "", bulugAge: "", startYear: "", endYear: "", hayizDays: "" },
    vakitler: vakitState,
    firstQuoteDate: todayKey(),
    streak: 0,
    lastStreakDate: null,
    reminderDismissedDate: null,
    lastReminderNotifDate: null
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      ...base,
      ...parsed,
      profile: { ...base.profile, ...(parsed.profile || {}) },
      calc: { ...base.calc, ...(parsed.calc || {}) },
      vakitler: { ...base.vakitler, ...(parsed.vakitler || {}) }
    };
  } catch {
    return defaultState();
  }
}

function saveState(syncToCloud = true) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  if (syncToCloud && state.profile.email) {
    syncCloud(false);
  }
}

function getTodayQuoteIndex() {
  const start = new Date(state.firstQuoteDate + "T00:00:00");
  const now = new Date(todayKey() + "T00:00:00");
  const diffDays = Math.max(0, Math.floor((now - start) / 86400000));
  return diffDays % RISALE_VECIZELER.length;
}

function hasMarkedToday() {
  const t = todayKey();
  return VAKITLER.some((v) => state.vakitler[v.id]?.lastMarkedAt?.startsWith(t));
}

function updateStreakOnMark() {
  const t = todayKey();
  if (state.lastStreakDate === t) return;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (state.lastStreakDate === todayKey(yesterday)) {
    state.streak += 1;
  } else {
    state.streak = 1;
  }
  state.lastStreakDate = t;
}

function adjustVakit(id, delta) {
  const item = state.vakitler[id];
  const next = Math.max(0, Math.min(item.total, item.done + delta));
  item.done = next;
  if (delta > 0) {
    item.lastMarkedAt = new Date().toISOString();
    updateStreakOnMark();
    state.reminderDismissedDate = todayKey();
  }
  saveState();
  renderAll();
}

function adjustAllDays(delta) {
  let changed = false;
  for (const v of VAKITLER) {
    const item = state.vakitler[v.id];
    const next = Math.max(0, Math.min(item.total, item.done + delta));
    if (next !== item.done) {
      item.done = next;
      if (delta > 0) item.lastMarkedAt = new Date().toISOString();
      changed = true;
    }
  }
  if (changed && delta > 0) {
    updateStreakOnMark();
    state.reminderDismissedDate = todayKey();
  }
  saveState();
  renderAll();
}

function computeCalc() {
  const c = state.calc;
  if (!c.startYear || !c.endYear || Number(c.endYear) < Number(c.startYear)) {
    return { totalMonths: 0, totalHayizDays: 0, netDays: 0 };
  }
  const years = Math.max(0, Number(c.endYear) - Number(c.startYear) + 1);
  const totalMonths = years * 12;
  const hayizPerMonth = c.gender === "female" ? Math.max(0, Number(c.hayizDays || 0)) : 0;
  const totalHayizDays = totalMonths * hayizPerMonth;
  const rawDays = Math.round(years * 365.25);
  const netDays = Math.max(0, rawDays - totalHayizDays);
  return { totalMonths, totalHayizDays, netDays };
}

function renderQuote() {
  const idx = getTodayQuoteIndex();
  const q = RISALE_VECIZELER[idx];
  document.getElementById("quoteText").textContent = `“${q.text}”`;
  document.getElementById("quoteSource").textContent = q.source;
}

function renderHero() {
  let doneSum = 0;
  let totalSum = 0;
  let latestIso = null;

  for (const v of VAKITLER) {
    const it = state.vakitler[v.id];
    doneSum += it.done;
    totalSum += it.total;
    if (it.lastMarkedAt && (!latestIso || it.lastMarkedAt > latestIso)) {
      latestIso = it.lastMarkedAt;
    }
  }

  const remaining = Math.max(0, totalSum - doneSum);
  const pct = totalSum > 0 ? Math.round((doneSum / totalSum) * 100) : 0;
  const markedToday = hasMarkedToday();

  document.getElementById("heroRemaining").textContent = `${remaining.toLocaleString("tr-TR")} vakit kaldı`;
  document.getElementById("heroSummaryLine").textContent =
    `${doneSum.toLocaleString("tr-TR")} / ${totalSum.toLocaleString("tr-TR")} • Son: ${latestIso ? formatDateTime(latestIso) : "Henüz yok"}`;
  document.getElementById("heroProgressBar").style.width = `${pct}%`;
  document.getElementById("heroPercent").textContent = `%${pct} tamamlandı`;
  document.getElementById("streakBadge").textContent = `🔥 ${state.streak} gün seri`;
  document.getElementById("todayMarkedStatus").textContent = markedToday
    ? "✓ Bugün işaretleme yapıldı"
    : "Bugün henüz işaretlenmedi";
}

function renderVakitList() {
  const container = document.getElementById("vakitList");
  const t = todayKey();
  container.innerHTML = VAKITLER.map((v) => {
    const it = state.vakitler[v.id];
    const pct = it.total > 0 ? Math.min(100, Math.round((it.done / it.total) * 100)) : 0;
    const isToday = it.lastMarkedAt?.startsWith(t);
    const badgeClass = isToday ? "status-ok" : "status-warn";
    const statusLabel = isToday
      ? `Bugün işaretlendi • ${formatTime(it.lastMarkedAt)}`
      : it.lastMarkedAt
        ? `Son: ${formatDateTime(it.lastMarkedAt)} (Bugün yapılmadı)`
        : "Henüz işaretleme yapılmadı";

    return `
      <article class="vakit-card">
        <div class="vakit-top">
          <span class="vakit-name">${v.name}</span>
          <span class="vakit-counter">${it.done.toLocaleString("tr-TR")} / ${it.total.toLocaleString("tr-TR")}</span>
        </div>
        <div class="vakit-bar"><div style="width:${pct}%"></div></div>
        <div class="vakit-meta">
          <span class="${badgeClass}">${statusLabel}</span>
          <span>%${pct}</span>
        </div>
        <div class="vakit-actions">
          <button type="button" class="btn-sage" onclick="adjustVakit('${v.id}', 1)">+1 Kıldım</button>
          <button type="button" class="btn-outline" onclick="adjustVakit('${v.id}', -1)">-1 Geri Al</button>
          <button type="button" class="btn-soft-sm" onclick="openEditModal()">✎</button>
        </div>
      </article>
    `;
  }).join("");
}

function renderCalcForm() {
  const c = state.calc;
  document.getElementById("genderFemale").classList.toggle("active", c.gender === "female");
  document.getElementById("genderMale").classList.toggle("active", c.gender === "male");
  document.getElementById("hayizField").classList.toggle("hidden", c.gender !== "female");
  document.getElementById("birthYear").value = c.birthYear;
  document.getElementById("bulugAge").value = c.bulugAge;
  document.getElementById("startYear").value = c.startYear;
  document.getElementById("endYear").value = c.endYear;
  document.getElementById("hayizDays").value = c.hayizDays;

  const res = computeCalc();
  document.getElementById("prevMonths").textContent = `${res.totalMonths} ay`;
  document.getElementById("prevHayiz").textContent = `${res.totalHayizDays} gün`;
  document.getElementById("prevNetDays").textContent = `${res.netDays.toLocaleString("tr-TR")} gün`;
}

function renderAccount() {
  const p = state.profile;
  document.getElementById("userGreetingName").textContent = p.name || "Misafir";
  document.getElementById("displayNameInput").value = p.name === "Misafir" ? "" : (p.name || "");
  document.getElementById("emailInput").value = p.email || "";
  document.getElementById("cloudEndpointInput").value = state.cloudEndpoint || "";

  const isSigned = Boolean(p.email);
  document.getElementById("accountEmailLabel").textContent = isSigned
    ? `${p.email} (${p.provider === "google" ? "Google" : "E-posta"})`
    : "Misafir Oturum";
  document.getElementById("accountSyncMeta").textContent = p.lastSyncAt
    ? `Son senkron: ${formatDateTime(p.lastSyncAt)}`
    : "Son senkron: Henüz yapılmadı";
  document.getElementById("btnSignOut").classList.toggle("hidden", !isSigned);
  document.getElementById("syncStatusBadge").textContent = isSigned
    ? `Senkron: ${p.email}`
    : "Yerel Hafıza Aktif";
}

function checkEveningReminder(forceTest = false) {
  const now = new Date();
  const t = todayKey(now);
  const marked = hasMarkedToday();
  const shouldShow = forceTest || (now.getHours() >= 21 && !marked && state.reminderDismissedDate !== t);

  document.getElementById("reminderBanner").classList.toggle("hidden", !shouldShow);

  const msg = "Bugün işaretleme yapmayı unuttun galiba 😊";
  if ("Notification" in window) {
    document.getElementById("notifStatusText").textContent = `Bildirim izni: ${Notification.permission}`;
    if (Notification.permission === "granted" && (forceTest || (now.getHours() >= 21 && !marked && state.lastReminderNotifDate !== t))) {
      new Notification("Mina Namaz", { body: msg, icon: "./icon-192.png" });
      state.lastReminderNotifDate = t;
      saveState(false);
    }
  } else {
    document.getElementById("notifStatusText").textContent = "Bu tarayıcı bildirim API desteklemiyor.";
  }
}

async function syncCloud(showToast = true) {
  const email = (document.getElementById("emailInput").value || state.profile.email || "").trim();
  const name = (document.getElementById("displayNameInput").value || state.profile.name || "Misafir").trim();
  if (!email) return;

  state.profile.email = email;
  state.profile.name = name || "Misafir";
  state.profile.lastSyncAt = new Date().toISOString();

  localStorage.setItem(`mina_namaz_cloud_${email.toLowerCase()}`, JSON.stringify(state));

  if (state.cloudEndpoint) {
    try {
      await fetch(state.cloudEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, state })
      });
    } catch {}
  }

  saveState(false);
  renderAll();
  if (showToast) alert("Veriler senkronize edildi.");
}

function populateYears() {
  const birthSel = document.getElementById("birthYear");
  const startSel = document.getElementById("startYear");
  const endSel = document.getElementById("endYear");
  birthSel.add(new Option("Seçiniz", ""));
  startSel.add(new Option("Seçiniz", ""));
  endSel.add(new Option("Seçiniz", ""));
  for (let y = 1950; y <= 2027; y++) {
    birthSel.add(new Option(String(y), y));
    startSel.add(new Option(String(y), y));
    endSel.add(new Option(String(y), y));
  }
}

function switchTab(tabName) {
  document.querySelectorAll(".tab-view").forEach((el) => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((el) => el.classList.remove("active"));
  document.getElementById(`tab-${tabName}`).classList.add("active");
  document.querySelector(`.nav-btn[data-tab="${tabName}"]`).classList.add("active");
}

function openEditModal() {
  const wrap = document.getElementById("editModalFields");
  wrap.innerHTML = VAKITLER.map((v) => {
    const it = state.vakitler[v.id];
    return `
      <div class="modal-row">
        <strong>${v.name}</strong>
        <input type="number" min="0" id="edit_done_${v.id}" value="${it.done}" placeholder="Kılınan" />
        <input type="number" min="0" id="edit_total_${v.id}" value="${it.total}" placeholder="Hedef" />
      </div>
    `;
  }).join("");
  document.getElementById("editModal").classList.remove("hidden");
}

function renderAll() {
  renderQuote();
  renderHero();
  renderVakitList();
  renderCalcForm();
  renderAccount();
}

function initEvents() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("btnOpenCalc").addEventListener("click", () => switchTab("hesapla"));
  document.getElementById("btnManualTarget").addEventListener("click", openEditModal);
  document.getElementById("btnCloseModal").addEventListener("click", () => document.getElementById("editModal").classList.add("hidden"));
  document.getElementById("btnSaveModal").addEventListener("click", () => {
    for (const v of VAKITLER) {
      const done = Math.max(0, Number(document.getElementById(`edit_done_${v.id}`).value || 0));
      const total = Math.max(0, Number(document.getElementById(`edit_total_${v.id}`).value || 0));
      state.vakitler[v.id].done = done;
      state.vakitler[v.id].total = total;
    }
    document.getElementById("editModal").classList.add("hidden");
    saveState();
    renderAll();
  });

  document.getElementById("btnDayPlus").addEventListener("click", () => adjustAllDays(1));
  document.getElementById("btnDayMinus").addEventListener("click", () => adjustAllDays(-1));

  document.querySelectorAll(".seg-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.calc.gender = btn.dataset.gender;
      saveState(false);
      renderCalcForm();
    });
  });

  ["birthYear", "bulugAge", "startYear", "endYear", "hayizDays"].forEach((id) => {
    const el = document.getElementById(id);
    const handler = (e) => {
      const val = e.target.value === "" ? "" : Number(e.target.value);
      state.calc[id] = val;
      if ((id === "birthYear" || id === "bulugAge") && state.calc.birthYear !== "" && state.calc.bulugAge !== "" && state.calc.startYear === "") {
        const suggestedStart = Number(state.calc.birthYear) + Number(state.calc.bulugAge);
        if (suggestedStart >= 1950 && suggestedStart <= 2027) {
          state.calc.startYear = suggestedStart;
        }
      }
      saveState(false);
      renderCalcForm();
    };
    el.addEventListener("change", handler);
    el.addEventListener("input", handler);
  });

  document.getElementById("calcForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!state.calc.startYear || !state.calc.endYear) {
      alert("Lütfen kaza başlangıç ve bitiş yıllarını seçiniz.");
      return;
    }
    const { netDays } = computeCalc();
    for (const v of VAKITLER) {
      state.vakitler[v.id].total = netDays;
      if (state.vakitler[v.id].done > netDays) state.vakitler[v.id].done = netDays;
    }
    saveState();
    switchTab("cetele");
    renderAll();
  });

  document.getElementById("btnEmailSync").addEventListener("click", () => {
    state.profile.provider = "email";
    syncCloud(true);
  });

  document.getElementById("btnGoogleSync").addEventListener("click", () => {
    const email = (document.getElementById("emailInput").value || "google-kullanici@gmail.com").trim();
    state.profile.provider = "google";
    state.profile.email = email;
    const savedCloud = localStorage.getItem(`mina_namaz_cloud_${email.toLowerCase()}`);
    if (savedCloud) {
      const restored = JSON.parse(savedCloud);
      state = { ...state, ...restored, profile: { ...restored.profile, provider: "google", email } };
    }
    syncCloud(true);
  });

  document.getElementById("btnQuickSync").addEventListener("click", () => {
    if (!state.profile.email) {
      switchTab("hesap");
      return;
    }
    syncCloud(true);
  });

  document.getElementById("btnSignOut").addEventListener("click", () => {
    state.profile.email = "";
    state.profile.provider = "guest";
    saveState(false);
    renderAccount();
  });

  document.getElementById("btnSaveEndpoint").addEventListener("click", () => {
    state.cloudEndpoint = document.getElementById("cloudEndpointInput").value.trim();
    saveState(false);
    alert("Bulut uç noktası kaydedildi.");
  });

  document.getElementById("btnExportJson").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mina-namaz-yedek-${todayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("btnRequestNotif").addEventListener("click", async () => {
    if (!("Notification" in window)) return;
    await Notification.requestPermission();
    checkEveningReminder(false);
  });

  document.getElementById("btnTestNotif").addEventListener("click", () => checkEveningReminder(true));
  document.getElementById("btnDismissReminder").addEventListener("click", () => {
    state.reminderDismissedDate = todayKey();
    saveState(false);
    document.getElementById("reminderBanner").classList.add("hidden");
  });
}

populateYears();
initEvents();
renderAll();
checkEveningReminder(false);
setInterval(() => checkEveningReminder(false), 60000);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
