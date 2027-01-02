import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  raidsDoorOf,
  type RaidDoorFacts,
} from "../../packages/shared/src/raid-doors";
import {
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import { MESSAGES, type Locale } from "../../apps/client/src/i18n/all";
import { openLobby, openRaidHall, settle, skipTour, snap } from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ME, storyAfter, storyIs } from "./story-told";
import { ISLAND, type Insets, layoutProblems, setInsets } from "./ui-measure";

// How a raid boss opens in 2.0 (packages/shared/src/raid-doors.ts): by the
// story or by the raids. What a player sees of it: the locked cards, the way
// to the story's stage, and the Unlocked sheet that tells of a new boss.
const LANGS: Locale[] = ["en", "vi", "es", "zh-Hans", "ja", "ko"];
type Size = {
  width: number;
  height: number;
  phone: boolean;
  inset?: Insets;
};
const SIZES: Size[] = [
  { width: 667, height: 375, phone: true },
  { width: 844, height: 390, phone: true },
  { width: 852, height: 393, phone: true, inset: ISLAND },
  { width: 1024, height: 768, phone: true },
  { width: 1440, height: 900, phone: false },
];
const label = (s: Size) => `${s.width}x${s.height}${s.inset ? "-island" : ""}`;
/** Total XP at the start of each level (packages/shared/src/journey.ts). */
const XP = { 2: 100, 7: 975 } as const;

interface Player {
  level: keyof typeof XP;
  doors?: Partial<RaidDoorFacts>;
  /** Their story is known to the app (none: the story is off for them). */
  story?: boolean;
  /** The bosses this browser has told them of. */
  told?: readonly RaidBossId[];
  lang?: Locale;
}
async function player(page: Page, p: Player) {
  const doors: RaidDoorFacts = {
    level: p.level,
    clears: {},
    story: [],
    kept: [],
    ...p.doors,
  };
  await skipTour(page);
  if (p.story) await storyIs(page, storyAfter(0));
  await page.addInitScript(
    ({ doors, xp, level, told, lang, me }) => {
      const w = window as any;
      const clears = doors.clears as Record<string, number>;
      w.__raids = {
        clears: clears.grumblecrag ?? 0,
        highestPeril: 0,
        bestSeconds: 0,
        titles: [],
        cosmetics: [],
        loadout: {},
        bosses: Object.fromEntries(
          Object.entries(clears).map(([id, n]) => [
            id,
            { clears: n, highestPeril: 3 },
          ]),
        ),
        doors,
      };
      w.__economyPatch = {
        journey: {
          xp,
          recent: [],
          season: {
            id: "2026-10",
            xp: 0,
            week: "2026-W43",
            goals: {},
            completed: [],
          },
          unlocked: [],
        },
      };
      localStorage.setItem("ea-locale", lang);
      localStorage.setItem(`arena-unlocks:${me}`, String(level));
      // Past the coached bot match: PLAY opens the mode screen.
      localStorage.setItem(
        `arena-guide:${me}`,
        JSON.stringify({ done: { bot: true }, started: true }),
      );
      const key = `arena-raids-open:${me}`;
      if (told && localStorage.getItem(key) === null)
        localStorage.setItem(key, JSON.stringify(told));
    },
    {
      doors,
      xp: XP[p.level],
      level: p.level,
      told: p.told,
      lang: p.lang ?? "en",
      me: ME,
    },
  );
}
async function at(
  browser: Browser,
  size: Size,
  p: Player,
  run: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  try {
    const page = await context.newPage();
    await player(page, p);
    const errors = await openLobby(page);
    if (size.inset) await setInsets(page, size.inset);
    await run(page);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
}
const fill = (line: string, words: Record<string, string | number>) =>
  line.replace(/\{(\w+)\}/g, (_, key) => String(words[key]));
const card = (page: Page, boss: RaidBossId) =>
  page.locator(`[data-raid-card="${boss}"]`);

/** Locked cards whose name stands off the line of the others in their row. */
const nameLines = (page: Page) =>
  page.evaluate(() => {
    const rows = new Map<number, number>();
    return Array.from(
      document.querySelectorAll<HTMLElement>(".rh-card.is-locked"),
    ).flatMap((card) => {
      const row = Math.round(card.getBoundingClientRect().top);
      const name = card.querySelector(".rh-card-name")!;
      const top = name.getBoundingClientRect().top;
      const line = rows.get(row) ?? top;
      rows.set(row, line);
      return Math.abs(top - line) > 1 ? [name.textContent] : [];
    });
  });
/** How far the sunburst round the sheet's block runs past its panel (px). */
const raysOut = (page: Page) =>
  page.evaluate(() => {
    const block = document.querySelector<HTMLElement>(".unlock-art")!;
    const inset = parseFloat(getComputedStyle(block, "::before").top);
    const b = block.getBoundingClientRect();
    const panel = block.parentElement!.getBoundingClientRect();
    return Math.max(
      panel.top - (b.top + inset),
      b.bottom - inset - panel.bottom,
    );
  });

/** Words of a locked card that don't fit their card whole. */
const spilled = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    return Array.from(
      document.querySelectorAll<HTMLElement>(".rh-card.is-locked"),
    ).flatMap((card) => {
      const room = card.getBoundingClientRect();
      return Array.from(
        card.querySelectorAll<HTMLElement>(
          ".rh-card-name, .rh-card-door, .ui-tag",
        ),
      )
        .filter((e) => {
          const r = e.getBoundingClientRect();
          return (
            r.width < 1 ||
            r.left < room.left ||
            r.right > room.right ||
            r.top < room.top ||
            r.bottom > room.bottom ||
            e.scrollWidth > e.clientWidth + 1
          );
        })
        .map((e) => `${card.dataset.raidCard}: ${e.textContent}`);
    });
  });

