/**
 * The trails whose place changes with their story: until the stage named
 * here is won, a trail shows its other pictures (`trail-<c>-<layer>-before`,
 * painted by its land's `before`, paint/land.ts); from then on its own, even
 * when an earlier stage is played again. A layer without a picture of its
 * own from before looks the same all along.
 *
 * To turn another chapter's place: name its stage here and give its land a
 * `before`; the rest reads both from here.
 */
import type { StoryChapterState } from "../../../../../../packages/shared/src/story/progress";

export const TRAIL_TURNS: Readonly<Record<string, string>> = {
  // The Flats lie dry until Tidelotl gives the tide back.
  c2: "c2-t8",
  // Every lantern of the Gardens is out until Inkpurr gives the light back.
  c3: "c3-t8",
  // The Glare lies on the Promenade until Prismell is won.
  c5: "c5-t8",
  // The Terrace's braziers are cold until Lumiwick lands.
  c6: "c6-t8",
  // The hall under the Coliseum sleeps until First Tussle wakes it.
  finale: "finale-t5",
};

/** What the name of a picture from before ends in. */
export const BEFORE = "-before";

/** Whether a chapter's place looks as it does in the end, by its stages'
 * stars (trail-seen.ts); always, if nothing turns it. */
export function hasTurned(
  chapter: string,
  stars: Readonly<Record<string, number>>,
): boolean {
  const stage = TRAIL_TURNS[chapter];
  return !stage || !!stars[stage];
}

/** The same, from the chapter's state as the server sends it. */
export const chapterTurned = (
  chapter: Pick<StoryChapterState, "id" | "stages">,
) =>
  hasTurned(
    chapter.id,
    Object.fromEntries(chapter.stages.map((s) => [s.id, s.stars])),
  );
