// The Living City - mock API server
// DO NOT MODIFY (for candidates). Zero dependencies: only Node's built-in modules.

const http = require("http");

const PORT = Number(process.env.PORT) || 4000;
const CHAOS = process.argv.includes("--chaos");

// ---------- helpers ----------
const rand = (min, max) => min + Math.random() * (max - min);
const randInt = (min, max) => Math.floor(rand(min, max + 1));
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const ACTIONS = ["add_bus", "plant_trees", "toggle_power"];
const MAX_EVENTS = 500;
const MAX_HISTORY = 100;

const DISTRICTS = [
  { id: "residential", name: "Residential", base: { traffic: 40, power: 55, pollution: 30 } },
  { id: "commercial", name: "Commercial", base: { traffic: 65, power: 60, pollution: 40 } },
  { id: "industrial", name: "Industrial", base: { traffic: 45, power: 80, pollution: 75 } },
  { id: "green", name: "Green Zone", base: { traffic: 15, power: 20, pollution: 10 } },
];

// ---------- state ----------
let districts, events, history, nextEventId, nextCityEventNum, ticksUntilEvent, lastEventTs;

function reset() {
  districts = DISTRICTS.map((d) => ({
    id: d.id,
    name: d.name,
    base: { ...d.base },
    traffic: d.base.traffic,
    power: d.base.power,
    pollution: d.base.pollution,
    powerOn: true,
    activeEvent: null, // { id, type, startedAt }
  }));
  events = [];
  history = [];
  nextEventId = 1;
  nextCityEventNum = 1;
  ticksUntilEvent = randInt(30, 60);
  lastEventTs = 0;
  recordHistory();
}

function logEvent(type, message) {
  // Timestamps are strictly increasing so `?since=` never skips or repeats an event.
  const timestamp = Math.max(Date.now(), lastEventTs + 1);
  lastEventTs = timestamp;
  events.push({ id: nextEventId++, timestamp, type, message });
  if (events.length > MAX_EVENTS) events.shift();
}

const drift = (value, target) => clamp(value + (target - value) * 0.02 + rand(-1.5, 1.5), 0, 100);

function summary() {
  const avg = (key) => districts.reduce((sum, d) => sum + d[key], 0) / districts.length;
  const avgTraffic = avg("traffic");
  const avgPower = avg("power");
  const avgPollution = avg("pollution");
  const powerOff = districts.filter((d) => !d.powerOn).length;
  const activeEvents = districts.filter((d) => d.activeEvent).length;
  const happiness = clamp(
    100 - (avgTraffic + avgPollution) / 2 - 10 * powerOff - 5 * activeEvents,
    0,
    100
  );
  return {
    avgTraffic: Math.round(avgTraffic),
    avgPower: Math.round(avgPower),
    avgPollution: Math.round(avgPollution),
    happiness: Math.round(happiness),
  };
}

function recordHistory() {
  history.push({ timestamp: Date.now(), ...summary() });
  if (history.length > MAX_HISTORY) history.shift();
}

function startRandomEvent() {
  const type = Math.random() < 0.5 ? "TRAFFIC_JAM" : "POWER_OUTAGE";
  const eligible = districts.filter(
    (d) => !d.activeEvent && (type === "TRAFFIC_JAM" || d.powerOn)
  );
  if (eligible.length === 0) return; // skip this round

  const d = pick(eligible);
  d.activeEvent = { id: `ev${nextCityEventNum++}`, type, startedAt: Date.now() };
  if (type === "TRAFFIC_JAM") {
    d.traffic = clamp(d.traffic + 40, 0, 100);
    logEvent("EVENT", `Traffic jam in ${d.name}`);
  } else {
    d.powerOn = false;
    d.power = 0;
    logEvent("EVENT", `Power outage in ${d.name}`);
  }
}

// ---------- simulation tick (every 1 s) ----------
function tick() {
  for (const d of districts) {
    const jam = d.activeEvent && d.activeEvent.type === "TRAFFIC_JAM";
    d.traffic = drift(d.traffic, d.base.traffic + (jam ? 40 : 0));
    d.power = d.powerOn ? drift(d.power, d.base.power) : 0;
    d.pollution = drift(d.pollution, d.powerOn ? d.base.pollution : d.base.pollution * 0.5);
  }

  ticksUntilEvent -= 1;
  if (ticksUntilEvent <= 0) {
    startRandomEvent();
    ticksUntilEvent = randInt(30, 60);
  }

  recordHistory();
}

