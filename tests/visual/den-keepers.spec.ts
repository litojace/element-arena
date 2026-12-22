import { expect, test, type Browser, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { buildStoryState } from "../../packages/shared/src/story/progress";
import { STORY_CONTENT } from "../../packages/shared/src/story/releases";
import { expectNoFontFallback } from "./font-fallback";
import {
  askReducedMotion,
  openHub,
  openLobby,
  openPlayModes,
  settle,
  skipTour,
  snap,
} from "./helpers";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

// The small Keepers in the Lobby's den (docs/den-keepers.md): where they
// stand among the stage's controls and the party, what a tap does, the den
// sheet's row, whose they are in a party, and that they rest when asked to.
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 844, height: 390, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
type Size = (typeof SIZES)[number];
const label = (s: Size) => `${s.width}x${s.height}${s.island ? "-island" : ""}`;
const ME = "11111111-1111-4111-8111-111111111111";
const LEAD = "44444444-4444-4444-8444-444444444444";
const SEATS = [
  { id: LEAD, name: "Leader", character: "tidefin" },
  { id: ME, name: "tester", character: "voltkit" },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "pyranda",
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
  },
];

async function openAt(
  browser: Browser,
  size: Size,
  keepers: { friends: readonly string[]; away: readonly string[] },
  lang: Locale = "en",
) {
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.phone,
    hasTouch: size.phone,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(
    ({ keepers, lang }) => {
      (window as any).__keepers = keepers;
      localStorage.setItem("ea-locale", lang);
    },
    { keepers, lang },
  );
  const errors = await openLobby(page);
  if (size.island) await setInsets(page, ISLAND);
  return { context, page, errors };
}
const inDen = (page: Page) =>
  page
    .locator("#lobby-keepers .dk")
    .evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset.keeper));
const party = (
  page: Page,
  seats: number,
  keepers: readonly string[],
  den = "roof",
) =>
  page.evaluate((p) => (window as any).__sock.fire("party", p), {
    code: "PARTY9",
    leader: LEAD,
    members: SEATS.slice(0, seats).map((m) =>
      m.id === LEAD ? { ...m, den, keepers } : m,
    ),
    room: null,
    invites: [],
  });

/** Each Keeper's box, and what a finger on its middle and its line hit. */
const row = (page: Page) =>
  page.evaluate(() => {
    const controls = [
      "#account-profile",
      "#account-coins",
      "#chat-button",
      "#hub-scenes",
      "#home-settings",
      "#lobby-journey",
      ".lobby-rail",
    ]
      .flatMap((s) =>
        [...document.querySelectorAll(s)].map((e) => ({
          s,
          c: e.getBoundingClientRect(),
        })),
      )
      .filter(({ c }) => c.width > 0);
    return [
      ...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk"),
    ].map((el) => {
      const r = el.getBoundingClientRect();
      const at = document.elementFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      );
      return {
        id: el.dataset.keeper!,
        w: r.width,
        h: r.height,
        onScreen:
          r.left >= 0 &&
          r.top >= 0 &&
          r.right <= innerWidth &&
          r.bottom <= innerHeight,
        own: at?.closest(".dk") === el ? "itself" : (at?.className ?? "none"),
        under: controls
          .filter(
            ({ c }) =>
              // The rail leans: its box reaches past its slanted edge.
              r.left + r.width * 0.2 < c.right &&
              r.right - r.width * 0.2 > c.left &&
              r.top + r.height * 0.2 < c.bottom &&
              r.bottom > c.top,
          )
          .map(
            ({ s, c }) =>
              `${s} by ${Math.round(Math.min(r.right, c.right) - Math.max(r.left, c.left))}x${Math.round(c.bottom - r.top)} px`,
          ),
      };
    });
  });

