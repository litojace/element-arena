/**
 * A climb on the page (harness/rooms.ts), shown from any zone: for the specs
 * and pictures of the Spire's courts.
 */
import type { Browser, Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

/**
 * A context whose raids show the whole court ("Whole court in raids"): these
 * checks read the court's art and every fighter on it. The floor tests below
 * keep the phone's follow camera.
 */
export async function courtContext(
  browser: Browser,
  options: Parameters<Browser["newContext"]>[0],
) {
  const context = await browser.newContext(options);
  await context.addInitScript(() =>
    localStorage.setItem("arena-controls", JSON.stringify({ raidCourt: true })),
  );
  return context;
}

/** Expose the battle's game (after the arena prewarm line in main.ts). */
export async function hookGame(page: Page) {
  await exposeBattleGame(
    page,
    "__spireGame",
    // A modeled arena's floor is painted once its pictures are here; a boss
    // floor as it should look is that, then its own light.
    `const whole=async(c,id,picture)=>{const from=kit.summitFrom(id);await from?.whenHere();kit.paintIllustratedRaidFloor(c,picture);from?.drop();};
    window.__paintCourt=(c,id)=>whole(c,id,id);
    window.__paintSummit=async(c,id)=>{const {picture,grade}=kit.spireSummitArt(id);await whole(c,id,picture);grade(c);};`,
  );
}
export async function climb(page: Page, floor: number, ceiling?: number) {
  await page.evaluate(
    ({ floor, ceiling }) =>
      (window as any).__room("spire", { stage: "playing", floor, ceiling }),
    { floor, ceiling },
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}

/** Show every pushed snapshot `by` floors higher (a copy: the room is untouched). */
export async function raiseFloors(page: Page, by: number) {
  await page.evaluate((by) => {
    const w = window as any;
    w.__push = () => {
      const s = w.__snap,
        spire = s?.raid?.spire;
      w.__sock.fire(
        "state",
        spire
          ? {
              ...s,
              raid: {
                ...s.raid,
                spire: {
                  ...spire,
                  floor: spire.floor + by,
                  ceiling: (spire.ceiling ?? 0) + by,
                  // The climb's zone (the snapshot names it), raised too.
                  ...(spire.zone === undefined
                    ? {}
                    : { zone: spire.zone + Math.round(by / 10) }),
                },
              },
            }
          : s,
      );
    };
  }, by);
}
