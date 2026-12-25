import { expect, test, type Page } from "@playwright/test";
import { openLobby, openWardrobe, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// With a skin that brings its own Entrance or Victory, the Wardrobe's "none"
// choice is that scene: named, pictured, and played when picked; and a piece
// picked instead says whose place it takes (screens/own-scene-slot.ts).
test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});
const HAS = ["garden-entrance", "winter-victory"];

async function wardrobeIn(page: Page, skin: string, lang: string) {
  await page.addInitScript((id) => {
    localStorage.setItem("ea-locale", id);
    (window as any).__savedFighter = "voltkit";
  }, lang);
  await shopServer(page, {
    looks: { voltkit: { skin, stage: 3 } },
    owned: [skin, ...HAS],
    raids: { cosmetics: HAS },
    loadout: {},
  } as never);
  await openLobby(page);
  await openWardrobe(page);
}
/** How much of the box each side of a tile's picture paints, 0 to 1. */
const painted = (page: Page, tile: string) =>
  page.locator(`${tile} canvas`).evaluateAll((all) => {
    let right = 0,
      left = 1,
      bottom = 0,
      top = 1;
    for (const c of all as HTMLCanvasElement[]) {
      const { width: w, height: h } = c,
        { data } = c.getContext("2d")!.getImageData(0, 0, w, h);
      for (let i = 3; i < data.length; i += 4)
        if (data[i]) {
          const x = ((i >> 2) % w) / w,
            y = Math.floor((i >> 2) / w) / h;
          [left, right] = [Math.min(left, x), Math.max(right, x)];
          [top, bottom] = [Math.min(top, y), Math.max(bottom, y)];
        }
    }
    return { w: right - left, h: bottom - top, left, top, right, bottom };
  });

for (const [skin, slot, other, lang, name, note] of [
  [
    "voltkit-goldmend",
    "entrance",
    "garden-entrance",
    "en",
    "Moon-jar entrance",
    "Takes the stage instead of your skin's own Moon-jar entrance.",
  ],
  [
    "voltkit-hon-viet",
    "victory",
    "winter-victory",
    "vi",
    "Kết màn Múa Rối Nước",
    "Lên sân khấu thay cho Kết màn Múa Rối Nước có sẵn của skin.",
  ],
  [
    "voltkit-nova-vanguard",
    "victory",
    "winter-victory",
    "es",
    "Final Emblema de Héroe",
    "Sale a escena en lugar de Final Emblema de Héroe, la de tu skin.",
  ],
] as const)
  test(`the ${slot} ${skin} brings is the Wardrobe's "none" (${lang})`, async ({
    page,
  }, info) => {
    await wardrobeIn(page, skin, lang);
    const button = page.locator(`[data-fit-slot="${slot}"]`),
      own = '[data-ui-item="none"]',
      said = page.locator(".fit-own-note"),
      plays = page.locator(`[data-fit-play="${slot}"]`);
    await expect(button.locator("b")).toHaveText(name);
    await button.click();
    await expect(page.locator(`${own} .ui-tile-name`)).toHaveText(name);
    await page.locator(own).scrollIntoViewIfNeeded();
    // Its picture fills the tile one way, and is whole.
    await expect
      .poll(async () => {
        const { w, h } = await painted(page, own);
        return Math.max(w, h);
      })
      .toBeGreaterThan(0.75);
    const ink = await painted(page, own);
    expect(Math.min(ink.left, ink.top)).toBeGreaterThan(0.02);
    expect(Math.max(ink.right, ink.bottom)).toBeLessThan(0.98);

    await page.locator(`[data-ui-item="${other}"]`).click();
    await expect(said).toHaveText(note);
    await settle(page);
    expect(
      await said.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0);
    await snap(page, info, `wardrobe-own-${slot}-${lang}-replaced`);

    // Picked again, it plays on the stage as any other would.
    await page.locator(own).click();
    await expect(said).not.toHaveText(note);
    await expect(plays).toHaveAttribute("aria-pressed", "true");
    await settle(page);
    expect(await layoutProblems(page, { phone: true })).toEqual([]);
    await snap(page, info, `wardrobe-own-${slot}-${lang}`);
    // The same beside an iPhone's Dynamic Island.
    await page.setViewportSize({ width: 852, height: 393 });
    await setInsets(page, ISLAND);
    expect(await layoutProblems(page, { phone: true, inset: ISLAND })).toEqual(
      [],
    );
    await snap(page, info, `wardrobe-own-${slot}-${lang}-island`);
  });
