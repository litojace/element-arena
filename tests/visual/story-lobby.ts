import type { Page } from "@playwright/test";
import type { StoryState } from "../../packages/shared/src/story/progress";
import { openLobby, skipTour } from "./helpers";
import {
  alreadyTold,
  mainStages,
  storyAfter,
  storyDone,
  storyIs,
} from "./story-told";
import { ISLAND, type Insets } from "./ui-measure";

// The Lobby of a player with a story, for the specs of what tells of it there
// (story-intro.spec.ts, story-lobby-card.spec.ts).
export type Size = {
  name: string;
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
export const SIZES: Size[] = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    inset: ISLAND,
  },
  { name: "1024x768", width: 1024, height: 768, phone: true },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
export const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Pal", "tidefin"],
  ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"],
  ["77777777-7777-4777-8777-777777777777", "Rae", "cindrake"],
].map(([id, name, character]) => ({ id, name, character }));

export const BEFORE = storyAfter(0),
  UNDERWAY = storyAfter(3),
  NEXT = storyAfter(mainStages("c1")),
  DONE = storyDone();
/** The premiere seen, the fighter's line said, chapter 1 visited. */
const SEEN = { premiere: true, quip: true, visited: 1 };

export async function lobby(
  page: Page,
  state: StoryState | undefined,
  { told = SEEN as Record<string, unknown>, lang = "en" } = {},
) {
  await skipTour(page);
  await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  if (state) await storyIs(page, state);
  await alreadyTold(page, told);
  return openLobby(page);
}
