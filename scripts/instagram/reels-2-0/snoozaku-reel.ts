/**
 * Four friends against Snoozaku: a code of three signs, and only one of them
 * can see it (next-bosses/PLAN.md on the pictures branch).
 *
 * `snoozaku-wrong`: one who can't see the code tries a sign, and the nightmare
 * hits all four. Then another dream, one fight filmed through two pairs of
 * eyes: `snoozaku-friend-sees` has nothing over the Dreamer, and
 * `snoozaku-dreamer-sees` has the code. The Dreamer calls it, the others step,
 * it wakes; they hit it, jump the ring it sends out, and it nods off again.
 */
import { ULT_SLOT } from "../../../packages/shared/src/index";
import type { BossCue } from "./boss";
import type { Look } from "./scene";
import type { Act, Place } from "./script";
import { scripted, type Actor, type Fight } from "./scripted";

/** When (s) the lemur is on a wrong sign, in `snoozaku-wrong`. */
export const WRONG = 1;
/** When (s) what happens in the dream that is solved. */
export const SNOOZAKU = {
  /** Before the film: the code is in its first frame. */
  dreams: -0.9,
  /** The camera has been near on the Dreamer, and opens out. */
  opensOut: 1.4,
  /** The Dreamer calls each sign; the third step wakes it. */
  calls: [2.4, 3.25, 4.03],
  wakes: 4.93,
  wave: 5.55,
  /** Its ring comes by the nearest of them. */
  ring: 8.1,
  /** The game leaves it open to blows for 4.8 s; then its next dream begins. */
  dozes: 9.73,
  ends: 11.15,
};
/** Whose eyes the films are seen through: one who sees the code, and one who
 * doesn't. In these dice the last seat's codes begin with the star, and the
 * first's with the moon, always. */
export const DREAMER = "p4",
  FRIEND = "p2";
/** Its place, and the two signs of the code: one above the other. */
const HOME: Place = [800, 450];
const STAR: Place = [1100, 270],
  MOON: Place = [1100, 630];

const on = (...dreams: number[]): { boss: string; cue: BossCue } => ({
  boss: "somnara",
  cue: {
    stands: HOME,
    attacks: dreams.map((lands) => ({ kind: "dream-sequence", lands })),
    facesUs: true,
    chapter: { phase: 1, peril: 3 },
    plain: true,
  },
});

/** The party, where each of them stands as a dream begins, and what it does. */
const party = (
  starts: Record<"pebble" | "biscuit" | "bubbles", Place>,
  pebble: Act[],
  biscuit: Act[],
  bubbles: Act[],
  frost: Act[],
): Actor[] => [
  { name: "pebble", champion: "terradon", starts: starts.pebble, acts: pebble },
  {
    name: "biscuit",
    champion: "coilemur",
    starts: starts.biscuit,
    acts: biscuit,
  },
  {
    name: "bubbles",
    champion: "tidefin",
    starts: starts.bubbles,
    acts: bubbles,
  },
  { name: "frost", champion: "auralynx", starts: [960, 480], acts: frost },
];

/** It is awake: each goes for it on its own ground, jumps its ring as that
 * comes by, and stops as it nods off. */
const wakes = (ground: Place, roam: number, ring: number): Act[] => [
  { at: SNOOZAKU.wakes + 0.25, fight: ground, roam },
  { at: SNOOZAKU.ring + ring, jump: true },
  { at: SNOOZAKU.dozes - 0.15, fight: null },
  { at: SNOOZAKU.dozes - 0.15, look: "boss" },
];

/** Over the sleeper and both signs; closer, and the friend at the star stands
 * under the Reel's words. */
const WIDE = [888, 470, 1020] as const;
/** On the Dreamer and what stands over its head, with the star beside it: a
 * stranger reads the code there on a phone. */
const NEAR = [1018, 385, 520] as const;

const GUESS: Fight = {
  on: on(-1.2),
  seconds: 3.8,
  blow: WRONG,
  sees: FRIEND,
  // With these dice the code does not begin with the moon, no more than the one
  // the film shows after it, and neither this one nor the next is the lemur's.
  seed: 3,
  calls: [],
  actors: party(
    // The axolotl whole in the opening's window, the turtle beside the words.
    { pebble: [1140, 800], biscuit: [800, 650], bubbles: [1020, 375] },
    [
      { at: -1.6, look: MOON },
      { at: WRONG + 0.9, look: "p2" },
    ],
    // Nobody has told it which: it sneaks past the sleeper to the nearest,
    // from the first frame.
    [
      { at: WRONG - 1.02, run: MOON },
      { at: WRONG + 1.5, run: [975, 655] },
    ],
    [
      { at: -1.6, look: MOON },
      { at: WRONG + 0.75, look: "p2" },
    ],
    [
      { at: -1.6, look: MOON },
      { at: WRONG + 0.6, look: "p2" },
    ],
  ),
  path: [[0, ...WIDE]],
};

const CODE: Omit<Fight, "path"> = {
  on: on(SNOOZAKU.dreams, SNOOZAKU.dozes + 0.1),
  seconds: SNOOZAKU.ends,
  blow: SNOOZAKU.wakes,
  // The game's dice pick who dreams, and the code: with these it is Auralynx,
  // and star, moon, star: the moon was the wrong sign to begin with.
  seed: 3,
  calls: SNOOZAKU.calls,
  // Beside its face, two on each side.
  aside: {
    me: [122, -20],
    p2: [122, 55],
    p3: [-122, -20],
    p4: [-122, 55],
  },
  bossBar: SNOOZAKU.opensOut + 0.7,
  actors: party(
    { pebble: [1110, 448], biscuit: [965, 692], bubbles: [980, 240] },
    [
      { at: SNOOZAKU.calls[2] + 0.3, run: STAR },
      ...wakes([865, 575], 30, 0.05),
    ],
    // The one that got it wrong gets it right.
    [
      { at: SNOOZAKU.calls[1] + 0.3, run: MOON },
      ...wakes([715, 565], 30, 0.05),
    ],
    [
      { at: SNOOZAKU.calls[0] + 0.3, run: STAR },
      // Off it again: the next one has to step onto it.
      { at: SNOOZAKU.calls[1] + 0.4, run: [990, 235] },
      ...wakes([1010, 330], 50, 0.5),
      { at: SNOOZAKU.wave, cast: ULT_SLOT, aim: "boss" },
    ],
    [
      { at: -1.6, look: STAR },
      { at: SNOOZAKU.calls[0], jump: true },
      { at: SNOOZAKU.calls[1] - 0.1, look: MOON },
      { at: SNOOZAKU.calls[2] - 0.1, look: STAR },
      { at: SNOOZAKU.calls[2], jump: true },
      ...wakes([935, 455], 25, 0),
    ],
  ),
};

/** Near while a stranger reads the code, and wide by the first call. */
const OPENS_OUT: Look[] = [
  [0, ...NEAR],
  [SNOOZAKU.opensOut, ...NEAR],
  [SNOOZAKU.calls[0], ...WIDE],
];

export const SNOOZAKU_REEL = {
  "snoozaku-wrong": scripted(GUESS),
  // The same place, and only near: the Reel cuts to the Dreamer's eyes.
  "snoozaku-friend-sees": scripted({
    ...CODE,
    path: [[0, ...NEAR]],
    sees: FRIEND,
  }),
  "snoozaku-dreamer-sees": scripted({
    ...CODE,
    path: OPENS_OUT,
    sees: DREAMER,
  }),
};
