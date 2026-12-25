/**
 * A story stage's stars coming in on its results (results/screen/story-show.ts; the
 * owner, 20 Dec 2026: "Ok làm hiệu ứng sao đi"). The three empty slots
 * show first; then each star won pops into its slot, one beat apart so
 * the player can count them, with a sparkle ring that fades; the goal it
 * came from lights up with it; all three earn the row one glow. Sound is
 * half of it (the owner: "Có hiệu ứng âm thanh nữa thì càng cuốn"): a soft
 * whoosh as a star flies in, a ting as it lands, each a step higher (C, E,
 * G), and a short sparkle fanfare for all three. A slot left empty stays
 * silent: a sound for a star missed would read as a penalty on a win, and
 * it would break the climbing chord. All of its timing, its keyframes and
 * its sounds are here.
 *
 * Every keyframe moves only opacity and size, each opacity a ramp, never
 * a jump (CLAUDE.md, "Effects fade in and out"; tests/unit/star-reveal.
 * test.ts). The rings come 400 ms apart: under three a second. Reduce
 * motion shows the stars at once, with no ring or glow, and one ting.
 * The sounds are CC0 recordings (sounds/sound-files.ts, CUE_SOUNDS), decoded
 * behind the stage's loading screen (battle-music.ts, matchSounds) and
 * played on the effects volume; one that can't be had plays its synthesized
 * recipe (sfx-recipes.ts).
 */
import type { CueId } from "../sfx-recipes";
import { cssBezier, timeAtProgress, type Bezier } from "./ease-time";

/** The reveal's timing (ms). */
export const STAR_REVEAL = {
  /** The first star, after the sheet shows its empty slots. */
  firstAt: 500,
  /** Between one star and the next. */
  every: 400,
  /** A star's pop into its slot. */
  pop: 380,
  /** Its sparkle ring, out and gone. */
  ring: 650,
  /** Its goal row lighting up, and fading back. */
  goal: 900,
  /** All three: the row's glow, after the last star. */
  allAfter: 450,
  allFor: 900,
} as const;

/** Where in its pop's progress a star lands in its slot (STAR_POP's peak). */
const LAND = 0.6;
/**
 * The pop's spring. It eases the whole pop, so the peak comes early: at
 * about 71 ms of 380, not at 60% of the time.
 */
const SPRING: Bezier = [0.2, 0.8, 0.3, 1];
/** When a star lands, after its beat (ms): its ting. */
export const STAR_LAND = Math.round(
  STAR_REVEAL.pop * timeAtProgress(SPRING, LAND),
);

/** The tings, one a step higher than the last (sfx-recipes.ts, CUES). */
export const STAR_CHIMES = ["star-1", "star-2", "star-3"] as const;

/** One sound of the reveal: whose (a star, or all three), when, which. */
export interface StarSound {
  part: number | "all";
  at: number;
  cue: CueId;
}

export interface StarBeat {
  /** Which star (0 the clear, then goals 2 and 3), and its goal's row. */
  star: number;
  /** When it comes in (ms after the sheet shows). */
  at: number;
  chime: (typeof STAR_CHIMES)[number];
}
export interface StarRevealPlan {
  beats: StarBeat[];
  /** When all three's glow starts; none unless all three are won. */
  allAt?: number;
  /** The rings, the goal rows' light and the glow (not with Reduce motion). */
  sparkle: boolean;
  /** Its sounds, in time order. */
  sounds: StarSound[];
}

/**
 * The reveal for the stars `bits` holds (none for a loss's 0), once the
 * results show (`wait`, ms).
 */
export function starRevealPlan(
  bits: number,
  still: boolean,
  wait = 0,
): StarRevealPlan {
  const won = [0, 1, 2].filter((i) => (bits >> i) & 1);
  const beats = won.map((star, n) => ({
    star,
    at: still ? 0 : wait + STAR_REVEAL.firstAt + n * STAR_REVEAL.every,
    chime: STAR_CHIMES[n]!,
  }));
  const last = beats[beats.length - 1];
  const allAt =
    won.length === 3 && !still
      ? (last?.at ?? 0) + STAR_REVEAL.allAfter
      : undefined;
  const sounds: StarSound[] = still
    ? last
      ? [{ part: last.star, at: 0, cue: last.chime }]
      : []
    : [
        ...beats.flatMap((b) => [
          { part: b.star, at: b.at, cue: "star-fly" as const },
          { part: b.star, at: b.at + STAR_LAND, cue: b.chime },
        ]),
        ...(allAt !== undefined
          ? [{ part: "all" as const, at: allAt, cue: "stars-all" as const }]
          : []),
      ];
  return { beats, allAt, sparkle: !still, sounds };
}

