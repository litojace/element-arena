/** The Lobby, Fighters, Wardrobe and pick room at each level (README.md). */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  hubMenu,
  openLobby,
  openPlayPanel,
  openWardrobe,
  pickRoomMode,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import {
  FRIEND,
  LEVELS,
  LOOK,
  ME,
  SIZES,
  openPlayer,
  wanted,
  CHAMPION,
} from "./player";

const OUT = resolve(process.env.OUT ?? "cosmetic-levels");

/** From the Lobby to each screen. */
const GO: Record<string, (page: Page) => Promise<void>> = {
  // With a friend beside you, who wears an aura and a skin of their own.
  async lobby(page) {
    await page.evaluate(
      ([me, champion, look, friend]) =>
        (window as any).__sock.fire("party", {
          code: "PARTYE",
          leader: me,
          members: [
            { id: me, name: "tester", character: champion, look },
            friend,
          ],
        }),
      [ME, CHAMPION, LOOK, FRIEND] as const,
    );
    // Past the friend's greeting.
    await page.waitForTimeout(6000);
  },
  async fighters(page) {
    await hubMenu(page, "fighters");
    await page.click(`[data-roster-details="${CHAMPION}"]`);
  },
  wardrobe: openWardrobe,
  async pets(page) {
    await openWardrobe(page);
    await page.click('.fit-room [data-ui-mode="pets"]');
  },
  // Its Entrance, Victory and Ultimate buttons, where the level has them.
  ...Object.fromEntries(
    ["entrance", "victory", "ultimate"].map((piece) => [
      `wardrobe-${piece}`,
      async (page: Page) => {
        await openWardrobe(page);
        const button = page.locator(`[data-fit-play="${piece}"]`);
        if (await button.count()) await button.click();
      },
    ]),
  ),
  async pick(page) {
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "lobby" }),
    );
    await openPlayPanel(page);
    await pickRoomMode(page, "duel");
    await createRoom(page);
    await expect
      .poll(async () => {
        await page.evaluate(() => (window as any).__push());
        return page.locator(".pick-room .pr-stage").count();
      })
      .toBe(1);
  },
};

for (const screen of wanted("SCREENS", Object.keys(GO)))
  for (const level of wanted("LEVELS", LEVELS))
    for (const size of SIZES)
      test(`${screen} at ${level}, ${size.width}`, async ({ browser }) => {
        mkdirSync(OUT, { recursive: true });
        const page = await openPlayer(browser, level, size);
        await skipTour(page);
        await openLobby(page);
        await GO[screen]!(page);
        // The live rig, or what stands in for it, had time to show.
        await settle(page);
        await page.waitForTimeout(2500);
        await page.screenshot({
          path: join(OUT, `${screen}__${level}__${size.width}.png`),
          animations: "allow",
        });
        await page.context().close();
      });
