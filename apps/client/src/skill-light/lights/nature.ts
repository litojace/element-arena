import type { MoveLights } from "../move-light";

/** Leaves, moss and plates give none: sun comes through them, soft and green. */
export const NATURE_LIGHTS: MoveLights = {
  "scale-swipe": {
    source: "leaf",
    cast: {
      r: 140,
      ms: 340,
      power: 0.5,
      ahead: 84,
      glints: { count: 1, size: 12 },
    },
  },
  "tongue-grapple": {
    source: "leaf",
    cast: { r: 56, ms: 300, power: 0.4 },
    beam: { r: 50, ms: 320, power: 0.35, glints: { count: 1, size: 11 } },
  },
  "scale-shrapnel": {
    source: "leaf",
    cast: { r: 72, ms: 320, power: 0.5 },
    flight: { r: 40, power: 0.32, glint: 10 },
    impact: { r: 50, ms: 280, power: 0.4 },
  },
  tunnel: {
    source: "leaf",
    cast: { r: 70, ms: 420, power: 0.4 },
    impact: { share: 1.8, ms: 560, power: 0.65 },
  },
  "leaf-storm": {
    source: "leaf",
    cast: { r: 250, ms: 900, power: 0.65 },
    impact: { share: 1.4, ms: 640, power: 0.75 },
  },
  "seed-spit": {
    source: "leaf",
    flight: { r: 44, power: 0.35 },
    impact: { r: 58, ms: 320, power: 0.45 },
  },
  seedling: {
    source: "leaf",
    cast: { r: 48, ms: 260, power: 0.4 },
    zone: { r: 60, power: 0.3, breathes: 0.2 },
    impact: { share: 1.5, ms: 440, power: 0.65 },
  },
  // Sun through amber, like sap held up to it.
  "sloth-time": {
    source: "leaf",
    cast: { r: 60, ms: 320, power: 0.45 },
    zone: { share: 1.5, power: 0.4, breathes: 0.12 },
    glints: { count: 3, size: 14, from: 0.6, to: 0.92 },
  },
  "lazy-swap": {
    source: "leaf",
    cast: { r: 84, ms: 460, power: 0.55 },
    impact: { r: 84, ms: 460, power: 0.55 },
  },
  overgrowth: {
    source: "leaf",
    cast: { r: 80, ms: 360, power: 0.5 },
    zone: { share: 1.4, power: 0.4, breathes: 0.15 },
    impact: { share: 1.2, ms: 640, power: 0.65 },
    // Dew: the lawn hides the light under it.
    glints: { count: 4, size: 14, from: 0.2, to: 0.85 },
  },
};
