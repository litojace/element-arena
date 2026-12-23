import { expect, test, type Page } from "@playwright/test";
import LINES_ES from "../../apps/client/src/i18n/areas/storykeepers/es";
import LINES_VI from "../../apps/client/src/i18n/areas/storykeepers/vi";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import {
  BODIES,
  inDen,
  label,
  openAt,
  party,
  restAll,
  SIZES,
  type Size,
} from "./den-keepers-stage";
import { expectNoFontFallback } from "./font-fallback";
import { askReducedMotion, settle, snap } from "./helpers";

// The small Keepers living in the Lobby's den (docs/den-keepers.md): where
// they rest among the stage's controls and the party, that they get about,
// what a tap does, whose they are in a party, that they rest when asked to
// and what they cost. How they choose is tests/unit/den-minds.test.ts.
const LINES = { vi: LINES_VI, es: LINES_ES };
/** The dens they live in so far; the others keep their map for later. */
const LIVED_IN = ["club"] as const;
/** Those with no place among so many fighters, on this screen. */
const MAY_BE_AWAY = (size: Size, seats: number) =>
  seats === 1
    ? []
    : size.width === 1024
      ? ["somnara", "grumblecrag", "tidewyrm"]
      : ["somnara"];
const SEVEN = { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS };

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
      "#lobby-play",
    ]
      .flatMap((s) =>
        [...document.querySelectorAll(s)].map((e) => ({
          s,
          c: e.getBoundingClientRect(),
        })),
      )
      .filter(({ c }) => c.width > 0);
    // The open seat's sign may lie over less than half of one, never over its
    // middle (sight.ts BEHIND_SIGN).
    const sign = document
      .querySelector("#lobby-invite button")!
      .getBoundingClientRect();
    const underSign = (r: DOMRect) =>
      (Math.max(
        0,
        Math.min(r.right, sign.right) - Math.max(r.left, sign.left),
      ) *
        Math.max(
          0,
          Math.min(r.bottom, sign.bottom) - Math.max(r.top, sign.top),
        )) /
      (r.width * r.height);
    return [
      ...document.querySelectorAll<HTMLElement>(
        '#lobby-keepers .dk:not([style*="display: none"])',
      ),
    ].map((el) => {
      const r = el.getBoundingClientRect();
      // What its middle half shows: the room sees that much of it.
      const in4 = { x: r.width / 4, y: r.height / 4 };
      const at = document.elementsFromPoint(
        r.left + r.width / 2,
        r.top + r.height / 2,
      )[0];
      return {
        id: el.dataset.keeper!,
        underSign: underSign(r),
        w: r.width,
        h: r.height,
        onScreen:
          r.left + in4.x >= 0 &&
          r.top + in4.y >= -2 &&
          r.right - in4.x <= innerWidth &&
          r.bottom - in4.y <= innerHeight,
        // A fighter's loose tap box hands its middle on (layer.ts).
        own:
          at?.closest(".dk") === el ||
          at?.matches(".lobby-fighter-tap, .lobby-member-tap")
            ? "itself"
            : (at?.className ?? "none"),
        under: controls
          .filter(
            ({ c }) =>
              // Its middle half, and a tenth of it in both directions: the
              // rail leans, and a control's box is wider than its words.
              Math.min(
                Math.min(r.right - in4.x, c.right) -
                  Math.max(r.left + in4.x, c.left),
                Math.min(r.bottom - in4.y, c.bottom) -
                  Math.max(r.top + in4.y, c.top),
              ) >
              r.width / 10,
          )
          .map(
            ({ s, c }) =>
              `${s} at ${[c.left, c.top, c.right, c.bottom].map(Math.round)}, it at ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`,
          ),
      };
    });
  });

