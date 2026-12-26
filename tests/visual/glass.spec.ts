import { expect, test } from "@playwright/test";
import { box, hubMenu, openLobby, snap, leaveRaids } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

// What stayed of the glass look's checks once the look the game had before
// was removed (29 Nov 2026): one knob scales every text size, and on a
// phone the toast stays off an open panel, a split panel's tabs share the
// "‹ Back" row, and the hub's screens scroll less. Poster's own surfaces:
// poster.spec.ts and the poster-* specs.
const PHONE = { width: 852, height: 393 };

test.describe("the hub on a phone", () => {
  test("one knob scales every text size", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await hubMenu(page, "missions");
    // A token size (the panel title), a px size from style.css (the
    // scene switch) and one from lobby.css (the rail's labels are hidden on
    // phones, so the player card's name).
    const probes = [
      ".missions-sheet .ui-title",
      "#hub-scenes button",
      "#account-profile",
    ];
    const sizes = () =>
      page.evaluate(
        (sel) =>
          sel.map((s) =>
            parseFloat(getComputedStyle(document.querySelector(s)!).fontSize),
          ),
        probes,
      );
    const before = await sizes();
    await page.evaluate(() =>
      document.documentElement.style.setProperty("--text-scale", "1.5"),
    );
    const after = await sizes();
    for (let i = 0; i < probes.length; i++)
      expect(after[i], probes[i]).toBeCloseTo(before[i] * 1.5, 0);
  });

  test("the toast stays off an open panel on a phone", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "missions");
    await expect(page.locator(".missions-sheet")).toBeVisible();
    await page.evaluate(() => {
      const t = document.getElementById("toast")!;
      t.textContent = "Pip wants to be friends. Open Friends to answer.";
      t.classList.add("show");
      t.getAnimations().forEach((a) => a.finish());
    });
    await page.waitForTimeout(400);
    const t = await box(page, "#toast");
    const panel = await box(page, ".missions-sheet");
    expect(
      t.y + t.height,
      "the toast ends above the panel",
    ).toBeLessThanOrEqual(panel.y);
    expect(t.y).toBeGreaterThanOrEqual(0);
    await snap(page, info, "glass-toast-panel");
  });

  test("phone: a split panel's tabs share the Back row", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "raids");
    await page.click('[data-raid-card="grumblecrag"]');
    // The raid screen (screens/raid-masthead.ts): Back, the boss's name
    // and the tabs on the masthead's one row, as PLAY's Solo | Party.
    await expect(page.locator("[data-raid-back]")).toBeVisible();
    const back = await box(page, "[data-raid-back]");
    const tabs = await box(page, ".rh-room .rs-switch > .ui-tabs");
    const body = await box(page, ".rh-room .rh-body");
    expect(tabs.x).toBeGreaterThanOrEqual(back.x + back.width);
    expect(tabs.y).toBeLessThan(back.y + back.height);
    expect(back.y).toBeLessThan(tabs.y + tabs.height);
    // The last tab ends inside the safe area.
    const last = await page
      .locator(".rh-room .ui-tabs > button")
      .last()
      .boundingBox();
    expect(last!.x + last!.width).toBeLessThanOrEqual(
      PHONE.width - ISLAND.right,
    );
    // And the list starts under that one row.
    expect(body.y).toBeGreaterThanOrEqual(tabs.y + tabs.height - 1);
    expect(body.y - back.y).toBeLessThan(70);
    // Every tab still works.
    await page.click('[data-ui-raid-tab="attacks"]');
    await expect(page.locator('.rh-body[data-tab="attacks"]')).toBeVisible();
    await snap(page, info, "glass-raid-tabs");

    // The fighter page puts its tabs beside Back too.
    await leaveRaids(page);
    await hubMenu(page, "fighters");
    await page.click("[data-roster-details]");
    const rback = await box(page, "[data-roster-back]");
    const rtabs = await box(page, ".roster-room .ui-split-main > .ui-tabs");
    expect(rtabs.x).toBeGreaterThanOrEqual(rback.x + rback.width);
    expect(rtabs.y).toBeLessThan(rback.y + rback.height);
  });
});

