import {
  expect,
  test,
  type Browser,
  type Locator,
  type Page,
} from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openLobby, openPlaza, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";
import { petLook } from "../../packages/shared/src/pets";

// The Shop over the Plaza has its own Shop | Wardrobe tabs down its left
// side (owner, 17 Dec: the coins open the Shop, and a Wardrobe tab on the
// left switches back and forth, to change outfits and pets right there).
// In the Lobby the rail beside the Shop holds the two, so it shows none.

const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  // A tablet: the rail's 150 px text buttons beside a narrower Shop.
  { width: 1024, height: 768, phone: false, island: false },
  { width: 1440, height: 900, phone: false, island: false },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const ROOM = ".plaza-layer > .ui-panel-host > .fit-room:not([data-ui-leaving])";
const place = (id: string) => `${ROOM} .fit-places [data-fit-place="${id}"]`;
const PETS = {
  pets: {
    sproutling: {
      adopted: true,
      trialUsed: true,
      powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
    },
    quillpup: {
      adopted: true,
      trialUsed: true,
      powerUntil: new Date(Date.now() + 6 * 86_400_000).toISOString(),
    },
  },
  skins: [],
  active: "sproutling",
};

async function open(
  browser: Browser,
  size: (typeof SIZES)[number],
  lang?: string,
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await shopServer(page, {
    balance: 2340,
    owned: ["voltkit-midnight"],
    pets: PETS,
  });
  if (lang)
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
  const errors = await openPlaza(page);
  if (size.island) await setInsets(page, ISLAND);
  return { context, page, errors };
}

/** The lit tab is the place you are in, and only that one. */
async function expectLit(page: Page, here: "shop" | "wardrobe") {
  for (const id of ["shop", "wardrobe"])
    if (id === here)
      await expect(page.locator(place(id))).toHaveAttribute(
        "aria-current",
        "page",
      );
    else
      await expect(page.locator(place(id))).not.toHaveAttribute(
        "aria-current",
        "page",
      );
}

/**
 * The lit tab's cream block (a leaning ::before) keeps 2 px or more of
 * cream past each end of its word, where its slanted edge crosses the
 * word's top and foot, and its corners stay inside the tab.
 */
async function expectLitFits(page: Page) {
  const lit = await page
    .locator(`${ROOM} .fit-places > button[aria-current="page"]`)
    .evaluate((b) => {
      const box = b.getBoundingClientRect();
      const word = b.querySelector("span")!;
      const range = document.createRange();
      range.selectNodeContents(word);
      const name = range.getBoundingClientRect();
      const block = getComputedStyle(b, "::before");
      const left = box.left + parseFloat(block.left);
      const right = box.right - parseFloat(block.right);
      const top = box.top + parseFloat(block.top);
      const bottom = box.bottom - parseFloat(block.bottom);
      // skewX about the block's middle: x moves by -tan * (y - middle).
      const lean = new DOMMatrix(block.transform).c;
      const mid = (top + bottom) / 2;
      const at = (y: number) => ({
        l: left + lean * (y - mid),
        r: right + lean * (y - mid),
      });
      return {
        room: Math.min(
          ...[name.top, name.bottom].flatMap((y) => [
            name.left - at(y).l,
            at(y).r - name.right,
          ]),
        ),
        inside: Math.min(
          ...[top, bottom].flatMap((y) => [
            at(y).l - box.left,
            box.right - at(y).r,
          ]),
        ),
      };
    });
  expect(lit.room, "cream past the word's ends").toBeGreaterThanOrEqual(2);
  expect(lit.inside, "the block's corners in the tab").toBeGreaterThanOrEqual(
    -0.5,
  );
}

/** Each button's size and what it shows: the icon and the word's font. */
const buttonLooks = (buttons: Locator) =>
  buttons.evaluateAll((bs) =>
    bs.map((b) => {
      const r = b.getBoundingClientRect();
      const word = getComputedStyle(b.querySelector("span")!);
      return {
        width: Math.round(r.width),
        height: Math.round(r.height),
        icon: Math.round(b.querySelector("svg")!.getBoundingClientRect().width),
        font: `${word.fontWeight} ${word.fontSize} ${word.fontFamily.split(",")[0]}`,
        layout: getComputedStyle(b).flexDirection,
      };
    }),
  );

