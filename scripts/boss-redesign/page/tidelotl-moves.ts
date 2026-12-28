// Tidelotl's moves as the battle tells its rig about them (raid-tidewyrm-art.ts).
import type { TidelotlLook } from "../../../apps/client/src/boss-tidelotl-rig";
import { share, windUp, type Move } from "./moves";

/** Swimming in open water, nothing going on. */
export const AT_REST: TidelotlLook = {
  x: 0,
  y: 0,
  angle: 0,
  clock: 0,
  gilded: false,
  phase: 1,
  reduced: false,
  windup: 0,
  castAge: 99,
  stranded: false,
  stagger: false,
  hurt: 0,
  dead: false,
  rise: 1,
  deathSink: 0,
  roarAge: 99,
  wet: () => true,
};
const onSand = { stranded: true, wet: () => false };

export const MOVES: Record<string, Move<TidelotlLook>> = {
  idle: { seconds: 3, cue: () => ({}) },
  swim: { seconds: 1.6, speed: 90, cue: () => ({}) },
  wave: { seconds: 2, cue: (t) => windUp("wave", t, 1.4) },
  bubbles: { seconds: 2, cue: (t) => windUp("bubbles", t, 1.1) },
  "high tide": { seconds: 2.6, cue: (t) => windUp("hightide", t, 2) },
  undertow: { seconds: 2, cue: (t) => windUp("undertow", t, 1.4) },
  prison: { seconds: 2, cue: (t) => windUp("prison", t, 1.3) },
  slam: { seconds: 2, cue: (t) => windUp("slam", t, 1.3) },
  stranded: { seconds: 2, cue: () => onSand },
  "stranded, struck": {
    seconds: 0.5,
    cue: (t) => ({ ...onSand, hurt: 1 - share(t, 0, 0.5) }),
  },
  stagger: { seconds: 2, cue: () => ({ stagger: true }) },
  dive: {
    seconds: 0.85,
    cue: (t) => ({ underAge: t, dive: share(t, 0.35, 0.85) }),
  },
  surface: {
    seconds: 1.6,
    cue: (t) => ({ upAge: t, rise: share(t, 0, 0.35) }),
  },
  strands: {
    seconds: 1.8,
    cue: (t) => ({ ...onSand, upAge: t, rise: share(t, 0, 0.35) }),
  },
  "new phase": { seconds: 1.8, cue: (t) => ({ roarAge: t }) },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: {
    seconds: 3,
    cue: (t) => ({ dead: true, deathSink: share(t, 0.6, 3) }),
  },
};
