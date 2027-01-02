import { expect, test, type Page } from "@playwright/test";
import {
  openLobby,
  openPlayModes,
  openPvpRanks,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { centred, rowsEven, settled, spills } from "./ui-checks";
import { ISLAND, layoutProblems, setInsets } from "./ui-measure";

// The rank road (docs/rank-road.md): Ranks opens on the road (seven tiers
// of three steps, each tier's reward, yours lit). Your rank's badge is
// on your player card, its words on PLAY's Quick Match. Looked at on the
// small phones first, box by box.
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1440x900", width: 1440, height: 900, phone: false },
];
type Size = (typeof SIZES)[number];
const TEMPEST = {
  rating: 1218,
  matches: 62,
  peak: 1340,
  rank: "Tempest III",
  placementLeft: 0,
  next: { name: "Tempest II", at: 1250 },
  shield: true,
  // Season rewards (migration 20261202110000): Tempest this month, and the
  // badges of two months before.
  seasonBest: 4,
  seasons: [
    { season: "2026-11", tier: 4 },
    { season: "2026-10", tier: 3 },
  ],
};
/** Total XP at the start of a level (packages/shared/src/journey.ts). */
const XP = { 1: 0, 6: 750 } as const;
async function player(
  page: Page,
  o: { rating?: object; level?: keyof typeof XP; titles?: string[] } = {},
) {
  await skipTour(page);
  await page.addInitScript(
    ({ rating, xp, titles, me }) => {
      const w = window as any;
      w.__progress = {
        matches: 62,
        wins: 36,
        fighters: { voltkit: { matches: 31, wins: 20 } },
        achievements: [],
        season: { id: "2026-11", matches: 0, wins: 0 },
        rating,
      };
      w.__board = {
        season: "2026-11",
        rows: [],
        unranked: [],
        me: { rank: 23, wins: 36, matches: 62 },
        rating,
      };
      w.__accountPatch = {
        title: null,
        titleColor: null,
        ownedTitles: titles.map((name: string, i: number) => ({
          id: `22222222-2222-4222-8222-22222222223${i}`,
          name,
          description: "",
          color: "#ffffff",
          active: true,
        })),
      };
      if (xp !== null)
        w.__economyPatch = {
          journey: {
            xp,
            recent: [],
            season: {
              id: "2026-11",
              xp: 0,
              week: "2026-W48",
              goals: {},
              completed: [],
            },
            unlocked: [],
          },
        };
      try {
        // No "Unlocked" dialog over the Lobby.
        localStorage.setItem(`arena-unlocks:${me}`, "99");
      } catch {
        /* No storage. */
      }
    },
    {
      rating: o.rating ?? TEMPEST,
      xp: o.level ? XP[o.level] : null,
      titles: o.titles ?? [],
      me: ME,
    },
  );
}
const page0 = async (
  browser: import("@playwright/test").Browser,
  size: Size,
) => {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  return { context, page: await context.newPage() };
};
type Box = { left: number; right: number; top: number; bottom: number };
const box = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((e): Box => {
      const r = e.getBoundingClientRect();
      return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    });

