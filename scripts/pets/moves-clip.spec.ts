import { test, type Browser, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import type { PetTrick } from "../../apps/client/src/pets/pet-rig";
import { openLobby, settle } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";

/*
 * One clip a pet of every move by its name, on the Shop's own stage
 * (design review, not a check). The page's clock is stepped a frame at a
 * time, so the clip runs at the game's pace however slow the machine is.
 *
 *   PETS_CAST=new PETS_SKINS=pet-quillpup-classic PETS_OUT=<folder> \
 *   npx playwright test --config scripts/pets/playwright.config.ts moves-clip
 */
const OUT =
  process.env.PETS_OUT ?? join(process.cwd(), "test-results/pets-places/out");
const SKINS = process.env.PETS_SKINS?.split(",") ?? [
  "pet-quillpup-classic",
  "pet-sproutling-classic",
  "pet-shellkin-classic",
];
/** Only these moves (`tuck,shake`); all by default. */
const ONLY = process.env.PETS_MOVES?.split(",");
const FPS = 25;
const STEP = 1000 / FPS;
/** Each species' moves, with the seconds they are filmed. */
const CLIP: Record<string, readonly (readonly [PetTrick | null, number])[]> = {
  quillpup: [
    [null, 2],
    ["hop", 1.2],
    ["cheer", 1],
    ["sniff", 2.2],
    ["giggle", 1.2],
    ["love", 1.6],
    ["shake", 1.2],
    ["curl", 2.2],
    ["dance", 3],
  ],
  sproutling: [
    [null, 2],
    ["hop", 1.2],
    ["cheer", 1],
    ["shake", 1.2],
    ["giggle", 1.2],
    ["love", 1.6],
    ["sniff", 2.2],
    ["dance", 3],
  ],
  shellkin: [
    [null, 2],
    ["hop", 1.2],
    ["cheer", 1],
    ["love", 1.6],
    ["sniff", 2.2],
    ["giggle", 1.2],
    ["shake", 1.2],
    ["tuck", 3],
    ["dance", 3],
  ],
};

async function shopPage(browser: Browser) {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript((cast) => {
    (window as { __petCast?: string }).__petCast = cast;
  }, process.env.PETS_CAST ?? "new");
  return { context, page: await context.newPage() };
}
const nameMove = (page: Page, name: string) =>
  page.evaluate((text) => {
    let tag = document.getElementById("clip-move");
    if (!tag) {
      tag = document.createElement("div");
      tag.id = "clip-move";
      tag.style.cssText =
        "position:fixed;z-index:99999;font:700 15px Archivo;color:#fff6df;background:#141414;padding:3px 9px";
      (document.querySelector("dialog[open]") ?? document.body).append(tag);
    }
    const at = document
      .querySelector(".pet-stage-show")!
      .getBoundingClientRect();
    tag.style.left = `${at.left + 6}px`;
    tag.style.top = `${at.top + 6}px`;
    tag.textContent = text;
  }, name);

for (const skin of SKINS)
  test(`moves-clip ${skin}`, async ({ browser }) => {
    test.setTimeout(900_000);
    const { context, page } = await shopPage(browser);
    const frames = join(OUT, `${skin}-frames`);
    rmSync(frames, { recursive: true, force: true });
    mkdirSync(frames, { recursive: true });
    try {
      const { species, name } = PET_SKIN_BY_ID[skin]!;
      await page.clock.install();
      await shopServer(page, { pets: { skins: [], active: null } });
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="pets"]');
      await page.click(`[data-pet-species="${species}"]`);
      await settle(page);
      await page.click(`.pet-grid [data-pet-skin="${skin}"]`);
      const state = () =>
        page.evaluate(() => (window as any).__petStage.state());
      await page.waitForFunction(
        () => (window as any).__petStage?.state().trick === null,
      );
      await page.waitForTimeout(2500);
      if ((await state()).skin !== skin) throw new Error(`not ${skin}`);
      const box = (await page.locator(".pet-stage-show").boundingBox())!;
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
      let n = 0;
      for (const [trick, seconds] of CLIP[species]!) {
        if (ONLY && trick && !ONLY.includes(trick)) continue;
        await nameMove(page, `${name}: ${trick ?? "standing"}`);
        if (trick)
          await page.evaluate(
            (t) => (window as any).__petStage.act({ kind: "trick", trick: t }),
            trick,
          );
        for (let i = 0; i < seconds * FPS; i++) {
          await page.clock.runFor(STEP);
          await page.screenshot({
            path: join(frames, `f${String(n++).padStart(4, "0")}.jpg`),
            type: "jpeg",
            quality: 92,
            clip: box,
          });
        }
      }
      execFileSync("ffmpeg", [
        ...["-y", "-loglevel", "error", "-framerate", String(FPS)],
        ...["-i", join(frames, "f%04d.jpg")],
        ...["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"],
        ...["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"],
        join(OUT, `${skin}-moves.mp4`),
      ]);
    } finally {
      await context.close();
    }
  });
