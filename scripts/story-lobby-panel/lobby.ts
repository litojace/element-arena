/** The real Lobby with one of the story panel's designs, in a given state. */
import type { Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import { partyOf } from "../../tests/visual/party-joins";
import {
  alreadyTold,
  mainStages,
  storyAfter,
  storyDone,
  storyIs,
} from "../../tests/visual/story-told";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";

export const PANELS = (process.env.PANELS ?? "now,a,b,c").split(",");

export const SIZES = {
  "667x375": { width: 667, height: 375 },
  "844x390": { width: 844, height: 390 },
  "852x393": { width: 852, height: 393, inset: ISLAND },
  "1440x900": { width: 1440, height: 900 },
} as const;
export const STATES = {
  before: storyAfter(0),
  mid: storyAfter(mainStages("c1"), 4),
  next: storyAfter(mainStages("c1"), mainStages("c2")),
  done: storyDone(),
};
/** The newest chapter seen on the world map: one has just opened in "next". */
const VISITED = { before: 1, mid: 2, next: 2, done: 8 };
const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Pal", "tidefin"],
  ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"],
  ["77777777-7777-4777-8777-777777777777", "Rae", "cindrake"],
].map(([id, name, character]) => ({ id, name, character }));

export interface Shot {
  size: keyof typeof SIZES;
  state: keyof typeof STATES;
  lang?: string;
  party?: boolean;
}
export async function lobby(page: Page, shot: Shot, panel: string) {
  await skipTour(page);
  await page.addInitScript(
    ([lang, panel]) => {
      localStorage.setItem("ea-locale", lang);
      localStorage.setItem("ea-story-panel", panel);
    },
    [shot.lang ?? "en", panel] as const,
  );
  await storyIs(page, STATES[shot.state]);
  await alreadyTold(page, {
    premiere: true,
    quip: true,
    visited: VISITED[shot.state],
  });
  await openLobby(page);
  const size = SIZES[shot.size];
  if ("inset" in size) await setInsets(page, size.inset);
  if (shot.party) await partyOf(page, FRIENDS);
  await page.locator(".story-card").waitFor();
  await settle(page);
  await page.waitForTimeout(900);
}
