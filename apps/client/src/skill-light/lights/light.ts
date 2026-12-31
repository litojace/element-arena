import type { MoveLights } from "../move-light";

/** Lumoth's lit wings and paper lanterns, and Sunbara's sun. */
export const LIGHT_LIGHTS: MoveLights = {
  glint: {
    source: "moth",
    cast: { r: 42, ms: 180, power: 0.45 },
    flight: { r: 58, power: 0.58, glint: 12 },
    impact: { r: 72, ms: 300, power: 0.7 },
  },
  "wing-dust": {
    source: "moth",
    cast: { r: 64, ms: 280, power: 0.55 },
    flight: { r: 46, power: 0.42 },
    impact: { r: 58, ms: 280, power: 0.5 },
  },
  "eyespot-flash": {
    source: "moth",
    cast: { share: 1.5, ms: 620, power: 0.75, runs: true },
  },
  kindle: {
    source: "moth",
    cast: { r: 165, ms: 900, power: 0.8 },
  },
  "radiant-flare": {
    source: "moth",
    cast: { r: 80, ms: 360, power: 0.6 },
    zone: { share: 0.75, power: 0.5, breathes: 0.25 },
    impact: { share: 0.95, ms: 640, power: 0.7 },
  },
  sunseed: {
    source: "sun",
    cast: { r: 44, ms: 200, power: 0.45 },
    flight: { r: 58, power: 0.55 },
    impact: { r: 76, ms: 380, power: 0.75 },
  },
  "yuzu-toss": {
    source: "sun",
    cast: { r: 48, ms: 240, power: 0.45 },
    flight: { r: 58, power: 0.42 },
    impact: { r: 124, ms: 480, power: 0.7, glints: { count: 2, size: 12 } },
  },
  "warm-spring": {
    source: "sun",
    cast: { r: 54, ms: 280, power: 0.5 },
    zone: { share: 1.35, power: 0.5, breathes: 0.2 },
    glints: { count: 3, size: 12, to: 0.75 },
  },
  daybreak: {
    source: "sun",
    cast: { share: 1.35, ms: 760, power: 0.9, runs: true, tall: 110 },
  },
  // The ribbon's own light is a live line (line.ts).
  sunlink: {
    source: "sun",
    cast: { r: 96, ms: 460, power: 0.75 },
  },
};