for (const size of SIZES)
  for (const den of LIVED_IN)
    test(`${den}: all of them rest clear of every control, one to four on the stage, at ${label(size)}`, async ({
      browser,
    }, info) => {
      const { context, page, errors } = await openAt(
        browser,
        size,
        SEVEN,
        "en",
        den,
      );
      try {
        await askReducedMotion(page, true);
        for (const seats of [1, 2, 3, 4]) {
          if (seats > 1) await party(page, seats, DEN_KEEPER_IDS, den);
          // The camera glides to its place for this many, and those who are
          // elsewhere now fade in there.
          await page.waitForTimeout(1800);
          await settle(page);
          const there = await inDen(page),
            away = BODIES.filter((id) => !there.includes(id));
          expect
            .soft(MAY_BE_AWAY(size, seats), `${seats} on the stage`)
            .toEqual(expect.arrayContaining(away));
          await snap(page, info, `den-keepers-${den}-${seats}-${label(size)}`);
          for (const k of await row(page)) {
            const at = `${k.id}, ${den}, ${seats} on the stage: ${JSON.stringify(k)}`;
            expect.soft(k.onScreen, at).toBe(true);
            expect.soft(k.own, at).toBe("itself");
            expect.soft(k.under, at).toEqual([]);
            expect.soft(k.underSign, at).toBeLessThan(0.5);
            if (size.phone) {
              expect.soft(k.w, at).toBeGreaterThanOrEqual(44);
              expect.soft(k.h, at).toBeGreaterThanOrEqual(44);
            }
          }
        }
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });

type SeenModule = typeof import("./harness/den-keeper-seen");
/** Party changes on one screen, one after the other. */
const PARTIES = [4, 1, 2, 3, 1] as const;
for (const [den, size, graphics] of [
  ["club", SIZES[0], "high"],
  ["club", SIZES[0], "low"],
  ["tree", SIZES[0], "high"],
  ["club", SIZES[2], "high"],
  ["club", SIZES[4], "high"],
] as const)
  test(`friends come in and go: a second on, nobody is behind one or on a head (${den}, ${label(size)}, ${graphics})`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openAt(
      browser,
      size,
      SEVEN,
      "en",
      den,
      (page) =>
        page.addInitScript(
          (level) => localStorage.setItem("ea-graphics", level),
          graphics,
        ),
    );
    try {
      await expect.poll(() => inDen(page)).toEqual([...BODIES]);
      // Some are on their way as the first of them come in.
      await page.waitForTimeout(6000);
      for (const seats of PARTIES) {
        if (seats === 1)
          await page.evaluate(() => (window as any).__sock.fire("party", null));
        else await party(page, seats, DEN_KEEPER_IDS, den);
        await page.waitForTimeout(1000);
        const look = () =>
          page.evaluate(
            async (m) => ((await import(m)) as SeenModule).keepersSeen(),
            "/den-keeper-seen.ts",
          );
        // On a busy machine the last of the fade can still be on; it is over
        // well before anybody sets out again.
        await expect
          .poll(async () => (await look()).every((k) => k.shows === 1), {
            timeout: 1400,
            intervals: [100],
          })
          .toBe(true);
        const seen = await look();
        expect(seen.length).toBeGreaterThan(6);
        for (const k of seen) {
          const what = `${seats} on the stage: ${JSON.stringify(k)}`;
          expect.soft(k.going, what).toBe(false);
          expect.soft(k.shows, what).toBe(1);
          expect.soft(k.worn, what).toBe(false);
          expect.soft(k.hidden, what).toBeLessThanOrEqual(0.55);
          expect.soft(k.face, what).toBeLessThanOrEqual(0.25);
        }
        // Long enough for some to set out again.
        await page.waitForTimeout(3500);
      }
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

type Watching = Window & { __pictures?: Map<string, number> };
/**
 * Counts, each frame, the pictures of each that show: one, never two (a ram
 * that faded into itself had two heads, 22 Dec) and never none, but behind a
 * curtain. A cloud or a tub is in its sleeper's picture or on the floor
 * without it, never both and never neither.
 */
const watchTheirPictures = (page: Page) =>
  page.evaluate(() => {
    const odd = ((window as Watching).__pictures = new Map());
    const count = (what: string) => odd.set(what, (odd.get(what) ?? 0) + 1);
    const box = document.querySelector("#lobby-keepers")!;
    const look = () => {
      for (const k of box.querySelectorAll<HTMLElement>(".dk")) {
        const { view, keeper } = k.dataset,
          on = [...k.querySelectorAll<HTMLElement>(".dk-view.is-on")];
        if (on.length !== (view === "away" ? 0 : 1))
          count(`${keeper} ${view}: ${on.length} pictures`);
        for (const v of on)
          if (Number(getComputedStyle(v).opacity) < 1)
            count(`${keeper} ${view} see-through`);
      }
      const places = box.querySelectorAll(
        '.dk-seat.is-on, .dk:is([data-keeper="somnara"], [data-keeper="tidewyrm"]) [data-view="rest"].is-on',
      ).length;
      if (places !== 2) count(`${places} of a tub and a cloud`);
      requestAnimationFrame(look);
    };
    look();
  });
const oddPictures = (page: Page) =>
  page.evaluate(() => [...(window as Watching).__pictures!]);

test("they get about, two at a time, and every one is always somewhere", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], SEVEN);
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    await watchTheirPictures(page);
    const seen = new Map<string, Set<string>>();
    for (let look = 0; look < 60; look++) {
      const now = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk")].map(
          (el) => {
            const m = new DOMMatrix(getComputedStyle(el).transform);
            return {
              id: el.dataset.keeper!,
              at: `${Math.round(m.e)},${Math.round(m.f)}`,
            };
          },
        ),
      );
      for (const k of now) {
        seen.set(k.id, (seen.get(k.id) ?? new Set()).add(k.at));
      }
      await page.waitForTimeout(400);
    }
    expect(await oddPictures(page)).toEqual([]);
    const went = [...seen].filter(([, at]) => at.size > 2).map(([id]) => id);
    expect(went.length, `went: ${went}`).toBeGreaterThan(1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("a tapped Keeper keeps every part of itself, tap after tap", async ({
  browser,
}) => {
  // Views once hid with `visibility`: Chromium left the parts that were
  // moving as their view came back hidden for good, a ram with no head.
  const { context, page } = await openAt(browser, SIZES[0], SEVEN);
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    await page.waitForTimeout(1500);
    const lost = () =>
      page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            "#lobby-keepers .dk-view.is-on, #lobby-keepers .dk-view.is-on *",
          ),
        ]
          .filter((e) => getComputedStyle(e).visibility !== "visible")
          .map(
            (e) =>
              `${e.closest<HTMLElement>(".dk")!.dataset.keeper} .${e.className}`,
          ),
      );
    const waiting = page.locator("#lobby-keepers .dk-view:not(.is-on)");
    expect(
      await waiting.evaluateAll((all) => [
        ...new Set(all.map((v) => getComputedStyle(v).display)),
      ]),
      "views that wait are off the page",
    ).toEqual(["none"]);
    for (let round = 0; round < 10; round++) {
      await page.evaluate(() => {
        for (const id of ["grumblecrag", "tidewyrm", "gloomshade"])
          document
            .querySelector<HTMLElement>(`#lobby-keepers [data-keeper="${id}"]`)!
            .click();
      });
      for (const wait of [160, 900, 900]) {
        await page.waitForTimeout(wait);
        expect(await lost(), `round ${round}`).toEqual([]);
      }
    }
  } finally {
    await context.close();
  }
});