/** A wide screen's road: rows of one height, each column on one line. */
async function rowsInColumns(page: Page) {
  // Rows: one height, one left edge; each column on one line.
  const rows = await rowsEven(page, ".rk-tier");
  expect(rows.lefts, "rows' left edges").toHaveLength(1);
  expect(rows.heights, "rows' heights").toHaveLength(1);
  const cols = await page.evaluate(() => {
    const edges = (sel: string, side: "left" | "right") =>
      new Set(
        Array.from(document.querySelectorAll(sel))
          .filter((e) => (e as HTMLElement).offsetParent)
          .map((e) => Math.round(e.getBoundingClientRect()[side])),
      ).size;
    const mid = (e: Element) => {
      const r = e.getBoundingClientRect();
      return Math.round((r.left + r.right) / 2);
    };
    const right = (sel: string) =>
      Math.round(document.querySelector(sel)!.getBoundingClientRect().right);
    const rail = Array.from(document.querySelectorAll(".rk-tier")).map((li) =>
      Math.round(
        parseFloat(getComputedStyle(li, "::before").left) +
          parseFloat(getComputedStyle(li, "::before").width) / 2 +
          li.getBoundingClientRect().left,
      ),
    );
    return {
      gems: new Set(Array.from(document.querySelectorAll(".rk-gem")).map(mid))
        .size,
      gemOnRail: Math.abs(mid(document.querySelector(".rk-gem")!) - rail[0]),
      names: edges(".rk-tier-name", "left"),
      from: edges(".rk-tier > .rk-from", "right"),
      stepsLeft: edges(".rk-steps", "left"),
      stepsRight: edges(".rk-steps", "right"),
      reward: edges(".rk-reward", "right"),
      coins: edges(".rk-reward .ui-price", "right"),
      ticks: edges(".rk-got", "left"),
      headReward: right(".rk-head-reward"),
      rowReward: right(".rk-reward"),
    };
  });
  expect(cols).toMatchObject({
    gems: 1,
    names: 1,
    stepsLeft: 1,
    stepsRight: 1,
    reward: 1,
    coins: 1,
    ticks: 1,
  });
  expect(cols.from).toBe(0);
  expect(cols.gemOnRail, "gems sit on the rail").toBeLessThanOrEqual(1);
  expect(cols.headReward).toBe(cols.rowReward);
  // A name (with its You tag) keeps clear of the column after it.
  const name = await box(page, ".rk-tier.is-cur .ui-tag");
  const after = await box(page, ".rk-tier.is-cur > .rk-steps");
  expect(name.right).toBeLessThanOrEqual(after.left);
}
/**
 * A phone's road: seven tiles side by side, Sprout on the left, every one in
 * sight and wide enough to tap, each thing in them on one line across.
 */
async function tilesEven(page: Page) {
  const road = await page.evaluate(() => {
    const boxes = (sel: string) =>
      Array.from(document.querySelectorAll(sel)).map((e) =>
        e.getBoundingClientRect(),
      );
    const list = boxes(".rk-road-list")[0];
    const tiles = boxes(".rk-tier"),
      gems = boxes(".rk-gem");
    const levels = (all: DOMRect[]) =>
      new Set(all.map((r) => Math.round(r.top + r.height / 2))).size;
    // A tile's things, each inside its own tile.
    const out = Array.from(document.querySelectorAll(".rk-tier")).flatMap(
      (tile) => {
        const t = tile.getBoundingClientRect();
        return Array.from(
          tile.querySelectorAll(
            ".rk-gem, .rk-got, b, .ui-tag, .rk-from, .rk-steps, .rk-reward, .rk-reward-title",
          ),
        )
          .map((e) => ({ e, r: e.getBoundingClientRect() }))
          .filter(
            ({ r }) =>
              r.width > 0 &&
              (r.left < t.left - 0.5 ||
                r.right > t.right + 0.5 ||
                r.top < t.top - 0.5 ||
                r.bottom > t.bottom + 0.5),
          )
          .map(({ e }) => `${tile.textContent}: ${e.className || e.tagName}`);
      },
    );
    return {
      // (The markup runs from Legend down, so the last one stands first.)
      leftToRight: tiles.every((r, i) => !i || r.left < tiles[i - 1].left),
      inSight: tiles.every(
        (r) => r.left >= list.left - 0.5 && r.right <= list.right + 0.5,
      ),
      narrowest: Math.min(...tiles.map((r) => r.width)),
      shortest: Math.min(...tiles.map((r) => r.height)),
      gemOffMiddle: Math.max(
        ...gems.map((r, i) =>
          Math.abs(r.left + r.width / 2 - (tiles[i].left + tiles[i].width / 2)),
        ),
      ),
      levels: {
        gems: levels(gems),
        names: levels(boxes(".rk-tier-name > b")),
        from: levels(boxes(".rk-tier > .rk-from")),
        steps: levels(boxes(".rk-steps")),
        rewards: levels(boxes(".rk-reward")),
      },
      out,
    };
  });
  expect(road).toMatchObject({
    leftToRight: true,
    inSight: true,
    levels: { gems: 1, names: 1, from: 1, steps: 1, rewards: 1 },
    out: [],
  });
  expect(road.narrowest, "a tile's width").toBeGreaterThanOrEqual(44);
  expect(road.shortest, "a tile's height").toBeGreaterThanOrEqual(44);
  expect(road.gemOffMiddle).toBeLessThanOrEqual(1);
}

