import type { MoveLights } from "../move-light";

/** Duskveil's cold flames; Shadopus's wet ink, which only gleams. */
export const SHADOW_LIGHTS: MoveLights = {
  "lantern-wisp": {
    source: "cold",
    cast: { r: 44, ms: 220, power: 0.45 },
    flight: { r: 62, power: 0.6 },
    impact: { r: 78, ms: 360, power: 0.75 },
  },
  // A shadow: only where it takes hold.
  "shade-crawl": {
    source: "cold",
    cast: { r: 46, ms: 240, power: 0.4 },
    impact: { r: 80, ms: 420, power: 0.55 },
  },
  ghostfire: {
    source: "cold",
    cast: { r: 60, ms: 300, power: 0.55 },
    flight: { r: 56, power: 0.52 },
    impact: { r: 68, ms: 360, power: 0.65 },
  },
  "haunted-lantern": {
    source: "cold",
    cast: { r: 48, ms: 260, power: 0.45 },
    zone: { r: 130, power: 0.6, breathes: 0.25 },
  },
  "wraith-hunt": {
    source: "cold",
    cast: { r: 100, ms: 480, power: 0.7 },
    zone: { r: 104, power: 0.55, breathes: 0.25 },
    impact: { r: 110, ms: 520, power: 0.65 },
  },
  "tentacle-lash": {
    source: "ink",
    cast: {
      r: 100,
      ms: 320,
      power: 0,
      ahead: 80,
      glints: { count: 2, size: 12 },
    },
  },
  "ink-jet": {
    source: "ink",
    flight: { r: 40, power: 0, glint: 13 },
    impact: { r: 90, ms: 460, power: 0, glints: { count: 3, size: 12 } },
  },
  "ink-strike": {
    source: "ink",
    cast: {
      r: 130,
      ms: 620,
      power: 0,
      ahead: 90,
      glints: { count: 4, size: 13 },
    },
  },
  "ink-cloud": {
    source: "ink",
    cast: { r: 120, ms: 900, power: 0, glints: { count: 3, size: 12 } },
  },
  "kraken-grasp": {
    source: "ink",
    cast: {
      r: 220,
      ms: 900,
      power: 0,
      ahead: 90,
      glints: { count: 5, size: 15 },
    },
    impact: { r: 130, ms: 520, power: 0, glints: { count: 3, size: 14 } },
  },
};
