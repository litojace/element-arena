// The Plaza's animals among people in the real game: how they go round
// somebody, get out of the way and come near (playwright.config.ts here says
// how to run it):
//
//   LOOK=manners-film     each scene's frames, 24 to a second of the game's
//                         own clock, and where to look on each (`where.json`)
import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import type { Plan } from "../../apps/client/src/plaza/animals/timetable";
import {
  PLAZA_BUSHES,
  PLAZA_POND,
  PLAZA_SQUARE,
} from "../../packages/shared/src/plaza";
import { openPlaza } from "../../tests/visual/helpers";
import { bringCrowd, type Walker } from "./crowd";
import { DAY } from "./pet-days";

const OUT =
  (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/manners";
const LOOKS = process.env.LOOK?.split(",") ?? [];
const FPS = 24;
type XY = [number, number];
const SQ = PLAZA_SQUARE,
  POND = PLAZA_POND;
const CAST = ["pyranda", "coilemur", "lumoth", "mossloth", "shadopus"];

interface Scene {
  name: string;
  seconds: number;
  /** When it starts (ms), and where you stand, found from the day's plan. */
  setUp: (now: number) => {
    start: number;
    you: XY;
    others?: { beat: XY[]; from: number }[];
  };
  /** It starts once a butterfly is this near your side (px): it comes to
   *  whoever it likes of those who stand still. */
  butterfly?: number;
  /** What the close-up follows. */
  follow: "corgi" | "cat" | XY;
}

/** The next time its plan passes the test. */
function when(
  pet: keyof typeof DAY,
  from: number,
  is: (p: Plan, t: number) => boolean,
) {
  for (let t = from; t < from + 7_200_000; t += 50)
    if (is(DAY[pet](t), t)) return t;
  throw new Error(`manners film: the ${pet} never does that in two hours`);
}
const walking = (p: Plan) => p.do === "walk" && p.left === 0;
/** A long straight walk: when it is half way, and where. */
function midWalk(pet: keyof typeof DAY, from: number, across = false) {
  const t = when(pet, from, (p, t) => {
    const a = DAY[pet](t - 1600),
      b = DAY[pet](t + 1600);
    return (
      walking(a) &&
      walking(p) &&
      walking(b) &&
      Math.hypot(a.x + b.x - 2 * p.x, a.y + b.y - 2 * p.y) < 6 &&
      (!across || Math.abs(b.y - a.y) > Math.abs(b.x - a.x))
    );
  });
  return { t, at: DAY[pet](t), next: DAY[pet](t + 400) };
}

const onPath = (pet: keyof typeof DAY, across: boolean) => (now: number) => {
  const { t, at } = midWalk(pet, now, across);
  return { start: t - 2600, you: [at.x, at.y] as XY };
};
/** Somebody walks up to where it lies, and stays there. */
const onIts = (pet: keyof typeof DAY) => (now: number) => {
  const t = when(
      pet,
      now,
      (p) => p.do === "lie" && p.left > 8 && p.seated === 0,
    ),
    at = DAY[pet](t);
  return {
    start: t - 500,
    you: [at.x - 110, at.y + 60] as XY,
    others: [
      {
        from: 1,
        beat: [
          [at.x + 260, at.y + 10],
          [at.x + 3, at.y + 2],
        ] as XY[],
      },
    ],
  };
};
const SCENES: Scene[] = [
  {
    name: "1-corgi-round",
    seconds: 6,
    setUp: onPath("corgi", false),
    follow: "corgi",
  },
  {
    name: "2-corgi-round-across",
    seconds: 6,
    setUp: onPath("corgi", true),
    follow: "corgi",
  },
  {
    name: "3-corgi-runner",
    seconds: 6,
    setUp(now) {
      const { t, at, next } = midWalk("corgi", now),
        d = Math.hypot(next.x - at.x, next.y - at.y),
        ux = (next.x - at.x) / d,
        uy = (next.y - at.y) / d;
      return {
        start: t - 1900,
        you: [at.x - ux * 30 - uy * 130, at.y - uy * 30 + ux * 130],
        // Running at it, nose to nose.
        others: [
          {
            from: 0.4,
            beat: [
              [at.x + ux * 380, at.y + uy * 380],
              [at.x - ux * 600, at.y - uy * 600],
            ],
          },
        ],
      };
    },
    follow: "corgi",
  },
  {
    name: "4-corgi-crowd",
    seconds: 7,
    setUp(now) {
      const { t, at, next } = midWalk("corgi", now),
        d = Math.hypot(next.x - at.x, next.y - at.y),
        ux = (next.x - at.x) / d,
        uy = (next.y - at.y) / d,
        by = (f: number, l: number): XY => [
          at.x + ux * f - uy * l,
          at.y + uy * f + ux * l,
        ];
      return {
        start: t - 2800,
        you: by(-10, 8),
        others: [
          by(30, -46),
          by(70, 30),
          by(-50, -50),
          by(-30, 64),
          by(110, -20),
        ].map((p) => ({ from: 0, beat: [p] })),
      };
    },
    follow: "corgi",
  },
  { name: "5-corgi-nap", seconds: 8, setUp: onIts("corgi"), follow: "corgi" },
  {
    name: "6-cat-round",
    seconds: 8,
    setUp: onPath("cat", false),
    follow: "cat",
  },
  { name: "6b-cat-slips", seconds: 8, setUp: onIts("cat"), follow: "cat" },
  {
    name: "7-birds",
    seconds: 16,
    setUp: (now) => ({
      start: now,
      you: [SQ.x - 170, SQ.y + 110],
      others: [
        {
          from: 11.5,
          beat: [
            [SQ.x - 420, SQ.y + 125],
            [SQ.x + 300, SQ.y + 165],
          ],
        },
      ],
    }),
    follow: [SQ.x - 170, SQ.y + 110],
  },
  {
    name: "8-pond",
    seconds: 16,
    setUp: (now) => ({ start: now, you: [POND.x + 110, POND.y + POND.ry + 6] }),
    follow: [POND.x + 110, POND.y + POND.ry - 60],
  },
  {
    name: "9-butterfly",
    seconds: 14,
    butterfly: 50,
    setUp: (now) => ({
      start: now,
      you: [PLAZA_BUSHES[0].x + 104, PLAZA_BUSHES[0].y + 62],
    }),
    follow: [PLAZA_BUSHES[0].x + 84, PLAZA_BUSHES[0].y + 52],
  },
];

const tick = (page: Page, seconds: number) =>
  page.clock.runFor(Math.round(seconds * 1000));

for (const s of SCENES)
  test(`manners film ${s.name}`, async ({ browser }) => {
    test.skip(!LOOKS.includes("manners-film"));
    test.setTimeout(600_000);
    const page = await (
      await browser.newContext({
        viewport: { width: 852, height: 393 },
        deviceScaleFactor: 2,
      })
    ).newPage();
    // Before the page opens: its server's ticks go by the film's clock too.
    await page.clock.install();
    await openPlaza(page);
    const { start, you, others = [] } = s.setUp(Date.now() + 25_000);
    await page.evaluate(([x, y]) => {
      const w = window as any;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      w.__plaza.setTod(0.42);
      // The townsfolk keep away: these people are the scene's own.
      for (const f of w.__plazaWorld.copies.get(1).folk) {
        Object.assign(f.body, { x: 1350, y: 560 });
        Object.assign(f, { tx: 1350, ty: 560, wait: 1e9 });
      }
    }, you);
    const crowdAt = (i: number) =>
      others.filter((o) => Math.round(o.from * FPS) <= i);
    const bring = (n: number) =>
      bringCrowd(
        page,
        others.slice(0, n).map((o, i): Walker => ({
          character: CAST[i],
          name: ["Mochi", "Pip", "Lulu", "Moss", "Inky"][i],
          beat: o.beat,
          once: true,
        })),
      );
    await page.clock.pauseAt(start - 2000);
    for (let i = 0; i < 20; i++) await tick(page, 0.1);
    for (let i = 0; s.butterfly && i < 3000; i++) {
      const near = await page.evaluate(() => {
        const p = (window as any).__plaza;
        return Math.min(
          ...p
            .animals()
            .butterflies.map((b: any) =>
              Math.hypot(Math.abs(b.x - p.P.x) - 46, b.y - p.P.y + 16),
            ),
        );
      });
      if (near < s.butterfly) break;
      await tick(page, 0.1);
    }
    const dir = `${OUT}/${s.name}`,
      where: unknown[] = [];
    mkdirSync(dir, { recursive: true });
    let here = 0;
    for (let i = 0; i < s.seconds * FPS; i++) {
      const n = crowdAt(i).length;
      if (n > here) await bring((here = n));
      await page.evaluate(() => {
        const p = (window as any).__plaza;
        p.P.emoteT = 0;
        for (const b of p.others.values()) b.emoteT = 0;
      });
      await tick(page, 1 / FPS);
      where.push(
        await page.evaluate((follow) => {
          const p = (window as any).__plaza,
            a =
              typeof follow === "string"
                ? p.animals()[follow]
                : { x: follow[0], y: follow[1] },
            v = p.view();
          return {
            x: (a.x - v.x0) * v.z,
            y: (a.y - v.y0) * v.z,
            z: v.z,
            st: a.st,
            heading: a.heading,
            nearest: Math.min(
              ...[p.P, ...p.others.values()].map((b: any) =>
                Math.hypot(b.x - a.x, b.y - a.y),
              ),
            ),
          };
        }, s.follow),
      );
      await page.screenshot({
        path: `${dir}/${String(i).padStart(4, "0")}.png`,
        animations: "allow",
      });
    }
    writeFileSync(`${dir}/where.json`, JSON.stringify(where));
    await page.context().close();
  });
