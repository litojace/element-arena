import { expect, test } from "@playwright/test";
import { hubMenu, openHub, skipTour, leaveRaids } from "./helpers";
import { expectNewInShop, pinShopClock } from "./shop-clock";
import { measure } from "./word-contrast";

// Poster's chrome is fixed (cream, ink, gold and red), and the Lobby's field,
// name plate and seats take the Lobby fighter's element colour (--fighter).
// Each word on the Lobby, the hub's screens and Settings must keep WCAG AA contrast
// (4.5:1, 3:1 for large text) against what is really drawn under it, in
// every element colour: the page is shot once with its words hidden, and
// each word's colour is compared with the middle of the pixels under it.
// So slabs drawn with pseudo-elements, gradients and art all count.
// Not covered yet: the battle, the result and the raid screens. Words
// whose own element or a parent is aria-hidden, and SVG text, are skipped:
// they are decoration or have a label. So are the words of a disabled
// control (the Wardrobe's Equip with nothing to save): WCAG sets no
// contrast for an inactive control (SC 1.4.3, "Incidental"), and its
// dimness is what says it can't be pressed yet.
// Words drawn in a 2 px ink outline (eight opaque ink drop-shadows, 1 px
// each way twice: the top bar's balance, themes/poster/lobby.css) are
// measured against the ink: an outline that wide is the letters' backdrop,
// as WCAG reads a halo (Understanding SC 1.4.3, "letter borders"), and
// this screenshot hides words without their filter.
const COLOURS: Record<string, string> = {
  electric: "#ffd84a",
  fire: "#ff7a45",
  water: "#4fb3ff",
  aura: "#7fe7ff",
  light: "#fff1a8",
  psychic: "#c47dff",
  earth: "#c8955a",
  shadow: "#8a6bff",
  nature: "#7fcf6a",
};

test("Poster: words keep AA contrast in every element colour", async ({
  page,
}) => {
  test.setTimeout(600_000);
  await page.setViewportSize({ width: 844, height: 390 });
  await skipTour(page);
  // The Shop's Today tab follows the Shop's clock ("New in the Shop"):
  // measure the same words whatever the date (issue #1200).
  await pinShopClock(page);
  // Wins with friends, one reward earned: its card is on Missions.
  await page.addInitScript(() => {
    (window as any).__party = {
      ...{ wonToday: false, days: 3, floor: 0, friends: 1 },
      bosses: ["grumblecrag"],
    };
  });
  await openHub(page);
  await page.evaluate(() => document.fonts.ready);
  const failures: string[] = [];
  const shots = process.env.CONTRAST_SHOTS;
  for (const [name, hex] of Object.entries(COLOURS)) {
    await page.evaluate(
      // Where the game writes the fighter's colour (ui-theme.ts,
      // FIGHTER_COLOUR_HOSTS); on the element itself, over the game's rule.
      (hex) => {
        for (const host of document.querySelectorAll<HTMLElement>(
          ".lobby-layer .lobby-name, .room-screen, #arena-overlay",
        ))
          host.style.setProperty("--fighter", hex);
      },
      hex,
    );
    failures.push(...(await measure(page, `${name} lobby`)));
    if (shots) await page.screenshot({ path: `${shots}/${name}-lobby.png` });
    for (const action of [
      "fighters",
      "shop",
      "wardrobe",
      "missions",
      "ranks",
      "friends",
      "raids",
    ]) {
      await hubMenu(page, action);
      const panel = page
        .locator(
          ".ui-panel-host:not([data-ui-parked]) > .ui-panel:not([data-ui-leaving])",
        )
        .last();
      await expect(panel).toBeVisible();
      if (action === "shop") await expectNewInShop(page);
      // What wins with friends give: names in their rarity's color.
      if (action === "missions") {
        const list = panel.locator("[data-party-rewards]");
        if ((await list.getAttribute("aria-expanded")) === "false")
          await list.click();
        await expect(panel.locator(".party-reward.is-done")).toHaveCount(1);
      }
      await page.waitForTimeout(500);
      failures.push(...(await measure(page, `${name} ${action}`)));
      if (shots)
        await page.screenshot({ path: `${shots}/${name}-${action}.png` });
      // Raids are a screen of their own: out by its Back (raid-masthead.ts).
      if (action === "raids") await leaveRaids(page);
      else await panel.locator(".ui-close").click();
      await expect(panel).toBeHidden();
    }
    await page.evaluate(() =>
      document.getElementById("home-settings")!.click(),
    );
    await expect(page.locator("#dialog .settings-screen")).toBeVisible();
    await page.waitForTimeout(400);
    failures.push(...(await measure(page, `${name} settings`)));
    if (shots) await page.screenshot({ path: `${shots}/${name}-settings.png` });
    await page.keyboard.press("Escape");
    await expect(page.locator("#dialog .settings-screen")).toBeHidden();
  }
  console.log(failures.join("\n"));
  expect(failures).toEqual([]);
});
