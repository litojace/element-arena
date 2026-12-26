/**
 * The skin showcase Reel (docs/instagram.md, post 24): one skin from each
 * set, on the champion it looks best on (owner, 9 Dec), each tried on in the game's own fitting room, turned front,
 * side, back and round to the front, then playing its Entrance or Victory;
 * the Mythical, at Stage III, plays both.
 *
 *   npx playwright test --config scripts/instagram/playwright.config.ts showcase
 *   python3 scripts/instagram/make-showcase.py
 *
 * The fitting room's stage only ever shows the front, so only for this
 * recording the page is served a stage that loads the fighter's four
 * facings and reads its facing from window.__stageAngle: the same rig and
 * textures a match turns with. Nothing in the game changes.
 *
 * Writes instagram-clips/showcase/<skin>/NNN.jpg (30 a second) and
 * marks.json (when each part started, ms).
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { CHAMPION_SKIN_BY_ID } from "../../packages/shared/src/shop";
import { lookShown, openHub } from "../../tests/visual/helpers";
import { exposeAccount, shopServer } from "../../tests/visual/shop-server";

const OUT = "instagram-clips/showcase";
const FPS = 30;
/** Two whole rAF ticks of the fake clock per frame (skins.spec.ts). */
const STEP = 32;
const CLIP = { x: 400, y: 200, width: 1200, height: 1500 };
type Play = "entrance" | "victory";
/** The skins on the Reel, in order, and what each plays after its turn. */
export const SHOWCASE: [skin: string, plays: Play[]][] = [
  ["tidefin-nova-vanguard", ["entrance"]],
  ["cindrake-sun-dynasty", ["victory"]],
  ["duskveil-sky-pirates", ["entrance"]],
  ["auralynx-alma-mexicana", ["victory"]],
  ["lumoth-wa-no-kokoro", ["entrance"]],
  ["mystowl-stars-stripes", ["victory"]],
  ["halcyra-hon-viet", ["entrance"]],
  ["glacelle-polaris", ["entrance", "victory"]],
];
/** The turn: each facing held this long (ms), as the rig's angle. */
/** Slow enough to see each side (owner, 9 Dec: the first cut turned too
 * fast to see the skin). */
const TURN: [angle: number, ms: number][] = [
  [Math.PI / 2, 900], // front
  [Math.PI, 700], // side
  [-Math.PI / 2, 700], // back
  [0, 600], // the other side
  [Math.PI / 2, 400], // front again
];
const PLAY_MS = 3600;

async function stageThatTurns(page: Page) {
  await page.route(/\/shop-preview\.ts/, async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    const turned = body
      .replace(
        "angle: Math.PI / 2,",
        "angle: (window.__stageAngle ?? Math.PI / 2),",
      )
      .replace(
        'rigAssets(champion, skin, ["down"])',
        'rigAssets(champion, skin, ["down", "left", "right", "up"])',
      );
    // Both found, or the stage has changed under this script.
    if (
      turned.split("__stageAngle").length !== 2 ||
      !turned.includes('"left", "right", "up"')
    )
      throw new Error("shop-preview.ts changed: update showcase.spec.ts");
    await route.fulfill({ response, body: turned });
  });
}

for (const [skin, plays] of SHOWCASE.filter(
  ([s]) => !process.env.SKIN || process.env.SKIN.split(",").includes(s),
))
  test(`showcase ${skin}`, async ({ browser }) => {
    test.setTimeout(600_000);
    const champion = skin.split("-")[0];
    const context = await browser.newContext({
      viewport: { width: 2000, height: 2500 },
      deviceScaleFactor: 1,
    });
    try {
      const page = await context.newPage();
      await page.clock.install();
      await stageThatTurns(page);
      await exposeAccount(page);
      await shopServer(page, { balance: 2340, cost: 500, mythicTesting: true });
      await openHub(page);
      await page.evaluate((c) => {
        (window as any).__choose(c);
        void (window as any).__account.showShop("skins");
      }, champion);
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
        /is-ready/,
      );
      expect(await lookShown(page)).toBe("poster");
      const item = page.locator(`.fit-room [data-ui-item="${skin}"]`);
      await item.scrollIntoViewIfNeeded();
      await item.click();
      // A Mythical is shown at Stage III.
      if (CHAMPION_SKIN_BY_ID[skin].rarity === "mythical") {
        await page.click('[data-fit-awaken="3"]');
        await expect(page.locator('[data-fit-awaken="3"]')).toHaveAttribute(
          "aria-pressed",
          "true",
        );
      }
      await page.addStyleTag({
        content: `.fit-stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; z-index: 2147483000 !important; }
.fit-plays, .fit-stage-foot, .fit-stage-info { opacity: 0 !important; }`,
      });
      // Every facing drawn once before the clock stops, so none loads late.
      for (const [angle] of TURN) {
        await page.evaluate((a) => ((window as any).__stageAngle = a), angle);
        await page.waitForTimeout(400);
      }
      await page.waitForTimeout(800);
      const dir = `${OUT}/${skin}`;
      mkdirSync(dir, { recursive: true });
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      const marks: [string, number][] = [];
      let f = 0;
      const record = async (ms: number) => {
        for (let n = 0; n < (ms * FPS) / 1000; n++) {
          await page.clock.runFor(STEP);
          await page.screenshot({
            path: `${dir}/${String(f++).padStart(3, "0")}.jpg`,
            type: "jpeg",
            quality: 92,
            clip: CLIP,
          });
        }
      };
      marks.push(["turn", 0]);
      for (const [angle, ms] of TURN) {
        await page.evaluate((a) => ((window as any).__stageAngle = a), angle);
        await record(ms);
      }
      for (const play of plays) {
        marks.push([play, Math.round((f * 1000) / FPS)]);
        await page.locator(`[data-fit-play="${play}"]`).dispatchEvent("click");
        await record(PLAY_MS);
      }
      writeFileSync(
        `${dir}/marks.json`,
        JSON.stringify({ fps: FPS, plays, marks }),
      );
    } finally {
      await context.close();
    }
  });
