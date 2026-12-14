/**
 * Fitting-room clips for the Legendary effects audit
 * (docs/skins/legendary-fx-proposal/README.md): a skin tried on in the
 * Shop plays its entrance and its victory (and a Mythical its ultimate),
 * one 4.4 s showcase cycle each, on Playwright's clock at 30 frames a
 * second, as scripts/site-clips/skins.spec.ts records the website's loops.
 *
 *   LOOKS=voltkit-hero-squad,voltkit-sky-pirates OUT=/tmp/fx \
 *     npx playwright test --config scripts/legendary-fx/playwright.config.ts scripts/legendary-fx/shop.spec.ts --trace off
 *
 * Writes <OUT>/<look>.mp4 and <look>-strip.png (five frames of each action).
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { CHAMPION_SKIN_BY_ID } from "../../packages/shared/src/shop";
import { openHub } from "../../tests/visual/helpers";
import { exposeAccount, shopServer } from "../../tests/visual/shop-server";

const LOOKS = (process.env.LOOKS ?? "voltkit-sky-pirates").split(",");
const OUT = resolve(process.env.OUT ?? "legendary-fx");
const CYCLE_MS = 4400;
const STEP_MS = 33;
const FPS = 30;
/** Shares of a cycle picked for the strip. */
const STRIP = [0.08, 0.2, 0.35, 0.5, 0.7];

const stage = (page: Page) => page.locator(".fit-stage .shop-live-stage");
const animationTime = (page: Page) =>
  stage(page).evaluate((h) =>
    Number((h as HTMLElement).dataset.animationTime ?? -1),
  );

for (const look of LOOKS)
  test(`shop ${look}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const champion = look.split("-")[0];
    // A Mythical shows its ultimate in the Shop; ULT=1 asks a Legendary's
    // too (the proposal's prototype adds its button).
    const rarity = CHAMPION_SKIN_BY_ID[look]?.rarity;
    const actions =
      rarity === "mythical" || (process.env.ULT && rarity === "legendary")
        ? ["entrance", "victory", "ultimate"]
        : ["entrance", "victory"];
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await page.clock.install();
    await exposeAccount(page);
    await shopServer(page, { balance: 2340, cost: 500, cleared: [champion] });
    await openHub(page);
    await page.evaluate((c) => {
      (window as any).__choose(c);
      void (window as any).__account.showShop("skins");
    }, champion);
    await expect(stage(page)).toHaveClass(/is-ready/);
    await page
      .locator(`.fit-room [data-ui-item="${look}"]`)
      .scrollIntoViewIfNeeded();
    await page.click(`.fit-room [data-ui-item="${look}"]`);
    await page.addStyleTag({
      content:
        ".fit-stage-top, .fit-stage-info { visibility: hidden !important; }",
    });
    await expect(stage(page)).toHaveClass(/is-ready/);
    await page.waitForTimeout(600);
    const box = (await page.locator(".fit-stage").boundingBox())!;
    const side = Math.round(box.width * 0.8);
    const cut = {
      x: Math.round(box.x + box.width * 0.5 - side / 2),
      y: Math.round(box.y + box.height * 0.36 - side / 2),
      width: side,
      height: side,
    };
    const dir = join(OUT, `${look}-shop-frames`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    await page.clock.pauseAt(Date.now() + 1000);
    const step = () => page.clock.runFor(STEP_MS);
    const cycleOf = async () =>
      Math.floor((await animationTime(page)) / CYCLE_MS);
    const perCycle = Math.ceil(CYCLE_MS / STEP_MS);
    const picks: string[] = [];
    let f = 0;
    for (const action of actions) {
      await page.locator(`[data-fit-play=${action}]`).dispatchEvent("click");
      for (let i = 0; i < 6; i++) await step();
      const from = await cycleOf();
      for (let i = 0; i < 2 * perCycle && (await cycleOf()) === from; i++)
        await step();
      const start = f;
      for (let n = 0; n < perCycle; n++, f++) {
        await page.screenshot({
          path: join(dir, `${String(f).padStart(4, "0")}.png`),
          clip: cut,
        });
        await step();
      }
      picks.push(
        ...STRIP.map((k) =>
          join(
            dir,
            `${String(start + Math.round(k * perCycle)).padStart(4, "0")}.png`,
          ),
        ),
      );
    }
    execFileSync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-framerate",
      String(FPS),
      "-i",
      join(dir, "%04d.png"),
      "-vf",
      "scale=720:-2:flags=lanczos",
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-crf",
      "20",
      "-movflags",
      "+faststart",
      join(OUT, `${look}-shop.mp4`),
    ]);
    // One row per action.
    const rows = actions.map((_, i) => [
      "(",
      ...picks.slice(i * STRIP.length, (i + 1) * STRIP.length),
      "-resize",
      "360x",
      "+append",
      ")",
    ]);
    execFileSync("convert", [
      ...rows.flat(),
      "-append",
      join(OUT, `${look}-shop-strip.png`),
    ]);
    writeFileSync(
      join(OUT, `${look}-shop.json`),
      JSON.stringify({ look, actions, strip: STRIP, cycleMs: CYCLE_MS }),
    );
    if (!process.env.SHOTS) rmSync(dir, { recursive: true, force: true });
    await context.close();
  });
