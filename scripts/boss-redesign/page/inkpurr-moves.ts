// Inkpurr's moves as the battle tells its rig about them (raid-gloomshade-art.ts).
import type { InkpurrLook } from "../../../apps/client/src/boss-inkpurr-rig";
import { share, windUp, type Move } from "./moves";

/** Hovering in lantern light, nothing going on. */
export const AT_REST: InkpurrLook = {
  x: 0,
  y: 0,
  angle: 0,
  clock: 0,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  flicker: true,
  gilded: false,
  alpha: 1,
};

export const MOVES: Record<string, Move<InkpurrLook>> = {
  idle: { seconds: 3.2, cue: () => ({}) },
  drift: { seconds: 1.6, speed: 70, cue: () => ({}) },
  lunge: { seconds: 1.6, cue: (t) => windUp("lunge", t, 1) },
  hands: { seconds: 1.6, cue: (t) => windUp("hands", t, 1.1) },
  snuff: { seconds: 1.8, cue: (t) => windUp("snuff", t, 1.2) },
  curse: { seconds: 1.9, cue: (t) => windUp("curse", t, 1.2) },
  split: { seconds: 1.7, cue: (t) => windUp("split", t, 1.2) },
  pulse: { seconds: 1.9, cue: (t) => windUp("pulse", t, 1.3) },
  found: { seconds: 1.6, cue: () => ({ exposed: true }) },
  stagger: { seconds: 2, cue: () => ({ stagger: true, exposed: true }) },
  "new phase": { seconds: 1.2, cue: (t) => ({ roarAge: t }) },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: { seconds: 3.4, cue: (t) => ({ dead: true, deadAge: t }) },
};
