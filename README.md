# Campus Refill Map

Campus Refill Map shows drinking-water refill points, their building, and whether each point is working, low flow, or out of order. Students can filter the map and report a status change. No paid API key is required.

Nurn 2026 Stage 2 asks for an idea submission. This zip includes:

- `docs/Campus-Refill-Map-Idea-Brief.pdf` — idea brief
- `docs/idea-brief.md` and `docs/idea-brief.html` — source for that PDF

This is a local prototype for review. Nothing here has been submitted to Nurn or Unstop.

## Layout

After you unzip `04-nurn-campus-refill-map.zip`, the project root folder is `campus-refill-map/`:

```
campus-refill-map/
  README.md
  package.json
  server.js
  data/seed.json
  public/
  docs/
    Campus-Refill-Map-Idea-Brief.pdf
    idea-brief.md
    idea-brief.html
```

## Run locally

Requires Node.js 18 or newer.

```
cd campus-refill-map
npm install
npm start
```

There is no separate build step. Open:

- URL: http://localhost:3104
- Port: 3104

The server prints `Campus Refill Map running at http://localhost:3104`.

## Demo workflow

1. The map loads six seeded refill points.
2. Filter status to `Out of order` to find the sports hall cooler.
3. Click the library marker to read hours and notes.
4. Report a status change, for example mark Science Block as working.
5. Use **Reset demo data** to restore `data/seed.json`.

Runtime edits are written to `data/store.json` on first start.

## Stop

Press Ctrl+C in the terminal that is running `npm start`.
