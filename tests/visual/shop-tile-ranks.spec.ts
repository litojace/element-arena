import { expect, test, type Page } from "@playwright/test";
import { TILE_FILL } from "../../apps/client/src/art/tile-fill";
import {
  COSMETIC_TIERS,
  cosmeticTier,
  type CosmeticTier,
} from "../../packages/shared/src/cosmetic-tier";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_REWARDS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";

// Down a page of Entrances or Victories, a piece's rank reads from its
// picture (art/tile-fill.ts): each in the middle of its tile, whole, and the
// higher its tier the more of the tile it fills. One size for all made a
// Mythical no larger than a Rare, and left many off to one side.
const SLOTS = ["entrance", "victory"] as const;
const pieces = [...LOOK_ITEMS, ...RAID_REWARDS, ...REWARD_ITEMS].filter(
    ({ slot }) => (SLOTS as readonly string[]).includes(slot),
  ),
  ids = pieces.map(({ id }) => id);

/** Up to this alpha a pixel is no part of the thing: a little over the game's
 *  own 90 (scene-picture.ts GLOW), since a canvas drawn on a GPU, as CI's is,
 *  can come out a few levels off, and Feather Fall's shadow is at 87. */
const FAINT = 94;
/** The thing in a tile's picture (what isn't faint: its glow and the light on
 *  the floor are), as shares of the picture box: its middle, its size, and the
 *  room it takes (not its paint: a cloud is solid, a star's arms are air). */
const thingIn = (page: Page, id: string) =>
  page.locator(`[data-ui-item="${id}"] .ui-tile-art`).evaluate((art, faint) => {
    const [back] = art.querySelectorAll("canvas"),
      { width: w, height: h } = back,
      { data } = back.getContext("2d")!.getImageData(0, 0, w, h),
      box = { left: w, right: 0, top: h, bottom: 0 };
    let drawn = false;
    for (let i = 0; i < w * h; i++) {
      if (data[i * 4 + 3] <= faint) continue;
      const x = i % w,
        y = Math.floor(i / w);
      drawn = true;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x + 1);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y + 1);
    }
    return {
      drawn,
      x: (box.left + box.right) / 2 / w,
      y: (box.top + box.bottom) / 2 / h,
      fill: Math.max((box.right - box.left) / w, (box.bottom - box.top) / h),
      room: ((box.right - box.left) * (box.bottom - box.top)) / (w * h),
      boxShare:
        (back.offsetWidth * back.offsetHeight) /
        ((art as HTMLElement).clientWidth * (art as HTMLElement).clientHeight),
    };
  }, FAINT);
const middle = (of: number[]) =>
  [...of].sort((a, b) => a - b)[Math.floor(of.length / 2)];

for (const [width, height] of [
  [844, 390],
  [667, 375],
])
  test(`a piece's rank reads from its picture (${width}x${height})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await shopServer(page, { owned: ids, raids: { cosmetics: ids } });
    await openLobby(page);
    await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
    await settle(page);
    for (const slot of SLOTS) {
      await page.locator(`[data-fit-slot="${slot}"]`).click();
      const rooms = new Map<CosmeticTier, number[]>();
      for (const { id } of pieces.filter((p) => p.slot === slot)) {
        await page.locator(`[data-ui-item="${id}"]`).scrollIntoViewIfNeeded();
        await expect
          .poll(async () => (await thingIn(page, id)).drawn, { message: id })
          .toBe(true);
        const { x, y, fill, room, boxShare } = await thingIn(page, id),
          tier = cosmeticTier(id);
        expect(boxShare, `${id}: its picture is the whole box`).toBeGreaterThan(
          0.97,
        );
        expect(Math.abs(x - 0.5), `${id}: in the middle`).toBeLessThan(0.04);
        expect(Math.abs(y - 0.5), `${id}: in the middle`).toBeLessThan(0.04);
        const most = TILE_FILL[tier],
          said = `${id}, ${tier}: ${fill.toFixed(2)} of a side, ${room.toFixed(2)} of the room`;
        expect(fill, said).toBeLessThan(most.side + 0.05);
        expect(room, said).toBeLessThan(most.room + 0.05);
        // As large as one of the two lets it be.
        expect(
          Math.min(most.side - fill, Math.sqrt(most.room) - Math.sqrt(room)),
          said,
        ).toBeLessThan(0.05);
        rooms.set(tier, [...(rooms.get(tier) ?? []), room]);
      }
      const ladder = COSMETIC_TIERS.filter((tier) => rooms.has(tier)).map(
        (tier) => middle(rooms.get(tier)!),
      );
      expect(ladder.length).toBeGreaterThan(2);
      expect(ladder, `${slot}: room by tier`).toEqual(
        [...ladder].sort((a, b) => a - b),
      );
    }
  });
