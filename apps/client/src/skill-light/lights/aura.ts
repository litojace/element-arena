import type { MoveLights } from "../move-light";

/** Auralynx's glass, which throws light, and Halcyra's crystal and feathers. */
export const AURA_LIGHTS: MoveLights = {
  "prism-jab": {
    source: "crystal",
    cast: {
      r: 120,
      ms: 380,
      power: 0.55,
      ahead: 84,
      glints: { count: 2, size: 13 },
    },
  },
  "prism-shot": {
    source: "crystal",
    flight: { r: 78, power: 0.6, glint: 16 },
    impact: { r: 110, ms: 460, power: 0.8, glints: { count: 3, size: 13 } },
  },
  "shatter-paw": {
    source: "crystal",
    cast: {
      r: 160,
      ms: 560,
      power: 0.7,
      ahead: 84,
      glints: { count: 4, size: 14, from: 0.3 },
    },
  },
  "facet-guard": {
    source: "crystal",
    cast: { r: 90, ms: 360, power: 0.6 },
    lasting: {
      on: "caster",
      r: 76,
      power: 0.5,
      breathes: 0.15,
      glints: { count: 2, size: 13, from: 0.7 },
    },
  },
  "crystal-cage": {
    source: "crystal",
    cast: { r: 80, ms: 360, power: 0.6 },
    zone: { share: 1.6, power: 0.3, breathes: 0.15 },
    glints: { count: 5, size: 16, from: 0.94, to: 1 },
  },
  "aura-quill": {
    source: "crystal",
    flight: { r: 52, power: 0.5 },
    impact: { r: 62, ms: 300, power: 0.6 },
  },
  "pinning-quill": {
    source: "crystal",
    flight: { r: 66, power: 0.6, glint: 14 },
    impact: { r: 96, ms: 460, power: 0.75, glints: { count: 2, size: 13 } },
  },
  "focus-shot": {
    source: "crystal",
    beam: { r: 72, ms: 460, power: 0.8, glints: { count: 3, size: 15 } },
  },
  "halcyon-rewind": {
    source: "crystal",
    cast: { r: 70, ms: 320, power: 0.5 },
    impact: { r: 118, ms: 720, power: 0.7 },
  },
  "skyline-lance": {
    source: "crystal",
    beam: { r: 116, ms: 760, power: 0.65, glints: { count: 5, size: 17 } },
  },
};
