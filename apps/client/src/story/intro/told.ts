/**
 * What the game has already told an account of its story mode, each thing
 * once (story/intro/). Kept per account on this device, as the levels'
 * "Unlocked" sheet is (feature-unlocks.ts).
 */
import { z } from "zod";

const toldSchema = z.object({
  /** The premiere has played to its end, or there was no need for it. */
  premiere: z.boolean().catch(false),
  /** How often it has begun: closed in the middle, it comes again. */
  premiereTries: z.number().int().nonnegative().catch(0),
  /** The Lobby's fighter has said its line. */
  quip: z.boolean().catch(false),
  /** The match whose results carried the story's line. */
  results: z.string().nullable().catch(null),
  /** The newest chapter open when the story was last visited (0: never). */
  visited: z.number().int().nonnegative().catch(0),
});
export type StoryTold = z.infer<typeof toldSchema>;

const NOTHING: StoryTold = {
  premiere: false,
  premiereTries: 0,
  quip: false,
  results: null,
  visited: 0,
};
const keyOf = (account: string) => `arena-story-told:${account}`;

export function storyTold(account: string): StoryTold {
  try {
    const kept = localStorage.getItem(keyOf(account));
    const read = toldSchema.safeParse(kept ? JSON.parse(kept) : {});
    return read.success ? read.data : NOTHING;
  } catch {
    // Storage blocked, or not ours to read.
    return NOTHING;
  }
}

/** Remember `news` for this account. False when it can't be kept: what must
 *  come only once is then better not shown. */
export function noteTold(account: string, news: Partial<StoryTold>): boolean {
  try {
    localStorage.setItem(
      keyOf(account),
      JSON.stringify({ ...storyTold(account), ...news }),
    );
    return true;
  } catch {
    return false;
  }
}
