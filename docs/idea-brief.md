# Campus Refill Map — idea brief

Nurn 2026 · National Innovation & Technology Challenge  
Stage 2 idea document · local prototype pack, not a submission

## Problem statement

Students waste time walking between buildings looking for drinking water. Some coolers are dry, slow, or closed, and that status lives in word of mouth or a facilities log that students never see. On a hot afternoon a student may try two dead fountains before finding a working bottle filler.

## Who faces it

College students, especially those who carry refillable bottles between lectures, labs, hostels, and sports practice. Facilities staff also need a simple picture of which points students are reporting as weak or out of order.

## Proposed solution

Campus Refill Map is a small web board of campus refill points. Each point shows building, floor, hours, and status: working, low flow, or out of order. A schematic campus map makes the nearest option obvious. Students can filter by status or building and report a change when a cooler fails.

## Innovation

The useful part is live status on a map students already understand, not a new sensor network. The prototype starts with seeded campus data so a reviewer can try search, filters, and a status report with no hardware and no paid API.

## Technical approach

- Node.js and Express serve a static frontend and a JSON API.
- Seeded refill points live in `data/seed.json`.
- The map is an SVG of campus buildings with clickable markers.
- Status reports update a local `data/store.json` file.
- The app runs on http://localhost:3104 after `npm install` and `npm start`.

## What the prototype already does

- Lists six refill points across library, science, sports, cafeteria, hostel, and admin buildings.
- Filters by working / low flow / out of order.
- Opens a point for hours and notes.
- Accepts a status report and refreshes the map.

## Limits

This is a campus-scale prototype with demo data. It does not connect to facilities work orders, sensors, or a live campus directory. A later build could add those feeds after the idea round.
