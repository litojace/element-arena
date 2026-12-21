/**
 * A story stage's stars coming in on its results (story-results.ts; the
 * owner, 20 Dec 2026: "Ok làm hiệu ứng sao đi"). The three empty slots
 * show first; then each star won pops into its slot, one beat apart so
 * the player can count them, with a sparkle ring that fades and a ting a
 * step higher than the last; the goal it came from lights up with it; all
 * three earn the row one glow. All of its timing, its keyframes and its
 * sounds are here.
 *
 * Every keyframe moves only opacity and size, each opacity a ramp, never
 * a jump (CLAUDE.md, "Effects fade in and out"; tests/unit/star-reveal.
 * test.ts). The rings come 400 ms apart: under three a second. Reduce
 * motion shows the stars at once, with no ring or glow, and one ting.
 */
import type { CueId } from "../sfx-recipes";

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

/** The tings, one a step higher than the last (sfx-recipes.ts, CUES). */
export const STAR_CHIMES = ["star-1", "star-2", "star-3"] as const;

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
}

/** The reveal for the stars `bits` holds (none for a loss's 0). */
export function starRevealPlan(bits: number, still: boolean): StarRevealPlan {
  const won = [0, 1, 2].filter((i) => (bits >> i) & 1);
  const beats = won.map((star, n) => ({
    star,
    at: still ? 0 : STAR_REVEAL.firstAt + n * STAR_REVEAL.every,
    chime: STAR_CHIMES[n]!,
  }));
  const last = beats[beats.length - 1]?.at ?? 0;
  return {
    beats,
    allAt: won.length === 3 && !still ? last + STAR_REVEAL.allAfter : undefined,
    sparkle: !still,
  };
}

/** A star's pop: from small and clear to a touch big, then its size. */
export const STAR_POP: Keyframe[] = [
  { opacity: 0, transform: "translateY(-30%) scale(0.2)" },
  { opacity: 1, transform: "translateY(0) scale(1.18)", offset: 0.6 },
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

/** The pop's spring; the ring and the lights ramp evenly (their keyframes shape them). */
const SPRING = "cubic-bezier(0.2, 0.8, 0.3, 1)";

/** One moving part of the reveal: what it does, how long, on what curve. */
export interface RevealRun {
  keyframes: Keyframe[];
  duration: number;
  easing: string;
}
/** Every run of the reveal, by part. */
export const REVEAL_RUNS = {
  star: { keyframes: STAR_POP, duration: STAR_REVEAL.pop, easing: SPRING },
  ring: { keyframes: STAR_RING, duration: STAR_REVEAL.ring, easing: "linear" },
  goal: { keyframes: LIGHT_UP, duration: STAR_REVEAL.goal, easing: "linear" },
  all: { keyframes: LIGHT_UP, duration: STAR_REVEAL.allFor, easing: "linear" },
  words: { keyframes: WORDS_UP, duration: STAR_REVEAL.pop, easing: "linear" },
} satisfies Record<string, RevealRun>;

/** What the reveal moves, by role, inside the results sheet. */
const SLOT = (i: number) => `.story-stars [data-star="${i}"]`;
const STAR = (i: number) => `${SLOT(i)} .story-star-won`;
const RING = (i: number) => `${SLOT(i)} .story-star-ring`;
const GOAL_STAR = (i: number) => `[data-goal="${i}"] .story-star-won`;
const GOAL_WORDS = (i: number) => `[data-goal="${i}"] .story-goal-words`;
const GOAL_LIGHT = (i: number) => `[data-goal="${i}"] .story-goal-glow`;
const ALL = ".story-stars-glow";

/**
 * Start the reveal's animations on a freshly drawn sheet. Drawn again,
 * the caller carries each part on from where it was (syncRewardMotion).
 */
export function animateStarReveal(root: ParentNode, plan: StarRevealPlan) {
  const run = (selector: string, r: RevealRun, delay: number) =>
    root.querySelector<HTMLElement>(selector)?.animate(r.keyframes, {
      duration: r.duration,
      delay,
      easing: r.easing,
      fill: "both",
    });
  if (!plan.sparkle) return;
  for (const { star, at } of plan.beats) {
    run(STAR(star), REVEAL_RUNS.star, at);
    run(GOAL_STAR(star), REVEAL_RUNS.star, at);
    run(RING(star), REVEAL_RUNS.ring, at);
    run(GOAL_LIGHT(star), REVEAL_RUNS.goal, at);
    run(GOAL_WORDS(star), REVEAL_RUNS.words, at);
  }
  if (plan.allAt !== undefined) run(ALL, REVEAL_RUNS.all, plan.allAt);
}

/** The tings already played or on their way, by sheet, and their timers. */
let tingsFor = "";
const heard = new Set<number>();
const timers: ReturnType<typeof setTimeout>[] = [];

/**
 * Play each new star's ting on its beat, once per sheet (`key`), however
 * often the sheet is drawn. With Reduce motion the stars show at once, so
 * one ting plays, the highest they reach. `shown` says whether the sheet
 * is still up when a ting is due.
 */
export function playStarChimes(
  key: string,
  plan: StarRevealPlan,
  chime: (id: CueId) => void,
  shown: () => boolean,
) {
  if (key !== tingsFor) {
    tingsFor = key;
    heard.clear();
    for (const t of timers.splice(0)) clearTimeout(t);
  }
  const fresh = plan.beats.filter((b) => !heard.has(b.star));
  if (!fresh.length) return;
  for (const b of fresh) heard.add(b.star);
  const due = plan.sparkle ? fresh : fresh.slice(-1);
  for (const b of due)
    timers.push(
      setTimeout(() => {
        if (shown()) chime(b.chime);
      }, b.at),
    );
}
