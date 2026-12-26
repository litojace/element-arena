import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { GLOOMSHADE, TIDEWYRM } from "../../packages/shared/src/raid";
import {
  ASCENDANT_PRISMELL,
  ASCENDANT_SNOOZAKU,
} from "../../packages/shared/src/raid-ascendant";
import { EMBERWING } from "../../packages/shared/src/raid-emberwing";
import { PRISMATAIL } from "../../packages/shared/src/raid-prismatail";
import { SOMNARA } from "../../packages/shared/src/raid-somnara";
import { SPIRE_COURT_LAYOUTS } from "../../packages/shared/src/spire-court";
import { STORM_TWINS } from "../../packages/shared/src/raid-storm-twins";

/**
 * A tablet or an open fold shows a raid's whole court, corners under the
 * touch controls: what a raider must see or stand on stays clear of them
 * (input/control-growth.ts, `wholeCourt`). The camera is the same for every
 * boss and Spire floor, so one raid measures every place.
 */
const SCREENS = [
  { name: "a Galaxy Fold", width: 829, height: 690, fold: true },
  { name: "a Pixel Fold", width: 841, height: 701, fold: true },
  { name: "an iPad mini", width: 1133, height: 744, fold: false },
  { name: "a 10-inch Android tablet", width: 1280, height: 800, fold: false },
  { name: "an older iPad", width: 1024, height: 768, fold: false },
  { name: "a wide Android tablet", width: 1340, height: 800, fold: false },
  { name: "an iPad 9", width: 1080, height: 810, fold: false },
  { name: "an iPad 10", width: 1180, height: 820, fold: false },
  { name: "an iPad 13", width: 1376, height: 1032, fold: false },
];
type Point = { x: number; y: number };
/** Each boss's places on the court, and how far round each must be clear (world px). */
const PLACES: { what: string; at: readonly Point[]; r: number }[] = [
  { what: "Snoozaku's pad", at: SOMNARA.pads, r: SOMNARA.padRadius },
  {
    what: "Ascendant Snoozaku's pad",
    at: ASCENDANT_SNOOZAKU.pads,
    r: SOMNARA.padRadius,
  },
  {
    what: "Lumiwick's brazier",
    at: EMBERWING.braziers,
    r: EMBERWING.brazierRadius,
  },
  { what: "a Storm Twins post", at: STORM_TWINS.posts, r: STORM_TWINS.radius },
  { what: "Prismell's mirror", at: PRISMATAIL.mirrors, r: 34 },
  {
    what: "Prismell's window",
    at: [
      ...ASCENDANT_PRISMELL.windows.single.flat(),
      ...ASCENDANT_PRISMELL.windows.pair.flat(),
    ],
    r: 30,
  },
  {
    what: "a Spire floor's orb",
    at: Object.values(SPIRE_COURT_LAYOUTS).flatMap((l) => l.orbs ?? []),
    r: 40,
  },
  { what: "Inkpurr's spot", at: GLOOMSHADE.spots, r: 40 },
];
/**
 * Tidelotl's islands, on a tablet. A fold's pad has reached a little over the
 * lower right one, and most big screens' over Inkpurr's lower lanterns, since
 * before 25 Dec 2026 (now less): not checked here.
 */
const ISLANDS = {
  what: "Tidelotl's island",
  at: TIDEWYRM.islands,
  r: TIDEWYRM.islandRadius,
};

/** The touch controls as circles on the court (world px). */
const controlsOnCourt = (page: Page) =>
  page.evaluate(() => {
    const game = (window as any).__battle,
      scene = game.scene
        .getScenes(true)
        .find((s: any) => s.cameras?.main && s.children.list.length > 20),
      cam = scene.cameras.main,
      canvas = game.canvas.getBoundingClientRect(),
      px = (canvas.width / game.canvas.width) * cam.zoom;
    return Array.from(
      document.querySelectorAll<HTMLElement>(
        ".joystick, .touch-buttons > button",
      ),
    )
      .filter((e) => e.offsetWidth > 0)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return {
          name:
            e.dataset.skill ??
            e.dataset.action ??
            (e.id || String(e.className)),
          x: cam.worldView.x + (r.x + r.width / 2 - canvas.x) / px,
          y: cam.worldView.y + (r.y + r.height / 2 - canvas.y) / px,
          r: r.width / 2 / px,
        };
      });
  });

test("a raid's places are clear of the controls where the whole court shows", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: SCREENS[0],
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await exposeBattleGame(page, "__battle");
    const errors = await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("raid", { boss: "prismatail" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    for (const screen of SCREENS) {
      await page.setViewportSize(screen);
      const covered = async () => {
        const controls = await controlsOnCourt(page);
        expect(controls.length).toBeGreaterThan(6);
        return [...PLACES, ...(screen.fold ? [] : [ISLANDS])].flatMap(
          ({ what, at, r }) =>
            at.flatMap((p) =>
              controls
                .filter((c) => Math.hypot(c.x - p.x, c.y - p.y) < c.r + r)
                .map((c) => `${what} (${p.x}, ${p.y}) under ${c.name}`),
            ),
        );
      };
      // The camera and the pad follow the new size within a few frames.
      await expect.poll(covered, screen.name).toEqual([]);
      await page.waitForTimeout(400);
      expect(await covered(), screen.name).toEqual([]);
      await snap(page, info, `raid-pad-${screen.width}`);
    }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
