import test from "node:test";
import assert from "node:assert/strict";
import { formatDuration, level, mergeEvents, mood, visibleDistricts } from "../src/utils.js";

test("level boundaries", () => {
  assert.deepEqual([0, 39, 40, 69, 70, 100].map(level), ["low", "low", "medium", "medium", "high", "high"]);
});

test("happiness colour is reversed", () => {
  assert.deepEqual([10, 50, 90].map(mood), ["high", "medium", "low"]);
});

test("formatDuration", () => {
  assert.equal(formatDuration(-500), "0s");
  assert.equal(formatDuration(45_000), "45s");
  assert.equal(formatDuration(125_000), "2m 05s");
  assert.equal(formatDuration(3_720_000), "1h 02m");
});

test("mergeEvents: newest first, no duplicates, capped", () => {
  const merged = mergeEvents([{ timestamp: 1 }, { timestamp: 2 }], [{ timestamp: 2 }, { timestamp: 3 }], 2);
  assert.deepEqual(merged.map((e) => e.timestamp), [3, 2]);
});

test("visibleDistricts filters and sorts without changing the input", () => {
  const input = [
    { id: "a", traffic: 10, powerOn: true, activeEvent: null },
    { id: "b", traffic: 90, powerOn: false, activeEvent: { type: "POWER_OUTAGE" } },
  ];
  const ids = (filter, sort) => visibleDistricts(input, filter, sort).map((d) => d.id);
  assert.deepEqual(ids("all", "traffic"), ["b", "a"]);
  assert.deepEqual(ids("events", "default"), ["b"]);
  assert.deepEqual(ids("off", "default"), ["b"]);
  assert.equal(input[0].id, "a");
});
