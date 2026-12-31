// Snoozaku's moves as the battle tells its rig about them (raid-somnara-art.ts).
import type { SnoozakuLook } from "../../../apps/client/src/boss-snoozaku-rig";
import { share, windUp, type Move } from "./moves";

/** Dozing on its feet, nothing going on. */
export const AT_REST: SnoozakuLook = {
  x: 0,
  y: 0,
  angle: 0,
  time: 0,
  phase: 1,
  reduced: false,
  gilded: false,
  windup: 0,
  castAge: 99,
  roarAge: 99,
  nightmareAge: 99,
  exposed: false,
  stagger: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
};

export const MOVES: Record<string, Move<SnoozakuLook>> = {
  idle: { seconds: 3.2, cue: () => ({}) },
  walk: { seconds: 1.6, speed: 60, cue: () => ({}) },
  lullaby: { seconds: 2.2, cue: (t) => windUp("lullaby", t, 1.4) },
  "nightcap slam": { seconds: 1.8, cue: (t) => windUp("tail-splash", t, 1.1) },
  bubbles: { seconds: 1.9, cue: (t) => windUp("dream-bubbles", t, 1.1) },
  "falling stars": {
    seconds: 1.9,
    cue: (t) => windUp("falling-stars", t, 1.2),
  },
  snore: { seconds: 2.4, cue: (t) => windUp("whale-song", t, 1.6) },
  dream: {
    seconds: 2,
    cue: () => ({ windKind: "dream-sequence", windup: 1 }),
  },
  nightmare: { seconds: 1.2, cue: (t) => ({ nightmareAge: t }) },
  woken: { seconds: 1.6, cue: () => ({ exposed: true }) },
  stagger: { seconds: 2, cue: () => ({ stagger: true, exposed: true }) },
  "new phase": { seconds: 1.8, cue: (t) => ({ roarAge: t }) },
  hurt: { seconds: 0.5, cue: (t) => ({ hurt: 1 - share(t, 0, 0.5) }) },
  defeat: { seconds: 3, cue: (t) => ({ dead: true, deadAge: t }) },
};
