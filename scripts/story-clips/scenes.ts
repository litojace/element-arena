/**
 * The story scenes story-clips.spec.ts films: what plays in the room (the
 * harness's demo, tests/visual/harness/story-floor-demo.ts), and what the
 * player does at each moment, as a thumb would.
 */
export interface Hands {
  dx?: number;
  dy?: number;
  /** A basic attack, or a dash. */
  basic?: boolean;
  dash?: boolean;
  /** Press the eighth button (the ultimate's). */
  eighth?: boolean;
}
export interface Scene {
  game: "shy" | "octave" | "tussle";
  /** The room's own dancer plays it (tests/helpers/octave-dancer.ts). */
  dances?: true;
  champion: string;
  seconds: number;
  /** Panel 17's page is ready, and the last note opens it. */
  page?: boolean;
  /** Filmed from here on (s): what comes before only runs. */
  from?: number;
  /** The player's hands `t` seconds in, the room's step at the time given. */
  hands(t: number, step: string, stepAge: number): Hands;
}

const between = (t: number, from: number, to: number) => t >= from && t < to;

export const SCENES: Record<string, Scene> = {
  // Walk at it, stop too short a time, walk again; then hold still.
  shy: {
    game: "shy",
    champion: "voltkit",
    seconds: 9,
    hands: (t) => ({
      dy: between(t, 0.5, 1.2) || between(t, 1.9, 2.3) ? -1 : 0,
    }),
  },
  // Cast at it, then dash at it; then hold still.
  "shy-cast": {
    game: "shy",
    champion: "voltkit",
    seconds: 8,
    hands: (t) => ({
      basic: between(t, 0.6, 0.7),
      dash: between(t, 1.9, 2),
      dy: between(t, 1.9, 2.1) ? -1 : 0,
    }),
  },
  // All seven notes, clean, and the chord that hangs.
  octave: {
    game: "octave",
    champion: "voltkit",
    seconds: 48,
    dances: true,
    hands: () => ({}),
  },
  // Let it land, look at each other a moment, then answer.
  tussle: {
    game: "tussle",
    champion: "voltkit",
    seconds: 9,
    hands: (_t, step, age) => ({ eighth: step === "bonk" && age > 1.4 }),
  },
  // The same press, and the page it opens.
  press: {
    game: "tussle",
    champion: "voltkit",
    seconds: 11,
    page: true,
    from: 2.6,
    hands: (_t, step, age) => ({ eighth: step === "bonk" && age > 1.4 }),
  },
};
