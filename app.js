const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const count = document.getElementById("count");

const searchInput = document.getElementById("search");
const dangerFilter = document.getElementById("dangerFilter");
const clearBtn = document.getElementById("clearBtn");

const modal = document.getElementById("modal");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalBtn = document.getElementById("closeModal");
const modalTitle = document.getElementById("modalTitle");
const modalBody = document.getElementById("modalBody");

document.getElementById("year").textContent = `© ${new Date().getFullYear()} Arañas de Chile`;

let spiders = [];
let filtered = [];

init();

async function init() {
  spiders = await loadData();
  filtered = [...spiders];
  render();
  bindEvents();
}

async function loadData() {
  const res = await fetch("./data/spiders.json");
  if (!res.ok) throw new Error("No se pudo cargar data/spiders.json");
  return await res.json();
}

function bindEvents() {
  searchInput.addEventListener("input", applyFilters);
  dangerFilter.addEventListener("change", applyFilters);
  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    dangerFilter.value = "all";
    applyFilters();
  });

  closeModalBtn.addEventListener("click", hideModal);
  modalBackdrop.addEventListener("click", hideModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hideModal();
  });
}

function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const danger = dangerFilter.value;

  filtered = spiders.filter((s) => {
    const matchesText =
      s.commonName.toLowerCase().includes(q) ||
      s.scientificName.toLowerCase().includes(q) ||
      s.habitat.toLowerCase().includes(q);

    const matchesDanger =
      danger === "all" ||
      (danger === "dangerous" && s.dangerous) ||
      (danger === "not" && !s.dangerous);

    return matchesText && matchesDanger;
  });

  render();
}

function render() {
  grid.innerHTML = "";

  count.textContent = `${filtered.length} resultado${filtered.length === 1 ? "" : "s"}`;
  empty.classList.toggle("hidden", filtered.length !== 0);

  filtered.forEach((s) => {
    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;

    card.innerHTML = `
      <div class="card__img">${escapeHtml(s.commonName)}</div>
      <div class="card__content">
        <h3 class="card__title">${escapeHtml(s.commonName)}</h3>
        <p class="card__sci">${escapeHtml(s.scientificName)}</p>
        <div class="tags">
          <span class="tag ${s.dangerous ? "tag--danger" : "tag--safe"}">
            ${s.dangerous ? "Potencialmente peligrosa" : "No peligrosa"}
          </span>
          <span class="tag">Hábitat: ${escapeHtml(shorten(s.habitat, 34))}</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => showModal(s));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") showModal(s);
    });

    grid.appendChild(card);
  });
}

function showModal(s) {
  modalTitle.textContent = s.commonName;

  modalBody.innerHTML = `
    <div class="detail-grid">
      <div class="detail">
        <strong>Nombre científico</strong>
        <span>${escapeHtml(s.scientificName)}</span>
      </div>
      <div class="detail">
        <strong>Peligrosidad</strong>
        <span>${s.dangerous ? "Potencialmente peligrosa" : "No peligrosa"}</span>
      </div>
      <div class="detail">
        <strong>Hábitat</strong>
        <span>${escapeHtml(s.habitat)}</span>
      </div>
      <div class="detail">
        <strong>Zonas / Regiones</strong>
        <span>${escapeHtml(s.regions)}</span>
      </div>
      <div class="detail">
        <strong>Qué hacer si la ves</strong>
        <span>${escapeHtml(s.whatToDo)}</span>
      </div>
      <div class="detail">
        <strong>Mito o dato</strong>
        <span>${escapeHtml(s.myths)}</span>
      </div>
      <div class="detail" style="grid-column: 1 / -1;">
        <strong>Dato curioso</strong>
        <span>${escapeHtml(s.funFact)}</span>
      </div>
    </div>
  `;

  modalBackdrop.classList.remove("hidden");
  modal.classList.remove("hidden");
  modalBackdrop.setAttribute("aria-hidden", "false");
}

function hideModal() {
  modalBackdrop.classList.add("hidden");
  modal.classList.add("hidden");
  modalBackdrop.setAttribute("aria-hidden", "true");
}

function shorten(text, max) {
  if (!text) return "";
  return text.length > max ? text.slice(0, max - 1) + "…" : text;
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


const toggleBtn = document.getElementById("themeToggle");
const body = document.body;

// Cargar preferencia guardada
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  body.classList.add("dark");
  toggleBtn.textContent = "☀️";
}

// Click para cambiar tema
toggleBtn.addEventListener("click", () => {
  body.classList.toggle("dark");

  const isDark = body.classList.contains("dark");
  toggleBtn.textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("theme", isDark ? "dark" : "light");
});
