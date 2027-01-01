/**
 * The sound a speech bubble pops in with: a tok on wood (owner, 1 Jan, of
 * six: "Chọn số 2"), at the level they chose (31 Dec: "Chọn mức 3"). Heard
 * over the place behind it, and out of the way of everything else the page
 * plays (docs/story-audio/direction.md).
 */
import type { ComicPanel } from "./comic-types";
import { COMIC_CUES, type ComicCue } from "./cues";

/** How loud a bubble's pop plays, of its recording's own level: the third of
 *  the three levels the owner heard. Every comic's, in this one place. */
export const BUBBLE_POP = 2.35;
/** On a silent page nothing is behind it: there it plays at this much. */
export const QUIET_POP = 0.5;
/** A bubble this near a sound of the page comes in without its pop (ms). */
export const POP_APART_MS = 400;
/** Bubbles in quick turns don't chatter: one pop in this long (ms). */
export const POP_EVERY_MS = 1000;

/**
 * Sounds that are mostly heard some time after they start (from, until, ms):
 * a snore's breath out, the paper's rustle. A pop there would sit on a fifth
 * of the sound or more, so it waits for the next bubble. After a knock on
 * the same wood it would be one knock more.
 */
export const HEARD_LATE: Partial<
  Record<ComicCue, readonly [from: number, until: number]>
> = {
  creak: [900, 1400],
  flutter: [400, 700],
  greatSnore: [2000, 2800],
  knockLeaves: [400, 900],
  paper: [400, 600],
  shellScrape: [400, 700],
  snore: [1200, 1890],
  whoosh: [400, 850],
};

type OwnCue = readonly [at: number, cue: ComicCue];

/** Whether a pop at `pop` ms would sit on a sound that started at `at`. */
function covers(pop: number, [at, cue]: OwnCue) {
  const into = pop - at;
  const [from, until] = HEARD_LATE[cue] ?? [0, 0];
  return (
    (into > -POP_APART_MS &&
      into < Math.max(POP_APART_MS, COMIC_CUES[cue].clear ?? 0)) ||
    (into >= from && into < until)
  );
}

/** Of a pop's level at `at` ms: less where the page behind it is quiet. */
function quietness({ sound }: ComicPanel, at: number) {
  const hushed = sound?.hush?.some(
    (hush) => at >= hush.at && at < (hush.until ?? Infinity),
  );
  if (sound?.silent || hushed) return QUIET_POP;
  return Math.max(QUIET_POP, sound?.soft ?? 1);
}

/**
 * When a panel's bubbles pop (ms), and how loud. Each gives way to the
 * page's `own` sounds (when, which), and to a note of the plot until it has
 * rung out.
 */
export function bubblePops(
  panel: ComicPanel,
  own: readonly OwnCue[],
): { at: number; volume: number }[] {
  const pops: number[] = [];
  const bubbles = (panel.bubbles ?? []).map((bubble) => bubble.at ?? 0);
  for (const at of bubbles.sort((a, b) => a - b))
    if (
      !own.some((cue) => covers(at, cue)) &&
      at - (pops.at(-1) ?? -Infinity) >= POP_EVERY_MS
    )
      pops.push(at);
  return pops.map((at) => ({ at, volume: BUBBLE_POP * quietness(panel, at) }));
}
