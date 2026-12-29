const searchEl = document.getElementById("search");
const statusEl = document.getElementById("status");
const buildingEl = document.getElementById("building");
const listEl = document.getElementById("list");
const mapEl = document.getElementById("map");
const detailEl = document.getElementById("detail");
const statsEl = document.getElementById("stats");
const formEl = document.getElementById("reportForm");
const formMsg = document.getElementById("formMsg");
const resetBtn = document.getElementById("resetBtn");

let selectedId = null;
let currentPoints = [];

const STATUS_LABEL = { working: "Working", low: "Low flow", out: "Out of order" };
const EMPTY_DETAIL = `
  <p class="panel-kicker">Selected point</p>
  <h2>Refill point</h2>
  <p>Click a marker or a list item.</p>
`;

async function loadPoints() {
  const params = new URLSearchParams();
  if (searchEl.value.trim()) params.set("q", searchEl.value.trim());
  if (statusEl.value) params.set("status", statusEl.value);
  if (buildingEl.value) params.set("building", buildingEl.value);
  const res = await fetch("/api/points?" + params.toString());
  const data = await res.json();
  currentPoints = data.points;
  fillBuildings(data.buildings);
  statsEl.innerHTML = `
    <article class="stat stat-working">
      <span class="stat-value">${data.counts.working}</span>
      <span class="stat-label">Working</span>
    </article>
    <article class="stat stat-low">
      <span class="stat-value">${data.counts.low}</span>
      <span class="stat-label">Low flow</span>
    </article>
    <article class="stat stat-out">
      <span class="stat-value">${data.counts.out}</span>
      <span class="stat-label">Out of order</span>
    </article>
    <article class="stat stat-shown">
      <span class="stat-value">${data.points.length}</span>
      <span class="stat-label">Shown of ${data.total}</span>
    </article>
  `;
  drawMarkers(data.points);
  renderList(data.points);
  if (selectedId) {
    const still = data.points.find((point) => point.id === selectedId) || currentPoints[0];
    if (still) showPoint(still);
  }
}

function fillBuildings(buildings) {
  const current = buildingEl.value;
  buildingEl.innerHTML = `<option value="">All buildings</option>` + buildings.map((building) => `<option>${building}</option>`).join("");
  buildingEl.value = current;
}

function drawMarkers(points) {
  mapEl.querySelectorAll(".marker").forEach((node) => node.remove());
  for (const point of points) {
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("cx", point.x);
    circle.setAttribute("cy", point.y);
    circle.setAttribute("r", point.id === selectedId ? "3.1" : "2.5");
    circle.setAttribute("class", "marker " + point.status + (point.id === selectedId ? " selected" : ""));
    circle.setAttribute("data-id", point.id);
    circle.addEventListener("click", () => showPoint(point));
    mapEl.appendChild(circle);
  }
}

function renderList(points) {
  listEl.innerHTML = "";
  if (!points.length) {
    listEl.innerHTML = `<p class="empty-state">No refill points match those filters.</p>`;
    return;
  }
  for (const point of points) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card" + (point.id === selectedId ? " active" : "");
    btn.innerHTML = `
      <span class="card-top">
        <strong>${escapeHtml(point.name)}</strong>
        <span class="pill status-${point.status}">${STATUS_LABEL[point.status]}</span>
      </span>
      <p class="meta">${escapeHtml(point.building)} · ${escapeHtml(point.floor)}</p>
    `;
    btn.addEventListener("click", () => showPoint(point));
    listEl.appendChild(btn);
  }
}

function showPoint(point) {
  selectedId = point.id;
  detailEl.innerHTML = `
    <p class="panel-kicker">Selected point</p>
    <h2>${escapeHtml(point.name)}</h2>
    <p class="pill status-${point.status}">${STATUS_LABEL[point.status]}</p>
    <dl class="detail-grid">
      <div><dt>Building</dt><dd>${escapeHtml(point.building)}</dd></div>
      <div><dt>Location</dt><dd>${escapeHtml(point.floor)}</dd></div>
      <div><dt>Hours</dt><dd>${escapeHtml(point.hours)}</dd></div>
      <div><dt>Updated</dt><dd>${escapeHtml(point.updated)}</dd></div>
    </dl>
    <p class="note">${escapeHtml(point.note)}</p>
  `;
  formEl.status.value = point.status;
  drawMarkers(currentPoints);
  renderList(currentPoints);
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectedId) {
    formMsg.textContent = "Select a refill point first.";
    return;
  }
  const payload = Object.fromEntries(new FormData(formEl).entries());
  const res = await fetch(`/api/points/${selectedId}/status`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    formMsg.textContent = data.error || "Could not update status.";
    return;
  }
  formMsg.textContent = `${data.name} is now ${STATUS_LABEL[data.status]}.`;
  await loadPoints();
  showPoint(data);
});

resetBtn.addEventListener("click", async () => {
  await fetch("/api/reset", { method: "POST" });
  selectedId = null;
  formMsg.textContent = "";
  formEl.reset();
  searchEl.value = "";
  statusEl.value = "";
  buildingEl.value = "";
  detailEl.innerHTML = EMPTY_DETAIL;
  await loadPoints();
});

searchEl.addEventListener("input", loadPoints);
statusEl.addEventListener("change", loadPoints);
buildingEl.addEventListener("change", loadPoints);

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

async function boot() {
  if (globalThis.__staticReady) await globalThis.__staticReady;
  await loadPoints();
}

boot();
