import { colorOf, tokenColors } from "./css-color";
import { expect, test, type Page } from "@playwright/test";
import {
  openHub,
  pushUntilBattle,
  settle,
  skipTour,
  snap,
  startPractice,
} from "./helpers";
import { setInsets } from "./ui-measure";
import { SEASON_THEMES, seasonTheme } from "../../packages/shared/src/journey";
import { MASTERY_TIERS } from "../../packages/shared/src/accounts";

// The result sheet's celebration (result-rewards.ts): after a match, tiles
// show what it gave you (XP with LEVEL UP, rank, season, mastery, coins),
// your fighter hops and confetti falls on a win, Rematch is the main button
// and Add friend sits beside it.
const AT = "2026-11-26T20:00:00Z";
/** A journey whose last match was `ref`: 250 XP, from level 1 to level 3. */
const journey = (ref: string, xp = 260, seasonXp = 900) => ({
  xp,
  recent: [
    { ref, amount: 75, source: "match", at: AT },
    { ref: "2026-11-26:1", amount: 50, source: "mission", at: AT },
    { ref: `match:${ref}`, amount: 75, source: "spark", at: AT },
    { ref: "mission:2026-11-26:1", amount: 50, source: "spark", at: AT },
  ],
  season: {
    id: "2026-11",
    xp: seasonXp,
    week: "2026-W48",
    goals: {},
    completed: [],
    tiers: 30,
    tierXp: 800,
    itemTiers: [5, 12, 20, 30],
  },
  spark: { day: "2026-11-26", used: 125, limit: 500 },
  unlocked: [],
});
async function prepare(page: Page, o: { xp?: number; seasonXp?: number } = {}) {
  await skipTour(page);
  await page.addInitScript(
    ({ journey }) => {
      const w = window as any;
      // The account before the match: its XP arrives with the result.
      w.__economyPatch = {
        journey: { ...journey, xp: 10, recent: [] },
        balance: 120,
      };
      w.__after = { journey, balance: 215 };
      w.__progress = {
        matches: 5,
        wins: 3,
        fighters: { voltkit: { matches: 5, wins: 3 } },
        achievements: [],
        season: { id: "2026-11", matches: 5, wins: 3 },
      };
      try {
        // No "Unlocked" dialog over the Lobby afterwards.
        localStorage.setItem(
          "arena-unlocks:11111111-1111-4111-8111-111111111111",
          "9",
        );
      } catch {
        /* No storage. */
      }
    },
    { journey: journey("match:rw-test", o.xp, o.seasonXp) },
  );
}
/** A duel that just ended (the harness's practice room, made a match). */
async function finish(
  page: Page,
  o: { won: boolean; bot?: boolean; rated?: boolean; rating?: object },
) {
  await page.evaluate(() => (window as any).__room("practice"));
  await startPractice(page);
  await pushUntilBattle(page);
  await page.evaluate((o) => {
    const w = window as any;
    const reply = w.__reply;
    // The server's answer to the match report: saved, with the rating.
    w.__reply = (ev: string, data: unknown) =>
      ev === "match-report"
        ? {
            ok: true,
            report: {
              confirmed: true,
              records: o.bot
                ? []
                : [{ id: "kai-id", name: "Kai", wins: 2, losses: 1 }],
              achievements: [],
              rating: o.rating
                ? o.rating
                : o.rated
                  ? {
                      rating: o.won ? 1020 : 1004,
                      before: 1012,
                      matches: 9,
                      rank: "Spark III",
                      previousRank: "Spark III",
                      next: { name: "Spark II", at: 1035 },
                    }
                  : undefined,
            },
          }
        : reply(ev, data);
    delete w.__snap.practice;
    const rival = w.__snap.players.find((p: any) => p.id !== "me");
    rival.name = "Kai";
    Object.assign(w.__snap, {
      phase: "finished",
      matchId: "rw-test",
      winner: o.won ? "me" : rival.id,
      vsBot: o.bot ? "easy" : null,
      activityStatus: "saved",
      scores: { me: o.won ? 3 : 1, [rival.id]: o.won ? 1 : 3 },
    });
    w.__push();
  }, o);
  await expect(page.locator(".action-overlay h2")).toBeVisible();
}
/** The server saved the match: the XP, the coins and the level arrive. */
async function saved(page: Page) {
  await page.evaluate(() => {
    const w = window as any;
    w.__economyPatch = w.__after;
    w.__sock.fire("economy-changed");
  });
  await expect(page.locator('.rw-tile[data-rw="xp"]')).toBeVisible();
  await page.evaluate(() => (window as any).__push());
}
/** The sheet's opening and the celebration, run to their end. */
async function celebrated(page: Page) {
  await page.evaluate(() => {
    for (const a of document.getAnimations())
      if (a.effect?.getTiming().iterations !== Infinity) a.finish();
  });
}
/**
 * The level-up line reads as the sheet opens, before any scrolling: whole
 * inside the scrolling middle, and clear of the 40 px that fade at its foot
 * when more is hidden below (match-sheet.css, `.has-more-below`).
 */