// Shorter screens on a phone held sideways (the 16 Nov 2026 phone pass).
test.describe("phone: less scrolling", () => {
  test("the Shop folds its empty action bar and shows three tiles a row", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "shop");
    await expect(page.locator(".fit-room")).toBeVisible();
    // Nothing picked: no bar, the list takes the room.
    await expect(page.locator(".fit-room .ui-panel-foot")).toBeHidden();
    await page.click('[data-ui-section="skins"]');
    const cols = await page
      .locator(".fit-grid")
      .first()
      .evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
      );
    // Poster's tiles are larger: three a row (four in the look underneath).
    expect(cols).toBe(3);
    // A pick brings the bar back, Buy in it.
    await page.click('[data-ui-section="today"]');
    await page.click(".fit-deal");
    await expect(page.locator(".fit-room .ui-panel-foot")).toBeVisible();
    await expect(page.locator("[data-fit-buy]")).toBeVisible();
    await snap(page, info, "phone-shop-today");
  });

  test("a 667 px phone keeps three tiles a row", async ({ page }) => {
    await page.setViewportSize({ width: 667, height: 375 });
    await openLobby(page);
    await hubMenu(page, "shop");
    await page.click('[data-ui-section="skins"]');
    const cols = await page
      .locator(".fit-grid")
      .first()
      .evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns.split(" ").length,
      );
    expect(cols).toBe(3);
  });

  test("Mythic Hall picks one fighter and shows its three stages", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "shop");
    await page.click('[data-ui-section="mythic"]');
    const body = page.locator('[data-fit-region=body][data-section="mythic"]');
    await expect(body.locator(".fit-fighters")).toBeVisible();
    // The chosen fighter's Mythicals (its Void Knight and its Goldmend),
    // each with Stage I, II and III.
    const cards = body.locator(".fit-mythic-one .ui-tile");
    await expect(cards).toHaveCount(2);
    const stages = [/^Stage I(?!I)/, /^Stage II(?!I)/, /^Stage III/];
    await expect(body.locator(".fit-mythic-stages li")).toHaveText([
      ...stages,
      ...stages,
    ]);
    // The whole hall fits in about a screen and a half for one Mythical;
    // each more Mythical card (the fighter's cards stacked, #1273) adds
    // about two-thirds of a screen: 2.5 for two (lead's review, 14 Dec).
    const m = await page
      .locator(".fit-body")
      .evaluate((el) => el.scrollHeight / el.clientHeight);
    expect(m).toBeLessThan(1.8 + 0.7 * ((await cards.count()) - 1));
    await snap(page, info, "phone-mythic-pick");
    // Another fighter: its own Mythicals, which try on as before.
    await body.locator("[data-fit-fighter=cindrake]").click();
    const tiles = body.locator(".fit-mythic-one .ui-tile");
    await expect(tiles).toHaveCount(2);
    expect(
      await tiles.evaluateAll((els) =>
        els.map((el) => el.getAttribute("data-ui-item")),
      ),
    ).toEqual(["cindrake-sunforged", "cindrake-goldmend"]);
    await tiles.first().click();
    await expect(page.locator(".fit-room .ui-panel-foot")).toBeVisible();
    // Desktop keeps the grid of all of them.
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(body.locator(".fit-mythic-one")).toHaveCount(0);
    await expect(body.locator(".fit-grid > .ui-tile")).not.toHaveCount(0);
  });

  test("the raid Guide's chapters share one row", async ({ page }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "raids");
    await page.click('[data-raid-card="grumblecrag"]');
    await page.click('[data-ui-raid-tab="guide"]');
    const tops = await page
      .locator(".rh-chapters > li")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().top));
    expect(tops).toHaveLength(3);
    expect(new Set(tops).size).toBe(1);
    await snap(page, info, "phone-raid-guide");
  });

  test("raid Rewards: looks two a row, then titles three a row", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    // Raid progress, so the tab lists every reward (the harness has none).
    await page.addInitScript(() => {
      const raids = {
        clears: 4,
        highestPeril: 2,
        bosses: { grumblecrag: { clears: 3, highestPeril: 2 } },
        titles: [],
        cosmetics: [],
        earned: [],
        loadout: {},
      };
      let cur = window.fetch;
      const wrap =
        (inner: typeof fetch): typeof fetch =>
        async (input, init) => {
          const url = new URL(
            typeof input === "string"
              ? input
              : input instanceof URL
                ? input.href
                : input.url,
            location.href,
          );
          return url.pathname === "/api/raids"
            ? Response.json(raids)
            : inner(input, init);
        };
      cur = wrap(cur);
      Object.defineProperty(window, "fetch", {
        configurable: true,
        get: () => cur,
        set: (v) => {
          cur = wrap(v);
        },
      });
    });
    await openLobby(page);
    await setInsets(page, ISLAND);
    await hubMenu(page, "raids");
    await page.click('[data-raid-card="grumblecrag"]');
    await page.click('[data-ui-raid-tab="rewards"]');
    const cards = page.locator(".rh-rewards.is-all > .rh-reward");
    await expect(cards).not.toHaveCount(0);
    const kinds = await cards.evaluateAll((els) =>
      els.map((e) => (e as HTMLElement).dataset.rewardKind),
    );
    // Every look before the first title.
    expect(kinds.indexOf("title")).toBe(kinds.lastIndexOf("look") + 1);
    const perRow = (kind: string) =>
      page
        .locator(`.rh-rewards.is-all > .rh-reward[data-reward-kind="${kind}"]`)
        .evaluateAll((els) => {
          const tops = els.map((e) =>
            Math.round(e.getBoundingClientRect().top),
          );
          return tops.filter((t) => t === tops[0]).length;
        });
    expect(await perRow("look")).toBe(2);
    expect(await perRow("title")).toBe(3);
    const m = await page
      .locator(".rh-body")
      .evaluate((el) => el.scrollHeight / el.clientHeight);
    expect(m).toBeLessThan(2.1);
    await snap(page, info, "phone-raid-rewards");
  });

  test("the player card is four tabs on a phone, each without scrolling", async ({
    page,
  }, info) => {
    await page.setViewportSize(PHONE);
    await openLobby(page);
    await setInsets(page, ISLAND);
    await page.click("#account-profile");
    const panel = page.locator(".profile-panel");
    // The tabs share the head with the name, Share card and Close.
    const head = await box(page, ".profile-panel .ui-panel-head");
    const tabs = await box(page, ".profile-panel .ui-panel-head .ui-tabs");
    expect(tabs.y).toBeGreaterThanOrEqual(head.y);
    expect(tabs.y + tabs.height).toBeLessThanOrEqual(head.y + head.height + 1);
    for (const [t, shows] of [
      ["overview", ".pf-tile"],
      ["titles", ".pf-title-chip"],
      ["mastery", ".ms-tile"],
      ["trophies", ".pf-trophy"],
    ]) {
      await panel.locator(`[data-ui-profile-tab="${t}"]`).click();
      await expect(
        panel.locator(`[data-ui-profile-tab="${t}"]`),
      ).toHaveAttribute("aria-selected", "true");
      await expect(panel.locator(shows).first()).toBeVisible();
      const m = await panel
        .locator("[data-profile-main]")
        .evaluate((el) => el.scrollHeight / el.clientHeight);
      // Overview holds the name and account rows: a little over a screen.
      // Mastery shows its goals and two of the three rows of fighters.
      const most: Record<string, number> = { overview: 1.4, mastery: 1.5 };
      expect(m, t).toBeLessThan(most[t] ?? 1.05);
    }
    await snap(page, info, "phone-profile-trophies");
    // A desktop has the same tabs (no long column holding everything).
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(panel.locator("[data-ui-profile-tab]")).toHaveCount(6);
    await expect(panel.locator(".pf-trophy")).toHaveCount(7);
    await panel.locator('[data-ui-profile-tab="mastery"]').click();
    await expect(panel.locator(".ms-tile")).toHaveCount(18);
  });
});
