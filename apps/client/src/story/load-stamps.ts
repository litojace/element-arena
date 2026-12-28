/**
 * The chapter stamps on a player's card: GET /api/story/stamps, checked at
 * the edge. While story screens are off (story-flag.ts) nothing is asked,
 * and a card whose stamps can't be read shows without them: they are an
 * extra on the card, never a reason for it to fail.
 */
import {
  chapterStampsSchema,
  type ChapterStamp,
} from "../../../../packages/shared/src/story/stamps";
import { storyScreensAllowed } from "./story-flag";

const STAMPS_PATH = "/api/story/stamps";

/** `get`: an authorised GET on the game server. No `player`: your own. */
export async function loadStamps(
  get: (path: string) => Promise<unknown>,
  player?: string,
): Promise<ChapterStamp[]> {
  if (!storyScreensAllowed()) return [];
  try {
    const parsed = chapterStampsSchema.safeParse(
      await get(
        player
          ? `${STAMPS_PATH}?player=${encodeURIComponent(player)}`
          : STAMPS_PATH,
      ),
    );
    if (parsed.success) return parsed.data.stamps;
    console.warn("story-stamps: the answer is not a list of stamps", {
      path: STAMPS_PATH,
      issues: parsed.error.issues.map((i) => i.path.join(".")),
    });
  } catch (error) {
    // 404: the server's story switch is off, so there are none to show.
    const { status } = error as { status?: number };
    if (status !== 404)
      console.warn("story-stamps: could not load", {
        path: STAMPS_PATH,
        status,
      });
  }
  return [];
}
