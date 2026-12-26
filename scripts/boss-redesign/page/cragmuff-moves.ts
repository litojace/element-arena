// Cragmuff's moves as the battle tells its rig about them (raid-boss-art.ts).
import type { CragmuffLook } from "../../../apps/client/src/boss-cragmuff-rig";
import { share, windUp, type Move } from "./moves";

/** Standing still, nothing going on. */
export const AT_REST: CragmuffLook = {
  x: 0,
  y: 0,
  angle: 0,
  gilded: false,
  time: 0,
  breath: 0,
  phase: 1,
  reduced: false,
  charge: 0,
  charging: false,
  slam: 0,
  impact: 0,
  debris: 0,
  transform: 0,
  crash: 0,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  dazed: false,
  hurt: 0,
  dead: false,
  deathAge: 0,
};

export const MOVES: Record<string, Move<CragmuffLook>> = {
  idle: { seconds: 3, cue: () => ({}) },
  walk: { seconds: 1.6, speed: 80, cue: () => ({}) },
  "charge wind-up": {
    seconds: 1.4,
    cue: (t) => ({
      charge: share(t, 0, 1.3),
      windKind: "charge",
      windup: share(t, 0, 1.3),
    }),
  },
  charge: { seconds: 0.8, speed: 520, cue: () => ({ charging: true }) },
  "into a pillar": {
    seconds: 2.4,
    cue: (t) => ({ crash: 1 - share(t, 0, 0.7), dazed: true, exposed: true }),
  },
  stagger: { seconds: 2, cue: () => ({ stagger: true, exposed: true }) },
  slam: {
    seconds: 2,
    cue: (t) =>
      t < 1.3 ? { slam: share(t, 0, 1.3) } : { impact: 1 - share(t, 1.3, 2) },
  },
  eruption: { seconds: 1.6, cue: (t) => windUp("eruption", t, 1.2) },
  debris: { seconds: 1.4, cue: (t) => windUp("debris", t, 1.4) },
  volley: { seconds: 1.8, cue: (t) => windUp("volley", t, 1.3) },
  meteor: { seconds: 1.8, cue: (t) => windUp("share", t, 1.4) },
  "new phase": {
    seconds: 1.2,
    cue: (t) => ({ transform: 1 - share(t, 0, 1.2) }),
  },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: { seconds: 3.4, cue: (t) => ({ dead: true, deathAge: t }) },
};
