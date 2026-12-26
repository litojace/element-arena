/**
 * The sounds outside a fight for the owner to hear: the tap, a purchase and
 * a match found, over a picture of each real screen.
 *
 *   OUT=<folder> [ONLY=today|new] npx playwright test \
 *     --config scripts/game-sfx/playwright.config.ts menus.spec.ts --trace off
 *
 * Writes <today|new>.wav; and with ONLY=new the pictures and menus.json,
 * whose `skills` kit-clip.ts cuts and captions by.
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  openHub,
  openPlayPanel,
  settle,
} from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import type { MenuMoment } from "./menu-offline";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = resolve(process.env.OUT ?? "game-sfx");
const ONLY = process.env.ONLY ?? "new";
const SECONDS = 9;
const MOMENTS: MenuMoment[] = [
  ...[0.4, 0.9, 1.4, 1.75, 2.1, 2.45].map((at): MenuMoment => [at, "ui"]),
  [3.6, "buy"],
  [6.6, "match-found"],
];
const SCENES = [
  { id: "tap", name: "A button tap", from: 0, to: 3 },
  { id: "buy", name: "Something bought", from: 3, to: 6 },
  { id: "match-found", name: "Match found", from: 6, to: 9 },
];

test("the sounds outside a fight", async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  await page.goto("/");
  const wav = await page.evaluate(
    async ({ root, moments, seconds }) => {
      const src = (f: string) => `/@fs${root}/${f}`;
      const { playMenus } = await import(
        src("scripts/game-sfx/menu-offline.ts")
      );
      const { wavBase64 } = await import(src("tests/visual/sfx-measure.ts"));
      return wavBase64(await playMenus(moments, seconds)) as string;
    },
    { root: ROOT, moments: MOMENTS, seconds: SECONDS },
  );
  writeFileSync(join(OUT, `${ONLY}.wav`), Buffer.from(wav, "base64"));
  writeFileSync(join(OUT, "menus.json"), JSON.stringify({ skills: SCENES }));
});
test("a picture of each screen", async ({ browser }) => {
  test.skip(ONLY !== "new");
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await shopServer(page, { owned: [], raids: {} });
  await openHub(page);
  const shot = async (id: string) => {
    await settle(page);
    await page.screenshot({ path: join(OUT, `${id}.png`) });
  };
  await shot("tap");
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await page.locator(".fit-room").waitFor();
  await page.waitForTimeout(2500);
  await shot("buy");
  await page
    .locator(".fit-room .ui-close, .fit-room [data-fit-close]")
    .first()
    .click();
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "teams", phase: "lobby" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await page.waitForTimeout(1500);
  await shot("match-found");
  await context.close();
});
