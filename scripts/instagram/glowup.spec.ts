/**
 * Reel A "Glow-up" (2.0 launch): each champion alive on the fitting room's
 * stage, in its own look (no skin), recorded on a clear background so the
 * Reel can stand it on its element's colour: its idle (breath, blink), then
 * its Victory, the game's own rig and moves. Run once on today's cast and
 * once on the 2.0 cast:
 *
 *   GLOWUP_LOOK=today npx playwright test --config scripts/instagram/playwright.config.ts glowup
 *   VISUAL_CAST=polished VISUAL_PORT=4291 GLOWUP_LOOK=new npx playwright test --config scripts/instagram/playwright.config.ts glowup
 *
 * Writes instagram-clips/glowup-live/<id>-<look>/NNN.png (30 a second, alpha,
 * the whole recorded box so every frame keeps one place).
 */
import { expect, test, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { lookShown, openHub } from "../../tests/visual/helpers";
import { exposeAccount, shopServer } from "../../tests/visual/shop-server";

const OUT = "instagram-clips/glowup-live";
const LOOK = process.env.GLOWUP_LOOK ?? "today";
const FPS = 30;
/** Two whole rAF ticks of the fake clock per frame (as skins.spec.ts). */
const STEP = 32;
/** Champions whose arms stay in 2.0 (LEAD, 23 Dec), or GLOWUP_CHAMPS. */
const CHAMPS = (
  process.env.GLOWUP_CHAMPS ?? "pyranda,mystowl,sunbara,halcyra,duskveil"
).split(",");
/** Idle, then the Victory (ms each). */
const PLAYS: [play: string | null, ms: number][] = [
  [null, 1500],
  ["victory", 3000],
];
/** The window (GLOWUP_VIEW, "WxH") and the part of it kept: a big stage
 * leaves the camera room for a move's effects, so it needn't zoom out. */
const [VW, VH] = (process.env.GLOWUP_VIEW ?? "1000x1250").split("x").map(Number);
const DPR = Number(process.env.GLOWUP_DPR ?? 2);
const CLIP = { x: VW * 0.15, y: VH * 0.08, width: VW * 0.7, height: VH * 0.72 };

async function open(page: Page, champion: string) {
  await exposeAccount(page);
  await shopServer(page, { balance: 0, cost: 500 });
  await openHub(page);
  await page.evaluate((c) => {
    (window as any).__choose(c);
    void (window as any).__account.showShop("skins");
  }, champion);
  await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
    /is-ready/,
  );
  expect(await lookShown(page)).toBe("poster");
}

for (const champion of CHAMPS)
  test(`glow-up ${champion} ${LOOK}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: VW, height: VH },
      // Twice the pixels: the Reel shows each figure about 60% of 1080 wide.
      deviceScaleFactor: DPR,
    });
    try {
      const page = await context.newPage();
      await page.clock.install();
      await open(page, champion);
      // The stage alone, filling the window, and nothing but the fighter's
      // canvas drawn (it is transparent: shop-preview.ts).
      await page.addStyleTag({
        content: `.fit-stage { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; max-width: none !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; z-index: 2147483000 !important; }
html:root, html:root body { background: var(--matte, #000) !important; }
html:root::before, html:root::after, body::before, body::after { display: none !important; }
body * { visibility: hidden !important; }
.fit-stage canvas { visibility: visible !important; }`,
      });
      await page.waitForTimeout(1200);
      const dir = `${OUT}/${champion}-${LOOK}`;
      mkdirSync(dir, { recursive: true });
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      const marks: [string, number][] = [];
      let f = 0;
      for (const [play, ms] of PLAYS) {
        marks.push([play ?? "idle", Math.round((f * 1000) / FPS)]);
        if (play)
          await page.locator(`[data-fit-play="${play}"]`).dispatchEvent("click");
        for (let n = 0; n < (ms * FPS) / 1000; n++) {
          await page.clock.runFor(STEP);
          // The same frame over black and over white (the clock stands
          // still between them): boss-matte.py cuts it out, alpha exact.
          const name = String(f++).padStart(3, "0");
          for (const matte of ["#000", "#fff"]) {
            await page.evaluate(
              (m) => document.documentElement.style.setProperty("--matte", m),
              matte,
            );
            await page.screenshot({
              path: `${dir}/raw-${name}-${matte === "#000" ? "black" : "white"}.png`,
              clip: CLIP,
            });
          }
        }
      }
      execFileSync("python3", ["scripts/instagram/glowup-matte.py", dir]);
      writeFileSync(`${dir}/marks.json`, JSON.stringify({ fps: FPS, marks }));
      // The stage's camera zooms out when the Victory starts: undo it, so
      // the figure keeps one size on one feet line.
      if (!process.env.GLOWUP_NO_STEADY)
        execFileSync("python3", ["scripts/instagram/glowup-steady.py", dir]);
    } finally {
      await context.close();
    }
  });
