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
    <span class="stat">${data.counts.working} working</span>
    <span class="stat">${data.counts.low} low flow</span>
    <span class="stat">${data.counts.out} out of order</span>
    <span class="stat">${data.points.length} shown of ${data.total}</span>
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
    circle.setAttribute("r", "2.4");
    circle.setAttribute("class", "marker " + point.status);
    circle.setAttribute("data-id", point.id);
    circle.addEventListener("click", () => showPoint(point));
    mapEl.appendChild(circle);
  }
}

function renderList(points) {
  listEl.innerHTML = "";
  if (!points.length) {
    listEl.innerHTML = `<p class="meta">No refill points match those filters.</p>`;
    return;
  }
  for (const point of points) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "card" + (point.id === selectedId ? " active" : "");
    btn.innerHTML = `<strong>${escapeHtml(point.name)}</strong><p class="meta">${escapeHtml(point.building)} · <span class="status-${point.status}">${STATUS_LABEL[point.status]}</span></p>`;
    btn.addEventListener("click", () => showPoint(point));
    listEl.appendChild(btn);
  }
}

function showPoint(point) {
  selectedId = point.id;
  detailEl.innerHTML = `
    <h2>${escapeHtml(point.name)}</h2>
    <p class="status-${point.status}">${STATUS_LABEL[point.status]}</p>
    <p>${escapeHtml(point.building)} · ${escapeHtml(point.floor)}</p>
    <p class="meta">Hours: ${escapeHtml(point.hours)} · Updated ${escapeHtml(point.updated)}</p>
    <p>${escapeHtml(point.note)}</p>
  `;
  formEl.status.value = point.status;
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
  detailEl.innerHTML = `<h2>Refill point</h2><p>Click a marker or a list item.</p>`;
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

loadPoints();