for (const [size, seats, lang] of [
  [SIZES[0], 1, "vi"],
  [SIZES[0], 4, "es"],
  [SIZES[2], 3, "es"],
  [SIZES[3], 1, "vi"],
] as const)
  test(`each one's line reads whole and hides no control, one at a time (${lang}, ${seats} on the stage, ${label(size)})`, async ({
    browser,
  }, info) => {
    // Eight lines, one after the other, each for as long as it stays.
    test.setTimeout(240_000);
    for (const den of LIVED_IN) {
      const { context, page, errors } = await openAt(
        browser,
        size,
        { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS },
        lang,
        den,
      );
      try {
        if (seats > 1) await party(page, seats, DEN_KEEPER_IDS, den);
        await expect(page.locator("#lobby-keepers")).toHaveAttribute(
          "data-den",
          den,
        );
        await page.waitForTimeout(900);
        await settle(page);
        // Each at its good place, not off on a walk.
        await restAll(page);
        const line = page.locator(".dk-line");
        for (const id of BODIES) {
          // As a finger does it, whatever lies over its middle.
          const own = (await page
            .locator(`.dk[data-keeper="${id}"]`)
            .boundingBox())!;
          await page.touchscreen.tap(
            own.x + own.width / 2,
            own.y + own.height / 2,
          );
          await expect(line).toHaveText(LINES[lang][`keepers.say.${id}`]);
          await expect(line).toBeVisible();
          await page.waitForTimeout(300);
          const fit = await line.evaluate((el) => {
            const r = el.getBoundingClientRect();
            // The words themselves: the tail reaches past the bubble's box.
            const range = document.createRange();
            range.selectNodeContents(el);
            const words = range.getBoundingClientRect();
            const hides = [
              "#account-profile",
              "#account-coins",
              "#hub-scenes",
              "#chat-button",
              "#home-settings",
              "#lobby-journey",
              "#lobby-play",
              "#lobby-invite button",
            ].filter((s) => {
              const c = document.querySelector(s)?.getBoundingClientRect();
              return (
                !!c?.width &&
                c.left < r.right - 1 &&
                c.right > r.left + 1 &&
                c.top < r.bottom - 1 &&
                c.bottom > r.top + 1
              );
            });
            return {
              cut:
                words.left < r.left ||
                words.right > r.right ||
                words.top < r.top ||
                words.bottom > r.bottom,
              onScreen:
                r.left >= 0 &&
                r.top >= 0 &&
                r.right <= innerWidth &&
                r.bottom <= innerHeight,
              // Over the party and the room: nothing shines through it.
              solid: getComputedStyle(el).backgroundColor,
              hides,
              // A friend's fighter counts as yours does, tap box or none.
              faces: Array.from(
                document.querySelectorAll(
                  ".lobby-fighter-art, .lobby-member-art",
                ),
                (art) => art.getBoundingClientRect(),
              ).filter(
                (a) =>
                  a.width > 0 &&
                  (a.left + a.right) / 2 > r.left &&
                  (a.left + a.right) / 2 < r.right &&
                  (a.top + a.bottom) / 2 > r.top &&
                  (a.top + a.bottom) / 2 < r.bottom,
              ).length,
            };
          });
          expect.soft(fit, `${den}, ${id}`).toEqual({
            cut: false,
            onScreen: true,
            solid: "rgb(13, 13, 15)",
            hides: [],
            faces: 0,
          });
          await expectNoFontFallback(page, `den-keeper-line-${lang}-${id}`);
          if (process.env.VISUAL_SHOTS)
            await snap(page, info, `line-${den}-${id}-${lang}-${label(size)}`);
        }
        // Your fighter's own line takes its turn, and gives it back.
        const mine = page.locator("#lobby-emote-bubble");
        await page.locator("#lobby-fighter-tap").tap();
        await expect(mine).toBeVisible();
        await expect(page.locator(".dk-line")).toBeHidden();
        await page.locator('.dk[data-keeper="emberwing"]').tap();
        await expect(page.locator(".dk-line")).toBeVisible();
        await expect(mine).toBeHidden();
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    }
  });

test("in a friend's party the den holds the leader's Keepers, and yours are back when you leave", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], {
    friends: ["grumblecrag"],
    home: ["grumblecrag"],
  });
  try {
    await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
    await party(page, 2, ["somnara", "prismatail"]);
    await expect.poll(() => inDen(page)).toEqual(["somnara", "prismatail"]);
    // A leader who has none: an empty wall, not yours.
    await party(page, 2, []);
    await expect.poll(() => inDen(page)).toEqual([]);
    // Nobody home: nothing of theirs is drawn over the Lobby.
    expect(
      await page
        .locator("#lobby-keepers")
        .evaluate((e) => getComputedStyle(e, "::after").content),
    ).toBe("none");
    await page.evaluate(() => (window as any).__sock.fire("party", null));
    await expect.poll(() => inDen(page)).toEqual(["grumblecrag"]);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

/**
 * Watches the den for `ms`, every frame: the most that went somewhere or did
 * something at once, and everyone who did. A blink is nothing, and one whose
 * moment is as good as over is done.
 */
const watchDen = (page: Page, ms: number) =>
  page.evaluate(
    (ms) =>
      new Promise<{ most: string[]; did: string[] }>((done) => {
        const until = performance.now() + ms,
          did = new Set<string>();
        let most: string[] = [];
        const doing = (a: Animation) => {
          const { duration, progress } = a.effect!.getComputedTiming();
          return (
            !(a instanceof CSSAnimation) &&
            Number(duration) > 400 &&
            (progress ?? 1) < 0.9
          );
        };
        const look = () => {
          const busy = document
              .getAnimations()
              .filter(doing)
              .map((a) => (a.effect as KeyframeEffect).target!.closest(".dk")),
            now = [
              ...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk"),
            ]
              .filter(
                (k) => k.classList.contains("is-going") || busy.includes(k),
              )
              .map((k) => k.dataset.keeper!);
          for (const id of now) did.add(id);
          if (now.length > most.length) most = now;
          if (performance.now() < until) requestAnimationFrame(look);
          else done({ most, did: [...did] });
        };
        look();
      }),
    ms,
  );

test("Low graphics keeps them all, and has two at most doing something at once", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(
    browser,
    SIZES[0],
    SEVEN,
    "en",
    "club",
    (page) =>
      page.addInitScript(() => localStorage.setItem("ea-graphics", "low")),
  );
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    await expect(page.locator("#lobby-keepers.is-light")).toHaveCount(1);
    const { most, did } = await watchDen(page, 20_000);
    expect(most.length, `at once: ${most}`).toBeLessThanOrEqual(2);
    expect(did.length, `did something: ${did}`).toBeGreaterThan(2);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

test("with Reduce motion they are still pictures that fade into the next, and a tap gets its line and face", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], SEVEN);
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    /** What moves in them: how many animations, and of what. */
    const moving = () =>
      page.evaluate(() =>
        document
          .getAnimations()
          .map((a) => a.effect as KeyframeEffect)
          .filter((e) => e.target?.closest("#lobby-keepers .dk"))
          .flatMap((e) => {
            const told = ["offset", "computedOffset", "easing", "composite"];
            return [
              ...new Set(e.getKeyframes().flatMap((k) => Object.keys(k))),
            ].filter((k) => !told.includes(k));
          }),
      );
    // Every one of them lives, all the time (the owner, 22 Dec).
    await expect
      .poll(async () => (await moving()).length)
      .toBeGreaterThan(BODIES.length);
    // Caught on their way, they don't stay there: each is given a resting
    // place anew.
    const caught = page.locator("#lobby-keepers .dk.was-caught");
    await page.evaluate(() => {
      for (const k of document.querySelectorAll("#lobby-keepers .dk"))
        k.classList.add("was-caught");
    });
    await askReducedMotion(page, true);
    await expect(caught).toHaveCount(0);
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
    // Their fade in as they are placed.
    await page.waitForTimeout(600);
    // Past many a moment of theirs: only fades, and one after the other.
    const watched = watchDen(page, 30_000);
    for (let look = 0; look < 100; look++) {
      expect((await moving()).filter((what) => what !== "opacity")).toEqual([]);
      await page.waitForTimeout(200);
    }
    const { most, did } = await watched;
    expect(most.length, `at once: ${most}`).toBeLessThanOrEqual(1);
    expect(did.length, `did something: ${did}`).toBeGreaterThan(2);
    await page.locator('.dk[data-keeper="grumblecrag"]').tap();
    await expect(page.locator(".dk-line")).toBeVisible();
    const face = await moving();
    expect(face).toContain("opacity");
    expect(face).not.toContain("transform");
    expect(errors).toEqual([]);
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
    home: DEN_KEEPER_IDS,
  });
  try {
    await expect.poll(() => inDen(page)).toEqual([...BODIES]);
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
