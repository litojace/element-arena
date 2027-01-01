import type { KeeperNoteId } from "../../packages/shared/src/keeper-notes";

/**
 * Tunes everybody knows, all in the public domain and all inside the Keepers'
 * eight notes, at the quick end of how people play them. One letter a note
 * (d r m f s l t, D: the high DO), two together for two thumbs at once, `-`
 * to hold on; each step is `stepMs` long.
 */
export const NOTE_TUNES = [
  {
    name: "Twinkle, Twinkle, Little Star",
    stepMs: 260,
    steps: "d d s s l l s - f f m m r r d - s s f f m m r - s s f f m m r -",
  },
  {
    name: "Ode to Joy, in two voices",
    stepMs: 250,
    steps:
      "dm dm f s s f dm r d d r dm dm r r - dm dm f s s f dm r d d r dm r d d -",
  },
  {
    // The steps are eighths: "in a one-horse open" runs on them.
    name: "Jingle Bells",
    stepMs: 135,
    steps:
      "m - m - m - - - m - m - m - - - m - s - d - - r m - - - - - - - f - f - f - - f f - m - m - m m m - r - r - m - r - - - s - - -",
  },
  {
    name: "Row, Row, Row Your Boat, a round for one",
    stepMs: 130,
    steps:
      "d - - d - - d - r m - - m - r m - f s - - - - - D D D s s s m m m d d d s - f m - r d - - - - -",
  },
  {
    name: "Joy to the World",
    stepMs: 140,
    steps:
      "D - - - t - - l s - - - - - f - m - - - r - - - d - - - - - s - l - - - - - l - t - - - - - t - D - - - - - - - - - - -",
  },
  {
    // The bass and the tune at once, as two thumbs can.
    name: "Chopsticks",
    stepMs: 190,
    steps:
      "fs fs fs fs fs fs ms ms ms ms ms ms rt rt rt rt rt rt dD dD dD dD dt rl fs fs fs fs fs fs",
  },
  {
    // The whole scale, run as fast as two thumbs go.
    name: "The scale, up and down",
    stepMs: 110,
    steps: "d r m f s l t D t l s f m r d - d r m f s l t D t l s f m r d -",
  },
] as const;

const LETTERS: Record<string, KeeperNoteId> = {
  d: "do",
  r: "re",
  m: "mi",
  f: "fa",
  s: "sol",
  l: "la",
  t: "ti",
  D: "high-do",
};
export interface Played {
  /** ms from the tune's start. */
  at: number;
  note: KeeperNoteId;
}
export const playedTune = ({
  stepMs,
  steps,
}: {
  stepMs: number;
  steps: string;
}): Played[] =>
  steps
    .split(" ")
    .flatMap((step, i) =>
      step === "-"
        ? []
        : [...step].map((letter) => ({
            at: i * stepMs,
            note: LETTERS[letter]!,
          })),
    );

/** When notes played at `at` reach the server over a phone's network: each
 * `lag` ms late, and a stall (from, to) hands over at once all it held. */
export const arrivals = (
  notes: readonly Played[],
  random: () => number,
  stall?: { from: number; to: number },
) => {
  let last = 0;
  return notes.map(({ at, note }) => {
    let arrives = at + 40 + random() * 80;
    if (stall && at >= stall.from && at < stall.to)
      arrives = Math.max(arrives, stall.to);
    // One connection: in the order they were played.
    return { note, at: (last = Math.max(last, arrives)) };
  });
};
