import type { MoveLights } from "../move-light";

/** Stone and soil give none: the day falls warm on them where they break. */
export const EARTH_LIGHTS: MoveLights = {
  "boulder-swipe": {
    source: "earth",
    cast: { r: 160, ms: 460, power: 0.5, ahead: 80 },
  },
  "shell-ricochet": {
    source: "earth",
    cast: { r: 70, ms: 620, power: 0.45 },
  },
  "shell-up": {
    source: "earth",
    cast: { r: 80, ms: 420, power: 0.45 },
    impact: { r: 200, ms: 560, power: 0.6 },
  },
  aftershock: {
    source: "earth",
    cast: { r: 110, ms: 420, power: 0.5 },
    zone: { share: 0.9, power: 0.3, breathes: 0.25 },
  },
  "mountain-wake": {
    source: "earth",
    cast: { r: 220, ms: 1100, power: 0.7, glints: { count: 3, size: 15 } },
  },
  "rump-bump": {
    source: "earth",
    cast: { r: 130, ms: 380, power: 0.45, ahead: 80 },
  },
  "burrow-rush": {
    source: "earth",
    cast: { r: 64, ms: 420, power: 0.4 },
    impact: { r: 110, ms: 460, power: 0.6 },
  },
  "bush-boomerang": {
    source: "earth",
    flight: { r: 48, power: 0.3, glint: 11 },
    impact: { r: 64, ms: 300, power: 0.45 },
  },
  "grudge-thump": {
    source: "earth",
    cast: { share: 1.2, ms: 700, power: 0.45, runs: true },
  },
  landslide: {
    source: "earth",
    cast: { r: 84, ms: 700, power: 0.5 },
    impact: { r: 260, ms: 720, power: 0.75 },
  },
};