for (const size of SIZES)
  test(`the road: seven tiers, their rewards and where you stand at ${size.name}`, async ({
    browser,
  }, info) => {
    test.setTimeout(120_000);
    const { context, page } = await page0(browser, size);
    try {
      // Tempest III with a shield; Prism reached once before (its title).
      await player(page, {
        titles: ["Sprout", "Spark", "Flare", "Tempest", "Prism", "Pupil"],
      });
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await openPvpRanks(page);
      const panel = page.locator(".ranks-panel");
      await expect(panel).toBeVisible();
      await expect(panel.locator('[data-ui-scope="road"]')).toHaveAttribute(
        "aria-pressed",
        "true",
      );
      // Highest first; yours lit, with your step.
      await expect(panel.locator(".rk-tier-name > b")).toHaveText([
        "Legend",
        "Nova",
        "Prism",
        "Tempest",
        "Flare",
        "Spark",
        "Sprout",
      ]);
      const mine = panel.locator(".rk-tier.is-cur");
      await expect(mine).toHaveCount(1);
      await expect(mine.locator(".rk-tier-name > b")).toHaveText("Tempest");
      await expect(mine.locator(".ui-tag")).toHaveText("You");
      await expect(mine.locator(".rk-steps > i.is-you > b")).toHaveText("III");
      // A wide screen writes each step's rating in it; a phone has the
      // tier's first rating on its own line instead.
      const stepRating = mine.locator(".rk-steps > i.is-you > small");
      if (size.phone) {
        await expect(stepRating).toBeHidden();
        await expect(mine.locator("> .rk-from")).toHaveText("1,210");
      } else {
        await expect(stepRating).toHaveText("1,210");
        await expect(mine.locator("> .rk-from")).toBeHidden();
      }
      await expect(mine.locator(".rk-steps > i.is-on")).toHaveCount(1);
      // Every step under you is lit; none above.
      await expect(panel.locator(".rk-steps > i.is-on")).toHaveCount(1 + 9);
      // Earned: your tier and those under it, and Prism from its title.
      await expect(
        panel.locator(".rk-tier.is-earned .rk-tier-name > b"),
      ).toHaveText(["Prism", "Tempest", "Flare", "Spark", "Sprout"]);
      await expect(panel.locator('.rk-got[aria-label="Earned"]')).toHaveCount(
        5,
      );
      // Each tier's coins; the first gives its title alone.
      await expect(panel.locator(".rk-reward .ui-price")).toHaveText([
        /^1,000/,
        /^600/,
        /^400/,
        /^250/,
        /^150/,
        /^100/,
      ]);
      await expect(
        panel.locator(".rk-tier").last().locator(".rk-reward-title"),
      ).toBeVisible();
      // Your card: the rank, the way to the next, the shield in hand.
      await expect(panel.locator(".rk-rank")).toHaveText("Tempest III");
      await expect(panel.locator(".rk-line")).toHaveText(
        "32 more for Tempest II · best 1,340",
      );
      // The shield in hand; a wide card also says what it does.
      await expect(panel.locator(".rk-shield")).toContainText("Shield ready");
      const more = panel.locator(".rk-shield-more");
      if (size.phone) await expect(more).toBeHidden();
      else await expect(more).toHaveText("· holds one loss");
      await settled(page, ".ranks-panel");
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      expect(await spills(page, ".ranks-panel")).toEqual([]);

      // The whole road and the whole card show: nothing to scroll for.
      const fits = await page.evaluate(() =>
        [".rk-road-list", ".rk-card"].map((s) => {
          const e = document.querySelector<HTMLElement>(s)!;
          return [s, e.scrollHeight - e.clientHeight] as const;
        }),
      );
      for (const [name, over] of fits)
        expect(over, `${name} scrolls by ${over} px`).toBeLessThanOrEqual(1);

      if (size.phone) await tilesEven(page);
      else await rowsInColumns(page);
      // Centred in their boxes: a step's numeral, the You tag, a tick.
      await centred(page, '[data-ui-scope="road"]', "Road");
      await centred(page, ".rk-tier.is-cur .rk-steps > i.is-you", "your step");
      await centred(page, ".rk-tier:last-child .rk-steps > i", "a step");
      await centred(page, ".rk-tier.is-cur .ui-tag", "You tag");
      if (!size.phone)
        await centred(page, ".rk-rules > summary", "How ranks work");
      // Your rank's card: a flat ink block with a thick top edge in the
      // tier's colour, not a wash of it (themes/poster/ranks-card.css). On a
      // phone it lies over the road with no block (rankings.css).
      expect(
        await page.locator(".rk-card").evaluate((card) => {
          const c = getComputedStyle(card);
          const probe = document.createElement("i");
          probe.style.color = "var(--rank)";
          card.append(probe);
          const tier = getComputedStyle(probe).color;
          probe.remove();
          return {
            wash: c.backgroundImage,
            fill: c.backgroundColor,
            edge: c.borderTopColor === tier && c.borderTopWidth === "6px",
          };
        }),
      ).toEqual(
        size.phone
          ? { wash: "none", fill: "rgba(0, 0, 0, 0)", edge: false }
          : { wash: "none", fill: "rgb(30, 30, 34)", edge: true },
      );
      await snap(page, info, `rank-road-${size.name}`);

      // The boards are one tap away, and the road comes back.
      await page.click('[data-ui-scope="everyone"]');
      await expect(panel.locator(".rk-pin .rk-row")).toBeVisible();
      await expect(panel.locator(".rk-tier")).toHaveCount(0);
      await page.click('[data-ui-scope="road"]');
      await expect(panel.locator(".rk-tier")).toHaveCount(7);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("the road before a rank: nobody stands on it while placing", async ({
  browser,
}, info) => {
  const { context, page } = await page0(browser, SIZES[1]);
  try {
    await player(page, {
      rating: {
        rating: 1012,
        matches: 2,
        peak: 1012,
        rank: "Unranked",
        placementLeft: 3,
        next: { name: "Spark II", at: 1035 },
        shield: false,
      },
    });
    const errors = await openLobby(page);
    await openPvpRanks(page);
    const panel = page.locator(".ranks-panel");
    await expect(panel.locator(".rk-tier")).toHaveCount(7);
    await expect(panel.locator(".rk-line")).toHaveText(
      "3 placement matches to go",
    );
    await expect(
      panel.locator(".rk-tier.is-cur, .rk-tier.is-earned"),
    ).toHaveCount(0);
    await expect(panel.locator(".rk-steps > i.is-on")).toHaveCount(0);
    await expect(panel.locator(".rk-shield")).toHaveCount(0);
    await settled(page, ".ranks-panel");
    expect(await spills(page, ".ranks-panel")).toEqual([]);
    await snap(page, info, "rank-road-placing-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/** A card of PLAY, and its words about your rank. */
const quick = '.play-modes [data-play="quick"]';
for (const size of SIZES)
  for (const lang of ["en", "vi", "es"])
    test(`your rank on your player card, its words on PLAY's Quick Match, ${lang} at ${size.name}`, async ({
      browser,
    }, info) => {
      const { context, page } = await page0(browser, size);
      try {
        await page.addInitScript(
          (lang) => localStorage.setItem("ea-locale", lang),
          lang,
        );
        await player(page);
        const errors = await openLobby(page);
        if (size.island) await setInsets(page, ISLAND);
        // The badge at your picture's corner: whole, off the name, in the card.
        const badge = page.locator("#account-profile .card-rank");
        await expect(badge.locator("svg")).toBeVisible();
        await expect(badge).toHaveAttribute("aria-label", /Tempest III/);
        await settle(page);
        const g = await page.evaluate(() => {
          const r = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          return {
            badge: r("#account-profile .card-rank svg"),
            name: r("#account-profile .account-name"),
            art: r("#account-profile .account-avatar"),
            card: r("#account-profile"),
          };
        });
        expect(g.badge.width).toBeGreaterThanOrEqual(14);
        expect(g.badge.right).toBeLessThanOrEqual(g.name.left);
        expect(g.badge.bottom).toBeLessThanOrEqual(g.card.bottom - 1);
        expect(g.badge.left).toBeGreaterThan(g.art.left + g.art.width / 2);
        expect(
          await layoutProblems(page, {
            inset: size.island ? ISLAND : undefined,
            phone: size.phone,
          }),
        ).toEqual([]);
        await snap(page, info, `rank-card-${lang}-${size.name}`);
        // PLAY: the rank in its tier's color, the shield beside it.
        await openPlayModes(page);
        await settle(page);
        const rank = page.locator(`${quick} .pm-rank`);
        await expect(rank).toHaveText("Tempest III");
        await expect(rank).toHaveAttribute("aria-label", /Tempest III/);
        await expect(rank.locator(".rank-badge")).toBeVisible();
        await expect(rank.locator(".rank-chip-shield")).toBeVisible();
        expect(
          await rank.evaluate((e) => getComputedStyle(e).color),
          "the tier's color",
        ).toBe("rgb(80, 219, 233)");
        // On the card whose matches count for it, and no other.
        await expect(page.locator(".play-modes .pm-rank")).toHaveCount(1);
        expect(
          await page.locator(quick).evaluate((card) => {
            const c = card.getBoundingClientRect();
            return [...card.querySelectorAll(".pm-tags > i")]
              .map((e) => e.getBoundingClientRect())
              .filter((r) => r.width > 0) // (A phone's card has fewer tags.)
              .every(
                (r) =>
                  r.left >= c.left - 0.5 &&
                  r.right <= c.right + 0.5 &&
                  r.top >= c.top - 0.5 &&
                  r.bottom <= c.bottom + 0.5,
              );
          }),
          "the words stay on their card",
        ).toBe(true);
        if (size.phone)
          expect(
            await page
              .locator(".play-modes .pm-tags")
              .evaluateAll((all) =>
                Math.max(...all.map((e) => e.getBoundingClientRect().height)),
              ),
            "one row of tags on a phone",
          ).toBeLessThan(24);
        await snap(page, info, `rank-play-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

test("while placing, before a first match, and for a new player", async ({
  browser,
}, info) => {
  test.setTimeout(120_000);
  const rating = (matches: number) => ({
    rating: 1000 + matches * 6,
    matches,
    peak: 1012,
    rank: "Unranked",
    placementLeft: 5 - matches,
    next: { name: "Spark II", at: 1035 },
    shield: false,
  });
  // Nobody here has a rank: no badge on the card, and PLAY says how far.
  for (const [o, words] of [
    [{ rating: rating(2) }, "Placing 2/5"],
    [{ rating: rating(0), level: 6 }, "Unranked"],
    [{ rating: rating(0), level: 1 }, null],
  ] as const) {
    const { context, page } = await page0(browser, SIZES[0]);
    try {
      await player(page, o);
      await openLobby(page);
      await expect(page.locator("#lobby-fighter-element")).toBeVisible();
      await expect(page.locator("#account-profile .card-rank")).toBeHidden();
      // (A new player's first PLAY has no modes to pick.)
      if (!words) continue;
      await openPlayModes(page);
      const rank = page.locator(`${quick} .pm-rank`);
      await expect(rank).toHaveText(words);
      await expect(rank).toBeVisible();
      await expect(rank.locator("svg")).toHaveCount(0);
      await snap(page, info, `rank-play-${words.replace(/\W+/g, "-")}-667x375`);
    } finally {
      await context.close();
    }
  }
});

test("in a party each rank stands before its own name", async ({
  browser,
}, info) => {
  const { context, page } = await page0(browser, SIZES[0]);
  try {
    await player(page);
    const errors = await openLobby(page);
    const party = (leader: string) =>
      page.evaluate(
        ([me, leader, lead]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY3",
            leader,
            members: [
              {
                id: lead,
                name: "Leader",
                character: "tidefin",
                rank: "Flare II",
              },
              { id: me, name: "tester", character: "voltkit" },
            ],
            room: null,
            invites: [],
          }),
        [ME, leader, LEAD] as const,
      );
    const badges = page.locator(".seat-name .rank-badge");
    // Their rank, in the middle; yours beside them, from your own rating.
    await party(LEAD);
    await expect(page.locator("#lobby-fighter-tag")).toHaveText("♛Leader");
    await expect(badges).toHaveCount(2);
    await snap(page, info, "rank-under-leader-667x375");
    await party(ME);
    await expect(page.locator("#lobby-fighter-tag")).toHaveText("♛You");
    await expect(badges).toHaveCount(2);
    await snap(page, info, "rank-leading-667x375");
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await expect(page.locator(".lobby-nameplate")).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("under an open sheet the nameplate rests in place and comes back", async ({
  browser,
}) => {
  // A sheet opens over a stage that doesn't move (owner, 5 Dec); the
  // nameplate hides where it stands, since the sheet's edge would cut it
  // (ui/components.css).
  const { context, page } = await page0(browser, SIZES[0]);
  try {
    await player(page);
    const errors = await openLobby(page);
    const sign = page.locator("#lobby-fighter-element");
    await expect(sign).toBeVisible();
    const before = await sign.boundingBox();
    await page.click('.lobby-rail [data-lobby-action="friends"]');
    await expect(page.locator(".friends-sheet")).toBeVisible();
    await expect(sign).toBeHidden();
    expect(await sign.boundingBox()).toEqual(before);
    await page.keyboard.press("Escape");
    await expect(page.locator(".friends-sheet")).toHaveCount(0);
    await expect(sign).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/*
 * The Season tab (migration 20261202110000): this month's best tier and
 * what it pays at the month's end, your season badges, and every tier's
 * coins, without spilling at any size.
 */
for (const size of SIZES)
  test(`the Season tab: this month's reward and your badges at ${size.name}`, async ({
    browser,
  }, info) => {
    const { context, page } = await page0(browser, size);
    try {
      await player(page);
      const errors = await openLobby(page);
      if (size.island) await setInsets(page, ISLAND);
      await openPvpRanks(page);
      const panel = page.locator(".ranks-panel");
      await expect(panel).toBeVisible();
      await panel.locator('[data-ui-scope="season"]').click();
      const season = panel.locator("[data-ranks-season]");
      await expect(season).toBeVisible();
      await expect(season.locator(".rk-season-line")).toContainText("Tempest");
      await expect(season.locator(".rk-season-line")).toContainText(
        "150 coins",
      );
      const badges = season.locator(".rk-season-badges li");
      await expect(badges).toHaveCount(2);
      await expect(badges.first()).toContainText("Nov 2026");
      await expect(season.locator(".rk-season-rewards li")).toHaveCount(6);
      await settled(page, ".ranks-panel");
      expect(
        await layoutProblems(page, {
          inset: size.island ? ISLAND : undefined,
          phone: size.phone,
        }),
      ).toEqual([]);
      expect(await spills(page, ".ranks-panel")).toEqual([]);
      await snap(page, info, `rank-season-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
