// Prismell's moves as the battle tells its rig about them (raid-prismatail-art.ts).
import type { PrismellLook } from "../../../apps/client/src/boss-prismell-rig";
import { share, windUp, type Move } from "./moves";

/** Pleased with itself, nothing going on. */
export const AT_REST: PrismellLook = {
  x: 0,
  y: 0,
  angle: 0,
  clock: 0,
  phase: 1,
  reduced: false,
  gilded: false,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
};

export const MOVES: Record<string, Move<PrismellLook>> = {
  idle: { seconds: 3.2, cue: () => ({}) },
  walk: { seconds: 1.6, speed: 60, cue: () => ({}) },
  lance: { seconds: 2.2, cue: (t) => windUp("prism-lance", t, 1.4) },
  refraction: { seconds: 2, cue: (t) => windUp("refraction", t, 1.2) },
  fan: {
    seconds: 2.4,
    cue: (t) => ({ ...windUp("fan-display", t, 1.4), prismHot: 2 }),
  },
  glare: { seconds: 2.2, cue: (t) => windUp("glare", t, 1.4) },
  halo: { seconds: 2, cue: (t) => windUp("halo-crush", t, 1.3) },
  relay: { seconds: 1.8, cue: (t) => windUp("light-relay", t, 1.2) },
  open: { seconds: 1.6, cue: () => ({ exposed: true }) },
  stagger: { seconds: 2, cue: () => ({ stagger: true, exposed: true }) },
  "new phase": { seconds: 1.8, cue: (t) => ({ roarAge: t }) },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: { seconds: 3, cue: (t) => ({ dead: true, deadAge: t }) },
};
