import { expect, test, type Page } from "@playwright/test";
import {
  box,
  inside,
  openLobby,
  openWardrobe,
  settle,
  snap,
  wearBought,
  dismissBought,
} from "./helpers";
import { ISLAND, closeSpot, layoutProblems, setInsets } from "./ui-measure";
import { exposeAccount, shopServer } from "./shop-server";
import { SHOP_NEW_TIME, expectNewInShop, pinShopClock } from "./shop-clock";

// UI remodel step 2 (docs/ui-remodel/PLAN.md): the fitting room, the Shop and
// the Wardrobe in one screen inside the Lobby. Measured at the four review
// sizes with the shared layout rules (tests/visual/ui-measure.ts).
const SIZES = [
  { name: "1440x900", width: 1440, height: 900, phone: false },
  { name: "1280x720", width: 1280, height: 720, phone: false },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
];
const calls = (page: Page) =>
  page.evaluate(() => (window as any).__shop.calls as unknown[]);
/** The HUD, rail, stage and catalogue: nothing overlaps, all in the safe area. */
async function measured(
  page: Page,
  size: (typeof SIZES)[number],
  label: string,
) {
  const inset = size.island ? ISLAND : undefined;
  expect(
    await layoutProblems(page, { inset, phone: size.phone }),
    label,
  ).toEqual([]);
}

