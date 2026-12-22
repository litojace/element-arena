import { SNOOZAKU_SHEET } from "../../sounds/game/snoozaku";
import type { BossSounds } from "../boss-kit";
import { GAME_LEVEL } from "../levels";

/** Snoozaku, fast asleep: breath, snores and little chimes. */
export const SNOOZAKU_SOUNDS: BossSounds = {
  sheet: SNOOZAKU_SHEET,
  attacks: {
    // Jump: one breath in; then a chime as each ring leaves.
    lullaby: {
      warning: { clips: ["lullaby-warn"], db: GAME_LEVEL.warning - 0.5 },
    },
    // Lane: it snuffles nearer and nearer.
    "tail-splash": {
      warning: { clips: ["trunk-warn"], db: GAME_LEVEL.warning },
      hit: { clips: ["trunk-hit"], db: GAME_LEVEL.moment + 0.5 },
    },
    "dream-bubbles": {
      warning: { clips: ["bubbles-warn"], db: GAME_LEVEL.warning - 2 },
    },
    // Circle, from above: ting-ting, and stars whistle down.
    "falling-stars": {
      warning: { clips: ["stars-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["stars-hit"], db: GAME_LEVEL.moment },
    },
    // Room: two huge snores; it hurts from the first to the last.
    "whale-song": {
      warning: { clips: ["snore-warn"], db: GAME_LEVEL.warning - 1 },
    },
    // Its Ascendant form's own (the Spire's boss floors).
    // Room: sleep floods in, breath by breath; one raider sees the way. It
    // comes from the middle: which pad stays awake is theirs to call.
    "dream-tide": {
      warning: { clips: ["tide-warn"], db: GAME_LEVEL.warning - 1 },
      hit: { clips: ["tide-hit"], db: GAME_LEVEL.moment },
    },
  },
  moments: {
    chapter: { clips: ["chapter"], db: GAME_LEVEL.moment + 0.5 },
    beaten: { clips: ["beaten"], db: GAME_LEVEL.moment + 4 },
  },
  props: {
    ring: { clips: ["ring-1", "ring-2", "ring-3"], db: GAME_LEVEL.moment },
    pop: { clips: ["pop-1", "pop-2", "pop-3"], db: -22 },
    dream: { clips: ["dream"], db: GAME_LEVEL.moment - 1 },
    "dream-step": {
      clips: ["step-1", "step-2", "step-3", "step-4", "step-5", "step-6"],
      db: GAME_LEVEL.moment - 1,
      pick: "nth",
    },
    nightmare: { clips: ["nightmare"], db: GAME_LEVEL.moment + 1 },
  },
};
