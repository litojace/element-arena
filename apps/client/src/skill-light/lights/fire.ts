import type { MoveLights } from "../move-light";

/** Pyranda's coals and burning chestnuts, and Cindrake's molten rock. */
export const FIRE_LIGHTS: MoveLights = {
  "ember-lob": {
    source: "coals",
    cast: { r: 48, ms: 260, power: 0.5 },
    flight: { r: 66, power: 0.62 },
    impact: { r: 84, ms: 380, power: 0.85 },
  },
  "chestnut-mortar": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { share: 0.75, power: 0.55, falls: true },
    strike: { share: 1.75, ms: 620, power: 0.95 },
  },
  "hot-coals": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { share: 1.45, power: 0.7, breathes: 0.3 },
  },
  "ember-curtain": {
    source: "coals",
    cast: { r: 54, ms: 280, power: 0.6 },
    zone: { r: 88, power: 1, line: true, breathes: 0.3 },
  },
  "chestnut-storm": {
    source: "coals",
    cast: { r: 84, ms: 420, power: 0.8 },
    zone: { share: 0.6, power: 0.5, falls: true },
    strike: { share: 1.25, ms: 640, power: 0.9 },
  },
  "cinder-snap": {
    source: "molten",
    cast: { r: 110, ms: 340, power: 0.7, ahead: 90 },
  },
  "crest-flare": {
    source: "molten",
    channel: { r: 170, power: 0.8, breathes: 0.2 },
  },
  "magma-leap": {
    source: "molten",
    cast: { r: 80, ms: 360, power: 0.7 },
    impact: { r: 190, ms: 760, power: 0.9 },
  },
  "heat-cracks": {
    source: "molten",
    cast: { r: 80, ms: 300, power: 0.6 },
    zone: { share: 1.4, power: 0.6, breathes: 0.3 },
  },
  "sunfire-pillar": {
    source: "molten",
    cast: { r: 84, ms: 420, power: 0.7 },
    zone: { share: 2, power: 0.85, breathes: 0.25 },
  },
};
