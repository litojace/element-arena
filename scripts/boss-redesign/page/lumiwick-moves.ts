// Lumiwick's moves as the battle tells its rig about them (raid-emberwing-art.ts).
import type { LumiwickLook } from "../../../apps/client/src/boss-lumiwick-rig";
import { share, windUp, type Move } from "./moves";

/** Up in the air, nothing going on. */
export const AT_REST: LumiwickLook = {
  x: 0,
  y: 0,
  angle: 0,
  clock: 0,
  phase: 1,
  reduced: false,
  gilded: false,
  flight: 1,
  windup: 0,
  castAge: 99,
  exposed: false,
  groundAge: 99,
  takeoffAge: 99,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
};

export const MOVES: Record<string, Move<LumiwickLook>> = {
  idle: { seconds: 3.2, cue: () => ({}) },
  low: { seconds: 2, cue: () => ({ flight: 0 }) },
  dive: { seconds: 2.6, cue: (t) => windUp("dive-bomb", t, 1.2) },
  rain: { seconds: 2.4, cue: (t) => windUp("ember-rain", t, 1.2) },
  gust: { seconds: 2.2, cue: (t) => windUp("wing-gust", t, 1.2) },
  ring: { seconds: 2.2, cue: (t) => windUp("flame-ring", t, 1.2) },
  scorch: { seconds: 2.2, cue: (t) => windUp("scorched-earth", t, 1.2) },
  mark: { seconds: 2.2, cue: (t) => windUp("heat-mark", t, 1.2) },
  braziers: { seconds: 2, cue: (t) => windUp("brazier-lighting", t, 1.2) },
  grounded: { seconds: 3, cue: (t) => ({ exposed: true, groundAge: t }) },
  takeoff: { seconds: 1.4, cue: (t) => ({ takeoffAge: t }) },
  stagger: { seconds: 2, cue: () => ({ stagger: true }) },
  "new phase": { seconds: 1.8, cue: (t) => ({ roarAge: t }) },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: { seconds: 3.6, cue: (t) => ({ dead: true, deadAge: t }) },
};
