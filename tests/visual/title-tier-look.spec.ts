import { expect, test, type Page } from "@playwright/test";
import {
  createRoom,
  openHub,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
  skipTour,
  snap,
} from "./helpers";
import { titleTier } from "../../packages/shared/src/title-tier";

// A title wears its tier's lettering wherever a player's name and title
// show (title-tag.ts): the Profile, as over heads in the Plaza
// (plaza-titles.spec.ts). No plate or frame anywhere. The Lobby's corner
// card shows no title (owner, 4 Dec): the name has its room.
const TITLES: [string, string][] = [
  ["First Victory", "#9ee6a8"],
  ["Cragbreaker", "#e5bc73"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Lone Mountain", "#c9a46a"],
  ["Stormbreaker of the Spire", "#8edfff"],
];
const owned = TITLES.map(([name, color], i) => ({
  id: `00000000-0000-4000-8000-00000000000${i}`,
  name,
  description: "",
  color,
  active: true,
  createdAt: null,
}));
const wear = (page: Page, [title, titleColor]: [string, string]) =>
  page.addInitScript(
    (patch) => {
      (window as any).__accountPatch = patch;
    },
    { title, titleColor, ownedTitles: owned },
  );
/** Only Legendary and Mythical stand between two icons (and Limited ones). */
const iconsOf = (tier: string) =>
  tier === "legendary" || tier === "mythic" ? 2 : 0;
/** What a title tag is: its tier, its icons, whether anything in it moves,
 *  and whether a plate is painted behind it. */
const tag = (page: Page, selector: string) =>
  page.locator(selector).evaluate((el) => {
    const text = el.querySelector(":scope > span")!,
      style = getComputedStyle(el);
    return {
      tier: (el as HTMLElement).dataset.tier,
      icons: el.querySelectorAll(":scope > .title-badge").length,
      moving: getComputedStyle(text).animationName !== "none",
      plate:
        style.backgroundImage !== "none" ||
        !/rgba\(0, 0, 0, 0\)|transparent/.test(style.backgroundColor),
      title: text.textContent!.replace("\n", " "),
    };
  });

for (const title of TITLES) {
  const tier = titleTier(title[0]);
  test(`the Profile shows a ${tier} title in its lettering, the corner none`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await wear(page, title);
    const errors = await openLobby(page);
    await expect(page.locator("#account-profile .title-tag")).toHaveCount(0);
    // The Profile's card: the tier's lettering; Epic and up may move (a
    // few times, as the card opens).
    await page.click("#account-profile");
    const card = await tag(page, ".pf-card-title .title-tag");
    expect(card).toMatchObject({
      tier,
      icons: iconsOf(tier),
      plate: false,
      title: title[0],
    });
    expect(card.moving).toBe(tier !== "common" && tier !== "rare");
    // The title picker: every owned title in its own tier, none moving.
    await page.locator('[data-ui-profile-tab="titles"]').click();
    const chips = page.locator(".pf-title-chip .title-tag");
    await expect(chips).toHaveCount(TITLES.length);
    const picker = await chips.evaluateAll((els) =>
      els.map((el) => ({
        tier: (el as HTMLElement).dataset.tier,
        title: el.querySelector(":scope > span")!.textContent,
        moving:
          getComputedStyle(el.querySelector(":scope > span")!).animationName !==
          "none",
        // The chip shows the whole title: nothing cut to "…".
        cut: el.scrollWidth > el.clientWidth + 1,
      })),
    );
    expect(picker.map((p) => [p.title, p.tier])).toEqual(
      expect.arrayContaining(TITLES.map(([t]) => [t, titleTier(t)])),
    );
    expect(picker.filter((p) => p.moving || p.cut)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("Reduce motion holds the Profile's title still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 844, height: 390 });
  await wear(page, TITLES[4]);
  const errors = await openLobby(page);
  await page.click("#account-profile");
  const card = await tag(page, ".pf-card-title .title-tag");
  expect(card).toMatchObject({ tier: "mythic", moving: false });
  expect(errors).toEqual([]);
});

// A title an administrator made has the tier they chose for it (migration
// 20261128060000; the game reads the tiers from /api/title-tiers when a
// player signs in); without one it is Common.
test("an admin-made title wears the tier its administrator chose", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await page.addInitScript(() => {
    const w = window as any;
    const title = (n: number, name: string) => ({
      id: `00000000-0000-4000-8000-00000000001${n}`,
      name,
      description: "",
      color: "#ffd65b",
      active: true,
      createdAt: null,
    });
    w.__accountPatch = {
      title: "Friend of the Owner",
      titleColor: "#ffd65b",
      ownedTitles: [title(1, "Friend of the Owner"), title(2, "Helper")],
    };
    // "Cragbreaker" is the game's own: its rule (Rare) stands.
    w.__titleTiers = {
      "Friend of the Owner": "legendary",
      Cragbreaker: "mythic",
    };
  });
  const errors = await openLobby(page);
  await page.click("#account-profile");
  await expect(
    page.locator('.pf-card-title .title-tag[data-tier="legendary"]'),
  ).toHaveCount(1);
  expect(await tag(page, ".pf-card-title .title-tag")).toMatchObject({
    tier: "legendary",
    icons: 2,
    plate: false,
    title: "Friend of the Owner",
  });
  await page.locator('[data-ui-profile-tab="titles"]').click();
  const chips = page.locator(".pf-title-chip .title-tag");
  await expect(chips).toHaveCount(2);
  expect(
    await chips.evaluateAll((els) =>
      els.map((el) => [
        el.querySelector(":scope > span")!.textContent,
        (el as HTMLElement).dataset.tier,
      ]),
    ),
  ).toEqual(
    expect.arrayContaining([
      ["Friend of the Owner", "legendary"],
      ["Helper", "common"],
    ]),
  );
  expect(errors).toEqual([]);
});

// The corner's card shows no title (owner, 4 Dec: the Profile and the
// Plaza show it): the name and the level on the top row, the bar under
// them, the two rows spread evenly over the card. A long name ends in "…".
for (const viewport of [
  { width: 667, height: 375 },
  { width: 844, height: 390 },
  { width: 1440, height: 900 },
])
  test(`the corner card is the name, the level and the bar, no title, at ${viewport.width}x${viewport.height}`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(
      (patch) => {
        (window as any).__accountPatch = patch;
      },
      {
        title: TITLES[4][0],
        titleColor: TITLES[4][1],
        ownedTitles: owned,
        displayName: "Nguyễn Hồng Ân",
      },
    );
    const errors = await openLobby(page);
    const card = page.locator("#account-profile");
    await expect(card.locator(".account-name")).toBeVisible();
    await expect(card).not.toContainText("Stormbreaker");
    await expect(card.locator(".nav-title, .title-tag")).toHaveCount(0);
    const rows = await page.evaluate(() => {
      const el = (s: string) => document.querySelector(s)!;
      const r = (s: string) => el(s).getBoundingClientRect();
      const card = r("#account-profile"),
        name = r("#account-profile .account-name"),
        level = r("#account-profile .nav-level"),
        xp = r("#account-profile .nav-xp");
      // The name's capitals stand about 0.72 of its size tall on the middle
      // of its line, which starts under the room kept over them for
      // Vietnamese marks (the name's padding-top).
      const style = getComputedStyle(el("#account-profile .account-name")),
        size = parseFloat(style.fontSize),
        mid = (name.top + parseFloat(style.paddingTop) + name.bottom) / 2,
        capTop = mid - 0.36 * size;
      return {
        apart: name.right <= level.left + 1,
        below: name.bottom <= xp.top && level.bottom <= xp.top + 3,
        level: Math.abs((level.top + level.bottom) / 2 - mid),
        inside: xp.left >= card.left && xp.right <= card.right + 0.5,
        over: Math.round(capTop - card.top),
        under: Math.round(card.bottom - xp.bottom),
      };
    });
    expect(rows.apart, "the name stops before the level").toBe(true);
    expect(rows.below, "the bar under the name and the level").toBe(true);
    expect(rows.level, "the level on the name's line").toBeLessThanOrEqual(2);
    expect(rows.inside, "the bar inside the card").toBe(true);
    expect(
      Math.abs(rows.over - rows.under),
      `even: ${rows.over} over the name, ${rows.under} under the bar`,
    ).toBeLessThanOrEqual(5);
    expect(errors).toEqual([]);
  });

// Over a fighter in battle (player-nameplate.ts) a title wears the same
// tier look (title-tag.ts), with its dark edge for the court; it was
// a separate glow picked from the title's words until 5 Dec.
for (const [mine, theirs] of [
  [TITLES[3], TITLES[4]],
  [TITLES[2], TITLES[1]],
] as const)
  test(`battle nameplates show ${titleTier(mine[0])} and ${titleTier(theirs[0])} titles in their tier's look`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      const errors = await openHub(page);
      await page.evaluate(() =>
        (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(
        ([a, b]) => {
          const w = window as any;
          for (const p of w.__snap.players)
            [p.title, p.titleColor] = p.id === "me" ? a : b;
          w.__push();
        },
        [mine, theirs],
      );
      for (const [title, color] of [mine, theirs]) {
        const tier = titleTier(title);
        const el = page.locator(
          `.battle-nameplate .player-title .title-tag[data-tier="${tier}"]`,
        );
        await expect(el).toHaveCount(1);
        const look = await el.evaluate((n) => {
          const words = n.querySelector(":scope > span")!;
          return {
            scene: n.classList.contains("is-scene"),
            icons: n.querySelectorAll(":scope > .title-badge").length,
            edge: (n as HTMLElement).dataset.words,
            words: words.textContent,
            painted: getComputedStyle(words).backgroundImage !== "none",
            colour: (n as HTMLElement).style.getPropertyValue("--title"),
          };
        });
        expect(look).toEqual({
          scene: true,
          icons: iconsOf(tier),
          edge: title,
          words: title,
          painted: tier !== "common",
          colour: color,
        });
      }
      await snap(page, info, "battle-titles");
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
