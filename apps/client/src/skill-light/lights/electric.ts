import type { MoveLights } from "../move-light";

/** Voltkit's lightning, and Coilemur's sparks and steel. */
export const ELECTRIC_LIGHTS: MoveLights = {
  "spark-dart": {
    source: "lightning",
    cast: { r: 44, ms: 180, power: 0.5 },
    flight: { r: 62, power: 0.62 },
    impact: { r: 78, ms: 300, power: 0.8 },
  },
  "static-lance": {
    source: "lightning",
    cast: { r: 66, ms: 260, power: 0.75 },
    flight: { r: 88, power: 0.75 },
    impact: { r: 122, ms: 520, power: 0.85 },
  },
  "lightning-rod": {
    source: "lightning",
    cast: { r: 44, ms: 180, power: 0.5 },
    zone: { r: 62, power: 0.5, breathes: 0.25 },
  },
  "static-glide": {
    source: "lightning",
    cast: { r: 150, ms: 520, power: 0.8, runs: true },
  },
  thunderstorm: {
    source: "lightning",
    // The cloud is lit from inside by its own lightning (thundercloud.ts):
    // this is only on the floor, and behind the foot of each bolt.
    cast: { r: 110, ms: 420, power: 0.9 },
    strike: { share: 1.15, ms: 560, power: 1, tall: 120 },
  },
  "coil-swipe": {
    source: "lightning",
    cast: { r: 130, ms: 320, power: 0.6, ahead: 80 },
  },
  "magnet-lash": {
    source: "lightning",
    flight: { r: 58, power: 0.45, glint: 12 },
    impact: { r: 84, ms: 340, power: 0.7 },
  },
  "static-clamp": {
    source: "lightning",
    cast: { r: 60, ms: 260, power: 0.5, ahead: 60 },
    impact: { r: 150, ms: 520, power: 0.85 },
    beam: { r: 60, ms: 320, power: 0.7 },
  },
  // The cable's own light is a live line (line.ts).
  "live-wire": {
    source: "lightning",
    cast: { r: 50, ms: 220, power: 0.5 },
    impact: { r: 100, ms: 420, power: 0.8 },
  },
  // Steel catches it; the poles' field gives a little.
  electromagnet: {
    source: "lightning",
    zone: { share: 0.7, power: 0.45, breathes: 0.25 },
    glints: { count: 3, size: 13, from: 0.2, to: 0.8 },
  },
};
