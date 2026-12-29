import { mkdirSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby } from "../../tests/visual/helpers";
import { board, OUT } from "./stage";

mkdirSync(OUT, { recursive: true });
// Frames without stars, side by side, as the game draws them:
//   ITEMS=trailblazer-frame,stonewool-frame FRAMES_NAME=rare npx playwright test … item-board
const ITEMS = (process.env.ITEMS ?? "").split(",").filter(Boolean);
const NAME = process.env.FRAMES_NAME ?? "items";

for (const light of [false, true])
  test(`frames on a ${light ? "light" : "dark"} card`, async ({ browser }) => {
    test.skip(!ITEMS.length, "Name the frames: ITEMS=id,id");
    const context = await browser.newContext({
      viewport: { width: 1200, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await openLobby(page);
    await board(
      page,
      "Large, on a card, and in the Lobby header",
      ITEMS.map((id) => [id, ""] as const),
      [168, 64, 32],
      { light, levels: [0] },
    );
    await page
      .locator("#frame-board")
      .screenshot({ path: `${OUT}/${NAME}${light ? "-light" : ""}.png` });
    await context.close();
  });
