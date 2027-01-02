/**
 * A sticker pack where players meet it, in the game: a battle's quick chat
 * and over a head, the Plaza's wheel and the chat drawer's tray.
 *
 *   PACK=stickers-medal-moods STICKERS_OUT=<folder> [LANG_ID=vi] \
 *     npx playwright test --config scripts/sticker-paint/playwright.config.ts in-game --trace off
 */
import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { stickerPack } from "../../packages/shared/src/stickers";
import type { Locale } from "../../apps/client/src/i18n/all";
import { openPlaza, settle } from "../../tests/visual/helpers";
import {
  battle,
  opened,
  overHead,
  painted,
  said,
} from "../../tests/visual/sticker-page";

const OUT = process.env.STICKERS_OUT ?? "test-results/sticker-pack";
const PACK = process.env.PACK;
const SCREEN = {
  width: 667,
  height: 375,
  phone: true,
  island: false,
  lang: (process.env.LANG_ID ?? "en") as Locale,
};
/** A rival's place beside the teammate, for two stickers in one picture. */
const BESIDE = { x: 190, y: -60 };
mkdirSync(OUT, { recursive: true });
test.skip(!PACK, "PACK names the pack to show");

test("in a battle", async ({ browser }) => {
  process.env.VISUAL_SHOTS ??= OUT;
  const pack = stickerPack(PACK!)!;
  const { context, page } = await opened(browser, SCREEN, [pack.item]);
  await battle(page, SCREEN);
  await page.click("#battle-chat");
  await settle(page);
  await painted(page, "#battle-chat-grid");
  await page.screenshot({ path: `${OUT}/menu-${SCREEN.lang}.png` });
  await page.click("#battle-chat");
  await page.evaluate((beside) => {
    const w = window as any;
    const at = (id: string) => w.__snap.players.find((p: any) => p.id === id);
    at("p2").x = at("p3").x + beside.x;
    at("p2").y = at("p3").y + beside.y;
    w.__push();
  }, BESIDE);
  for (const [i, [a, b]] of [
    pack.stickers.slice(0, 2),
    pack.stickers.slice(2, 4),
  ].entries()) {
    for (const [j, [id, name, sticker]] of (
      [
        ["p3", "Rae", a!],
        ["p2", "Kai", b!],
      ] as const
    ).entries())
      await said(page, {
        id: i * 2 + j + 1,
        from: { id: `acct-${id}`, name },
        fighter: id,
        quick: sticker.standIn,
        sticker: sticker.id,
      });
    await expect.poll(() => overHead(page).then((o) => o.shown)).toBe(2);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}/heads-${i}-${SCREEN.lang}.png` });
    await expect
      .poll(() => overHead(page).then((o) => o.shown), { timeout: 15_000 })
      .toBe(0);
  }
  await context.close();
});

test("on the Plaza and in the chat drawer", async ({ browser }) => {
  process.env.VISUAL_SHOTS ??= OUT;
  const pack = stickerPack(PACK!)!;
  const { context, page } = await opened(browser, SCREEN, [pack.item]);
  await openPlaza(page);
  await page.click("#pz-emote-btn");
  await settle(page);
  await painted(page, "#pz-wheel-stickers");
  await page.screenshot({ path: `${OUT}/wheel-${SCREEN.lang}.png` });
  await page.click(
    `#pz-wheel-stickers [data-sticker="${pack.stickers[2]!.id}"]`,
  );
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/plaza-${SCREEN.lang}.png` });
  await page.click("#chat-button");
  await page.click(".chat-chip.is-stickers");
  await settle(page);
  await painted(page, ".chat-stickers");
  await page.screenshot({ path: `${OUT}/tray-${SCREEN.lang}.png` });
  await context.close();
});
