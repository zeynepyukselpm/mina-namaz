const STORAGE_KEY = "mina_namaz_state_v3";
const VAKITLER = ["Sabah", "Öğle", "İkindi", "Akşam", "Yatsı"];

function defaultState() {
  return {
    profile: "Misafir",
    counts: Object.fromEntries(VAKITLER.map((v) => [v, 0])),
    targets: Object.fromEntries(VAKITLER.map((v) => [v, 0]))
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    const base = defaultState();
    return {
      profile: parsed.profile || "Misafir",
      counts: { ...base.counts, ...(parsed.counts || {}) },
      targets: { ...base.targets, ...(parsed.targets || {}) }
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function render() {
  const greetingEl = document.getElementById("greeting");
  if (greetingEl) greetingEl.textContent = `Selamünaleyküm ${state.profile}`;

  const listEl = document.getElementById("vakit-list");
  if (!listEl) return;
  listEl.innerHTML = "";

  VAKITLER.forEach((v) => {
    const count = state.counts[v] ?? 0;
    const target = state.targets[v] ?? 0;
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <div class="row">
        <div class="vakit-title">${v}</div>
        <div class="counter">${count} / ${target}</div>
      </div>
      <div class="actions">
        <button class="primary" data-vakit="${v}" data-delta="1">+1 Kıldım</button>
        <button data-vakit="${v}" data-delta="-1">Geri Al</button>
      </div>
    `;
    listEl.appendChild(card);
  });

  listEl.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      const v = btn.dataset.vakit;
      const delta = Number(btn.dataset.delta);
      state.counts[v] = Math.max(0, (state.counts[v] || 0) + delta);
      saveState();
      render();
    });
  });
}

document.getElementById("reset-guest")?.addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  render();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js?v=3").catch(() => {});
  });
}

render();
