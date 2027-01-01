/**
 * The website's skin loops (docs/website.md, "Skins with their effects"):
 * every champion's Classic look and featured skins, and the Shop spotlight's
 * pieces, played in the game's own fitting room and recorded at 60 frames a
 * second.
 *
 *   npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/skins.spec.ts --workers=4
 *   python3 apps/site/tools/make-skin-clips.py
 *
 * The stage runs on Playwright's clock: the page's time is paused and moved
 * on by exactly 1/60 s between screenshots, so a frame takes as long as the
 * machine needs (this one draws on the CPU) and the loop still plays at 60
 * frames a second with every frame in its place. A screencast of the stage
 * in real time managed about 17.
 *
 * What each loop plays is the fitting room's own showcase, one 4.4 s cycle
 * of it (shop-preview.ts): a Mythical (at Stage III) and a Legendary play
 * their victory, a victory item plays on its fighter, and the Classic look
 * plays the champion's own entrance and then its victory.
 * Writes site-clips/skins/<name>/NNN.jpg and meta.json (each action's
 * frames, the stage's internal clock at each frame, the thumbnail's square).
 */
import { expect, test, type Page } from "@playwright/test";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { STAGE_BANDS } from "../../apps/client/src/shop-stage/camera";
import { openHub } from "../../tests/visual/helpers";
import { exposeAccount, shopServer } from "../../tests/visual/shop-server";
import { CLIPS, squareOn, type Action, type Clip } from "./skin-clips";
import { pictureBands, thumbCut } from "./thumb-cut";

const OUT = "site-clips/skins";
/** The fitting room's showcase cycle (shop-preview.ts: clock % 4400). */
const CYCLE_MS = 4400;
/**
 * The page's time moved on per frame. Playwright's clock runs animation
 * frames every 16 ms, so steps of 1000/60 ms let two frames' worth of time
 * through on every 25th step: the loop jumped 2.5 times a second. Steps of
 * 16 ms give every frame the same 16 ms; the loop is encoded at 60 frames a
 * second, so it plays 4% slower than the game, which no one can see.
 */
const STEP_MS = 16;
/** Frames past the loop, blended into its start where the loop wraps. */
const TAIL = 8;

const ONLY = process.env.CLIPS?.split(",");

const stage = (page: Page) => page.locator(".fit-stage .shop-live-stage");
const animationTime = (page: Page) =>
  stage(page).evaluate((h) =>
    Number((h as HTMLElement).dataset.animationTime ?? -1),
  );

async function open(page: Page, clip: Clip) {
  await page.clock.install();
  await exposeAccount(page);
  // The Classic look: nothing the harness's account wears on this fighter.
  await shopServer(page, {
    balance: 2340,
    cost: 500,
    cleared: [clip.champion],
  });
  await openHub(page);
  await page.evaluate((c) => {
    (window as any).__choose(c);
    void (window as any).__account.showShop("skins");
  }, clip.champion);
  await expect(stage(page)).toHaveClass(/is-ready/);
  if (clip.item) {
    if (clip.section === "collections") {
      await page.click("[data-ui-section=collections]");
      await page.click(`[data-fit-collection=${clip.item.split("-")[0]}]`);
    } else
      await page
        .locator(`.fit-room [data-ui-item="${clip.item}"]`)
        .scrollIntoViewIfNeeded();
    await page.click(`.fit-room [data-ui-item="${clip.item}"]`);
  }
  // The picture is the stage alone: no buttons, name or price.
  // Its camera frames a scene inside that picture (pictureBands).
  const { top, bottom } = pictureBands(
    (await page.locator(".fit-stage").boundingBox())!,
  );
  await page.addStyleTag({
    content: `
      .fit-stage-top, .fit-stage-info { visibility: hidden !important; }
      .fit-stage {
        ${STAGE_BANDS.top}: ${top}px !important;
        ${STAGE_BANDS.bottom}: ${bottom}px !important;
      }`,
  });
  await expect(stage(page)).toHaveClass(/is-ready/);
  await expect(stage(page)).not.toHaveAttribute("aria-busy", "true");
  await page.waitForTimeout(600);
}

for (const clip of CLIPS.filter((c) => !ONLY || ONLY.includes(c.name)))
  test(`skin ${clip.name}`, async ({ browser }) => {
    test.setTimeout(600_000);
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      // The preview draws at the size shown times the density (up to 3×).
      deviceScaleFactor: 3,
    });
    try {
      const page = await context.newPage();
      await open(page, clip);
      const boxes = {
        stage: (await page.locator(".fit-stage").boundingBox())!,
        canvas: (await stage(page).boundingBox())!,
        bands: await stage(page).evaluate((host, names) => {
          const style = getComputedStyle(host),
            px = (name: string) =>
              parseFloat(style.getPropertyValue(name)) || 0;
          return {
            rest: px(names.rest),
            top: px(names.top),
            right: px(names.right),
            bottom: px(names.bottom),
          };
        }, STAGE_BANDS),
      };
      const cut = squareOn(boxes.stage);
      const dir = `${OUT}/${clip.name}`;
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      await page.clock.pauseAt(Date.now() + 1000);
      const step = () => page.clock.runFor(STEP_MS);
      const cycleOf = async () =>
        Math.floor((await animationTime(page)) / CYCLE_MS);
      const perCycle = Math.ceil(CYCLE_MS / STEP_MS);
      const clocks: number[] = [];
      const segments: { action: Action; start: number; length: number }[] = [];
      let f = 0;
      for (const action of clip.actions) {
        // A victory item plays its victory as soon as it is tried on. The
        // buttons are hidden from the picture, so the click is sent to them
        // (a pointer would find nothing to press).
        if (clip.section !== "collections")
          await page
            .locator(`[data-fit-play=${action}]`)
            .dispatchEvent("click");
        // A few frames for the stage to take the move up, then on to where
        // its showcase starts: the stage's clock crossing a cycle.
        const ready = () =>
          stage(page).evaluate((h) => h.classList.contains("is-ready"));
        for (let i = 0; i < 6 || (i < 120 && !(await ready())); i++)
          await step();
        expect(await ready(), `${action} never drew`).toBe(true);
        const from = await cycleOf();
        for (let i = 0; i < 2 * perCycle && (await cycleOf()) === from; i++)
          await step();
        segments.push({ action, start: f, length: perCycle });
        for (let n = 0; n < perCycle + TAIL; n++, f++) {
          await page.screenshot({
            path: `${dir}/${String(f).padStart(3, "0")}.jpg`,
            clip: cut,
            type: "jpeg",
            quality: 95,
          });
          clocks.push(await animationTime(page));
          await step();
        }
      }
      writeFileSync(
        `${dir}/meta.json`,
        JSON.stringify({
          ...clip,
          stepMs: STEP_MS,
          tail: TAIL,
          cycleMs: CYCLE_MS,
          segments,
          cut,
          thumb: thumbCut(boxes, clip),
          clocks,
        }),
      );
    } finally {
      await context.close();
    }
  });
