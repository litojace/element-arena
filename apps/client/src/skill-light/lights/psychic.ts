import type { MoveLights } from "../move-light";

/** Mystowl's lit thoughts, and the moon over Astrabun's mallet and dough. */
export const PSYCHIC_LIGHTS: MoveLights = {
  "mind-dart": {
    source: "mind",
    flight: { r: 50, power: 0.45 },
    impact: { r: 64, ms: 320, power: 0.55 },
  },
  "third-eye-ray": {
    source: "mind",
    beam: { r: 78, ms: 460, power: 0.7 },
  },
  // Owls' wings, without a sound: hardly a gleam.
  hush: {
    source: "mind",
    cast: { share: 1.4, ms: 700, power: 0.35, runs: true },
  },
  "wing-cloak": {
    source: "mind",
    cast: { r: 90, ms: 420, power: 0.5 },
    lasting: { on: "caster", r: 72, power: 0.35, breathes: 0.2 },
  },
  "mind-maze": {
    source: "mind",
    zone: { share: 1.5, power: 0.4, breathes: 0.15 },
    strike: { share: 1.4, ms: 560, power: 0.75 },
  },
  "mallet-bop": {
    source: "moon",
    cast: { r: 120, ms: 320, power: 0.45, ahead: 84 },
  },
  "moon-hop": {
    source: "moon",
    cast: { r: 70, ms: 360, power: 0.6 },
    impact: { share: 1.9, ms: 620, power: 0.8 },
  },
  "mochi-pound": {
    source: "moon",
    cast: { r: 130, ms: 420, power: 0.5, ahead: 80 },
    impact: { r: 110, ms: 420, power: 0.55 },
  },
  "sticky-mochi": {
    source: "moon",
    flight: { r: 48, power: 0.35, glint: 11 },
    impact: { r: 78, ms: 360, power: 0.5 },
  },
  "full-moon": {
    source: "moon",
    cast: { r: 110, ms: 420, power: 0.75 },
    impact: { share: 1.75, ms: 900, power: 0.5 },
  },
};
