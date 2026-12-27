/**
 * The pushes to film. The first fighter is you; `foe` is the one whose drawn
 * place is written down. `does` lists who presses what, by server tick from
 * the start (30 a second).
 */
export interface Scene {
  mode: "duel" | "teams";
  fighters: {
    hero: string;
    at: [number, number];
    hp?: number;
    /** It runs this way all along (-1 to 1). */
    runs?: number;
    /** A pet's skin at its side, and what it suffers from all along. */
    pet?: string;
    suffers?: string[];
  }[];
  foe: number;
  does: { tick: number; who: number; ability: string }[];
  /** Ticks filmed. */
  ticks: number;
}

/** A clear lane of the classic court. */
const Y = 370;

export const SCENES: Record<string, Scene> = {
  daybreak: {
    mode: "duel",
    fighters: [
      { hero: "sunbara", at: [700, Y] },
      { hero: "pyranda", at: [790, Y] },
    ],
    foe: 1,
    does: [{ tick: 12, who: 0, ability: "daybreak" }],
    ticks: 42,
  },
  "shell-up": {
    mode: "duel",
    fighters: [
      { hero: "terradon", at: [620, Y] },
      { hero: "pyranda", at: [700, Y] },
    ],
    foe: 1,
    does: [{ tick: 2, who: 0, ability: "shell-up" }],
    ticks: 72,
  },
  basic: {
    mode: "duel",
    fighters: [
      { hero: "tidefin", at: [600, Y] },
      { hero: "pyranda", at: [800, Y] },
    ],
    foe: 1,
    does: [{ tick: 8, who: 0, ability: "tide-needle" }],
    ticks: 36,
  },
  "riptide-wave": {
    mode: "duel",
    fighters: [
      { hero: "tidefin", at: [600, Y] },
      { hero: "pyranda", at: [800, Y] },
    ],
    foe: 1,
    does: [{ tick: 6, who: 0, ability: "riptide-wave" }],
    ticks: 54,
  },
  // It runs at you as you burst out: it slides back on still feet.
  runner: {
    mode: "duel",
    fighters: [
      { hero: "terradon", at: [560, Y] },
      { hero: "pyranda", at: [880, Y], runs: -0.7 },
    ],
    foe: 1,
    does: [{ tick: 2, who: 0, ability: "shell-up" }],
    ticks: 72,
  },
  // What a fighter carries goes along: a pet, a burn, a slow, a clamp.
  laden: {
    mode: "duel",
    fighters: [
      { hero: "terradon", at: [620, Y] },
      {
        hero: "pyranda",
        at: [700, Y],
        pet: "pet-sproutling-mint",
        suffers: ["burn", "slow", "clamp"],
      },
    ],
    foe: 1,
    does: [{ tick: 2, who: 0, ability: "shell-up" }],
    ticks: 72,
  },
  // The push runs into the court's edge.
  wall: {
    mode: "duel",
    fighters: [
      { hero: "terradon", at: [1350, Y] },
      { hero: "pyranda", at: [1430, Y] },
    ],
    foe: 1,
    does: [{ tick: 2, who: 0, ability: "shell-up" }],
    ticks: 72,
  },
  // Your Daybreak, and a friend's needles while the foe still slides.
  chain: {
    mode: "teams",
    fighters: [
      { hero: "sunbara", at: [700, Y] },
      { hero: "tidefin", at: [600, Y - 30] },
      { hero: "pyranda", at: [790, Y] },
      { hero: "pangrove", at: [1100, 700] },
    ],
    foe: 2,
    does: [
      { tick: 12, who: 0, ability: "daybreak" },
      { tick: 9, who: 1, ability: "tide-needle" },
    ],
    ticks: 42,
  },
  "knock-out": {
    mode: "duel",
    fighters: [
      { hero: "sunbara", at: [700, Y] },
      { hero: "pyranda", at: [790, Y], hp: 4 },
    ],
    foe: 1,
    does: [{ tick: 12, who: 0, ability: "daybreak" }],
    ticks: 72,
  },
  // Pulls slide too.
  "magnet-lash": {
    mode: "duel",
    fighters: [
      { hero: "coilemur", at: [600, Y] },
      { hero: "pyranda", at: [950, Y] },
    ],
    foe: 1,
    does: [{ tick: 8, who: 0, ability: "magnet-lash" }],
    ticks: 48,
  },
  "live-wire": {
    mode: "duel",
    fighters: [
      { hero: "coilemur", at: [600, Y] },
      { hero: "pyranda", at: [800, Y], runs: 1 },
    ],
    foe: 1,
    does: [{ tick: 8, who: 0, ability: "live-wire" }],
    ticks: 96,
  },
  electromagnet: {
    mode: "duel",
    fighters: [
      { hero: "coilemur", at: [600, Y] },
      { hero: "pyranda", at: [820, Y] },
    ],
    foe: 1,
    does: [{ tick: 8, who: 0, ability: "electromagnet" }],
    ticks: 60,
  },
  "kraken-grasp": {
    mode: "duel",
    fighters: [
      { hero: "shadopus", at: [600, Y] },
      { hero: "pyranda", at: [720, Y] },
    ],
    foe: 1,
    does: [{ tick: 8, who: 0, ability: "kraken-grasp" }],
    ticks: 60,
  },
};
