// A comic sticker in a fight, everywhere the page shows one: someone sends it
// (the feed), and the player opens the quick chat with their own four (the
// menu). Each must be there as it shows, drawn from the picture the loading
// screen waited for (docs/story-stickers.md). An <img> of that picture may
// ask the network again: Chromium 141 on CI does, newer ones don't.
import { expect, type Page } from "@playwright/test";

/** One the player doesn't own, sent by someone else. */
const SENT = "c3-boo";
const OWNED = "stickers-c1";

/** Before the page opens: this player owns a pack. */
export const ownStickers = (page: Page) =>
  page.addInitScript((owned) => {
    (window as any).__economyPatch = { owned: [owned] };
  }, OWNED);

/** In `ms`, with the fight on: it is sent and the menu opened, and what they
 * show in that same moment is noted. Loads its module now, before the fight. */
export const stickerSentIn = (page: Page, ms: number) =>
  page.evaluate(
    async ({ sent, ms }) => {
      const w = window as any;
      const { keptPicture } = await import(
        /* @vite-ignore */ "/sticker-packs.ts" as string
      );
      const shownIn = (selector: string) => {
        const place = document.querySelector(selector)!;
        return {
          // The ink in the middle of each: 255 drawn, 0 still empty.
          stickers: [...place.querySelectorAll(".sticker")].map((e) =>
            e instanceof HTMLCanvasElement
              ? e
                  .getContext("2d")!
                  .getImageData(e.width / 2, e.height / 2, 1, 1).data[3]
              : e.outerHTML,
          ),
          images: [...place.querySelectorAll("img")].map((i) => i.currentSrc),
        };
      };
      w.__whenFighting = () =>
        setTimeout(() => {
          w.__sock.fire("chat", {
            id: 1,
            channel: "room",
            at: Date.now(),
            from: { id: "acct-p2", name: "Kai" },
            fighter: "p2",
            quick: "wave",
            sticker: sent,
          });
          const toggle = document.querySelector<HTMLElement>("#battle-chat")!;
          toggle.click();
          w.__stickers = {
            kept: keptPicture(sent),
            feed: shownIn(".battle-chat-feed"),
            menu: shownIn(".battle-chat-grid"),
          };
          toggle.click();
        }, ms);
    },
    { sent: SENT, ms },
  );

/** What they showed (the whole of it in the failure's message). */
export async function expectStickersReady(page: Page) {
  expect(
    await page.evaluate(() => (window as any).__stickers),
    "stickers ready as they are shown",
  ).toEqual({
    kept: {
      complete: true,
      width: 256,
      src: expect.stringContaining(`/${SENT}.webp`),
    },
    feed: { stickers: [255], images: [] },
    menu: { stickers: [255, 255, 255, 255], images: [] },
  });
}
