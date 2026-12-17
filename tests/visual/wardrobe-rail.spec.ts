import { expect, test } from "@playwright/test";
import { MESSAGES } from "../../apps/client/src/i18n/all";
import { openLobby, settle, skipTour, snap } from "./helpers";
import { shopServer } from "./shop-server";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";
import { expectMarksWhole } from "./marks-cut";

// The Wardrobe, its own place on the Lobby rail under the Shop (owner,
// 16 Dec): the Shop only sells, the Wardrobe holds what you own on two
// tabs (Outfit and My Pets), and an owned item in the Shop leads into the
// Wardrobe on that item.

const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 932, height: 430, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
const label = (s: (typeof SIZES)[number]) =>
  `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const OWNED = ["voltkit-midnight", "galaxy-aura", "candy-colours"];
const rail = (action: string) => `.lobby-rail [data-lobby-action="${action}"]`;

for (const size of SIZES)
  test(`the rail's Wardrobe opens Outfit and My Pets at ${label(size)}`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { owned: OWNED });
      await skipTour(page);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      const inset = size.island ? ISLAND : undefined;

      // Six on the rail, the Wardrobe right under the Shop, each a finger
      // tall and wide, inside the screen and its safe areas.
      const actions = await page
        .locator(".lobby-rail > button")
        .evaluateAll((bs) =>
          bs.map((b) => b.getAttribute("data-lobby-action")),
        );
      expect(actions).toEqual([
        "fighters",
        "shop",
        "wardrobe",
        "missions",
        "ranks",
        "friends",
      ]);
      for (const action of actions) {
        const b = (await page.locator(rail(action!)).boundingBox())!;
        expect(b.height, `${action} is a finger tall`).toBeGreaterThanOrEqual(
          44,
        );
        expect(b.width, `${action} is a finger wide`).toBeGreaterThanOrEqual(
          44,
        );
        expect(b.y + b.height, `${action} on screen`).toBeLessThanOrEqual(
          size.height,
        );
      }
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await expectMarksWhole(page, `the rail at ${label(size)}`);
      await snap(page, info, `wardrobe-rail-lobby-${label(size)}`);

      // The Wardrobe: Outfit first, the rail's Wardrobe lit (not the Shop).
      await page.click(rail("wardrobe"));
      const room = page.locator(".fit-room:not([data-ui-leaving])");
      await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
      await expect(page.locator(rail("wardrobe"))).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(page.locator(rail("shop"))).not.toHaveAttribute(
        "aria-current",
        "page",
      );
      const tabs = room.locator(".fit-modes > button");
      expect(
        await tabs.evaluateAll((bs) =>
          bs.map((b) => b.getAttribute("data-ui-mode")),
        ),
      ).toEqual(["wardrobe", "pets"]);
      await expect(tabs.first()).toHaveText(MESSAGES.en["fighters.outfit"]);
      await expect(tabs.first()).toHaveAttribute("aria-pressed", "true");
      await settle(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      // The lit block is a slanted cream block behind the button
      // (::before): the name keeps 2 px of it past each end, where the
      // slanted edge crosses the name's top and foot.
      const lit = await page.locator(rail("wardrobe")).evaluate((b) => {
        const box = b.getBoundingClientRect();
        const name = b.querySelector("span")!.getBoundingClientRect();
        const block = getComputedStyle(b, "::before");
        const left = box.left + parseFloat(block.left);
        const right = box.right - parseFloat(block.right);
        const top = box.top + parseFloat(block.top);
        const bottom = box.bottom - parseFloat(block.bottom);
        // skewX about the block's middle: x moves by -tan * (y - middle).
        const m = new DOMMatrix(block.transform);
        const lean = m.c;
        const mid = (top + bottom) / 2;
        const at = (y: number) => ({
          l: left + lean * (y - mid),
          r: right + lean * (y - mid),
        });
        const ys = [name.top, name.bottom];
        return {
          room: Math.min(
            ...ys.flatMap((y) => [name.left - at(y).l, at(y).r - name.right]),
          ),
          inside: Math.min(
            ...[top, bottom].flatMap((y) => [
              at(y).l - box.left,
              box.right - at(y).r,
            ]),
          ),
        };
      });
      expect(lit.room, "cream past the name's ends").toBeGreaterThanOrEqual(2);
      expect(
        lit.inside,
        "the block's corners in the button",
      ).toBeGreaterThanOrEqual(-0.5);
      // Every slot's name reads in full (ENTRANCE was cut at 932×430).
      const cut = await room
        .locator(".fit-slot :is(small, b)")
        .evaluateAll((els) =>
          els
            .filter((e) => e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.textContent),
        );
      expect(cut, "slot names cut").toEqual([]);
      await snap(page, info, `wardrobe-rail-outfit-${label(size)}`);

      // My Pets: the second tab, the same screen, the Wardrobe still lit.
      await room.locator('[data-ui-mode="pets"]').click();
      await expect(room).toHaveAttribute("data-fit-mode", "pets");
      await expect(page.locator(rail("wardrobe"))).toHaveAttribute(
        "aria-current",
        "page",
      );
      await settle(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `wardrobe-rail-pets-${label(size)}`);

      // The Shop from the rail: the same screen switches in place, with no
      // Outfit | My Pets switch, and the light moves to the Shop.
      await page.click(rail("shop"));
      await expect(room).toHaveAttribute("data-fit-mode", "shop");
      await expect(room.locator(".fit-modes")).toHaveCount(0);
      await expect(page.locator(rail("shop"))).toHaveAttribute(
        "aria-current",
        "page",
      );
      await expect(page.locator(rail("wardrobe"))).not.toHaveAttribute(
        "aria-current",
        "page",
      );
      await settle(page);
      expect(await layoutProblems(page, { inset, phone: size.phone })).toEqual(
        [],
      );
      await snap(page, info, `wardrobe-rail-shop-${label(size)}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("an owned skin in the Shop: Equip puts it on and lands in the Wardrobe on it", async ({
  page,
}) => {
  await shopServer(page, { owned: OWNED });
  await skipTour(page);
  const errors = await openLobby(page);
  await page.click(rail("shop"));
  const room = page.locator(".fit-room:not([data-ui-leaving])");
  await expect(room).toHaveAttribute("data-fit-mode", "shop");
  await page.click('.fit-room [data-ui-section="skins"]');
  await page.click('.fit-room [data-ui-item="voltkit-midnight"]');
  // The Shop offers no Equip of its own, only the way to the Wardrobe.
  await expect(page.locator("[data-fit-equip]")).toHaveCount(0);
  const go = page.locator('[data-fit-to-wardrobe="voltkit-midnight"]');
  await expect(go).toHaveText(MESSAGES.en["fighters.equip"]);
  await go.click();
  await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
  await expect(page.locator(rail("wardrobe"))).toHaveAttribute(
    "aria-current",
    "page",
  );
  // On the skin's tab, and saved on the server: its tile says Equipped.
  await expect(page.locator('[data-fit-slot="champion"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect
    .poll(() =>
      page.evaluate(() =>
        ((window as any).__shop.calls as [string, any][])
          .filter(([kind]) => kind === "equip")
          .map(([, body]) => body.skin),
      ),
    )
    .toEqual(["voltkit-midnight"]);
  await expect(
    page.locator('.fit-room [data-ui-item="voltkit-midnight"] .ui-tile-foot'),
  ).toHaveText(MESSAGES.en["fighters.state.equipped"]);
  expect(errors).toEqual([]);
});

test("a look you own in a fighter's page opens the Wardrobe on it", async ({
  page,
}) => {
  await shopServer(page, { owned: OWNED });
  await skipTour(page);
  const errors = await openLobby(page);
  await page.click(rail("fighters"));
  // You play Voltkit: its card is the picked one, and a tap opens its page.
  await page.click('[data-roster-card="voltkit"]');
  await expect(page.locator("[data-roster-mode]")).toHaveAttribute(
    "data-roster-mode",
    "detail",
  );
  await page.click('[data-ui-rtab="skins"]');
  await page.click('[data-roster-look="voltkit-midnight"]');
  await page.click("[data-item-preview] [data-ip-action]");
  const room = page.locator(".fit-room:not([data-ui-leaving])");
  await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
  await expect(
    page.locator('.fit-room [data-ui-item="voltkit-midnight"]'),
  ).toHaveAttribute("aria-pressed", "true");
  expect(errors).toEqual([]);
});

// The six languages' Wardrobe on the narrowest phone: the rail's name and
// the two tabs read whole (Spanish and Vietnamese are the longest).
for (const lang of ["es", "vi"] as const)
  test(`the Wardrobe in ${lang} fits at 667x375`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { owned: OWNED });
      await skipTour(page);
      await page.addInitScript((id) => {
        localStorage.setItem("ea-locale", id);
      }, lang);
      const errors = await openLobby(page);
      const m = MESSAGES[lang];
      await expect(page.locator(`${rail("wardrobe")} > span`)).toHaveText(
        m["hub.rail.wardrobe"],
      );
      await page.click(rail("wardrobe"));
      const room = page.locator(".fit-room:not([data-ui-leaving])");
      await expect(room.locator('[data-ui-mode="wardrobe"]')).toHaveText(
        m["fighters.outfit"],
      );
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `${lang} Wardrobe`);
      await snap(page, info, `wardrobe-rail-${lang}-667x375`);
      await page.click(rail("shop"));
      await expect(room).toHaveAttribute("data-fit-mode", "shop");
      await settle(page);
      expect(await layoutProblems(page, { phone: true })).toEqual([]);
      await expectMarksWhole(page, `${lang} Shop`);
      await snap(page, info, `wardrobe-rail-shop-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
