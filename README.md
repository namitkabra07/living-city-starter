# 🏙️ The Living City

A dashboard to monitor and manage a simulated city, built with React and Vite on top of the provided [starter server](https://github.com/CodeChefVIT/living-city-starter). The `server/` folder is unchanged.

![Dashboard](docs/screenshots/dashboard.png)

## Setup

Requires Node.js **20.19+** or **22.12+**.

**Terminal 1: API server** (http://localhost:4000)

```bash
cd server
npm install
npm start          # or: npm run start:chaos
```

**Terminal 2: frontend** (http://localhost:5173)

```bash
cd client
npm install
npm run dev
```

Other commands, run inside `client/`: `npm test` (unit tests), `npm run build`, `npm run preview`.

To use a different API address, create `client/.env` containing `VITE_API_URL=http://host:port`.

## Features

**Core**

- Four district cards with traffic, power and pollution, polled every 2 seconds
- Level colours: 0–39 green, 40–69 yellow, 70–100 red (with a text label too)
- Dark, dashed "POWER OFF" card for districts without power
- City summary with happiness and averages
- Three actions per district, with a brief highlight after success
- Event alerts with a live duration based on `startedAt`
- Event log, newest first, styled by type (`ACTION`, `EVENT`, `RESOLVED`)
- Loading state, buttons disabled during requests, server success and error messages
- "Connection lost" banner that keeps the last data and retries automatically

**Bonus**

- History line chart (happiness, pollution, traffic, power) with hover values
- Filter by active events or power off, and sort by any metric
- Detail panel per district with a trend chart and its own log
- Animated SVG city map: lit windows, moving cars, smoke, smog and traffic jams
- Responsive from 320px phones to desktop; respects reduced-motion settings

## Design decisions

- **No overlapping polls:** the next poll is scheduled only after the previous one finishes, and an older response can never overwrite a newer one.
- **Unreachable vs. error:** "Connection lost" appears only if the server cannot be reached. A `500` shows a smaller retry notice.
- **Buttons while disconnected:** actions are disabled because they cannot succeed.
- **Plant trees without power:** the button stays clickable so the server's own error message is shown.
- **Happiness colour:** reversed (high is green), since higher is better.
- **Event timers:** use the server's clock and freeze while disconnected.
- **No chart library:** the chart is a small SVG component.

## Project structure

```
client/src/
  App.jsx        page layout and actions
  useCity.js     polling and connection status
  api.js         requests to the server
  utils.js       levels, formatting, filtering
  components/    cards, map, chart, log, detail panel
  styles.css
client/test/     unit tests for utils.js
```

## Screenshots

| Detail panel | Connection lost |
|---|---|
| ![Detail panel](docs/screenshots/detail-panel.png) | ![Connection lost](docs/screenshots/connection-lost.png) |

<img src="docs/screenshots/mobile.png" alt="Mobile layout" width="300">