/** Both tabs a finger tall and wide, their words whole and on one line. */
async function expectTabsFit(page: Page) {
  const tabs = await page
    .locator(`${ROOM} .fit-places > button`)
    .evaluateAll((bs) =>
      bs.map((b) => {
        const r = b.getBoundingClientRect();
        const s = b.querySelector("span")!;
        const words = s.getBoundingClientRect();
        return {
          w: r.width,
          h: r.height,
          cut: s.scrollWidth > s.clientWidth + 1,
          lines: Math.round(
            words.height / parseFloat(getComputedStyle(s).lineHeight),
          ),
          inside: words.left >= r.left - 0.5 && words.right <= r.right + 0.5,
        };
      }),
    );
  expect(tabs).toHaveLength(2);
  for (const tab of tabs) {
    expect(tab.w).toBeGreaterThanOrEqual(44);
    expect(tab.h).toBeGreaterThanOrEqual(44);
    expect(tab.cut).toBe(false);
    expect(tab.lines).toBe(1);
    expect(tab.inside).toBe(true);
  }
}

for (const size of SIZES)
  test(`the Plaza's Shop switches to the Wardrobe and back at ${label(size)}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const { context, page, errors } = await open(browser, size);
    const inset = size.island ? ISLAND : undefined;
    try {
      // The coins open the Shop over the Plaza, its Shop tab lit.
      await page.click("#account-coins");
      const room = page.locator(ROOM);
      await expect(room).toHaveAttribute("data-fit-mode", "shop");
      await expect(room).toHaveClass(/has-places/);
      await expectLit(page, "shop");
      await settle(page);
      await expectTabsFit(page);
      await expectLitFits(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      // The tabs on the panel's left, beside the stage, inside the screen.
      const nav = (await page.locator(`${ROOM} .fit-places`).boundingBox())!;
      const stage = (await room.locator(".ui-split-stage").boundingBox())!;
      expect(nav.x + nav.width).toBeLessThanOrEqual(stage.x + 0.5);
      expect(nav.x).toBeGreaterThanOrEqual((inset?.left ?? 0) - 0.5);
      // Where the Shop's halves stand, to match the Lobby's (below).
      const halves = () =>
        room.evaluate((r) =>
          [".fit-places", ".ui-split-stage", ".ui-split-main"].map((s) => {
            const b = r.querySelector(s)?.getBoundingClientRect();
            return b && [Math.round(b.left), Math.round(b.right)];
          }),
        );
      const plazaHalves = await halves();
      await expectMarksWhole(page, `the Plaza's Shop at ${label(size)}`);
      await snap(page, info, `plaza-wardrobe-1-shop-${label(size)}`);

      // The Wardrobe tab: the same screen, on Outfit, the Wardrobe lit.
      await page.click(place("wardrobe"));
      await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
      await expect(room).toHaveAttribute(
        "aria-label",
        MESSAGES.en["fighters.wardrobe"],
      );
      await expectLit(page, "wardrobe");
      await settle(page);
      await expectTabsFit(page);
      await expectLitFits(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `plaza-wardrobe-2-outfit-${label(size)}`);

      // A skin you own, put on and saved.
      await page.click(`${ROOM} [data-ui-item="voltkit-midnight"]`);
      await page.click(`${ROOM} [data-fit-save]`);
      await expect
        .poll(() =>
          page.evaluate(() =>
            ((window as any).__shop.calls as [string, any][])
              .filter(([kind]) => kind === "equip")
              .map(([, body]) => body.skin),
          ),
        )
        .toEqual(["voltkit-midnight"]);
      // Your fighter on the Plaza wears it at once.
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.P.skin?.skin ?? null),
        )
        .toBe("voltkit-midnight");
      await settle(page);
      await snap(page, info, `plaza-wardrobe-3-skin-${label(size)}`);

      // My Pets: still the Wardrobe; a tap on its lit tab changes nothing.
      await room.locator('[data-ui-mode="pets"]').click();
      await expect(room).toHaveAttribute("data-fit-mode", "pets");
      await expectLit(page, "wardrobe");
      await page.click(place("wardrobe"));
      await expect(room).toHaveAttribute("data-fit-mode", "pets");
      await page.click(`${ROOM} [data-pet-species="quillpup"]`);
      await page.click(`${ROOM} [data-pet-wear]`);
      await expect
        .poll(() =>
          page.evaluate(() =>
            ((window as any).__shop.calls as unknown[][])
              .filter(
                ([kind, action]) => kind === "pets" && action === "choose",
              )
              .map(([, , body]) => (body as { species: string }).species),
          ),
        )
        .toEqual(["quillpup"]);
      // Its toast: in its own Classic look, no "in Quillpup"; and up on the
      // header row, clear of the panel's words.
      const toast = page.locator("#toast.show");
      await expect(toast).toHaveText(
        MESSAGES.en["fighters.pet.followsClassic"].replace("{pet}", "Quillpup"),
      );
      await settle(page);
      const said = (await toast.boundingBox())!;
      const panel = (await room.boundingBox())!;
      expect(
        said.y + said.height,
        "the toast above the panel",
      ).toBeLessThanOrEqual(panel.y + 0.5);
      expect(said.y).toBeGreaterThanOrEqual(0);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `plaza-wardrobe-4-pet-${label(size)}`);

      // Back to the Shop by its tab, then out to the Plaza.
      await page.click(place("shop"));
      await expect(room).toHaveAttribute("data-fit-mode", "shop");
      await expectLit(page, "shop");
      const plazaTabs = await buttonLooks(
        page.locator(`${ROOM} .fit-places > button`),
      );
      await page.keyboard.press("Escape");
      await expect(page.locator(".plaza-layer .ui-panel")).toHaveCount(0);
      // The server reads the saved pet again after Take along (accounts.ts
      // petRoute, plaza-appearance.ts); here the Plaza's own world stands
      // in for it, as it does for the rest of the Plaza.
      const pet = { species: "quillpup", skin: petLook("quillpup").id };
      await page.evaluate(
        (p) => (window as any).__plazaWorld.updateProfile("local", { pet: p }),
        pet,
      );
      await expect
        .poll(() =>
          page.evaluate(() => (window as any).__plaza.P.pet?.skin.id ?? null),
        )
        .toBe(pet.skin);
      await page.waitForTimeout(600);
      await snap(page, info, `plaza-wardrobe-5-plaza-${label(size)}`);

      // The two are the Lobby rail's Shop and Wardrobe, one size with them
      // (owner, 17 Dec), on this same screen.
      await page.click('#hub-scenes [data-hub-scene="lobby"]');
      await expect(page.locator(".lobby-rail")).toBeVisible();
      const lobbyTabs = await buttonLooks(
        page.locator(
          '.lobby-rail > button:is([data-lobby-action="shop"], [data-lobby-action="wardrobe"])',
        ),
      );
      expect(plazaTabs).toEqual(lobbyTabs);
      // The column stands where the rail does, and the stage and the
      // catalogue where the Lobby's Shop has them: the same room.
      const rail = (await page.locator(".lobby-rail").boundingBox())!;
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await expect(room).toHaveCount(0);
      const lobbyRoom = page.locator(
        ".lobby-layer > .ui-panel-host > .fit-room:not([data-ui-leaving])",
      );
      await expect(lobbyRoom).toHaveAttribute("data-fit-mode", "shop");
      await settle(page);
      const lobbyHalves = await lobbyRoom.evaluate((r) =>
        [".ui-split-stage", ".ui-split-main"].map((s) => {
          const b = r.querySelector(s)!.getBoundingClientRect();
          return [Math.round(b.left), Math.round(b.right)];
        }),
      );
      expect(plazaHalves[0]![0], "the column at the rail's left").toBe(
        Math.round(rail.x),
      );
      expect(plazaHalves.slice(1)).toEqual(lobbyHalves);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The longest languages on the narrowest phone: both tabs read whole.