async function levelUpReads(page: Page) {
  const room = await page.evaluate(() => {
    const middle = document.querySelector("#arena-overlay .panel-scroll")!;
    const view = middle.getBoundingClientRect();
    const line = document.querySelector(".rw-levelup")!.getBoundingClientRect();
    const fade = middle.classList.contains("has-more-below") ? 40 : 0;
    return {
      above: Math.round(line.top - view.top),
      below: Math.round(view.bottom - fade - line.bottom),
    };
  });
  expect(room.above, "the line starts inside the middle").toBeGreaterThan(-1);
  expect(room.below, "the line ends above the fade").toBeGreaterThan(-1);
}
type Box = { x: number; y: number; width: number; height: number };
const SIZES = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  {
    width: 852,
    height: 393,
    phone: true,
    inset: { left: 59, right: 59, bottom: 21, top: 0 },
  },
  { width: 1440, height: 900, phone: false },
];
for (const size of SIZES) {
  const name = `${size.width}x${size.height}${size.inset ? "-notch" : ""}`;
  test(`a rated win shows what it gave, tile by tile (${name})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await prepare(page);
      const errors = await openHub(page);
      if (size.inset)
        await page.evaluate((inset) => {
          for (const [key, value] of Object.entries(inset))
            document.documentElement.style.setProperty(
              `--safe-${key}`,
              `${value}px`,
            );
        }, size.inset);
      await finish(page, { won: true, rated: true });
      // Before the server has saved it: the sheet says so, no tiles yet.
      await expect(page.locator(".rw-pending")).toHaveText("Updating your XP…");
      await snap(page, info, `rewards-pending-${name}`);
      await saved(page);
      const tiles = page.locator(".rw-tile");
      await expect(tiles).toHaveCount(5);
      await expect(tiles.nth(0)).toContainText("+250 XP");
      await expect(tiles.nth(0)).toContainText("Lv 3");
      await expect(tiles.nth(0).locator(".rw-burst")).toHaveText("Level up!");
      await expect(tiles.nth(1)).toContainText("Spark III");
      await expect(tiles.nth(1)).toContainText("+8");
      await expect(tiles.nth(2)).toContainText("Tier 1");
      await expect(tiles.nth(2).locator(".rw-burst")).toHaveText("Tier up!");
      await expect(tiles.nth(3)).toContainText("Mastery");
      await expect(tiles.nth(3)).toContainText("Voltkit · 5");
      await expect(tiles.nth(3).locator(".rw-burst")).toHaveText("Bronze");
      await expect(tiles.nth(4)).toContainText("+95");
      await expect(page.locator(".rw-levelup")).toContainText(
        "Unlocked: Boss Raids, Daily Missions",
      );
      await expect(page.locator(".rw-levelup")).toContainText("+60 coins");
      // XP's mark in the XP blue, the Rank's in the rank's own color.
      const t = await tokenColors(page, ["--tx-time"]);
      expect(await colorOf(page, '[data-rw="xp"] .rw-icon svg')).toEqual(
        t["--tx-time"],
      );
      expect(await colorOf(page, '[data-rw="rank"] .rw-icon svg')).toEqual(
        await colorOf(page, '[data-rw="rank"] .rw-value i'),
      );
      // The rank is in its tile, not twice.
      await expect(page.locator(".rating-change")).toHaveCount(0);
      // Let the celebration run to its end, then look at it.
      await celebrated(page);
      await levelUpReads(page);
      // Every tile is whole: nothing cut off, nothing over another.
      const boxes: Box[] = [];
      for (const t of await tiles.all()) {
        const r = (await t.boundingBox())!;
        boxes.push(r);
        for (const part of [".rw-label", ".rw-value"])
          expect(
            await t
              .locator(part)
              .evaluate((el) => el.scrollWidth - el.clientWidth),
            `${part} fits`,
          ).toBeLessThanOrEqual(1);
        // Its bar spans the tile, inside its padding.
        // (The coins tile has no bar.)
        if (await t.locator(".rw-bar").count()) {
          const bar = (await t.locator(".rw-bar").boundingBox())!;
          expect(bar.x).toBeGreaterThanOrEqual(r.x + 6);
          expect(bar.x + bar.width).toBeLessThanOrEqual(r.x + r.width - 6);
        }
      }
      for (let i = 0; i < boxes.length; i++)
        for (let k = i + 1; k < boxes.length; k++) {
          const a = boxes[i],
            b = boxes[k];
          expect(
            a.x + a.width <= b.x + 1 ||
              b.x + b.width <= a.x + 1 ||
              a.y + a.height <= b.y + 1 ||
              b.y + b.height <= a.y + 1,
            `tiles ${i} and ${k} apart`,
          ).toBe(true);
        }
      // Tiles in a row are the same height.
      for (let i = 1; i < boxes.length; i++)
        if (Math.abs(boxes[i].y - boxes[i - 1].y) < 2)
          expect(Math.abs(boxes[i].height - boxes[i - 1].height)).toBeLessThan(
            1.5,
          );
      await snap(page, info, `rewards-win-${name}`);
      // Each reward in its resource's colour (themes/poster/sheets.css):
      // coins gold, the season its own colour, mastery its tier's, on the
      // icon, the news block and the tier's name (as a rank's name wears its
      // tier's colour, #745; text colour, docs/ui-themes.md).
      const hex = (h: string) =>
        [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
      const look = await page.evaluate(() => {
        const ctx = document.createElement("canvas").getContext("2d", {
          willReadFrequently: true,
        })!;
        const rgb = (css: string) => {
          ctx.clearRect(0, 0, 1, 1);
          ctx.fillStyle = "#000";
          ctx.fillStyle = css;
          ctx.fillRect(0, 0, 1, 1);
          return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3));
        };
        const of = (sel: string, prop = "color") => {
          const el = document.querySelector(sel);
          return el ? rgb(getComputedStyle(el).getPropertyValue(prop)) : [];
        };
        return {
          coinIcon: of('.rw-tile[data-rw="coins"] .rw-icon svg'),
          coinValue: of('.rw-tile[data-rw="coins"] .rw-value'),
          seasonIcon: of('.rw-tile[data-rw="season"] .rw-icon svg'),
          seasonNews: of(
            '.rw-tile[data-rw="season"] .rw-burst',
            "background-color",
          ),
          masteryIcon: of('.rw-tile[data-rw="mastery"] .rw-icon svg'),
          masteryNews: of(
            '.rw-tile[data-rw="mastery"] .rw-burst',
            "background-color",
          ),
          tierName: of('.rw-tile[data-rw="mastery"] .rw-tier'),
        };
      });
      const season = hex(SEASON_THEMES[seasonTheme("2026-11")].color);
      const bronze = hex(MASTERY_TIERS[0].color);
      expect(look).toEqual({
        coinIcon: [255, 214, 91],
        coinValue: [255, 214, 91],
        seasonIcon: season,
        seasonNews: season,
        masteryIcon: bronze,
        masteryNews: bronze,
        tierName: bronze,
      });
      // The middle's edges fade where more is hidden past them (audit
      // A06-A08: a line cut by the foot read as broken): taller than the
      // screen, its bottom fades at the top and its top at the bottom;
      // all showing, nothing fades.
      const middle = page.locator("#arena-overlay .panel-scroll");
      const edges = () =>
        middle.evaluate((el) => ({
          above: el.classList.contains("has-more-above"),
          below: el.classList.contains("has-more-below"),
          mask: getComputedStyle(el).maskImage,
          scrolls: el.scrollHeight > el.clientHeight + 1,
        }));
      const first = await edges();
      if (size.phone)
        expect(first.scrolls, "the phone's middle scrolls").toBe(true);
      if (first.scrolls) {
        expect(first).toMatchObject({ above: false, below: true });
        expect(first.mask).toContain("gradient");
        await middle.evaluate((el) => (el.scrollTop = el.scrollHeight));
        await expect.poll(edges).toMatchObject({ above: true, below: false });
        await middle.evaluate((el) => (el.scrollTop = 0));
        await expect.poll(edges).toMatchObject({ above: false, below: true });
      } else {
        expect(first).toMatchObject({
          above: false,
          below: false,
          mask: "none",
        });
      }

      // Rematch is the main button, the widest; Add friend sits beside it.
      const again = page.locator("#rematch"),
        add = page.locator(".result-actions [data-add-friend]");
      await expect(again).toHaveText("Rematch");
      await expect(add).toHaveText("Add friend");
      await expect(add).toHaveAttribute("aria-label", "Add Kai as a friend");
      const a = (await again.boundingBox())!,
        f = (await add.boundingBox())!;
      expect(a.width).toBeGreaterThan(f.width);
      expect(Math.abs(a.y - f.y)).toBeLessThan(2);
      expect(f.x).toBeGreaterThanOrEqual(a.x + a.width);
      for (const b of await page.locator(".result-actions button").all()) {
        const r = (await b.boundingBox())!;
        expect(r.height).toBeGreaterThanOrEqual(40);
        expect(r.x).toBeGreaterThanOrEqual(size.inset?.left ?? 0);
        expect(r.x + r.width).toBeLessThanOrEqual(
          size.width - (size.inset?.right ?? 0),
        );
        expect(r.y + r.height).toBeLessThanOrEqual(size.height);
        expect(
          await b.evaluate((el) => el.scrollWidth - el.clientWidth),
        ).toBeLessThanOrEqual(1);
      }
      // The note beside the buttons ("0/2 ready for a rematch") keeps to
      // two lines: in three, the taller foot left the table one row (B20).
      const note = await page
        .locator("#arena-overlay .sheet-note")
        .evaluate((el) => {
          if (getComputedStyle(el).display === "none") return 0;
          const lh = parseFloat(getComputedStyle(el).lineHeight);
          return Math.round(el.getBoundingClientRect().height / lh);
        });
      expect(note, "the note's lines").toBeLessThanOrEqual(2);
      // The records line keeps the head-to-head, without a second Add.
      await expect(page.locator(".records")).toContainText("You vs Kai");
      await expect(page.locator(".records [data-add-friend]")).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("drawn again, the celebration carries on instead of starting over", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await prepare(page);
  const errors = await openHub(page);
  await finish(page, { won: true, rated: true });
  await saved(page);
  const tile = page.locator('.rw-tile[data-rw="xp"]');
  const time = () =>
    tile.evaluate((el) =>
      Math.max(
        ...el
          .getAnimations({ subtree: true })
          .map((a) => Number(a.currentTime) || 0),
      ),
    );
  // Well into the celebration, by the animations' own clock: it runs
  // behind the wall clock on a slow renderer (CI's was at 266 ms after a
  // 900 ms wait), so the test waits for the animation, not for a time.
  await expect
    .poll(time, { timeout: 30_000, intervals: [100] })
    .toBeGreaterThan(500);
  const before = await time();
  // The opponent readies: the sheet's markup changes and is set again.
  await page.evaluate(() => {
    const w = window as any;
    w.__snap.players.find((p: any) => p.id !== "me").ready = true;
    w.__push();
  });
  await expect(page.locator(".sheet-note")).toContainText("1/2 ready");
  expect(await time()).toBeGreaterThanOrEqual(before);
  // Confetti is there on a win, takes no room, and sits outside the part
  // that scrolls: its falling pieces never make the sheet scroll further.
  expect(await page.locator(".rw-confetti i").count()).toBeGreaterThan(10);
  expect(
    await page
      .locator(".rw-confetti")
      .evaluate((el) => el.getBoundingClientRect().height),
  ).toBe(0);
  await expect(page.locator(".panel-scroll .rw-confetti")).toHaveCount(0);
  await expect(page.locator(".overlay-card > .rw-confetti")).toHaveCount(1);
  const scrollable = () =>
    page
      .locator(".panel-scroll")
      .evaluate((el) => el.scrollHeight - el.clientHeight);
  const during = await scrollable();
  await celebrated(page);
  expect(await scrollable()).toBe(during);
  // The page itself never scrolls for it either.
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight + 1,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});

test("a loss against a bot: no confetti, no rank, Play again", async ({
  browser,
}, info) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const page = await context.newPage();
    await prepare(page);
    const errors = await openHub(page);
    await finish(page, { won: false, bot: true });
    await saved(page);
    await expect(page.locator(".rw-confetti")).toHaveCount(0);
    await expect(page.locator(".rw-fighter.is-hopping")).toHaveCount(0);
    await expect(page.locator('.rw-tile[data-rw="rank"]')).toHaveCount(0);
    await expect(page.locator('.rw-tile[data-rw="xp"]')).toBeVisible();
    await expect(page.locator("#rematch")).toHaveText("Play again");
    await expect(page.locator(".result-actions [data-add-friend]")).toHaveCount(
      0,
    );
    await celebrated(page);
    await snap(page, info, "rewards-loss-bot-844x390");
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The daily gift's line under the tiles ("Tomorrow's gift: …"): its words
// and its star read on the sheet, a win's element-colour one and a
// defeat's ink one. Poster set the words in ink, so on a defeat only the
// cream star showed: a lone star under the Season tile (owner, 16 Dec).
// Each part's colour is compared with the middle of the pixels drawn under
// it, the line hidden (as poster-contrast.spec does).
async function giftContrast(page: Page) {
  const line = page.locator(".rw-gift");
  // The sheet scrolls on a small phone: the line where it can be seen.
  await line.scrollIntoViewIfNeeded();
  await settle(page);
  const hide = await page.addStyleTag({
    content:
      ".rw-gift, .rw-gift * { color: transparent !important; text-shadow: none !important; }",
  });
  const png = (await page.screenshot()).toString("base64");
  await hide.evaluate((el) => (el as Element).remove());
  return line.evaluate(async (row, png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const k = img.width / innerWidth;
    const lum = (c: ArrayLike<number>) => {
      const f = (v: number) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      };
      return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
    };
    const ratio = (el: Element) => {
      const r = el.getBoundingClientRect();
      const px = ctx.getImageData(
        Math.round(r.left * k),
        Math.round(r.top * k),
        Math.max(1, Math.round(r.width * k)),
        Math.max(1, Math.round(r.height * k)),
      ).data;
      const under: number[] = [];
      for (let i = 0; i < px.length; i += 4)
        under.push(lum(px.slice(i, i + 3)));
      under.sort((a, b) => a - b);
      const bg = under[Math.floor(under.length / 2)];
      // Its colour, resolved through a canvas (oklch too).
      ctx.fillStyle = getComputedStyle(el).color;
      ctx.fillRect(0, 0, 1, 1);
      const fg = lum(ctx.getImageData(0, 0, 1, 1).data);
      const [hi, lo] = fg > bg ? [fg, bg] : [bg, fg];
      return (hi + 0.05) / (lo + 0.05);
    };
    return {
      words: ratio(row.querySelector("span")!),
      star: ratio(row.querySelector("svg")!),
    };
  }, png);
}
for (const [won, size] of [
  ...SIZES.map((size) => [false, size] as const),
  [true, SIZES[1]] as const,
])
  test(`the daily gift's line reads under the tiles after a ${won ? "win" : "loss"} (${size.width}x${size.height})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await context.newPage();
      await prepare(page, { seasonXp: 745 });
      await page.addInitScript(() => {
        (window as any).__gift = {
          today: new Date().toISOString().slice(0, 10),
          day: 2,
          claimed: true,
          weeks: 0,
          ownsItem: false,
        };
      });
      const errors = await openHub(page);
      if ("inset" in size && size.inset) await setInsets(page, size.inset);
      await finish(page, { won, bot: true });
      await saved(page);
      await expect(page.locator(".rw-gift")).toContainText("Tomorrow's gift");
      await celebrated(page);
      const c = await giftContrast(page);
      // Words 4.5:1 (AA); the star, a graphic, 3:1 (WCAG 1.4.11).
      expect(
        c.words,
        "the gift's words against the sheet",
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        c.star,
        "the gift's star against the sheet",
      ).toBeGreaterThanOrEqual(3);
      await snap(
        page,
        info,
        `rewards-gift-${won ? "win" : "loss"}-${size.width}x${size.height}`,
      );
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The rank road (docs/rank-road.md): what a rated match did to your rank
// is said once, in the Rank tile and in a toast.
for (const [name, won, rating, burst, note, toast] of [
  [
    "shield",
    false,
    {
      rating: 1105,
      before: 1108,
      matches: 30,
      rank: "Flare III",
      previousRank: "Flare III",
      next: { name: "Flare II", at: 1140 },
      shield: false,
      shielded: true,
    },
    "Shield",
    "Your shield held",
    "Shield held! You stay in Flare.",
  ],
  [
    "new-tier",
    true,
    {
      rating: 1112,
      before: 1098,
      matches: 30,
      rank: "Flare III",
      previousRank: "Spark I",
      next: { name: "Flare II", at: 1140 },
      shield: true,
    },
    "New tier!",
    "Flare II at 1,140",
    "New tier: Flare! Its title, 150 coins and a shield are yours.",
  ],
] as const)
  test(`a rated match's rank news: ${name}`, async ({ browser }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await prepare(page);
      const errors = await openHub(page);
      await finish(page, { won, rated: true, rating });
      await saved(page);
      const tile = page.locator('.rw-tile[data-rw="rank"]');
      await expect(tile).toContainText("Flare III");
      await expect(tile.locator(".rw-burst")).toHaveText(burst);
      await expect(tile.locator(".rw-note")).toHaveText(note);
      await expect(tile.locator(".rw-gain")).toHaveText(won ? "+14" : "−3");
      await expect(page.locator("#toast")).toHaveText(toast);
      await celebrated(page);
      // The tile's words read in full on the smallest phone.
      expect(
        await tile.evaluate((t) =>
          Array.from(t.querySelectorAll<HTMLElement>(".rw-value, .rw-note"))
            .filter((e) => e.scrollWidth > e.clientWidth + 1)
            .map((e) => e.textContent),
        ),
      ).toEqual([]);
      await snap(page, info, `rewards-rank-${name}-667x375`);
      // The notice sits above the foot's buttons, clear of the title and
      // the score it covered at the top (audit A05).
      const toastBox = (await page.locator("#toast").boundingBox())!;
      const title = (await page
        .locator("#arena-overlay .result-score")
        .boundingBox())!;
      const foot = (await page
        .locator("#arena-overlay .overlay-card > .panel-actions")
        .boundingBox())!;
      expect(toastBox.y, "below the title and score").toBeGreaterThanOrEqual(
        title.y + title.height,
      );
      expect(
        toastBox.y + toastBox.height,
        "above the buttons",
      ).toBeLessThanOrEqual(foot.y);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("reduced motion shows the end state at once", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await prepare(page);
    const errors = await openHub(page);
    await finish(page, { won: true, rated: true });
    await saved(page);
    await expect(page.locator(".rw.is-still")).toBeVisible();
    await expect(page.locator(".rw-confetti")).toHaveCount(0);
    expect(
      await page
        .locator(".rw")
        .evaluate((el) => el.getAnimations({ subtree: true }).length),
    ).toBe(0);
    // The level-up still reads: its burst is there, the bar at its end.
    await expect(
      page.locator('.rw-tile[data-rw="xp"] .rw-burst'),
    ).toBeVisible();
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Equip now (owner, 30 Nov 2026): a cosmetic the match reached, here season
// tier 5's frame, is handed over on the reward card once the sheet lands,
// as games do; the sheet itself stays as it was.
for (const size of [
  { width: 667, height: 375 },
  { width: 1440, height: 900 },
]) {
  test(`a cosmetic the match reached comes on the reward card (${size.width}x${size.height})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: size,
      isMobile: size.width < 1000,
      hasTouch: size.width < 1000,
    });
    try {
      const page = await context.newPage();
      // 250 season XP from 3,850 to 4,100: tier 4 to tier 5.
      await prepare(page, { seasonXp: 4100 });
      const errors = await openHub(page);
      await page.evaluate(() => {
        const w = window as any;
        w.__equips = [];
        const fetch = window.fetch.bind(window);
        window.fetch = async (input, init) => {
          const url = String(input instanceof Request ? input.url : input);
          if (url.includes("/api/raids/equip")) {
            w.__equips.push(JSON.parse(String(init?.body)));
            return Response.json({ ok: true });
          }
          return fetch(input, init);
        };
      });
      await finish(page, { won: true, rated: true });
      await saved(page);
      const theme = seasonTheme("2026-11");
      const card = page.locator("#reward-reveal");
      await expect(card.locator(".reveal-card")).toHaveClass(/is-flipped/, {
        timeout: 10_000,
      });
      await expect(card.locator(".reveal-name")).toHaveText(
        `${SEASON_THEMES[theme].name} frame`,
      );
      await expect(card.locator(".reveal-slot")).toHaveText("Portrait frame");
      await expect(card.locator(".reveal-source")).toHaveText(
        "Season tier 5 reward",
      );
      await expect(card.locator(".reveal-art [data-cosmetic]")).toBeVisible();
      const equip = card.getByRole("button", { name: "Equip now" });
      await expect(equip).toBeFocused();
      // The card and its buttons on screen, a finger tall.
      for (const b of [
        (await card.locator(".reveal-card").boundingBox())!,
        (await equip.boundingBox())!,
        (await card.locator(".reveal-next").boundingBox())!,
      ]) {
        expect(b.y).toBeGreaterThanOrEqual(0);
        expect(b.y + b.height).toBeLessThanOrEqual(size.height);
      }
      expect((await equip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await snap(page, info, `rewards-card-${size.width}x${size.height}`);
      await equip.click();
      await expect(
        card.getByRole("button", { name: "Equipped ✓" }),
      ).toBeDisabled();
      expect(await page.evaluate(() => (window as any).__equips)).toEqual([
        { slot: "frame", item: `season-${theme}-frame` },
      ]);
      await card.locator(".reveal-next").click();
      await expect(card).toHaveCount(0);
      // Once per result: the sheet drawn again doesn't bring it back.
      await page.evaluate(() => (window as any).__push());
      await page.waitForTimeout(2500);
      await expect(card).toHaveCount(0);
      await expect(page.locator(".action-overlay h2")).toBeVisible();
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test("a match that reached no cosmetic shows no reward card", async ({
  page,
}) => {
  await page.setViewportSize({ width: 844, height: 390 });
  await prepare(page);
  const errors = await openHub(page);
  await finish(page, { won: true, rated: true });
  await saved(page);
  await page.waitForTimeout(2500);
  await expect(page.locator("#reward-reveal")).toHaveCount(0);
  expect(errors).toEqual([]);
});

// An Easy bot doesn't count for mastery (MASTERY_RULE, migration
// 20261206130000): the tile shows no +1 and says why, in full, on a phone,
// in the longest languages too.
// Vietnamese and Spanish take more room on the smallest phone: the foot used
// to cut the level-up line there.
for (const lang of ["vi", "es"] as const)
  test(`a win's level-up line reads without scrolling (${lang} 667x375)`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await prepare(page);
      await page.addInitScript((lang) => {
        try {
          localStorage.setItem("ea-locale", lang);
        } catch {
          /* No storage. */
        }
      }, lang);
      const errors = await openHub(page);
      await finish(page, { won: true, rated: true });
      await saved(page);
      await celebrated(page);
      await levelUpReads(page);
      await snap(page, info, `rewards-level-up-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
for (const [lang, width, height, words] of [
  ["en", 667, 375, "count for mastery"],
  ["en", 844, 390, "count for mastery"],
  ["es", 667, 375, "maestría"],
  ["vi", 667, 375, "Thông thạo"],
] as const)
  test(`an Easy bot win: mastery says it doesn't count (${lang} ${width}x${height})`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await prepare(page);
      await page.addInitScript((lang) => {
        const w = window as any;
        // Six played, five that count (one was an Easy bot).
        w.__progress.fighters.voltkit = { matches: 6, wins: 4, mastery: 5 };
        try {
          localStorage.setItem("ea-locale", lang);
        } catch {
          /* No storage. */
        }
      }, lang);
      const errors = await openHub(page);
      await finish(page, { won: true, bot: true });
      await saved(page);
      const tile = page.locator('.rw-tile[data-rw="mastery"]');
      await expect(tile).toBeVisible();
      await expect(tile).toContainText(words);
      await expect(tile.locator(".rw-gain")).toHaveCount(0);
      await celebrated(page);
      // The note reads whole: not cut, and inside the tile.
      const note = await tile.evaluate((t) => {
        const n = t.querySelector(".rw-note") as HTMLElement | null;
        if (!n) return null;
        const a = n.getBoundingClientRect(),
          b = t.getBoundingClientRect();
        return {
          cut: n.scrollWidth > n.clientWidth + 1,
          inside: a.left >= b.left - 0.5 && a.right <= b.right + 0.5,
        };
      });
      expect(note).toEqual({ cut: false, inside: true });
      await snap(page, info, `rewards-easy-mastery-${lang}-${width}x${height}`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// The server saved the match, but its "economy-changed" never reached this
// game (an iPhone that went to the background just then and came back on a
// new connection). The result asks for the XP itself instead of saying
// "Updating your XP…" for good (owner, 10 Dec 2026).
test("saved, but the economy-changed was missed: the XP still arrives", async ({
  browser,
}) => {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  await prepare(page);
  await openHub(page);
  await finish(page, { won: true, rated: true });
  // The server has the XP; no event says so.
  await page.evaluate(() => {
    const w = window as any;
    w.__economyPatch = w.__after;
  });
  await expect(page.locator(".rw-pending")).toBeVisible();
  await expect(page.locator('.rw-tile[data-rw="xp"]')).toBeVisible({
    timeout: 12_000,
  });
  await expect(page.locator(".rw-pending")).toHaveCount(0);
  await page.close();
});
