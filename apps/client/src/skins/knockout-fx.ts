import type { KnockoutFinish } from "./knockout/finish";
import { royalBubble } from "./knockout/royal-bubble";
import { woollyBoulder } from "./knockout/woolly-boulder";

/** Each finish by its item's id (packages/shared journey.ts STORY_KNOCKOUTS). */
export const KNOCKOUT_FINISHES: Readonly<Record<string, KnockoutFinish>> = {
  "woolly-boulder-finish": woollyBoulder,
  "royal-bubble-finish": royalBubble,
};

/** The Wardrobe stage's loop: down, the show over them, up again. */
const FALL = 0.35,
  SHOW = 0.5,
  UP = 2.5;
/**
 * `t` seconds into the stage's loop, whether your fighter is down and how
 * far the finish is in (null: not playing). Paused (Reduce motion): the
 * held picture.
 */
export function knockoutPreview(id: string, t: number, paused: boolean) {
  const finish = KNOCKOUT_FINISHES[id];
  if (!finish) return null;
  if (paused) return { finish, down: true, at: finish.still as number | null };
  const at = t - SHOW;
  return {
    finish,
    down: t >= FALL && t < UP,
    at: at >= 0 && at < finish.length ? at : null,
  };
}