for (const lang of LANGS)
  for (const size of SIZES)
    test(`a locked boss says both doors and leads to the story, ${lang} ${label(size)}`, async ({
      browser,
    }, info) => {
      const m = MESSAGES[lang];
      const shot = `raid-doors-${lang}-${label(size)}`;
      await at(
        browser,
        size,
        { level: 7, doors: { level: 5 }, story: true, lang },
        async (page) => {
          await openRaidHall(page);
          await expect(page.locator(".rh-card.is-locked")).toHaveCount(
            RAID_BOSS_ORDER.length,
          );
          await expect(card(page, "grumblecrag")).toContainText(
            fill(m["raid.door.story.level"], { boss: "Cragmuff", level: 6 }),
          );
          await settle(page);
          expect(await spilled(page)).toEqual([]);
          expect(await nameLines(page), "names of a row on one line").toEqual(
            [],
          );
          expect(
            await layoutProblems(page, {
              inset: size.inset,
              phone: size.phone,
            }),
          ).toEqual([]);
          await expectMarksWhole(page, `${shot}-hall`);
          await snap(page, info, `${shot}-hall`);

          await card(page, "tidewyrm").click();
          const go = page.locator("[data-raid-story]");
          await expect(go).toHaveText(m["raid.door.go"]);
          await expect(page.locator("[data-raid-start]")).toHaveCount(0);
          await settle(page);
          expect(
            await layoutProblems(page, {
              inset: size.inset,
              phone: size.phone,
            }),
          ).toEqual([]);
          await expectMarksWhole(page, `${shot}-boss`);
          await snap(page, info, `${shot}-boss`);
        },
      );
    });

for (const lang of LANGS)
  for (const size of [SIZES[0], SIZES[2], SIZES[4]])
    test(`a boss that opened is told once, ${lang} ${label(size)}`, async ({
      browser,
    }, info) => {
      const m = MESSAGES[lang];
      await at(
        browser,
        size,
        {
          level: 7,
          doors: { story: ["grumblecrag", "tidewyrm"] },
          story: true,
          told: ["grumblecrag"],
          lang,
        },
        async (page) => {
          const sheet = page.locator("[data-ui-confirm] .ui-modal");
          await expect(sheet.locator(".unlock-sub")).toHaveText(
            m["lobby.unlock.boss.text"],
          );
          await expect(sheet.locator(".ui-title")).toContainText("Crabalot");
          await settle(page);
          expect(
            await layoutProblems(page, {
              inset: size.inset,
              phone: size.phone,
            }),
          ).toEqual([]);
          expect(
            await raysOut(page),
            "rays over the buttons",
          ).toBeLessThanOrEqual(1);
          const shot = `raid-doors-opened-${lang}-${label(size)}`;
          await expectMarksWhole(page, shot);
          await snap(page, info, shot);
          await page.locator("[data-ui-cancel]").click();
          await expect(sheet).toBeHidden();
          await openLobby(page);
          await settle(page);
          await expect(sheet).toBeHidden();
        },
      );
    });

test("a player without the story sees the raids' door alone", async ({
  browser,
}) => {
  await at(browser, SIZES[0], { level: 2 }, async (page) => {
    await openRaidHall(page);
    const m = MESSAGES.en;
    for (const boss of RAID_BOSS_ORDER) {
      const door = raidsDoorOf(boss);
      await expect(card(page, boss).locator(".rh-card-door")).toHaveText(
        door.kind === "level"
          ? fill(m["raid.door.level"], { level: door.level })
          : /^Clear .+'s raid to open$/,
      );
    }
    await expect(page.locator(".rh-room")).not.toContainText(/story/i);
    // The Spire is shut until Lv 3, as on PLAY: its tile says so, and a tap
    // stays in the list.
    const spire = page.locator("[data-raid-spire]");
    await expect(spire.locator(".rh-card-door")).toHaveText(
      fill(m["hub.modes.blocked.level"], { n: 3 }),
    );
    await spire.click();
    await expect(spire).toHaveClass(/is-nope/);
    await expect(page.locator(".rh-grid")).toBeVisible();
    await settle(page);
    expect(await spilled(page)).toEqual([]);
    expect(await nameLines(page)).toEqual([]);
    await card(page, "grumblecrag").click();
    await expect(page.locator("[data-raid-story]")).toHaveCount(0);
    await expect(page.locator("[data-raid-start]")).toBeDisabled();
  });
});

test("the story button opens the world map, and nothing is told over it", async ({
  browser,
}) => {
  await at(
    browser,
    SIZES[0],
    { level: 7, doors: { level: 5 }, story: true },
    async (page) => {
      await openRaidHall(page);
      await card(page, "grumblecrag").click();
      await page.locator("[data-raid-story]").click();
      await expect(page.locator(".wm-screen")).toBeVisible();
      await expect(page.locator(".rh-room")).toHaveCount(0);
      await expect(page.locator("[data-ui-confirm]")).toHaveCount(0);
    },
  );
});