for (const lang of ["es", "vi"] as const)
  test(`the Plaza's Shop tabs in ${lang} fit at 667x375`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await open(browser, SIZES[0], lang);
    try {
      await page.click("#account-coins");
      const room = page.locator(ROOM);
      await expect(room).toHaveAttribute("data-fit-mode", "shop");
      await expect(page.locator(place("wardrobe"))).toHaveText(
        MESSAGES[lang]["fighters.wardrobe"],
      );
      await settle(page);
      await expectTabsFit(page);
      await expectLitFits(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `the Plaza's Shop in ${lang}`);
      await snap(page, info, `plaza-wardrobe-${lang}-shop-667x375`);
      await page.click(place("wardrobe"));
      await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
      await settle(page);
      await expectTabsFit(page);
      await expectLitFits(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `the Plaza's Wardrobe in ${lang}`);
      await snap(page, info, `plaza-wardrobe-${lang}-outfit-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// In the Lobby the rail beside it holds Shop and Wardrobe: no second pair.
test("the Lobby's Shop has no tabs of its own (the rail holds them)", async ({
  page,
}) => {
  await shopServer(page, { balance: 2340 });
  await skipTour(page);
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  const room = page.locator(".lobby-layer .fit-room:not([data-ui-leaving])");
  await expect(room).toHaveAttribute("data-fit-mode", "shop");
  await expect(room.locator(".fit-places")).toHaveCount(0);
  await expect(room).not.toHaveClass(/has-places/);
  expect(errors).toEqual([]);
});
