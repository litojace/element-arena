/**
 * The show of a story stage's end: each star won comes in on its beat with
 * its sound (story/star-reveal.ts), then each chest opens
 * (story/chest/chest-reveal.ts). The words are written again as the save answers:
 * each part goes on from where it was, by when it first showed.
 */
import { lowGraphics } from "../../graphics-quality";
import { reducedMotion } from "../../reduced-motion";
import {
  animateChestReveal,
  chestRevealStart,
} from "../../story/chest/chest-reveal";
import {
  animateStarReveal,
  playStarChimes,
  starRevealPlan,
} from "../../story/star-reveal";
import { chime } from "../../story/story-result-actions";
import type { StoryPart } from "../end/view";

/** The end on show: when each of its parts first showed, and if it was tapped. */
let show:
  { key: string; shownAt: Map<string, number>; over: boolean } | undefined;

const bitsOf = ({ goals }: StoryPart) =>
  goals.reduce((bits, g, i) => bits | (g.lit ? 1 << i : 0), 0);

/** Plays the story's part of freshly written words; `wait`: nothing shows yet (ms). */
export function playStory(
  words: HTMLElement,
  key: string,
  story: StoryPart,
  wait: number,
) {
  if (show?.key !== key) show = { key, shownAt: new Map(), over: false };
  const now = performance.now(),
    { shownAt, over } = show,
    /** How long ago a part first showed: its run starts that much earlier. */
    ago = (part: string) => {
      if (!shownAt.has(part)) shownAt.set(part, now);
      return now - shownAt.get(part)!;
    };
  if (over) return;
  const plan = starRevealPlan(bitsOf(story), reducedMotion(), wait);
  playStarChimes(key, plan, chime, () => words.isConnected && !show?.over);
  animateStarReveal(words, plan, (part) => ago(`star ${part}`));
  if (story.chests.length && !reducedMotion() && !lowGraphics())
    animateChestReveal(words, chestRevealStart(plan) - ago("chests"));
}
/** A tap: everything there at once, and quiet. */
export function finishStory(words: HTMLElement) {
  if (!show || show.over) return;
  show.over = true;
  for (const run of words.getAnimations({ subtree: true })) run.finish();
}