// ---------- actions ----------
// Returns { status, body }
function runAction(districtId, action) {
  const d = districts.find((x) => x.id === districtId);
  if (!d) {
    return {
      status: 404,
      body: {
        error: `Unknown district '${districtId}'. Valid ids: ${districts.map((x) => x.id).join(", ")}`,
      },
    };
  }
  if (typeof action !== "string" || action === "") {
    return { status: 400, body: { error: "Missing 'action' in request body" } };
  }
  if (!ACTIONS.includes(action)) {
    return {
      status: 400,
      body: { error: `Unknown action '${action}'. Valid actions: ${ACTIONS.join(", ")}` },
    };
  }

  const ok = (message) => ({ status: 200, body: { ok: true, message } });
  const ev = d.activeEvent;

  switch (action) {
    case "add_bus": {
      d.traffic = Math.max(0, d.traffic - 20);
      logEvent("ACTION", `Bus route added to ${d.name}`);
      if (ev && ev.type === "TRAFFIC_JAM") {
        d.activeEvent = null;
        logEvent("RESOLVED", `Traffic jam in ${d.name} cleared`);
        return ok(`Bus route added to ${d.name} — traffic jam cleared`);
      }
      return ok(`Bus route added to ${d.name}`);
    }

    case "plant_trees": {
      if (!d.powerOn) return { status: 400, body: { error: `No power in ${d.name}` } };
      d.pollution = Math.max(0, d.pollution - 15);
      logEvent("ACTION", `Trees planted in ${d.name}`);
      return ok(`Trees planted in ${d.name}`);
    }

    case "toggle_power": {
      if (d.powerOn) {
        d.powerOn = false;
        d.power = 0;
        logEvent("ACTION", `Power turned off in ${d.name}`);
        return ok(`Power turned off in ${d.name}`);
      }
      d.powerOn = true; // power climbs back from 0 via drift
      logEvent("ACTION", `Power turned on in ${d.name}`);
      if (ev && ev.type === "POWER_OUTAGE") {
        d.activeEvent = null;
        logEvent("RESOLVED", `Power restored in ${d.name}`);
        return ok(`Power restored in ${d.name}`);
      }
      return ok(`Power turned on in ${d.name}`);
    }
  }
}

function city() {
  return {
    timestamp: Date.now(),
    districts: districts.map((d) => ({
      id: d.id,
      name: d.name,
      traffic: Math.round(d.traffic),
      power: Math.round(d.power),
      pollution: Math.round(d.pollution),
      powerOn: d.powerOn,
      activeEvent: d.activeEvent ? { ...d.activeEvent } : null,
    })),
    summary: summary(),
  };
}

function getEvents(sinceParam) {
  if (sinceParam === null) return { status: 200, body: events.slice(-50) };
  const since = Number(sinceParam);
  if (!Number.isFinite(since)) {
    return { status: 400, body: { error: "'since' must be a timestamp in milliseconds" } };
  }
  return { status: 200, body: events.filter((e) => e.timestamp > since).slice(0, 100) };
}

function parseLimit(param) {
  const n = parseInt(param, 10);
  if (!Number.isFinite(n)) return 20;
  return clamp(n, 1, MAX_HISTORY);
}

// ---------- HTTP ----------
function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 10000) reject(new Error("too large"));
    });
    req.on("end", () => {
      if (data.trim() === "") return resolve({});
      try {
        const parsed = JSON.parse(data);
        resolve(parsed && typeof parsed === "object" ? parsed : {});
      } catch {
        reject(new Error("invalid json"));
      }
    });
    req.on("error", reject);
  });
}

async function handle(req, res) {
  if (req.method === "OPTIONS") return send(res, 204);

  if (CHAOS && Math.random() < 0.1) {
    return send(res, 500, { error: "Random server error (chaos mode)" });
  }

  const url = new URL(req.url, "http://localhost");
  const path = url.pathname.replace(/\/+$/, "") || "/";

  // POST /api/districts/:id/action
  const actionMatch = path.match(/^\/api\/districts\/([^/]+)\/action$/);
  if (actionMatch && req.method === "POST") {
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { error: "Request body must be valid JSON" });
    }
    const result = runAction(decodeURIComponent(actionMatch[1]), body.action);
    return send(res, result.status, result.body);
  }

  switch (`${req.method} ${path}`) {
    case "GET /":
      return send(res, 200, {
        name: "The Living City API",
        endpoints: [
          "GET /api/city",
          "GET /api/city/history?limit=20",
          "POST /api/districts/:id/action",
          "GET /api/events?since=<timestamp>",
        ],
      });

    case "GET /api/city":
      return send(res, 200, city());

    case "GET /api/city/history":
      return send(res, 200, history.slice(-parseLimit(url.searchParams.get("limit"))));

    case "GET /api/events": {
      const result = getEvents(url.searchParams.get("since"));
      return send(res, result.status, result.body);
    }

    case "POST /api/reset":
      reset();
      return send(res, 200, { ok: true, message: "Simulation reset" });

    default:
      return send(res, 404, { error: `Route not found: ${req.method} ${url.pathname}` });
  }
}

reset();

if (require.main === module) {
  setInterval(tick, 1000);
  http
    .createServer((req, res) => {
      handle(req, res).catch((err) => {
        console.error(err);
        send(res, 500, { error: "Internal server error" });
      });
    })
    .listen(PORT, () => {
      console.log(`The Living City API running at http://localhost:${PORT}`);
      if (CHAOS) console.log("Chaos mode ON: ~10% of requests will fail with 500");
    });
}

// Exported for testing only.
module.exports = {
  tick,
  runAction,
  city,
  getEvents,
  reset,
  startRandomEvent,
  _districts: () => districts,
  _events: () => events,
};
