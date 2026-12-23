import { expect, test, type Page } from "@playwright/test";
import type { Drawn, Place } from "./harness/den-keeper-trips";
import { openAt, SIZES } from "./den-keepers-stage";
import { holdMotion, step, stepMotion } from "./stepped-motion";

// No small Keeper pops as one picture of it gives way to the next
// (docs/den-keepers.md, "One picture at a time"): every trip that changes
// its picture, drawn frame by frame at 30 a second (LEAD, 22 Dec: a cat
// small, whole and small again; a bubble there at once round its tub). That
// the two pictures are the same size is tests/unit/den-swaps.test.ts.
const FRAME = 1000 / 30;
/** From one frame to the next, of its whole height: taller, or elsewhere. */
const JUMP = 0.25;

const lane = (x: number): Place => ({ on: "lane", x }),
  track = (x: number): Place => ({ ...lane(x), track: true });
const TRIPS: readonly {
  id: string;
  from: Place;
  to: readonly Place[];
  /** Each picture it shows, one after the other. */
  shows: readonly string[];
}[] = [
  {
    id: "grumblecrag",
    from: lane(1000),
    to: [track(1130), lane(1000)],
    shows: ["rest", "walk", "rest"],
  },
  {
    id: "somnara",
    from: lane(460),
    to: [track(600), lane(460)],
    shows: ["rest", "walk", "rest"],
  },
  {
    id: "prismatail",
    from: lane(600),
    to: [track(700), lane(600)],
    shows: ["rest", "crawl", "rest"],
  },
  {
    id: "tidewyrm",
    from: lane(1000),
    to: [track(800), lane(1000)],
    shows: ["rest", "bubble", "rest"],
  },
  {
    id: "gloomshade",
    from: track(700),
    to: [{ on: "wall-mid", x: 660 }, track(700)],
    shows: ["rest", "flow", "wall", "flow", "rest"],
  },
];

type Trips = typeof import("./harness/den-keeper-trips");
const MODULE = "/den-keeper-trips.ts";
const drawn = (page: Page) =>
  page.evaluate(async (m) => {
    const { drawn, isThere } = (await import(m)) as Trips;
    return { ...drawn(), there: isThere() };
  }, MODULE);

/** What shows of it: over the rim, where it is in its tub or on its cloud. */
function showing({ box: [l, t, r, b], seat }: Drawn): Drawn["box"] {
  const cx = (l + r) / 2;
  if (!seat || cx < seat[0] || cx > seat[2]) return [l, t, r, b];
  return [l, Math.min(t, seat[1]), r, Math.min(b, seat[1])];
}
const tall = ([, t, , b]: Drawn["box"]) => b - t;
const middle = ([l, t, r, b]: Drawn["box"]) => [(l + r) / 2, (t + b) / 2];

/** The ball of water in its picture, across: the rest is loose drops. */
const BALL = 0.84;
/** What of a round bubble is under the rim is behind the tub's front. */
function hiddenByTub({ box: [l, t, r, b], seat }: Drawn, when: string) {
  const [sl, rim, sr, foot] = seat!,
    cx = (l + r) / 2;
  if (cx < sl || cx > sr || b <= rim) return;
  const under = Math.max(0, (rim - (t + b) / 2) / ((b - t) / 2)),
    half = ((BALL * (r - l)) / 2) * Math.sqrt(Math.max(0, 1 - under ** 2));
  expect(cx - half, `${when}: left of its tub`).toBeGreaterThan(sl - 2);
  expect(cx + half, `${when}: right of its tub`).toBeLessThan(sr + 2);
  expect(b, `${when}: under its tub`).toBeLessThan(foot);
}

