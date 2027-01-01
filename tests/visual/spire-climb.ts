import { existsSync, readFileSync } from "node:fs";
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

/** What cut.py notes of a zone modeled in Blender: its stones ("cover"), what
 * its sky shows sharply ("near"). A zone painted by code has no such files. */
const paintedOf = (zone: number, part: "cover" | "near") =>
  new URL(
    `../../apps/client/src/courts/painted/spire-zone-${zone}-${part}.json`,
    import.meta.url,
  );
export const isModeledZone = (zone: number) =>
  existsSync(paintedOf(zone, "near"));
/** What the stairs are called on a zone's court: a modeled zone's stones are
 * all "cover", the stairs the one that lights. */
export function stairsName(zone: number) {
  if (!isModeledZone(zone)) return "spire-stairs";
  const cover: { lit?: object }[] = JSON.parse(
    readFileSync(paintedOf(zone, "cover"), "utf8"),
  );
  return `spire-cover-${cover.findIndex(({ lit }) => lit)}`;
}
/** The pieces of a zone's sky: one each side of the platform, and a modeled
 * zone's sharp ones on top of them. */
export const skyPieces = (zone: number): number =>
  4 +
  (isModeledZone(zone)
    ? JSON.parse(readFileSync(paintedOf(zone, "near"), "utf8")).length
    : 0);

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
    "window.__paintCourt=kit.paintIllustratedRaidFloor;",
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
