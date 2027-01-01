// The Plaza's corgi and cat going about their day in the real game, for
// judging how they behave (playwright.config.ts here says how to run it):
//
//   LOOK=pets-film PET=corgi     each scene's frames, 24 to a second of the
//                                game's own clock, and where the animal is on
//                                each (`where.json`), to cut a close-up
//
//   PET_GRAPHICS=low, PET_CALM=1  on Low, with Reduce motion on
//
// Nothing is posed: each scene waits for the moment the timetable
// (plaza/animals/timetable.ts) brings the animal there, and puts people by it.
import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import {
  CAT_SPEED,
  CAT_TURN_S,
  catPlaces,
} from "../../apps/client/src/plaza/animals/cat-mind";
import {
  CORGI_PLACES,
  CORGI_SPEED,
  CORGI_TURN_S,
} from "../../apps/client/src/plaza/animals/corgi-mind";
import {
  makeTimetable,
  type Plan,
} from "../../apps/client/src/plaza/animals/timetable";
import { plazaPath } from "../../apps/client/src/plaza/plaza-path";
import { PLAZA_BENCHES } from "../../packages/shared/src/plaza";
import { openPlaza } from "../../tests/visual/helpers";
import { bringCrowd, type Walker } from "./crowd";

const OUT = (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/pets";
const LOOKS = process.env.LOOK?.split(",") ?? [];
const FPS = 24;
const DAY = {
  corgi: makeTimetable({
    places: CORGI_PLACES,
    turnS: CORGI_TURN_S,
    speed: CORGI_SPEED,
    seed: 11,
    route: plazaPath,
  }),
  cat: makeTimetable({
    places: catPlaces(PLAZA_BENCHES[2]),
    turnS: CAT_TURN_S,
    speed: CAT_SPEED,
    seed: 29,
    home: { name: "its bench", turns: 2, every: 4 },
    route: plazaPath,
  }),
};
interface Scene {
  name: string;
  pet: keyof typeof DAY;
  /** The place, what it must be doing there, and from how long before. */
  at: string;
  doing: string;
  before: number;
  seconds: number;
  /** Where you stand, off the place. */
  you: [number, number];
  night?: boolean;
  /** An emote of yours, this far in (s). */
  emote?: number;
  /** Somebody walking by, from 1 s in: from and to, off the place. */
  walks?: [number, number][];
}
const SCENES: Scene[] = [
  {
    name: "1-sniff",
    pet: "corgi",
    at: "the flower bush",
    doing: "sniff",
    before: 2.4,
    seconds: 7,
    you: [-130, 60],
  },
  {
    name: "2-dig",
    pet: "corgi",
    at: "the orange tree",
    doing: "sniff",
    before: 1,
    seconds: 10,
    you: [-140, 50],
  },
  {
    name: "3-friend",
    pet: "corgi",
    at: "the middle of the square",
    doing: "sit",
    before: 1.4,
    seconds: 10,
    you: [70, 62],
    emote: 5.6,
  },
  {
    name: "4-walker",
    pet: "corgi",
    at: "the middle of the square",
    doing: "bow",
    before: 0.8,
    seconds: 6,
    you: [120, 130],
    walks: [
      [-330, 50],
      [1100, 50],
    ],
  },
  {
    name: "5-nap",
    pet: "corgi",
    at: "the quiet lawn",
    doing: "yawn",
    before: 1,
    seconds: 8,
    you: [-150, 60],
  },
  {
    name: "6-night",
    pet: "corgi",
    at: "the quiet lawn",
    doing: "yawn",
    before: 1,
    seconds: 11,
    you: [-150, 60],
    night: true,
  },
  {
    name: "1-down",
    pet: "cat",
    at: "its bench",
    doing: "pounce",
    before: 1,
    seconds: 4,
    you: [-140, 90],
  },
  {
    name: "2-claw",
    pet: "cat",
    at: "the apple tree",
    doing: "claw",
    before: 2,
    seconds: 9.6,
    you: [150, 60],
  },
  {
    name: "3-hunt",
    pet: "cat",
    at: "the lawn by the orange tree",
    doing: "stalk",
    before: 2.6,
    seconds: 11.5,
    you: [-95, 100],
  },
  {
    name: "4-rub",
    pet: "cat",
    at: "the lamp by the track",
    doing: "rub",
    before: 1.5,
    seconds: 7,
    you: [-130, 70],
  },
  {
    name: "5-friend",
    pet: "cat",
    at: "the pond",
    doing: "lookDown",
    before: 1.5,
    seconds: 8,
    you: [-95, 60],
  },
  {
    name: "6-night",
    pet: "cat",
    at: "the stage's corner",
    doing: "wash",
    before: 1.5,
    seconds: 9,
    you: [-150, 70],
    night: true,
  },
  {
    name: "7-crowd",
    pet: "cat",
    at: "the stage's corner",
    doing: "wash",
    before: 1.5,
    seconds: 7.5,
    you: [46, 36],
  },
  {
    name: "8-eyes",
    pet: "cat",
    at: "the pond",
    doing: "lookDown",
    before: 3,
    seconds: 7,
    you: [-170, 40],
    night: true,
  },
];

/** The next time (ms) a scene's moment comes. */
function momentOf(s: Scene, from: number): number {
  let was: Plan | null = null;
  for (let t = from; t < from + 3_600_000; t += 50) {
    const p = DAY[s.pet](t);
    if (
      p.place.name === s.at &&
      p.do === s.doing &&
      was &&
      was.do !== s.doing &&
      (s.at !== "its bench" || was.do !== "walk")
    )
      return t;
    was = p;
  }
  throw new Error(`pets film: ${s.name} never comes in an hour`);
}
const tick = (page: Page, seconds: number) =>
  page.clock.runFor(Math.round(seconds * 1000));

for (const s of SCENES)
  test(`pets film ${s.pet} ${s.name}`, async ({ browser }) => {
    test.skip(!LOOKS.includes("pets-film"));
    test.setTimeout(600_000);
    const page = await (
      await browser.newContext({
        viewport: { width: 852, height: 393 },
        deviceScaleFactor: 2,
        reducedMotion: process.env.PET_CALM ? "reduce" : null,
      })
    ).newPage();
    await page.addInitScript(
      (g) => g && localStorage.setItem("ea-graphics", g),
      process.env.PET_GRAPHICS,
    );
    await openPlaza(page);
    const place = DAY[s.pet](momentOf(s, Date.now())).place,
      [x, y] = [place.x + s.you[0], place.y + s.you[1]],
      start = momentOf(s, Date.now() + 20_000) - s.before * 1000;
    await page.evaluate(
      ([x, y, tod]) => {
        const w = window as any;
        w.__plazaPosition(x, y);
        w.__plaza.place({ x, y, vx: 0, vy: 0 });
        w.__plaza.setTod(tod);
      },
      [x, y, s.night ? 0.02 : 0.42],
    );
    if (s.walks)
      // The townsfolk keep away: it is this walker it goes with.
      await page.evaluate(() => {
        for (const f of (window as any).__plazaWorld.copies.get(1).folk) {
          Object.assign(f.body, { x: 1350, y: 560 });
          Object.assign(f, { tx: 1350, ty: 560, wait: 1e9 });
        }
      });
    await page.clock.install();
    await page.clock.pauseAt(start - 2000);
    for (let i = 0; i < 20; i++) await tick(page, 0.1);
    const dir = `${OUT}/${s.pet}/${s.name}`,
      where: unknown[] = [];
    mkdirSync(dir, { recursive: true });
    for (let i = 0; i < s.seconds * FPS; i++) {
      if (s.emote && i === Math.round(s.emote * FPS))
        await page.evaluate(() => {
          const p = (window as any).__plaza;
          p.showEmote(p.P, "👋");
        });
      if (s.walks && i === FPS)
        await bringCrowd(page, [
          {
            character: "pyranda",
            name: "Mochi",
            beat: s.walks.map(([dx, dy]) => [place.x + dx, place.y + dy]),
          } satisfies Walker,
        ]);
      // Only your own emote: a stroller's would set the corgi rolling.
      await page.evaluate(() => {
        for (const b of (window as any).__plaza.others.values()) b.emoteT = 0;
      });
      await tick(page, 1 / FPS);
      where.push(
        await page.evaluate((pet) => {
          const p = (window as any).__plaza,
            a = p.animals()[pet],
            v = p.view();
          return {
            x: (a.x - v.x0) * v.z,
            y: (a.y - v.y0) * v.z,
            st: a.st,
            heading: a.heading,
            near: [p.P, ...p.others.values()]
              .filter((b: any) => Math.hypot(b.x - a.x, b.y - a.y) < 170)
              .map((b: any) => [
                b.name,
                Math.round(b.x - a.x),
                Math.round(b.y - a.y),
                Math.round(b.sp),
              ]),
          };
        }, s.pet),
      );
      await page.screenshot({
        path: `${dir}/${String(i).padStart(4, "0")}.png`,
        animations: "allow",
      });
    }
    writeFileSync(`${dir}/where.json`, JSON.stringify(where));
    await page.context().close();
  });