/** A star's pop: from small and clear to a touch big, then its size. */
export const STAR_POP: Keyframe[] = [
  { opacity: 0, transform: "translateY(-30%) scale(0.2)" },
  { opacity: 1, transform: "translateY(0) scale(1.18)", offset: LAND },
  { opacity: 1, transform: "translateY(0) scale(1)" },
];
/** Its sparkle ring: in, growing, and gone. */
export const STAR_RING: Keyframe[] = [
  { opacity: 0, transform: "scale(0.5)" },
  { opacity: 0.9, transform: "scale(1)", offset: 0.25 },
  { opacity: 0, transform: "scale(1.9)" },
];
/** A goal's words, from the quieter cream to full as its star comes in. */
export const WORDS_UP: Keyframe[] = [{ opacity: 0.6 }, { opacity: 1 }];
/** A light, in and back out (a goal row's; all three's glow). */
export const LIGHT_UP: Keyframe[] = [
  { opacity: 0 },
  { opacity: 0.9, offset: 0.3 },
  { opacity: 0 },
];

/* The ring and the lights ramp evenly (their keyframes shape them); the pop springs (SPRING). */

/** One moving part of the reveal: what it does, how long, on what curve. */
export interface RevealRun {
  keyframes: Keyframe[];
  duration: number;
  easing: string;
}
/** Every run of the reveal, by part. */
export const REVEAL_RUNS = {
  star: {
    keyframes: STAR_POP,
    duration: STAR_REVEAL.pop,
    easing: cssBezier(SPRING),
  },
  ring: { keyframes: STAR_RING, duration: STAR_REVEAL.ring, easing: "linear" },
  goal: { keyframes: LIGHT_UP, duration: STAR_REVEAL.goal, easing: "linear" },
  all: { keyframes: LIGHT_UP, duration: STAR_REVEAL.allFor, easing: "linear" },
  words: { keyframes: WORDS_UP, duration: STAR_REVEAL.pop, easing: "linear" },
} satisfies Record<string, RevealRun>;

/** What the reveal moves, by role, in the results' words. */
const STAR = (i: number) => `[data-goal="${i}"] .story-star-won`;
const RING = (i: number) => `[data-goal="${i}"] .story-star-ring`;
const GOAL_WORDS = (i: number) => `[data-goal="${i}"] .story-goal-words`;
const GOAL_LIGHT = (i: number) => `[data-goal="${i}"] .story-goal-glow`;
const ALL = ".story-stars-glow";

/**
 * Start the reveal's animations on freshly written words. Written again,
 * each part goes on from where it was: `ago` says how long ago (ms) it first
 * showed.
 */
export function animateStarReveal(
  root: ParentNode,
  plan: StarRevealPlan,
  ago: (part: number | "all") => number = () => 0,
) {
  const run = (selector: string, r: RevealRun, delay: number) =>
    root.querySelector<HTMLElement>(selector)?.animate(r.keyframes, {
      duration: r.duration,
      delay,
      easing: r.easing,
      fill: "both",
    });
  if (!plan.sparkle) return;
  for (const { star, at: beat } of plan.beats) {
    const at = beat - ago(star);
    run(STAR(star), REVEAL_RUNS.star, at);
    run(RING(star), REVEAL_RUNS.ring, at);
    run(GOAL_LIGHT(star), REVEAL_RUNS.goal, at);
    run(GOAL_WORDS(star), REVEAL_RUNS.words, at);
  }
  if (plan.allAt !== undefined)
    run(ALL, REVEAL_RUNS.all, plan.allAt - ago("all"));
}

/** The sounds already played or on their way, by sheet, and their timers. */
let soundsFor = "";
const heard = new Set<number | "all">();
const timers: ReturnType<typeof setTimeout>[] = [];

/**
 * Play the reveal's sounds on their beats, each part's once per sheet
 * (`key`), however often the sheet is drawn: a star lit later (once saved)
 * sounds then. `shown` says whether the sheet is still up when one is due.
 */
export function playStarChimes(
  key: string,
  plan: StarRevealPlan,
  play: (id: CueId) => void,
  shown: () => boolean,
) {
  if (key !== soundsFor) {
    soundsFor = key;
    heard.clear();
    for (const t of timers.splice(0)) clearTimeout(t);
  }
  const fresh = new Set<number | "all">(
    [
      ...plan.beats.map((b) => b.star),
      ...(plan.allAt !== undefined ? ["all" as const] : []),
    ].filter((part) => !heard.has(part)),
  );
  if (!fresh.size) return;
  for (const part of fresh) heard.add(part);
  for (const sound of plan.sounds)
    if (fresh.has(sound.part))
      timers.push(
        setTimeout(() => {
          if (shown()) play(sound.cue);
        }, sound.at),
      );
}
