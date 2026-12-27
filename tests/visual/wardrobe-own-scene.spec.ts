import { expect, test, type Page } from "@playwright/test";
import { openLobby, openWardrobe, settle, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// With a skin that brings its own Entrance or Victory, the Wardrobe's "none"
// choice is that scene: named, pictured, and played when picked; and a piece
// picked instead says whose place it takes (screens/own-scene-slot.ts).
test.use({
  viewport: { width: 667, height: 375 },
  isMobile: true,
  hasTouch: true,
});
// Two of each: a second row, so the list scrolls past its heading.
const HAS = [
  "garden-entrance",
  "rainbow-entrance",
  "winter-victory",
  "season-ember-victory",
];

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
/** The room above the list's heading, and under its note down to the row of
 *  tiles, in px (the chosen tile's frame stands 3 px out of it). */
const clearances = (page: Page) =>
  page.evaluate(() => {
    const at = (s: string) =>
      document.querySelector(s)!.getBoundingClientRect();
    return {
      heading: at(".fit-section").top - at("[data-fit-region=body]").top,
      note: at('[data-ui-item="none"]').top - at(".fit-own-note").bottom,
    };
  });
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
    "Chạy thay cho Kết màn Múa Rối Nước có sẵn của skin.",
  ],
  [
    "voltkit-nova-vanguard",
    "victory",
    "winter-victory",
    "es",
    "Final Emblema de Héroe",
    "Reemplaza a Final Emblema de Héroe, que viene con tu skin.",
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
    // Its picture fills the tile's box one way, and is whole.
    await expect
      .poll(async () => {
        const { w, h } = await painted(page, own);
        return Math.max(w, h);
      })
      .toBeGreaterThan(0.75);
    const ink = await painted(page, own);
    expect(Math.min(ink.left, ink.top)).toBeGreaterThan(0.02);
    expect(Math.max(ink.right, ink.bottom)).toBeLessThan(0.98);

    // The list left with its heading half under the tabs, then a pick.
    await settle(page);
    const { heading } = await clearances(page);
    await page
      .locator("[data-fit-region=body]")
      .evaluate((list, by) => list.scrollBy(0, by), heading + 10);
    expect((await clearances(page)).heading).toBeLessThan(-8);
    await page
      .locator(`[data-ui-item="${other}"]`)
      .evaluate((tile) => (tile as HTMLElement).click());
    await expect(said).toHaveText(note);
    // The list never stops with its heading under the tabs.
    await expect
      .poll(async () => (await clearances(page)).heading)
      .toBeGreaterThanOrEqual(7);
    await settle(page);
    expect((await clearances(page)).note).toBeGreaterThanOrEqual(10);
    expect(
      await said.evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(0);
    await snap(page, info, `wardrobe-own-${slot}-${lang}-replaced`);

    // Picked again, it plays on the stage as any other would.
    await page.locator(own).click();
    await expect(said).not.toHaveText(note);
    await expect(plays).toHaveAttribute("aria-pressed", "true");
    // It is wider than the stage, so it plays over the list; a tap gives the
    // list back (wide-stage.spec.ts).
    const room = page.locator(".fit-room");
    await expect(room).toHaveAttribute("data-wide-stage", "open");
    await page.mouse.click(400, 200);
    await expect(room).not.toHaveAttribute("data-wide-stage", /./);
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

// Every scene's name reads whole, on its tile and on the slot's button.
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"] as const)
  test(`every scene's name fits its tile and its slot (${lang})`, async ({
    page,
  }) => {
    await wardrobeIn(page, "voltkit-goldmend", lang);
    await page.locator('[data-fit-slot="victory"]').click();
    await settle(page);
    const names = Object.entries(MESSAGES[lang]).flatMap(([key, name]) =>
      key.startsWith("fighters.scene.") ? [name as string] : [],
    );
    // Two Mythicals and nine Legendary collections, two each.
    expect(names).toHaveLength(22);
    const cut = await page.evaluate(
      (all) =>
        all.flatMap((name) =>
          [
            '[data-ui-item="none"] .ui-tile-name',
            '[data-fit-slot="victory"] b',
          ].flatMap((at) => {
            const box = document.querySelector<HTMLElement>(at)!;
            box.textContent = name;
            const over = Math.max(
              box.scrollWidth - box.clientWidth,
              box.scrollHeight - box.clientHeight,
            );
            // Under half a line: marks and descenders, not a word.
            return over > 7 ? [`${name} (${at}): ${over} px`] : [];
          }),
        ),
      names,
    );
    expect(cut).toEqual([]);
  });