for (const size of SIZES)
  test(`the fitting room's layout at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // Today's "New in the Shop" and the Skins order follow the Shop's
      // clock: measure the same page whatever the date (issue #1200).
      await pinShopClock(page);
      await shopServer(page, {
        owned: [
          "voltkit-midnight",
          "voltkit-stormcrown",
          "galaxy-aura",
          "candy-entrance",
        ],
        raids: {
          cosmetics: ["conqueror"],
          bosses: { grumblecrag: { clears: 16 } },
        },
      });
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const room = page.locator(".fit-room");
      await expect(room).toBeVisible();
      await expectNewInShop(page);
      // The stage light (owner's option C) is there from the first frame,
      // the same layer under the still fighter and the live rig, and in the
      // still fighter's frame, so its disc sits under the feet.
      const light = () =>
        page.evaluate(() => {
          const host = document.querySelector(".fit-stage .shop-live-stage")!;
          const svg = host.querySelector(":scope > .stage-light");
          const still = host.querySelector(".shop-preview-fallback > svg");
          // The still fighter is raised onto the light's floor line (y 172,
          // ground.ts STAGE_FLOOR_Y) by how far its own ground lies from it
          // (fighter-art.ts stageLift): the same frame, moved by that much.
          const box = (e: Element | null | undefined) =>
            (e?.getAttribute("viewBox") ?? "").split(/[\s,]+/).map(Number);
          const [a, b] = [box(svg), box(still)];
          const ground = Number(
            still?.querySelector(".fighter-shadow")?.getAttribute("cy"),
          );
          return {
            shown: !!svg && getComputedStyle(svg).display !== "none",
            same:
              a.length === 4 &&
              a[0] === b[0] &&
              a[2] === b[2] &&
              a[3] === b[3] &&
              Math.abs(b[1] - a[1] - (ground - 172)) < 0.01,
            frames: `${a.join(" ")} | ${b.join(" ")} | ${ground}`,
          };
        });
      // Polled: the stage resizes once it is laid out, and both follow.
      await expect
        .poll(async () => {
          const l = await light();
          return { shown: l.shown, same: l.same || l.frames };
        })
        .toEqual({ shown: true, same: true });
      // Inside the Lobby: the HUD and the rail stay; the rail marks the Shop.
      await expect(page.locator("#account-coins")).toBeVisible();
      await expect(
        page.locator('.lobby-rail [data-lobby-action="shop"]'),
      ).toHaveAttribute("aria-current", "page");
      // Opens on your fighter in the look you wear: nothing tried on, so no
      // "Your look" (owner, 5 Nov 2026: the Shop put today's deal on).
      const live = page.locator(".fit-stage .shop-live-stage");
      await expect(live).toHaveAttribute("data-preview-champion", "voltkit");
      await expect(page.locator('.fit-deal[aria-pressed="true"]')).toHaveCount(
        0,
      );
      await expect(page.locator(".fit-stage [data-fit-revert]")).toHaveCount(0);
      // A tap puts today's deal on the stage, Buy bottom right.
      await page.click(".fit-deal");
      await expect(live).toHaveAttribute(
        "data-preview-skin",
        "cindrake-blue-flame",
      );
      await expect(page.locator(".fit-stage [data-fit-revert]")).toBeVisible();
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveClass(
        /is-ready/,
        { timeout: 60_000 },
      );
      const foot = await box(page, ".ui-panel-foot");
      const buy = await box(page, "[data-fit-buy]");
      expect(inside(buy, foot)).toBe(true);
      expect(foot.x + foot.width - (buy.x + buy.width)).toBeLessThan(20);
      // Buy's price is in the button's ink, not the panel's coin gold: gold
      // on the gold button hid the number (owner, 30 Nov 2026).
      const ink = await page.evaluate(() => {
        const b = document.querySelector("[data-fit-buy]")!;
        const n = b.querySelector(".ui-price > span:not(.sr-only)")!;
        return {
          text: n.textContent?.trim() ?? "",
          price: getComputedStyle(n).color,
          button: getComputedStyle(b).color,
        };
      });
      expect(ink.text).toMatch(/\d/);
      expect(ink.price).toBe(ink.button);
      // Close: one size, one spot, as on every screen (step 1).
      expect(await closeSpot(page)).toEqual([
        size.phone
          ? { right: 7, top: 7, size: 32 }
          : { right: 11, top: 11, size: 44 },
      ]);
      // The stage is on the left, the catalogue on the right, side by side.
      const stage = await box(page, ".fit-stage");
      const main = await box(page, ".ui-split-main");
      expect(stage.x + stage.width).toBeLessThanOrEqual(main.x);
      expect(Math.abs(stage.y - main.y)).toBeLessThan(1);
      await measured(page, size, "Today");
      await snap(page, info, `fitting-room-shop-today-${size.name}`);
      // "Your look" takes it off: your own fighter, as you wear it.
      await page.click(".fit-stage [data-fit-revert]");
      await expect(live).toHaveAttribute("data-preview-champion", "voltkit");
      await expect(page.locator(".fit-stage [data-fit-revert]")).toHaveCount(0);
      await page.click(".fit-deal");

      for (const section of ["skins", "mythic", "collections"]) {
        await page.click(`[data-ui-section="${section}"]`);
        await expect(
          page.locator(`[data-fit-region=body][data-section="${section}"]`),
        ).toBeVisible();
        await measured(page, size, section);
        // Tiles in a grid share one size, whatever their names.
        const sizes = await page
          .locator(".fit-grid > .ui-tile")
          .evaluateAll((els) =>
            els.map(
              (e) =>
                `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`,
            ),
          );
        // A phone's Mythic Hall shows one fighter's Mythicals (its Void
        // Knight and its Goldmend), not a grid of every fighter's.
        if (size.phone && section === "mythic") {
          const cards = page.locator(".fit-mythic-one");
          await expect(cards).toHaveCount(2);
          for (const card of await cards.all())
            await expect(card).toBeVisible();
        } else expect(new Set(sizes).size, section).toBe(1);
        await snap(page, info, `fitting-room-shop-${section}-${size.name}`);
      }

      // The Wardrobe: same stage and action bar, owned items only.
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
      // The rail lights the Wardrobe now, not the Shop.
      await expect(
        page.locator('.lobby-rail [data-lobby-action="wardrobe"]'),
      ).toHaveAttribute("aria-current", "page");
      // Five slots: Colors were removed (owner, 16 Dec 2026).
      await expect(page.locator(".fit-slot")).toHaveCount(5);
      await page.click('[data-fit-fighter="voltkit"]');
      await page.click('[data-fit-slot="champion"]');
      await expect(page.locator(".fit-grid [data-ui-item]")).toHaveCount(3); // original, Midnight, Storm Revenant
      await expect(page.locator(".fit-more")).toBeVisible();
      await page.click('[data-ui-item="voltkit-midnight"]');
      await expect(page.locator(".ui-panel-foot")).toContainText("1 change");
      await measured(page, size, "Wardrobe");
      await snap(page, info, `fitting-room-wardrobe-${size.name}`);
      await page.click('[data-fit-slot="frame"]');
      await expect(
        page.locator(".fit-stage .shop-live-stage.is-frame"),
      ).toBeVisible();
      await expect(page.locator("[data-fit-stars]")).toHaveCount(6);
      await measured(page, size, "Wardrobe frames");
      await snap(page, info, `fitting-room-wardrobe-frame-${size.name}`);

      // The purchase confirmation fits too.
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="today"]');
      await page.click(".fit-deal");
      await page.click("[data-fit-buy]");
      await expect(page.locator(".ui-modal")).toBeVisible();
      await measured(page, size, "confirmation");
      await snap(page, info, `fitting-room-confirm-${size.name}`);
      await page.keyboard.press("Escape");
      await expect(page.locator(".ui-modal")).toHaveCount(0);
      expect(await calls(page)).toEqual([]);
      // Escape again leaves to the Lobby.
      await page.keyboard.press("Escape");
      // (A closed Shop stays in the page, hidden, for its next open: ui/hub-panel.ts park.)
      await expect(
        page.locator(".fit-room:not([data-ui-leaving])"),
      ).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const size of [SIZES[0], SIZES[3]])
  test(`buying asks first, and what the server answers is what shows (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { balance: 2340, cost: 1360 });
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await page.click("#account-coins");
      await expect(page.locator(".fit-room")).toBeVisible();
      await page.click(".fit-deal");
      await page.click("[data-fit-buy]");
      const modal = page.locator(".ui-modal");
      // The item, its price (and the full one), your coins and coins after.
      await expect(modal).toContainText("Blue Flame");
      await expect(modal.locator("dd").nth(0)).toContainText("1,700");
      await expect(modal.locator("dd").nth(0)).toContainText("1,360");
      await expect(modal.locator("dd").nth(1)).toContainText("2,340");
      await expect(modal.locator("dd").nth(2)).toContainText("980");
      // Nothing to tick: wearing it is the popup's question, once it is yours.
      await expect(modal.locator("input")).toHaveCount(0);
      await expect(
        size.phone ? modal : modal.locator("[data-ui-confirm-ok]"),
      ).toBeFocused();
      // Cancel sends nothing.
      await modal.locator("[data-ui-cancel]").click();
      expect(await calls(page)).toEqual([]);

      // A refusal shows the server's reason and changes nothing.
      await page.evaluate(
        () => ((window as any).__shop.refuse = "Not enough coins."),
      );
      await page.click("[data-fit-buy]");
      await page.click("[data-ui-confirm-ok]");
      await expect(page.locator("#toast")).toHaveText("Not enough coins.");
      await expect(page.locator(".fit-status")).toHaveAttribute(
        "role",
        "alert",
      );
      await expect(page.locator("#account-coins")).toContainText("2,340");
      await expect(page.locator("[data-fit-buy]")).toBeVisible();

      // Bought: the server's balance and items show, and it is worn when
      // the popup's gold button is pressed.
      await expect(page.locator(".bought")).toHaveCount(0);
      await page.click("[data-fit-buy]");
      await page.click("[data-ui-confirm-ok]");
      await wearBought(page);
      await expect(page.locator("#toast")).toContainText("Blue Flame equipped");
      await expect(page.locator("#account-coins")).toContainText("980");
      // Worn: the Shop's one button just opens the Wardrobe on it.
      await expect(
        page.locator(
          '[data-fit-to-wardrobe="cindrake-blue-flame"]:not([data-fit-to-wardrobe-equip])',
        ),
      ).toBeVisible();
      await expect
        .poll(() => calls(page))
        .toEqual([
          ["buy", "cindrake-blue-flame", 1360],
          ["buy", "cindrake-blue-flame", 1360],
          [
            "equip",
            { champion: "cindrake", skin: "cindrake-blue-flame", stage: 1 },
          ],
        ]);
      await snap(page, info, `fitting-room-bought-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("the Wardrobe: try several things, then Equip once or Revert", async ({
  page,
}, info) => {
  await shopServer(page, {
    owned: [
      "voltkit-midnight",
      "voltkit-stormcrown",
      "galaxy-aura",
      "candy-entrance",
    ],
  });
  const errors = await openLobby(page);
  await openWardrobe(page);
  const room = page.locator(".fit-room");
  await expect(room).toHaveAttribute("data-fit-mode", "wardrobe");
  // Two try-ons, then Revert: nothing is sent, the stage is back.
  await page.click('[data-ui-item="voltkit-midnight"]');
  await page.click('[data-fit-slot="aura"]');
  await page.click('[data-ui-item="galaxy-aura"]');
  await expect(page.locator(".ui-panel-foot")).toContainText("2 changes");
  await expect(
    page.locator('[data-fit-slot][data-changed="true"]'),
  ).toHaveCount(2);
  await page.click("[data-fit-revert]");
  await expect(page.locator(".ui-panel-foot")).toContainText("No changes");
  await expect(page.locator(".fit-stage .shop-live-stage")).toHaveAttribute(
    "data-preview-skin",
    "voltkit-stormcrown",
  );
  expect(await calls(page)).toEqual([]);
  // Try again and Equip: one call per changed slot.
  await page.click('[data-ui-item="galaxy-aura"]');
  await page.click('[data-fit-slot="entrance"]');
  await page.click('[data-ui-item="candy-entrance"]');
  await page.click('[data-fit-slot="champion"]');
  await page.click('[data-ui-item="voltkit-midnight"]');
  await page.locator("[data-fit-save]").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#toast")).toContainText("3 changes saved");
  // Equip is disabled now (nothing to save): focus stays in the screen.
  expect(
    await page.evaluate(() => !!document.activeElement?.closest(".fit-room")),
  ).toBe(true);
  await expect
    .poll(() => calls(page))
    .toEqual([
      ["equip", { champion: "voltkit", skin: "voltkit-midnight", stage: 1 }],
      ["look", { slot: "aura", item: "galaxy-aura" }],
      ["look", { slot: "entrance", item: "candy-entrance" }],
    ]);
  await expect(page.locator(".ui-panel-foot")).toContainText("No changes");
  await expect(page.locator('[data-fit-slot="aura"]')).toContainText(
    "Nebula aura",
  );
  // More in the Shop: the Shop on the same slot, things you don't own.
  await page.click(".fit-more");
  await expect(room).toHaveAttribute("data-fit-mode", "shop");
  await expect(page.locator('[data-ui-section="skins"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.locator('[data-ui-own="unowned"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await snap(page, info, "fitting-room-more-in-shop");
  expect(errors).toEqual([]);
});

// The Wardrobe's bar on the smallest phone: the count of changes and the
// fighter's name read in full, and their text stops short of Revert.
// ("Voltkit · no changes" on one line was cut to "VOLTKI…", and the first
// fix's capitals ran into Revert: a box that fits can still hold text that
// spills, so this measures the text itself.)
test("the Wardrobe's bar reads in full at 667x375", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 667, height: 375 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await shopServer(page, { owned: ["voltkit-midnight", "wombolder-coal"] });
    const errors = await openLobby(page);
    await openWardrobe(page);
    const fits = () =>
      page.evaluate(() => {
        const revert = document
          .querySelector(".ui-panel-foot [data-fit-revert]")!
          .getBoundingClientRect();
        return [".fit-foot-count", ".fit-foot-text .ui-h"].map((sel) => {
          const el = document.querySelector<HTMLElement>(
            `.ui-panel-foot ${sel}`,
          )!;
          const range = document.createRange();
          range.selectNodeContents(el);
          const text = range.getBoundingClientRect();
          return {
            text: el.textContent,
            whole: el.scrollWidth <= el.clientWidth + 1,
            clear: text.right <= revert.left - 4,
          };
        });
      });
    const ok = (text: string) => ({ text, whole: true, clear: true });
    expect(await fits()).toEqual([ok("No changes"), ok("Voltkit")]);
    await page.click('[data-ui-item="voltkit-midnight"]');
    expect(await fits()).toEqual([ok("1 change"), ok("Voltkit")]);
    // The longest fighter name.
    await page
      .locator('[data-fit-fighter="wombolder"]')
      .evaluate((el) => (el as HTMLElement).click());
    await page.click('[data-ui-item="wombolder-coal"]');
    expect(await fits()).toEqual([ok("1 change"), ok("Wombolder")]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("keyboard: tabs and grids move with the arrows, Escape leaves to the Lobby", async ({
  page,
}) => {
  await shopServer(page);
  const errors = await openLobby(page);
  const rail = page.locator('.lobby-rail [data-lobby-action="shop"]');
  await rail.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".fit-room")).toBeVisible();
  await page.locator('[data-ui-section="today"]').focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator('[data-ui-section="skins"]')).toBeFocused();
  await expect(page.locator('[data-ui-section="skins"]')).toHaveAttribute(
    "aria-selected",
    "true",
  );
  const first = page.locator(".fit-grid > .ui-tile").first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".fit-grid > .ui-tile").nth(1)).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator(".fit-grid > .ui-tile").nth(5)).toBeFocused();
  // Enter tries it on (a button), focus stays on it after the screen refreshes.
  await page.keyboard.press("Enter");
  await expect(page.locator(".fit-grid > .ui-tile").nth(5)).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".fit-grid > .ui-tile").nth(5)).toBeFocused();
  // Hold to compare with the keyboard: Space held shows the original.
  const compare = page.locator("[data-preview-compare]");
  await expect(compare).toBeEnabled({ timeout: 60_000 });
  await compare.focus();
  await page.keyboard.down(" ");
  await expect(compare).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.up(" ");
  await expect(compare).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(0);
  await expect(rail).toBeFocused();
  expect(errors).toEqual([]);
});

test("Low graphics: a still fighter, no live rig, and Hold to compare still works", async ({
  page,
}, info) => {
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  await shopServer(page, {
    owned: ["borealis-entrance", "meteor-victory"],
    loadout: { entrance: "borealis-entrance", victory: "meteor-victory" },
  });
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  const stage = page.locator(".fit-stage .shop-live-stage");
  await expect(stage).toHaveClass(/is-still/);
  await expect(page.locator(".fit-room")).toHaveAttribute(
    "data-graphics",
    "low",
  );
  await page.waitForTimeout(1500);
  await expect(stage.locator("canvas")).toHaveCount(0);
  // Low graphics draws the same stage light (gradients, no blur).
  await expect(stage.locator(":scope > .stage-light")).toBeVisible();
  // Its Entrance and Victory still have their buttons, and show as a picture.
  // (Off, only what the fighter wears is painted round it.)
  const painted = stage.locator(
    ".shop-preview-fallback:not([hidden]) image.still-fx[href]",
  );
  const worn = await painted.count();
  for (const piece of ["entrance", "victory"]) {
    await page.click(`[data-fit-play="${piece}"]`);
    await expect(stage).toHaveAttribute("data-preview-action", piece);
    await expect.poll(() => painted.count()).toBeGreaterThan(worn);
  }
  await page.click('[data-fit-play="victory"]');
  await expect(stage).toHaveAttribute("data-preview-action", "idle");
  const compare = page.locator("[data-preview-compare]");
  const shown = stage.locator(".shop-preview-fallback").first();
  const original = stage.locator(".fit-original");
  await expect(original).toBeHidden();
  const b = await box(page, "[data-preview-compare]");
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await expect(original).toBeVisible();
  await expect(shown).toBeHidden();
  await page.mouse.up();
  await expect(original).toBeHidden();
  // No blur behind the screen on Low.
  expect(
    await page
      .locator(".ui-split-main")
      .evaluate((e) => getComputedStyle(e).backdropFilter),
  ).toBe("none");
  await snap(page, info, "fitting-room-low-graphics");
  expect(errors).toEqual([]);
});

test("Low graphics: a Legendary skin's own landing and victory have their buttons", async ({
  page,
}, info) => {
  const skin = "voltkit-stars-stripes";
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "low"));
  // It wears no Entrance and no Victory from the Shop.
  await shopServer(page, {
    owned: [skin],
    looks: { voltkit: { skin, stage: 1 } },
  });
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  const stage = page.locator(".fit-stage .shop-live-stage");
  const painted = stage.locator(
    ".shop-preview-fallback:not([hidden]) image.still-fx[href]",
  );
  await expect(stage).toHaveAttribute("data-preview-action", "idle");
  const pictures = () =>
    painted.evaluateAll((all) => all.map((one) => one.getAttribute("href")));
  const idle = await pictures();
  for (const piece of ["entrance", "victory"]) {
    await page.click(`[data-fit-play="${piece}"]`);
    await expect
      .poll(async () => (await pictures()).some((url) => !idle.includes(url)))
      .toBe(true);
    await snap(page, info, `fitting-room-low-skin-${piece}`);
  }
  expect(errors).toEqual([]);
});

test("reduced motion: the screen and its tiles don't animate", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await shopServer(page);
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  const moving = await page.evaluate(
    () =>
      Array.from(
        document.querySelectorAll<HTMLElement>(".fit-room, .fit-room *"),
      )
        .map((e) => getComputedStyle(e))
        .filter(
          (s) =>
            s.animationName !== "none" ||
            s.transitionDuration.split(",").some((d) => parseFloat(d) > 0),
        ).length,
  );
  expect(moving).toBe(0);
  expect(errors).toEqual([]);
});

test("opening another screen from the rail replaces the fitting room", async ({
  page,
}) => {
  await shopServer(page);
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  // Shop ⇄ Wardrobe (each on the rail) switches in place.
  await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
  await expect(page.locator(".fit-room")).toHaveAttribute(
    "data-fit-mode",
    "wardrobe",
  );
  await expect(page.locator(".fit-room")).toHaveCount(1);
  await page.click('.lobby-rail [data-lobby-action="missions"]');
  await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(0);
  await expect(page.locator(".missions-sheet")).toBeVisible();
  expect(errors).toEqual([]);
});

test("a late answer can't reopen a closed Shop over another screen", async ({
  page,
}) => {
  await exposeAccount(page);
  await shopServer(page);
  const errors = await openLobby(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__shop.delay = true;
    // Its copies are old (as after a match): the Shop must ask the server.
    w.__account.forgetCopies();
    w.__pendingShop = w.__account.showShop();
  });
  await page.waitForFunction(() => !!(window as any).__shop.release);
  await page.locator(".fit-room .ui-close").click();
  await page.evaluate(() => void (window as any).__account.showFriends());
  await expect(page.locator(".friends-sheet")).toBeVisible();
  await page.evaluate(async () => {
    const w = window as any;
    w.__shop.release();
    await w.__pendingShop;
  });
  await expect(page.locator(".friends-sheet")).toBeVisible();
  await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a slow first load can't undo a purchase that finished before it", async ({
  page,
}) => {
  await exposeAccount(page);
  await shopServer(page, { balance: 2340, cost: 1360 });
  const errors = await openLobby(page);
  // The Shop's own load of your coins hangs (it was read before the buy).
  // Its copies are old (as after a match): it must ask the server.
  await page.evaluate(() => {
    const w = window as any;
    w.__shop.delay = true;
    w.__account.forgetCopies();
  });
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await page.waitForFunction(() => !!(window as any).__shop.release);
  await page.click(".fit-deal");
  await page.click("[data-fit-buy]");
  await page.click("[data-ui-confirm-ok]");
  await dismissBought(page);
  await expect(page.locator("#account-coins")).toContainText("980");
  // Owned: the Shop's way to wear it is the Wardrobe (16 Dec).
  await expect(
    page.locator('[data-fit-to-wardrobe="cindrake-blue-flame"]'),
  ).toBeVisible();
  // Now the old answer arrives: it must not put the coins or Buy back.
  await page.evaluate(() => (window as any).__shop.release());
  await page.waitForTimeout(800);
  await expect(page.locator("#account-coins")).toContainText("980");
  await expect(
    page.locator('[data-fit-to-wardrobe="cindrake-blue-flame"]'),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

// The rail icon of the open screen lights up (aria-current: a gold rim),
// and a second tap on it closes the screen; it used to reopen it.
test("the open screen's rail icon lights up, and a second tap on it closes the screen", async ({
  page,
}) => {
  await shopServer(page);
  const errors = await openLobby(page);
  // The open screen's button is a solid block in the chrome's accent
  // (Poster's cream, whoever the fighter): Poster draws it behind the button
  // (its ::before, a slanted block inside the button's box), so read
  // whichever is painted.
  const rim = (action: string) =>
    page
      .locator(`.lobby-rail [data-lobby-action="${action}"]`)
      .evaluate((b) => {
        const block = getComputedStyle(b, "::before");
        return block.content !== "none" &&
          block.backgroundColor !== "rgba(0, 0, 0, 0)"
          ? block.backgroundColor
          : getComputedStyle(b).backgroundColor;
      });
  const shop = page.locator('.lobby-rail [data-lobby-action="shop"]');
  await shop.click();
  await expect(page.locator(".fit-room")).toBeVisible();
  await expect(shop).toHaveAttribute("aria-current", "page");
  // Off the button, so its hover fill can't stand in for it.
  await page.mouse.move(700, 450);
  // Once its 0.15 s colour transition has run.
  await expect.poll(() => rim("shop")).toBe("rgb(244, 234, 213)");
  expect(await rim("fighters")).not.toBe("rgb(244, 234, 213)");
  // The Wardrobe has its own place on the rail (16 Dec): the light moves
  // there, on both its tabs, and a second tap on it closes the screen.
  const wardrobe = page.locator('.lobby-rail [data-lobby-action="wardrobe"]');
  await wardrobe.click();
  await expect(page.locator(".fit-room")).toHaveAttribute(
    "data-fit-mode",
    "wardrobe",
  );
  await expect(wardrobe).toHaveAttribute("aria-current", "page");
  await expect(shop).not.toHaveAttribute("aria-current", "page");
  await page.click('.fit-room [data-ui-mode="pets"]');
  await expect(wardrobe).toHaveAttribute("aria-current", "page");
  await wardrobe.click();
  await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(0);
  await expect(wardrobe).not.toHaveAttribute("aria-current", "page");
  await expect(shop).not.toHaveAttribute("aria-current", "page");
  // A sheet too.
  const missions = page.locator('.lobby-rail [data-lobby-action="missions"]');
  await missions.click();
  await expect(page.locator(".missions-sheet")).toBeVisible();
  await expect(missions).toHaveAttribute("aria-current", "page");
  await missions.click();
  await expect(page.locator(".missions-sheet")).toHaveCount(0);
  // And it opens again on the next tap.
  await missions.click();
  await expect(page.locator(".missions-sheet")).toBeVisible();
  expect(errors).toEqual([]);
});

// The stage's buttons: a Mythical's three Awakening stages sit together on
// a phone (they were 16px apart down half the stage), and on desktop the
// stacked Entrance / Victory / Your look buttons start their icons and
// labels on one line (each was centred by its own label's length).
for (const size of [SIZES[0], SIZES[2]])
  test(`the stage's buttons line up at ${size.name}`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      await openWardrobe(page);
      await expect(page.locator(".fit-awaken .ui-btn")).toHaveCount(3);
      // Where it settles: an opened dialog or panel scales in (ea-pop,
      // hub-panel's enter), and CI's slow renderer can still be at its
      // first frame (#715: a 44 px tab read 42.68). settle() finishes it.
      await settle(page);
      const stages = await page
        .locator(".fit-awaken .ui-btn")
        .evaluateAll((els) =>
          els.map((e) => {
            const r = e.getBoundingClientRect();
            return { x: r.left, y: r.top, w: r.width, h: r.height };
          }),
        );
      for (let i = 1; i < stages.length; i++) {
        const a = stages[i - 1],
          b = stages[i];
        const gap = size.phone
          ? Math.abs(b.y - a.y) - a.h
          : Math.abs(b.x - a.x) - a.w;
        expect(gap, "between two stages").toBeLessThanOrEqual(8);
      }
      if (size.phone) {
        // Each stage catches a 44 px finger, down and across, without
        // taking taps from its neighbours (they were 28 px with 34 px hit
        // areas). Probed through elementFromPoint, so the ::after counts.
        const reach = await page
          .locator(".fit-awaken .ui-btn")
          .evaluateAll((els) =>
            els.map((b) => {
              const r = b.getBoundingClientRect(),
                cx = r.left + r.width / 2,
                cy = r.top + r.height / 2;
              const hits = (x: number, y: number) => {
                const e = document.elementFromPoint(x, y);
                return e === b || b.contains(e);
              };
              let down = 0,
                across = 0;
              for (let y = r.top - 20; y < r.bottom + 20; y++)
                if (hits(cx, y)) down++;
              for (let x = r.left - 20; x < r.right + 20; x++)
                if (hits(x, cy)) across++;
              return { down, across };
            }),
          );
        for (const r of reach) {
          expect(r.down, "stage hit area down").toBeGreaterThanOrEqual(44);
          expect(r.across, "stage hit area across").toBeGreaterThanOrEqual(44);
        }
        // Bare icon buttons (cream, an ink edge, no disc: owner, 28 Nov):
        // each icon in the middle of its 40 px box (the -3px nudge for an
        // icon beside a label pulled them 1.5px left), all one size.
        const centres = await page
          .locator(".fit-plays .ui-btn")
          .evaluateAll((els) =>
            els.map((b) => {
              const r = b.getBoundingClientRect(),
                s = b.querySelector("svg")!.getBoundingClientRect();
              return {
                dx: s.left + s.width / 2 - (r.left + r.width / 2),
                dy: s.top + s.height / 2 - (r.top + r.height / 2),
                // Its CSS size: the panel still grows in (scale .985).
                w: getComputedStyle(b.querySelector("svg")!).width,
                box: getComputedStyle(b).width,
                disc: getComputedStyle(b).backgroundColor,
                edge: getComputedStyle(b.querySelector("svg")!).filter,
              };
            }),
          );
        expect(centres.length).toBeGreaterThanOrEqual(2);
        for (const c of centres) {
          expect(Math.abs(c.dx), "icon centred across").toBeLessThan(0.5);
          expect(Math.abs(c.dy), "icon centred down").toBeLessThan(0.5);
          expect(c.w, "icon size").toBe("26px");
          expect(c.box, "one size for every stage button").toBe("40px");
          expect(c.disc, "no disc behind the icon").toBe("rgba(0, 0, 0, 0)");
          expect(c.edge, "the icon's ink edge").toContain("drop-shadow");
        }
      }
      if (!size.phone) {
        // Try something on, so Your look joins the column.
        await page
          .locator(".fit-room .ui-tile")
          .filter({ hasText: "Midnight" })
          .first()
          .click();
        await expect(
          page.locator(".fit-plays [data-fit-revert]"),
        ).toBeVisible();
        const lines = await page
          .locator(".fit-plays .ui-btn")
          .evaluateAll((els) =>
            els.map((e) => [
              Math.round(e.querySelector("svg")!.getBoundingClientRect().left),
              Math.round(e.querySelector("span")!.getBoundingClientRect().left),
            ]),
          );
        expect(lines.length).toBe(3);
        expect(new Set(lines.map((l) => l[0])).size, "icons").toBe(1);
        expect(new Set(lines.map((l) => l[1])).size, "labels").toBe(1);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Where the fighter stands on a phone's stage (owner, 29 Nov): in the
// middle, unless the right-hand rail has buttons beside its body (a
// Mythical's awakening stages), when it stands in the room left of the
// rail. Moved left with only Entrance and Victory in the corner above its
// head, it just looked off-centre. A Legendary, which has no stages, stands
// in the middle too (owner, 15 Dec: it stood left like a Mythical's).
for (const size of [
  { name: "667x375", width: 667, height: 375 },
  SIZES[2],
  SIZES[3],
])
  test(`the fighter stands in the stage's middle unless the rail is beside it at ${size.name}`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      // The fighter's centre against the stage's, in px (left is negative).
      const offset = async (look: "plain" | "legendary" | "mythical") => {
        const page = await context.newPage();
        // Voltkit wears the harness's Mythical (Storm Revenant), a Legendary
        // (Sky Pirates), or its own look.
        await shopServer(
          page,
          look === "mythical"
            ? {}
            : look === "legendary"
              ? {
                  looks: {
                    voltkit: { skin: "voltkit-sky-pirates", stage: 1 },
                  },
                }
              : { cleared: ["voltkit"] },
        );
        const errors = await openLobby(page);
        if (size.name.endsWith("island")) await setInsets(page, ISLAND);
        await page.click('.lobby-rail [data-lobby-action="shop"]');
        await expect(page.locator(".fit-live")).toBeVisible();
        // The stage picker is a Mythical's alone.
        await expect(page.locator(".fit-awaken .ui-btn")).toHaveCount(
          look === "mythical" ? 3 : 0,
        );
        await expect(page.locator(".fit-plays .ui-btn")).toHaveCount(2);
        await settle(page);
        const dx = await page.evaluate(() => {
          const stage = document
            .querySelector(".fit-stage")!
            .getBoundingClientRect();
          const host = document
            .querySelector(".fit-stage > .shop-live-stage")!
            .getBoundingClientRect();
          return host.left + host.width / 2 - (stage.left + stage.width / 2);
        });
        expect(errors).toEqual([]);
        await page.close();
        return dx;
      };
      expect(Math.abs(await offset("plain")), "in the middle").toBeLessThan(1);
      expect(
        Math.abs(await offset("legendary")),
        "a Legendary in the middle",
      ).toBeLessThan(1);
      // Half the rail (48 px) to the left.
      expect(await offset("mythical"), "left of the rail").toBeCloseTo(-24, 0);
    } finally {
      await context.close();
    }
  });

// A Shop opened again while the last one was still sliding away (a fast
// close-and-reopen; on CI's slow runner, frame-level-preview.spec.ts does
// it) got a new screen, and then the old one was parked for the next open
// anyway: two Shops in the page, one hidden, until the next close. A lookup
// for the room's pieces found both (frame-level-preview failed on main's CI,
// "resolved to 2 elements", 20 Nov 2026).
test("a Shop reopened while the last one is leaving is the only Shop left", async ({
  page,
}) => {
  await exposeAccount(page);
  await shopServer(page);
  const errors = await openLobby(page);
  await page.click('.lobby-rail [data-lobby-action="shop"]');
  await expect(page.locator(".fit-room")).toBeVisible();
  // Close and open again in the same moment: the first is still leaving.
  await page.evaluate(() => {
    document.querySelector<HTMLElement>(".fit-room .ui-close")!.click();
    void (window as any).__account.showShop();
  });
  await expect(page.locator(".fit-room:not([data-ui-leaving])")).toHaveCount(1);
  // Once the old one has left (its leave is well under a second), one Shop.
  await page.waitForTimeout(1500);
  await expect(page.locator(".ui-panel-host .fit-room")).toHaveCount(1);
  await expect(page.locator(".ui-panel-host[data-ui-parked]")).toHaveCount(0);
  // And closing that one parks it as before, for the next open.
  await page.locator(".fit-room .ui-close").click();
  await expect(page.locator(".ui-panel-host[data-ui-parked]")).toHaveCount(1);
  expect(errors).toEqual([]);
});

// The Skins order (owner's pick B, 25 Nov): a switch of two halves, ◆ Rarest
// and coin Cheapest, beside All / Owned / Not owned. It used to be one long
// button that filled a phone's row for two choices. Both halves are in
// sight, the lit one is the order shown; a phone shows the marks alone.
for (const size of [
  { name: "667x375", width: 667, height: 375, phone: true },
  SIZES[2],
  SIZES[3],
  SIZES[0],
])
  test(`the Skins order is a two-half switch that fits the row (${size.name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page);
      const errors = await openLobby(page);
      if ("island" in size && size.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="skins"]');
      const rarest = page.locator('.fit-sort [data-fit-sort="rarity"]');
      const cheapest = page.locator('.fit-sort [data-fit-sort="price"]');
      await expect(rarest).toHaveAttribute("aria-pressed", "true");
      await expect(cheapest).toHaveAttribute("aria-pressed", "false");
      await expect(rarest).toHaveAccessibleName("Rarest first");
      await expect(cheapest).toHaveAccessibleName("Cheapest first");
      // Measured where the screen settles: it opens with a slight zoom
      // (ui/hub-panel.ts, scale .985) and its parts arrive one by one, and
      // CI's slow renderer measured a 44 px half mid-way (43.34, 43.99 px).
      // Every finite animation is finished in the same step as the
      // measuring, so none can start in between.
      const look = async () => {
        await settle(page);
        return page.evaluate(() => {
          for (const a of document.getAnimations())
            if (a.effect?.getTiming().iterations !== Infinity) a.finish();
          const row = document
            .querySelector(".fit-filters")!
            .getBoundingClientRect();
          return [...document.querySelectorAll(".fit-sort > button")].map(
            (b) => {
              const r = b.getBoundingClientRect();
              // Shown words are measured as drawn (a Range): text can spill
              // out of a box that itself fits. A phone hides them (1 px box).
              const span = b.querySelector(".fit-sort-word")!;
              const shown = span.getBoundingClientRect().width > 1;
              const range = document.createRange();
              range.selectNodeContents(span);
              const w = range.getBoundingClientRect();
              return {
                inRow: r.left >= row.left - 0.5 && r.right <= row.right + 0.5,
                width: r.width,
                word: shown,
                wordInside:
                  !shown ||
                  (w.left >= r.left - 0.5 && w.right <= r.right + 0.5),
              };
            },
          );
        });
      };
      for (const half of await look()) {
        expect(half.inRow).toBe(true);
        expect(half.wordInside).toBe(true);
        // A phone: the marks alone, each half a finger wide; else the words.
        expect(half.word).toBe(!size.phone);
        if (size.phone) expect(half.width).toBeGreaterThanOrEqual(44);
      }
      await snap(page, info, `fitting-room-sort-rarest-${size.name}`);
      // One tap: Cheapest lights, the grid leads with a Common skin, and
      // focus stays on the half you pressed.
      await cheapest.click();
      await expect(cheapest).toHaveAttribute("aria-pressed", "true");
      await expect(rarest).toHaveAttribute("aria-pressed", "false");
      await expect(cheapest).toBeFocused();
      await expect(
        page.locator(".fit-grid > .ui-tile").first().locator(".ui-rarity"),
      ).toHaveText(/common/i);
      for (const half of await look()) expect(half.inRow).toBe(true);
      await snap(page, info, `fitting-room-sort-cheapest-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Today's "New in the Shop" follows the fighter you chose, not the one a
// tapped tile puts on the stage (owner, 26 Nov: tapping a Daily pick of
// another fighter changed the row's skins under the finger).
for (const size of [SIZES[2], SIZES[0]])
  test(`a Daily pick of another fighter leaves "New in the Shop" as it was (${size.name})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      // A day after the newest arrival, so the row has something to show
      // whatever today's date is.
      await page.clock.setFixedTime(SHOP_NEW_TIME);
      await shopServer(page);
      const errors = await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      const row = page.locator(".fit-new [data-ui-item]");
      await expect(row.first()).toBeVisible();
      const ids = () =>
        row.evaluateAll((els) =>
          els.map((e) => e.getAttribute("data-ui-item")),
        );
      const before = await ids();
      // Voltkit is the fighter you came with: the row offers Voltkit's skins.
      expect(before.some((id) => id!.startsWith("voltkit-"))).toBe(true);
      // A Daily pick of Mystowl's puts Mystowl on the stage...
      await page.click(
        '.fit-picks:not(.fit-new) [data-ui-item="mystowl-scholar"]',
      );
      await expect(page.locator(".fit-stage .shop-live-stage")).toHaveAttribute(
        "data-preview-champion",
        "mystowl",
      );
      // ...and the row stays as it was.
      expect(await ids()).toEqual(before);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The Shop on a phone held sideways (owner, 28 Nov: "the skin preview box
// is still cramped: make it a bit wider and line up the right-hand side").
// themes/poster/shop-stage.css.
for (const phone of [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393-island", width: 852, height: 393, island: true },
  { name: "932x430", width: 932, height: 430 },
])
  test(`the Shop on a phone: every tab on its row, a whole card row above the action bar at ${phone.name}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: phone.width, height: phone.height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      const errors = await openLobby(page);
      if (phone.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="skins"]');
      await expect(page.locator(".fit-grid .ui-tile").first()).toBeVisible();
      await settle(page);
      // Today, Skins, Mythic Hall, Collections and Pets: each wholly on
      // the tab row, none under Close or off its end (Collections was, at
      // 667 and with the island).
      const tabs = await page.evaluate(() => {
        const row = document
          .querySelector(".fit-head .ui-tabs")!
          .getBoundingClientRect();
        const close = document
          .querySelector(".fit-room [data-ui-close]")!
          .getBoundingClientRect();
        return [
          ...document.querySelectorAll('.fit-head .ui-tabs > [role="tab"]'),
        ].map((t) => {
          const b = t.getBoundingClientRect();
          return {
            name: t.textContent!.trim(),
            inRow: b.left >= row.left - 0.5 && b.right <= row.right + 0.5,
            clearOfClose: b.right <= close.left + 0.5,
          };
        });
      });
      expect(tabs.map((t) => t.name)).toHaveLength(5);
      for (const t of tabs) {
        expect(t.inRow, `${t.name} on the tab row`).toBe(true);
        expect(t.clearOfClose, `${t.name} clear of Close`).toBe(true);
      }
      // One edge: the Shop's tabs, the portraits, the filters and the
      // cards start on the same pixel (the tab row's content edge: its
      // padding is the chosen tab's slanted lean, kit.css); the stage is
      // wider than the 210 px it was wherever the screen has the width.
      const edges = await page.evaluate(() =>
        [
          ".fit-head .ui-tabs",
          ".fit-fighters",
          ".fit-filters",
          ".fit-grid",
        ].map((s) => {
          const e = document.querySelector(s)!;
          return Math.round(
            e.getBoundingClientRect().left +
              parseFloat(getComputedStyle(e).paddingLeft),
          );
        }),
      );
      expect(new Set(edges).size, `left edges ${edges}`).toBe(1);
      const stage = await box(page, ".fit-stage");
      expect(stage.width).toBeGreaterThanOrEqual(
        Math.min(290, Math.max(210, phone.width * 0.3)) - 1,
      );
      // Another fighter's skin chosen: the action bar comes up, and the
      // first row of cards still shows whole above it, name and price.
      await page.locator(".fit-fighters .fit-fighter").nth(1).click();
      await page.locator(".fit-grid .ui-tile").first().click();
      await expect(page.locator(".fit-room .ui-panel-foot")).toBeVisible();
      await settle(page);
      const tile = await box(page, ".fit-grid .ui-tile");
      const foot = await box(page, ".fit-room .ui-panel-foot");
      // With air between a price and the bar: at 932×430 the row's foot
      // sat on the bar's top edge (0 px), which read as touching.
      expect(
        foot.y - (tile.y + tile.height),
        "air between the first card row and the action bar",
      ).toBeGreaterThanOrEqual(6);
      // The chosen card's frame is around the card, not over its name.
      const frame = await page
        .locator(".fit-grid .ui-tile")
        .first()
        .evaluate((t) => getComputedStyle(t).boxShadow);
      expect(frame).not.toContain("inset");
      await snap(page, test.info(), `shop-phone-chosen-${phone.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Equip is the button to press: gold, not the green of "done".
test("the Wardrobe's Equip is gold", async ({ page }) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await openLobby(page);
  await openWardrobe(page);
  const equip = page.locator(".fit-room .ui-panel-foot .ui-btn.is-ok");
  await expect(equip).toBeVisible();
  expect(await equip.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe(
    "rgb(255, 214, 91)",
  );
});

// A frame shows whole on the stage: its ring and the ornament on top
// (owner, 3 Dec 2026: the Polar-Star Frame's star was
// cut off at its top, the host clipping what reached above the portrait).
for (const size of [
  { name: "667x375", width: 667, height: 375, phone: true },
  SIZES[3],
  SIZES[1],
])
  test(`a frame shows whole on the stage, its ornament too (${size.name})`, async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, {
        owned: ["borealis-frame", "crown-frame", "void-frame"],
        raids: {
          cosmetics: ["conqueror"],
          bosses: { grumblecrag: { clears: 16 } },
        },
      });
      await openLobby(page);
      if ("island" in size && size.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="wardrobe"]');
      await page.click('[data-fit-slot="frame"]');
      for (const id of [
        "borealis-frame",
        "crown-frame",
        "void-frame",
        "conqueror",
      ]) {
        const tile = page.locator(`.fit-body [data-ui-item="${id}"]`).first();
        await tile.scrollIntoViewIfNeeded();
        await tile.click();
        await expect(page.locator(".fit-frame-stage")).toHaveAttribute(
          "data-preview-item",
          id,
        );
        await settle(page);
        // Every part the frame draws, against the box that clips it.
        const parts = await page.evaluate(() => {
          const host = document
            .querySelector(".fit-frame-stage")!
            .getBoundingClientRect();
          const frame = document.querySelector(
            ".fit-frame-avatar .portrait-frame",
          )!;
          const b = frame.getBoundingClientRect();
          const pseudo = (which: "::before" | "::after") => {
            const cs = getComputedStyle(frame, which);
            if (cs.content === "none" || cs.display === "none") return null;
            const left = parseFloat(cs.left),
              top = parseFloat(cs.top);
            const width = parseFloat(cs.width),
              height = parseFloat(cs.height);
            return {
              x: b.x + left,
              y: b.y + top,
              right: b.x + left + width,
              bottom: b.y + top + height,
            };
          };
          return {
            host: {
              x: host.x,
              y: host.y,
              right: host.right,
              bottom: host.bottom,
            },
            ring: pseudo("::before"),
            ornament: pseudo("::after"),
            width: b.width,
          };
        });
        expect(parts.width, id).toBeGreaterThan(100);
        for (const [name, r] of [
          ["ring", parts.ring],
          ["ornament", parts.ornament],
        ] as const) {
          if (!r) continue;
          expect(r.y, `${id} ${name} top`).toBeGreaterThanOrEqual(
            parts.host.y - 0.5,
          );
          expect(r.bottom, `${id} ${name} bottom`).toBeLessThanOrEqual(
            parts.host.bottom + 0.5,
          );
          expect(r.x, `${id} ${name} left`).toBeGreaterThanOrEqual(
            parts.host.x - 0.5,
          );
          expect(r.right, `${id} ${name} right`).toBeLessThanOrEqual(
            parts.host.right + 0.5,
          );
        }
      }
    } finally {
      await context.close();
    }
  });

// The cart (owner, 3 Dec 2026): what you try on and don't own, with its
// bill, beside the stage that wears it all; Buy all buys each with the
// Shop's own call, then wears the look. Laid out at the review sizes.
for (const size of [
  { name: "667x375", width: 667, height: 375, phone: true },
  ...SIZES.slice(1),
])
  test(`the cart: try things on, see the bill, take one off, Buy all (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(180_000);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await shopServer(page, { balance: 9000 });
      const errors = await openLobby(page);
      if ("island" in size && size.island) await setInsets(page, ISLAND);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      // One item: Buy sells it, no cart button beside it.
      await page.click(".fit-deal");
      await expect(page.locator("[data-fit-cart]")).toHaveCount(0);
      // The Borealis chip tries its first piece on (the aura); then the frame.
      await page.click('[data-ui-section="collections"]');
      await page.click('[data-fit-collection="borealis"]');
      const frame = page
        .locator('.fit-body [data-ui-item="borealis-frame"]')
        .first();
      await frame.scrollIntoViewIfNeeded();
      await frame.click();
      const cart = page.locator("[data-fit-cart]");
      await expect(cart.locator(".fit-cart-count")).toHaveText("3");
      // The item's name reads in full beside the cart and Buy.
      const name = page.locator(".ui-panel-foot .fit-foot-text .ui-h");
      await expect(name).toHaveText("Polar-star frame", { ignoreCase: true });
      expect(
        await name.evaluate((el) => el.scrollWidth <= el.clientWidth + 0.5),
      ).toBe(true);
      expect((await box(page, "[data-fit-cart]")).height).toBeGreaterThan(35);
      await measured(page, size, "Shop with a cart");
      await snap(page, info, `fitting-room-cart-bar-${size.name}`);

      await cart.click();
      const rows = page.locator(".fit-cart-row");
      await expect(rows).toHaveCount(3);
      // The stage wears the whole outfit (not the frame alone).
      await expect(page.locator(".fit-stage .shop-live-stage")).not.toHaveClass(
        /is-frame/,
      );
      // The deal (1,360), the aura (2,700) and the frame (2,200).
      await expect(page.locator("[data-fit-buy-all]")).toContainText("6,260");
      await measured(page, size, "the cart");
      // Rows line up: the pictures in one column, the prices' right edges
      // on one line, Take off 44 px.
      const parts = await rows.evaluateAll((els) =>
        els.map((el) => ({
          art: el.querySelector(".fit-cart-art")!.getBoundingClientRect().x,
          price: el.querySelector(".fit-cart-price")!.getBoundingClientRect()
            .right,
          off: el.querySelector(".fit-cart-remove")!.getBoundingClientRect()
            .width,
        })),
      );
      for (const p of parts) {
        expect(Math.abs(p.art - parts[0].art)).toBeLessThan(0.5);
        expect(Math.abs(p.price - parts[0].price)).toBeLessThan(0.5);
        expect(p.off).toBeGreaterThanOrEqual(44);
      }
      await snap(page, info, `fitting-room-cart-${size.name}`);

      // Take the aura off: it leaves the cart and the fighter.
      await page.click('[data-fit-uncart="borealis-aura"]');
      await expect(rows).toHaveCount(2);
      expect(
        decodeURIComponent(
          (await page
            .locator(".fit-stage .shop-live-stage")
            .getAttribute("data-preview-look"))!,
        ),
      ).not.toContain("borealis-aura");
      await expect(page.locator("[data-fit-buy-all]")).toContainText("3,560");

      await page.click("[data-fit-buy-all]");
      await expect(page.locator(".ui-modal")).toBeVisible();
      await measured(page, size, "Buy all's confirmation");
      await snap(page, info, `fitting-room-cart-confirm-${size.name}`);
      await page.click("[data-ui-confirm-ok]");
      await expect(rows).toHaveCount(0);
      const sent = await calls(page);
      expect(sent.filter((c: any) => c[0] === "buy")).toEqual([
        ["buy", "cindrake-blue-flame", 1360],
        ["buy", "borealis-frame", 2200],
      ]);
      // Nothing worn until the popup's button is pressed: then the skin and
      // the frame, and nothing is bought again.
      expect(sent.filter((c: any) => c[0] !== "buy")).toEqual([]);
      await wearBought(page);
      const after = await calls(page);
      expect(after.slice(sent.length).map((c: any) => c[0])).toEqual([
        "equip",
        "look",
      ]);
      await expect(page.locator("[data-fit-cart]")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