for (const { id, from, to, shows } of TRIPS)
  test(`${id} never jumps in size or place as its pictures change, there or back`, async ({
    browser,
  }) => {
    const { context, page, errors } = await openAt(
      browser,
      SIZES[0],
      { friends: [], home: [] },
      "en",
      "club",
      async (page) => {
        await stepMotion(page);
        await page.clock.install();
      },
    );
    try {
      await holdMotion(page);
      await page.evaluate(
        async ([m, id, from]) => {
          await ((await import(m)) as Trips).put(id as never, from);
        },
        [MODULE, id, from] as const,
      );
      // Its fade in, and then off.
      for (let i = 0; i < 15; i++) await step(page, FRAME);
      let last = await drawn(page);
      const whole = tall(last.box),
        seen = [last.view];
      await page.evaluate(
        async ([m, to]) => ((await import(m)) as Trips).send(to),
        [MODULE, to] as const,
      );
      for (let i = 1; i === 1 || !last.there; i++) {
        expect(i, `${id} never gets there`).toBeLessThan(900);
        await step(page, FRAME);
        const now = await drawn(page),
          when = `${id}, frame ${i} (${last.view} to ${now.view})`;
        expect(now.pictures, when).toBe(1);
        const [is, was] = [showing(now), showing(last)],
          [[x, y], [x0, y0]] = [middle(is), middle(was)];
        expect(
          Math.abs(tall(is) - tall(was)) / whole,
          `${when}: height`,
        ).toBeLessThan(JUMP);
        expect(
          Math.hypot(x - x0, y - y0) / whole,
          `${when}: place`,
        ).toBeLessThan(JUMP);
        if (now.view === "bubble" && now.seat) hiddenByTub(now, when);
        if (now.view !== last.view) seen.push(now.view);
        last = now;
      }
      expect(seen, id).toEqual(shows);
      expect(errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

// Seen as the Dojo was filmed, 23 Dec: friends came in as the ram turned.
test("a turn that is cut short throws nothing", async ({ browser }) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], {
    friends: [],
    home: [],
  });
  try {
    for (const id of ["grumblecrag", "prismatail"])
      await page.evaluate(
        async ([m, id, place]) => {
          const { put, turnCutShort } = (await import(m)) as Trips;
          await put(id as Parameters<Trips["put"]>[0], place);
          await turnCutShort();
        },
        [MODULE, id, lane(1000)] as const,
      );
    await page.waitForTimeout(300);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The Treehouse, 23 Dec: friends came in as Prismell began to turn, and she
// ended with her face behind one of them.
test("a turn that a friend comes in on doesn't end behind that friend", async ({
  browser,
}) => {
  const { context, page, errors } = await openAt(browser, SIZES[0], {
    friends: [],
    home: [],
  });
  try {
    for (const id of ["grumblecrag", "prismatail"])
      for (const calm of [false, true])
        expect
          .soft(
            await page.evaluate(
              async ([m, id, place, calm]) => {
                const { put, turnOverruled } = (await import(m)) as Trips;
                await put(id as Parameters<Trips["put"]>[0], place);
                return turnOverruled(calm);
              },
              [MODULE, id, lane(1000), calm] as const,
            ),
            `${id}, ${calm ? "calm" : "lively"}`,
          )
          .toBe(1);
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// The same on a slow phone: its fade and the turn may end in one long frame,
// and the turn then went on from there (seen on a busy machine, 23 Dec).
test("nor in frames of any length", async ({ browser }) => {
  const { context, page, errors } = await openAt(
    browser,
    SIZES[0],
    { friends: [], home: [] },
    "en",
    "club",
    async (page) => {
      await stepMotion(page);
      await page.clock.install();
    },
  );
  try {
    await holdMotion(page);
    for (const id of ["grumblecrag", "prismatail"])
      for (const frame of [16, 40, 60, 90, 120, 180, 250, 400]) {
        await page.evaluate(
          async ([m, id, place]) => {
            const { put, beginTurnOverruled } = (await import(m)) as Trips;
            await put(id as Parameters<Trips["put"]>[0], place);
            beginTurnOverruled();
          },
          [MODULE, id, lane(1000)] as const,
        );
        // Until well after the turn would have been over.
        for (let ms = 0; ms < 1600; ms += frame) await step(page, frame);
        expect
          .soft(
            await page.evaluate(
              async (m) => ((await import(m)) as Trips).turnOverruledEnds(),
              MODULE,
            ),
            `${id}, frames of ${frame} ms`,
          )
          .toBe(1);
      }
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});

// Friends came in as Fizz was up at another's, 23 Dec: it stayed there, or
// was home at once and flew home again from there a second later.
test("a visit that friends come in on is over at once", async ({ browser }) => {
  const { context, page, errors } = await openAt(
    browser,
    SIZES[0],
    { friends: [], home: [] },
    "en",
    "club",
  );
  try {
    for (const during of ["on its way", "as they turn", "as it stays"] as const)
      expect
        .soft(
          await page.evaluate(
            async ([m, during]) => {
              const { put, visitCutShort } = (await import(m)) as Trips;
              await put("fizz", { on: "air-lamp", x: 1000 });
              return visitCutShort(during, 1200);
            },
            [MODULE, during] as const,
          ),
          during,
        )
        .toEqual({ off: 0, going: false, isHome: false });
    expect(errors).toEqual([]);
  } finally {
    await context.close();
  }
});
