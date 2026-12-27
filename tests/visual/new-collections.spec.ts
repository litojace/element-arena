import { expect, test, type Page } from "@playwright/test";
import { openHub, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
import { exposeAccount, shopServer } from "./shop-server";
import { CHARACTERS } from "@arena/shared";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { TILE_FILL } from "../../apps/client/src/art/tile-fill";

// The collections added from 25 Nov 2026 (docs/shop-new-items.md).
// Skins: each champion's skin previews on the Shop's stage and can be
// bought. Every champion at one phone size; three of them at the other
// review sizes. `NEW_COLLECTIONS_ALL=1` runs all eighteen at every size, to
// look them over (with VISUAL_SHOTS).
// Look sets: every piece has a drawn tile in Collections, and plays (or, a
// frame, shows) on the stage when chosen. Singles, the pieces sold outside
// any set, the same, from their own chip.
const COLLECTIONS = [
  "starlight-idol",
  "birthstone",
  "rainy-day",
  "grand-prix",
  "sun-dynasty",
  "wa-no-kokoro",
  "arirang",
  "hua-yun",
  "alma-mexicana",
];
const SIZES = [
  { name: "844x390", width: 844, height: 390, phone: true, all: true },
  { name: "667x375", width: 667, height: 375, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
const LOOK_SETS = ["seaside", "steamworks", "borealis"];
const SINGLES = LOOK_ITEMS.filter((i) => i.collection === "singles");
const ids = Object.keys(CHARACTERS);
/**
 * How wide the Rainbow's green band (0x5fdc7a) spreads across a picture, as
 * a share of its width: an arch spans it, a stray green speck doesn't.
 */
const greenSpan = async (page: Page, png: Buffer) =>
  (await band(page, png, GREEN)).span;
/** The Rainbow's arch with its clouds: how many times as wide as it is tall. */
const ARCH_SHAPE = 1.8;
/** The Rainbow's green band (0x5fdc7a) and its outer red one (0xff4f5a). */
const GREEN = [95, 220, 122],
  RED = [255, 79, 90];
/**
 * Where one of the Rainbow's bands runs across a picture: its share of the
 * width, and how far its ends stay from the left and right edges (as
 * shares too; an arch cut by an edge has 0 there). With `piece`, only
 * patches of the colour at least that many pixels big count: the band
 * comes in a few long pieces (the fighter covers part of it), while the
 * sparkles that burst where it lands are small specks of the same colour,
 * and can fly out past its foot.
 */
const band = (page: Page, png: Buffer, rgb: number[], piece = 0) =>
  page.evaluate(
    async ([b64, [R, G, B], piece]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const c = document.createElement("canvas");
      const w = (c.width = img.width),
        h = (c.height = img.height);
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, w, h).data;
      const on = new Uint8Array(w * h);
      for (let i = 0; i < on.length; i++)
        on[i] = Number(
          Math.abs(d[i * 4] - R) < 40 &&
            Math.abs(d[i * 4 + 1] - G) < 40 &&
            Math.abs(d[i * 4 + 2] - B) < 45,
        );
      let min = Infinity,
        max = -Infinity;
      // Each patch of touching pixels in turn, with its left and right ends.
      const queue: number[] = [];
      for (let start = 0; start < on.length; start++) {
        if (on[start] !== 1) continue;
        on[start] = 2;
        queue.length = 0;
        queue.push(start);
        let lo = Infinity,
          hi = -Infinity;
        for (let k = 0; k < queue.length; k++) {
          const i = queue[k],
            x = i % w,
            y = (i - x) / w;
          lo = Math.min(lo, x);
          hi = Math.max(hi, x);
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const nx = x + dx,
                ny = y + dy,
                j = ny * w + nx;
              if (nx >= 0 && nx < w && ny >= 0 && ny < h && on[j] === 1) {
                on[j] = 2;
                queue.push(j);
              }
            }
        }
        if (queue.length >= piece) {
          min = Math.min(min, lo);
          max = Math.max(max, hi);
        }
      }
      return max > min
        ? {
            span: (max - min) / w,
            left: min / w,
            right: (w - 1 - max) / w,
          }
        : { span: 0, left: 0, right: 0 };
    },
    [png.toString("base64"), rgb, piece] as const,
  );

for (const collection of COLLECTIONS)
  for (const size of SIZES)
    test(`${collection} skins preview in the Shop at ${size.name}`, async ({
      browser,
    }, info) => {
      test.setTimeout(420_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        await exposeAccount(page);
        await shopServer(page, { balance: 90000, cost: 500 });
        const errors = await openHub(page);
        if (size.island) await setInsets(page, ISLAND);
        const stage = page.locator(".fit-stage .shop-live-stage");
        await page.evaluate(
          () => void (window as any).__account.showShop("skins"),
        );
        const champions =
          size.all || process.env.NEW_COLLECTIONS_ALL
            ? ids
            : [ids[0], ids[7], ids[17]];
        for (const champion of champions) {
          await page.click(`.fit-room [data-fit-fighter="${champion}"]`);
          const skin = `${champion}-${collection}`;
          const tile = page.locator(`.fit-room [data-ui-item="${skin}"]`);
          await tile.scrollIntoViewIfNeeded();
          await tile.click();
          await expect(stage).toHaveAttribute("data-preview-skin", skin);
          await expect(stage).toHaveClass(/is-ready/);
          await expect(stage).not.toHaveAttribute("aria-busy", "true");
          await expect(stage.locator(":scope > canvas")).toBeVisible();
          await expect(page.locator(`[data-fit-buy="${skin}"]`)).toBeVisible();
          await snap(page, info, `${skin}-${size.name}`);
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

for (const size of SIZES.filter((s) => s.all || !s.phone))
  test(`the new Look sets' pieces draw in Collections and play on the stage at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(300_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await exposeAccount(page);
      // The stage's fighter in its own colours: a worn skin hides Colours.
      await shopServer(page, {
        balance: 90000,
        cost: 900,
        cleared: ["voltkit"],
      });
      const errors = await openHub(page);
      const stage = page.locator(".fit-stage .shop-live-stage");
      await page.evaluate(
        () => void (window as any).__account.showShop("skins"),
      );
      await page.click("[data-ui-section=collections]");
      for (const set of LOOK_SETS) {
        await page.click(`[data-fit-collection=${set}]`);
        for (const piece of ["aura", "entrance", "victory"]) {
          const id = `${set}-${piece}`;
          const tile = page.locator(`.fit-room [data-ui-item="${id}"]`);
          await tile.scrollIntoViewIfNeeded();
          await tile.click();
          await expect(stage).toHaveClass(/is-ready/);
          await expect(page.locator(`[data-fit-buy="${id}"]`)).toBeVisible();
          // Mid-effect: an entrance or a finale is under way, an aura turns.
          await page.waitForTimeout(piece === "victory" ? 1500 : 450);
          const a = await stage.screenshot();
          if (piece === "aura") {
            await page.waitForTimeout(400);
            expect((await stage.screenshot()).equals(a), id).toBe(false);
          }
          await snap(page, info, `${id}-${size.name}`);
        }
        const frame = `${set}-frame`;
        await page.click(`.fit-room [data-ui-item="${frame}"]`);
        await expect(stage).toHaveClass(/is-item/);
        await expect(page.locator(`[data-fit-buy="${frame}"]`)).toBeVisible();
        await snap(page, info, `${frame}-${size.name}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of SIZES.filter(
  (s) => s.all || !s.phone || process.env.NEW_COLLECTIONS_ALL,
))
  test(`the single pieces draw in Collections and play on the stage at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(240_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await exposeAccount(page);
      await shopServer(page, {
        balance: 90000,
        cost: 900,
        cleared: ["voltkit"],
      });
      const errors = await openHub(page);
      if (size.island) await setInsets(page, ISLAND);
      const stage = page.locator(".fit-stage .shop-live-stage");
      await page.evaluate(
        () => void (window as any).__account.showShop("skins"),
      );
      await page.click("[data-ui-section=collections]");
      const chip = page.locator("[data-fit-collection=singles]");
      await chip.scrollIntoViewIfNeeded();
      await chip.click();
      await expect(page.locator(".fit-room")).toContainText(
        "Pieces sold on their own",
      );
      expect(SINGLES).toHaveLength(14);
      for (const item of SINGLES) {
        const tile = page.locator(`.fit-room [data-ui-item="${item.id}"]`);
        await tile.scrollIntoViewIfNeeded();
        await tile.click();
        await expect(page.locator(`[data-fit-buy="${item.id}"]`)).toBeVisible();
        if (item.slot === "frame") {
          await expect(stage).toHaveClass(/is-item/);
        } else {
          await expect(stage).toHaveClass(/is-ready/);
          // Mid-effect: an entrance or a finale is under way, an aura turns.
          await page.waitForTimeout(item.slot === "victory" ? 1500 : 450);
          const a = await stage.screenshot();
          await page.waitForTimeout(400);
          expect((await stage.screenshot()).equals(a), item.id).toBe(false);
        }
        if (item.id === "rainbow-entrance") {
          // The arch (DRAWN_ENTRANCES): its green band spans the arch in the
          // tile's picture, which is as large as an Epic's is
          // (art/tile-fill.ts; shop-tile-ranks.spec.ts), and most of
          // the stage the player sees, both feet on it: a phone's stage
          // shows less of the canvas than it holds, and until 4 Dec 2026
          // it cut the arch's feet and clouds off (stageSideZoom). Since 25
          // Dec 2026 the arch is wider than a phone's stage, so it plays over
          // the list there (screens/wide-stage.ts): the tile shows again, and
          // can be tapped, once it is over.
          const room = page.locator(".fit-room"),
            listBack = () =>
              expect(room).not.toHaveAttribute("data-wide-stage", /./, {
                timeout: 20_000,
              });
          await listBack();
          const own = (await page.locator(".fit-stage").boundingBox())!;
          const picture = tile.locator(".shop-look-preview"),
            { width, height } = (await picture.boundingBox())!,
            arch =
              TILE_FILL[cosmeticTier(item.id)].side *
              Math.min(1, (ARCH_SHAPE * height) / width);
          expect(
            await greenSpan(page, await picture.screenshot()),
          ).toBeGreaterThan(0.7 * arch);
          // The stage shows the arch for only about a second and a half of
          // its 4.4 s cycle, and its clock runs slower than real time on a
          // slow renderer (CI's): sampling it at random missed every arch
          // for 10 s there. So each try replays the entrance (clicking the
          // tile again restarts the stage at 0) and looks a second in,
          // when the arch has grown and not yet rolled up (ARCH in
          // collection-fx.ts: grown by 0.34 s, rolls up from 1.45 s).
          // On a phone it is wider than its whole stage was (there it had to
          // fit in it, 0.7 of its width).
          let played = Buffer.alloc(0);
          await expect
            .poll(
              async () => {
                await listBack();
                await tile.click();
                await page.waitForTimeout(1000);
                const shown = (await page.locator(".fit-stage").boundingBox())!;
                played = await page.screenshot({ clip: shown });
                return (
                  ((await greenSpan(page, played)) * shown.width) / own.width
                );
              },
              { timeout: 60_000, intervals: [0] },
            )
            .toBeGreaterThan(size.phone ? 1 : 0.6);
          // The outer band comes down inside the stage on both sides, with
          // room to spare: about 0.07 of the stage's width each side (cut
          // off, it ran to the edge's last pixel, 0.004). Its landing
          // sparkles fly past the right foot (to 0.026 in CI, 4 Dec 2026,
          // once each press replayed the burst), so they don't count.
          const red = await band(page, played, RED, 100);
          expect(red.left, "arch's left foot on the stage").toBeGreaterThan(
            0.03,
          );
          expect(red.right, "arch's right foot on the stage").toBeGreaterThan(
            0.03,
          );
        }
        await snap(page, info, `${item.id}-${size.name}`);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
