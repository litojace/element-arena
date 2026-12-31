import type { MoveLights } from "../move-light";

/** Glacelle's ice and Tidefin's water give none: they catch what there is. */
export const WATER_LIGHTS: MoveLights = {
  "rime-shard": {
    source: "ice",
    flight: { r: 40, power: 0.3, glint: 13 },
    impact: { r: 46, ms: 260, power: 0.35 },
  },
  "black-ice": {
    source: "ice",
    glints: { count: 3, size: 15, from: 0.2, to: 0.85 },
  },
  "frost-bloom": {
    source: "ice",
    glints: { count: 3, size: 14, from: 0.55, to: 0.9 },
    strike: { share: 1.4, ms: 480, power: 0.6 },
  },
  "frost-breath": {
    source: "ice",
    channel: { glints: { count: 3, size: 11, from: 0.35, to: 0.9 } },
  },
  whiteout: {
    source: "ice",
    glints: { count: 4, size: 16, from: 0.75, to: 0.95 },
    strike: { share: 1.25, ms: 560, power: 0.55 },
  },
  "tide-needle": {
    source: "water",
    flight: { r: 34, power: 0.3, glint: 9 },
    impact: { r: 46, ms: 260, power: 0.4 },
  },
  "gill-siphon": {
    source: "water",
    cast: { r: 50, ms: 260, power: 0.4 },
    lasting: { on: "line", glints: { count: 2, size: 11, from: 0.2, to: 0.8 } },
  },
  "river-dash": {
    source: "water",
    cast: {
      r: 84,
      ms: 520,
      power: 0.55,
      glints: { count: 3, size: 12 },
    },
  },
  "tide-double": {
    source: "water",
    cast: { r: 70, ms: 420, power: 0.5 },
    lasting: {
      on: "double",
      r: 60,
      power: 0.3,
      glints: { count: 1, size: 11, to: 0.8 },
    },
  },
  "riptide-wave": {
    source: "water",
    cast: { r: 110, ms: 460, power: 0.6 },
    glints: { count: 5, size: 16, across: true },
  },
};
