const express = require("express");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT) || 3104;
const DATA_DIR = path.join(__dirname, "data");
const SEED = path.join(DATA_DIR, "seed.json");
const STORE = path.join(DATA_DIR, "store.json");
const STATUSES = new Set(["working", "low", "out"]);

function load() {
  if (!fs.existsSync(STORE)) fs.copyFileSync(SEED, STORE);
  return JSON.parse(fs.readFileSync(STORE, "utf8"));
}

function save(data) {
  fs.writeFileSync(STORE, JSON.stringify(data, null, 2));
}

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, app: "campus-refill-map" });
});

app.get("/api/points", (req, res) => {
  const status = String(req.query.status || "").trim();
  const building = String(req.query.building || "").trim();
  const q = String(req.query.q || "").trim().toLowerCase();
  const data = load();
  let points = data.points;
  if (status) points = points.filter((point) => point.status === status);
  if (building) points = points.filter((point) => point.building === building);
  if (q) {
    points = points.filter((point) =>
      [point.name, point.building, point.floor, point.note].join(" ").toLowerCase().includes(q)
    );
  }
  res.json({
    points,
    buildings: [...new Set(data.points.map((point) => point.building))].sort(),
    counts: {
      working: data.points.filter((point) => point.status === "working").length,
      low: data.points.filter((point) => point.status === "low").length,
      out: data.points.filter((point) => point.status === "out").length,
    },
    total: data.points.length,
  });
});

app.post("/api/points/:id/status", (req, res) => {
  const status = String(req.body.status || "").trim();
  const note = String(req.body.note || "").trim();
  if (!STATUSES.has(status)) {
    return res.status(400).json({ error: "Status must be working, low, or out." });
  }
  const data = load();
  const point = data.points.find((item) => item.id === req.params.id);
  if (!point) return res.status(404).json({ error: "Refill point not found." });
  point.status = status;
  if (note) point.note = note;
  point.updated = new Date().toISOString().slice(0, 10);
  if (status === "out") point.hours = "Closed";
  save(data);
  res.json(point);
});

app.post("/api/reset", (_req, res) => {
  fs.copyFileSync(SEED, STORE);
  res.json({ ok: true });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Campus Refill Map running at http://localhost:${PORT}`);
});
