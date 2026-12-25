// What the specs of the comic stickers share (stickers.spec.ts,
// secret-stickers.spec.ts): a player with packs, lines said to them, and
// the stickers they see.
import { expect, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  allowBrowse,
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pickRoomMode,
  pushUntilBattle,
  skipTour,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

export interface StickerScreen {
  width: number;
  height: number;
  phone: boolean;
  island: boolean;
  lang: Locale;
}

export async function opened(
  browser: Browser,
  size: StickerScreen,
  owned: string[],
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
    deviceScaleFactor: process.env.VISUAL_SHOTS ? 2 : 1,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(
    ({ owned, lang }) => {
      (window as any).__economyPatch = { owned };
      localStorage.setItem("ea-locale", lang);
    },
    { owned, lang: size.lang },
  );
  return { context, page };
}
/** Every sent chat line, as the page put it on the wire. */
export const listen = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__sent = [];
    const before = w.__emit;
    w.__emit = (ev: string, data: unknown) => {
      if (ev === "chat-send") w.__sent.push(data);
      before?.(ev, data);
    };
  });
export const sent = (page: Page) => page.evaluate(() => (window as any).__sent);
export async function battle(page: Page, size: StickerScreen) {
  await exposeBattleGame(page, "__battle");
  const errors = await openHub(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "teams", phase: "playing" }),
  );
  await allowBrowse(page);
  await listen(page);
  await openPlayPanel(page);
  await pickRoomMode(page, "teams");
  await createRoom(page);
  await pushUntilBattle(page);
  return errors;
}
export const said = (page: Page, line: Record<string, unknown>) =>
  page.evaluate(
    (line) =>
      (window as any).__sock.fire("chat", {
        at: Date.now(),
        channel: "room",
        ...line,
      }),
    line,
  );
/** The stickers over heads in the arena, and whether all else but the floor's
 * own pictures (under -8: Cragmuff's pillars leave shadows and rubble at -9)
 * is drawn over them. */
export const overHead = (page: Page) =>
  page.evaluate(() => {
    const scene = (window as any).__battle.scene.getScenes(true)[0];
    const all = scene.children.list as any[];
    const isSticker = (o: any) => o.texture?.key.startsWith("sticker:");
    const stickers = all.filter((o) => isSticker(o) && o.visible && o.alpha);
    const top = Math.max(...stickers.map((o) => o.depth));
    return {
      shown: stickers.length,
      under: all.every((o) => isSticker(o) || o.depth < -8 || o.depth > top),
    };
  });
/** Whether every sticker shown in `selector` has its picture. */
export const painted = (page: Page, selector: string) =>
  expect
    .poll(() =>
      page.locator(`${selector} .sticker`).evaluateAll(
        (all) =>
          all.length > 0 &&
          (all as (HTMLImageElement | HTMLCanvasElement)[]).every((e) =>
            e instanceof HTMLCanvasElement
              ? e
                  .getContext("2d")!
                  .getImageData(0, 0, e.width, e.height)
                  .data.some((v) => v > 0)
              : e.complete && e.naturalWidth > 0,
          ),
      ),
    )
    .toBe(true);