for (const size of SIZES)
  test(`all seven stand clear and answer a finger, alone and in a party, at ${label(size)}`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await openAt(browser, size, {
      friends: DEN_KEEPER_IDS,
      away: [],
    });
    try {
      // The Rooftop has its own row (swings); the other dens share one.
      for (const [seats, den] of [
        [1, "club"],
        [2, "club"],
        [2, "roof"],
        [3, "roof"],
        [4, "roof"],
        [4, "club"],
      ] as const) {
        if (seats > 1) await party(page, seats, DEN_KEEPER_IDS, den);
        await expect
          .poll(() =>
            page
              .locator("#lobby-den")
              .evaluate((e) => (e as HTMLElement).dataset.den),
          )
          .toBe(den);
        await expect.poll(() => inDen(page)).toEqual([...DEN_KEEPER_IDS]);
        // The camera glides to its place for this many (620 ms).
        await page.waitForTimeout(900);
        await settle(page);
        await snap(page, info, `den-keepers-${den}-${seats}-${label(size)}`);
        for (const k of await row(page)) {
          const at = `${k.id}, ${den}, party of ${seats}: ${JSON.stringify(k)}`;
          expect(k.onScreen, at).toBe(true);
          expect(k.own, at).toBe("itself");
          expect(k.under, at).toEqual([]);
          if (size.phone) {
            expect(k.w, at).toBeGreaterThanOrEqual(44);
            expect(k.h, at).toBeGreaterThanOrEqual(44);
          }
        }
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const lang of ["es", "vi"] as const)
  test(`each one's line reads whole beside it (${lang}, 667x375)`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await openAt(
      browser,
      SIZES[0],
      { friends: DEN_KEEPER_IDS, away: [] },
      lang,
    );
    try {
      await expect.poll(() => inDen(page)).toEqual([...DEN_KEEPER_IDS]);
      await settle(page);
      const line = page.locator("#lobby-keepers .dk-line");
      for (const id of DEN_KEEPER_IDS) {
        await page.locator(`.dk[data-keeper="${id}"]`).tap();
        await expect(line).toBeVisible();
        await page.waitForTimeout(400);
        const fit = await line.evaluate((el) => {
          const r = el.getBoundingClientRect();
          // The words themselves: the tail reaches past the bubble's box.
          const range = document.createRange();
          range.selectNodeContents(el);
          const words = range.getBoundingClientRect();
          const box = (s: string) =>
            document.querySelector(s)!.getBoundingClientRect();
          return {
            cut:
              words.left < r.left ||
              words.right > r.right ||
              words.top < r.top ||
              words.bottom > r.bottom,
            lines: Math.round((el.clientHeight - 11) / (13 * 1.2)),
            underBar: r.top >= box("#hub-scenes").bottom,
            clearOfJourney: r.right <= box("#lobby-journey").left,
            left: r.left >= 0,
          };
        });
        expect(fit, id).toEqual({
          cut: false,
          lines: expect.any(Number),
          underBar: true,
          clearOfJourney: true,
          left: true,
        });
        expect(fit.lines, id).toBeLessThanOrEqual(2);
        await expectNoFontFallback(page, `den-keeper-line-${lang}-${id}`);
      }
      await snap(page, info, `den-keepers-line-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

for (const [size, lang] of [
  [SIZES[0], "vi"],
  [SIZES[0], "es"],
  [SIZES[2], "en"],
  [SIZES[3], "en"],
] as const)
  test(`the den sheet sends one out and calls it home (${lang}, ${label(size)})`, async ({
    browser,
  }, info) => {
    const { context, page, errors } = await openAt(
      browser,
      size,
      { friends: ["grumblecrag", "tidewyrm"], away: ["tidewyrm"] },
      lang,
    );
    try {
      await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
      await page.locator("#hub-den").click();
      const chips = page.locator("#den-picker [data-den-keeper]");
      await expect(chips).toHaveCount(7);
      await settle(page);
      const boxes = await chips.evaluateAll((all) =>
        all.map((e) => {
          const r = e.getBoundingClientRect();
          return {
            top: Math.round(r.top),
            w: Math.round(r.width),
            h: r.height,
          };
        }),
      );
      expect(new Set(boxes.map((b) => b.top)).size, "one row").toBe(1);
      expect(new Set(boxes.map((b) => b.w)).size, "one width").toBe(1);
      expect(boxes[0].w).toBeGreaterThanOrEqual(44);
      expect(boxes[0].h).toBeGreaterThanOrEqual(44);
      await expectMarksWhole(page, `den-keepers-sheet-${lang}`);
      await snap(page, info, `den-keepers-sheet-${lang}-${label(size)}`);
      const chip = (id: string) => page.locator(`[data-den-keeper="${id}"]`);
      await expect(chip("tidewyrm")).toHaveAttribute("aria-pressed", "false");
      await chip("tidewyrm").click();
      await expect(chip("tidewyrm")).toHaveAttribute("aria-pressed", "true");
      await expect.poll(() => inDen(page)).toEqual(["grumblecrag", "tidewyrm"]);
      await chip("grumblecrag").click();
      await expect.poll(() => inDen(page)).toEqual(["tidewyrm"]);
      // One you haven't befriended says how, and asks the server nothing.
      await chip("somnara").click();
      await expect(page.locator("#toast")).toContainText("Snoozaku");
      expect(await page.evaluate(() => (window as any).__keeperCalls)).toEqual([
        "tidewyrm:home",
        "grumblecrag:out",
      ]);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

test("in a friend's party the den holds the leader's Keepers, and yours are back when you leave", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], {
    friends: ["grumblecrag"],
    away: [],
  });
  try {
    await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
    await party(page, 2, ["somnara", "prismatail"]);
    await expect.poll(() => inDen(page)).toEqual(["somnara", "prismatail"]);
    // A leader who has none: an empty wall, not yours.
    await party(page, 2, []);
    await expect.poll(() => inDen(page)).toEqual([]);
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("Reduce motion stills them, and a tap still gets its line and face", async ({
  browser,
}) => {
  const { context, page } = await openAt(browser, SIZES[0], {
    friends: DEN_KEEPER_IDS,
    away: [],
  });
  try {
    await expect.poll(() => inDen(page)).toEqual([...DEN_KEEPER_IDS]);
    const moving = () =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((a) =>
              ((a.effect as KeyframeEffect).target as Element)?.closest(
                "#lobby-keepers .dk",
              ),
            ).length,
      );
    expect(await moving()).toBeGreaterThan(6);
    await askReducedMotion(page, true);
    await expect.poll(moving).toBe(0);
    // Past every moment they would have had (acts.ts: one in 0.9 to 2.2 s).
    await page.waitForTimeout(2600);
    expect(await moving()).toBe(0);
    await page.locator('.dk[data-keeper="grumblecrag"]').tap();
    await expect(page.locator(".dk-line")).toBeVisible();
    // Only its face: a fade, no hop.
    const kinds = await page.evaluate(() =>
      document
        .getAnimations()
        .map((a) => a.effect as KeyframeEffect)
        .filter((e) => e.target?.closest("#lobby-keepers .dk"))
        .flatMap((e) => e.getKeyframes().flatMap((k) => Object.keys(k))),
    );
    expect(kinds).toContain("opacity");
    expect(kinds).not.toContain("transform");
  } finally {
    await context.close();
  }
});

test("seven Keepers add no layout and no restyle to the Lobby's frames", async ({
  browser,
}) => {
  // Counted, not timed, as the den's own motion is (lobby-dens.spec.ts):
  // their loops are transform and opacity, which join the den's one restyle
  // a frame; their moments (a blink, a hop) are Web Animations of the same.
  const { context, page } = await openAt(browser, SIZES[1], {
    friends: DEN_KEEPER_IDS,
    away: [],
  });
  try {
    await expect.poll(() => inDen(page)).toEqual([...DEN_KEEPER_IDS]);
    await page.waitForTimeout(1500);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Performance.enable");
    const read = async () => {
      const { metrics } = await cdp.send("Performance.getMetrics");
      const of = (name: string) => metrics.find((m) => m.name === name)!.value;
      return {
        frames: await page.evaluate(() => (window as any).__frames as number),
        layouts: of("LayoutCount"),
        restyles: of("RecalcStyleCount"),
        ms: of("TaskDuration") * 1000,
      };
    };
    await page.evaluate(() => {
      const w = window as any;
      w.__frames = 0;
      const tick = () => {
        w.__frames++;
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    /** A frame's layouts, restyles and main-thread time over three seconds. */
    const each = async () => {
      const a = await read();
      await page.waitForTimeout(3000);
      const b = await read();
      const frames = b.frames - a.frames;
      return {
        frames,
        layouts: (b.layouts - a.layouts) / frames,
        restyles: (b.restyles - a.restyles) / frames,
        ms: (b.ms - a.ms) / frames,
      };
    };
    const withThem = await each();
    await page.addStyleTag({
      content: "#lobby-keepers { display: none !important; }",
    });
    await page.waitForTimeout(300);
    const without = await each();
    const said = JSON.stringify({ withThem, without });
    if (process.env.KEEPERS_MEASURE) console.log(said);
    expect(withThem.frames, said).toBeGreaterThan(10);
    expect(withThem.layouts, said).toBeLessThanOrEqual(without.layouts + 0.2);
    expect(withThem.restyles, said).toBeLessThanOrEqual(without.restyles + 0.2);
  } finally {
    await context.close();
  }
});

// The Keeper stage's card on the trail: the Keeper it brings to your den
// sits beside its title, and PLAY stays on the screen.
const AT_THE_KEEPER = buildStoryState(
  {
    stages: STORY_CHAPTERS[0].stages
      .filter((s) => s.id !== STORY_CHAPTERS[0].finale)
      .map((s) => ({
        id: s.id,
        stars: 7,
        bestSeconds: 61,
        clears: 1,
        encore: false,
      })),
    claims: [],
  },
  [{ chapter: "c1", released: true }],
  STORY_CONTENT,
  STORY_CHAPTERS,
);
for (const lang of ["vi", "es"] as const)
  test(`the Keeper stage's card shows who moves in, with PLAY in sight (${lang}, 667x375)`, async ({
    browser,
  }, info) => {
    const context = await browser.newContext({
      viewport: { width: 667, height: 375 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript(
        ({ state, lang }) => {
          (window as any).__story = state;
          localStorage.setItem("ea-locale", lang);
        },
        { state: AT_THE_KEEPER, lang },
      );
      const errors = await openHub(page);
      await openPlayModes(page);
      await page.locator('.play-modes [data-play="story"]').click();
      await page.click("[data-wm-trail]");
      await expect(page.locator(".wt-view[data-settled]")).toHaveCount(1, {
        timeout: 15000,
      });
      await page
        .locator('.wt-view [data-wm-stop="c1-t8"]')
        .evaluate((e) => (e as HTMLElement).click());
      const prize = page.locator('.wm-card [data-wm-keeper="grumblecrag"]');
      await expect(prize).toBeVisible();
      await settle(page);
      const fit = await page.evaluate(() => {
        const r = (s: string) =>
          document.querySelector(`.wm-card ${s}`)!.getBoundingClientRect();
        const play = r("[data-wm-play]"),
          keeper = r("[data-wm-keeper]"),
          title = r(".wm-prize.is-title");
        return {
          play: play.bottom <= innerHeight,
          beside: keeper.left >= title.right && keeper.top < title.bottom,
          inCard:
            keeper.right <=
            document.querySelector(".wm-card")!.getBoundingClientRect().right,
          finger: Math.min(keeper.width, keeper.height) >= 44,
        };
      });
      await expectMarksWhole(page, `den-keeper-card-${lang}`);
      await snap(page, info, `den-keeper-card-${lang}-667x375`);
      expect(fit).toEqual({
        play: true,
        beside: true,
        inCard: true,
        finger: true,
      });
      await prize.click();
      await expect(page.locator(".item-preview .ip-name")).toHaveText(
        "Cragmuff",
      );
      await settle(page);
      await snap(page, info, `den-keeper-preview-${lang}-667x375`);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });
