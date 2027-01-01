// The Plaza's animals in the real game, for judging their drawing beside
// another checkout's (playwright.config.ts here says how to run it):
//
//   LOOK=animals       the corgi, the pigeons, the cat and the ducks where
//                      they live, by day and by night, at two phone sizes
//   LOOK=animals-walk  frames of them walking past, one every 1/30 s of the
//                      game's own clock, however slow this machine draws:
//                      ffmpeg -framerate 30 -i walk/%04d.png walk.mp4
//
// The cat and the ducks never walk in the game. A checkout whose cat and
// ducks have a walk shows it in the second set; the others leave them out.
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";

const OUT =
  (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/animals";
const SETS = process.env.LOOK?.split(",") ?? [];
const SIZES = [
  { name: "844x390", width: 844, height: 390 },
  { name: "667x375", width: 667, height: 375 },
];
const TIMES = [
  ["day", 0.42],
  ["night", 0.02],
] as const;

type Spot = {
  /** Where you stand. */
  you: [number, number];
  /** The corgi: where, and what it does. */
  dog?: [number, number, string];
  /** Pigeons, the same. */
  pigeons?: [number, number, string][];
  /** The drake's place on its path round the pond, and who dabbles. */
  ducks?: { at: number; dabbles: number };
};
const PECKING: Spot["pigeons"] = [
  [-125, -34, "walk"],
  [-72, 6, "peck"],
  [-150, 14, "idle"],
];
const beside = (x: number, y: number): Spot => ({
  you: [x, y],
  dog: [x + 58, y + 14, "walk"],
  pigeons: PECKING!.map(([dx, dy, st]) => [x + dx, y + dy, st]),
});
const SPOTS: Record<string, Spot> = {
  paving: beside(1350, 1090),
  lawn: beside(2250, 1295),
  "bench-asleep": { you: [1130, 720], dog: [1075, 745, "sit"] },
  "bench-awake": { you: [1085, 700], dog: [1010, 760, "idle"] },
  pond: { you: [2290, 1322], ducks: { at: 4, dabbles: 1 } },
};

/** The address the page itself loaded its drawings from: a harness server
 *  that has seen an edit serves them under a new one, and importing the plain
 *  path would hook a second copy nobody draws with. */
const gfxOf = (page: Page) =>
  page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map((e) => e.name)
      .filter((n) => /hub-art\/gfx\.ts/.test(n))
      .pop()!,
  );

/** The Plaza, with room in the page's list of files for every one of them. */
async function openAll(page: Page) {
  await page.addInitScript(() => performance.setResourceTimingBufferSize(9999));
  await openPlaza(page);
}

/** From now on time passes only as `tick` says. */
async function stopClock(page: Page) {
  await page.clock.install();
  await page.clock.pauseAt(Date.now() + 1000);
}
const tick = (page: Page, seconds: number) =>
  page.clock.runFor(Math.round(seconds * 1000));

/** Stand at a spot with its animals in their poses. */
async function arrange(page: Page, spot: Spot, tod: number) {
  await page.evaluate(
    ({ spot, tod }) => {
      const w = window as any,
        [x, y] = spot.you;
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      w.__plaza.setTod(tod);
      const { pigeons } = w.__plaza.animals();
      pigeons
        .filter((b: any) => b.kind === "pigeon")
        .forEach((b: any, i: number) => {
          const [px, py, st] = spot.pigeons?.[i] ?? [60, 60 + i * 30, "idle"];
          Object.assign(b, { x: px, y: py, st, fly: 0, z: 0, face: 1 });
          Object.assign(b, { wait: st === "walk" ? 0 : 60 });
          Object.assign(b, { tx: px + 300, ty: py });
        });
      const [dx, dy, st] = spot.dog ?? [60, 200, "sit"];
      w.__dogDoes = st;
      w.__plaza.sendPet(dx, dy, dx + (st === "walk" ? 400 : 0), dy);
      if (spot.ducks) {
        const ducks = w.__plaza.ducks();
        ducks[0].a = spot.ducks.at;
        ducks[spot.ducks.dabbles].dab = 60;
      }
    },
    { spot, tod },
  );
}

/** The corgi's own part of a scene: what `__dogDoes` says while it stands. */
const poseDog = async (page: Page) =>
  page.evaluate(
    async (gfx) => {
      const { GFX } = await import(/* @vite-ignore */ gfx),
        dog = GFX.dog;
      GFX.dog = (g: unknown, ...a: any[]) => {
        const st = a.findIndex((v) => ["sit", "idle", "bark"].includes(v)),
          does = (window as any).__dogDoes;
        if (st >= 0 && does !== "walk") a[st] = does;
        return dog(g, ...a);
      };
    },
    await gfxOf(page),
  );

for (const size of SIZES)
  test(`animals ${size.name}`, async ({ browser }) => {
    test.skip(!SETS.includes("animals"));
    const ctx = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        deviceScaleFactor: 2,
      }),
      page = await ctx.newPage();
    await openAll(page);
    await poseDog(page);
    mkdirSync(OUT, { recursive: true });
    await stopClock(page);
    for (const [when, tod] of TIMES)
      for (const [name, spot] of Object.entries(SPOTS)) {
        await arrange(page, spot, tod);
        // The camera eases to you; then the animals take their places again.
        for (let i = 0; i < 16; i++) await tick(page, 0.1);
        await arrange(page, spot, tod);
        for (let i = 0; i < 18; i++) await tick(page, 1 / 30);
        await page.screenshot({
          path: `${OUT}/${name}-${when}-${size.name}.png`,
          animations: "allow",
        });
      }
    console.log(
      `zoom at ${size.name}:`,
      await page.evaluate(() => (window as any).__plaza.view().z),
    );
    await ctx.close();
  });

/** Who walks past, from where (off your feet), how fast (px a second), and
 *  how far before it turns back. */
const WALKERS = {
  dog: { dx: -190, dy: 56, speed: 120, far: 380, rest: 1.4 },
  cat: { dx: -90, dy: 98, speed: 44, far: 150, rest: 0 },
  pigeon: { dx: 20, dy: 136, speed: 34, far: 130, rest: 0.8 },
  duck: { dx: -150, dy: 138, speed: 26, far: 110, rest: 0 },
};

test("animals walk", async ({ browser }) => {
  test.skip(!SETS.includes("animals-walk"));
  const ctx = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
    }),
    page = await ctx.newPage();
  await openAll(page);
  // Grass above, the cobbled path below.
  const [x, y] = [1700, 1290];
  await page.evaluate(
    async ({ gfx, WALKERS, x, y }) => {
      const { GFX } = await import(/* @vite-ignore */ gfx),
        w = window as any,
        dog = GFX.dog,
        breeds = !!GFX.BREEDS,
        whose = { dog: {}, cat: {}, pigeon: {}, duck: {} } as any;
      const draw: any = {
        dog: (g: any, st: string, t: number, x: number, y: number, f: number) =>
          dog(g, ...(breeds ? ["corgi"] : []), st, t, x, y, 0.8, f, {
            collar: "#4fb3ff",
            pant: st === "idle",
            who: whose.dog,
          }),
        cat: (g: any, st: string, t: number, x: number, y: number, f: number) =>
          GFX.cat(g, st, t, x, y, 1.15, f, whose.cat),
        pigeon: (
          g: any,
          st: string,
          t: number,
          x: number,
          y: number,
          f: number,
        ) => GFX.bird(g, "pigeon", st, t, x, y, 1.05, f, whose.pigeon),
        duck: (
          g: any,
          st: string,
          t: number,
          x: number,
          y: number,
          f: number,
        ) =>
          GFX.duck(g, "drake", st, t, x, y, 1.25, f, true, false, whose.duck),
      };
      // Drawn where the corgi is, off in a corner of the view.
      GFX.dog = (g: any, ...a: any[]) => {
        const t = a.find((v) => typeof v === "number");
        w.__start ??= t;
        const u = t - w.__start;
        for (const [kind, o] of Object.entries(WALKERS).sort(
          (p, q) => p[1].dy - q[1].dy,
        )) {
          if (breeds && (kind === "cat" || kind === "duck")) continue;
          const leg = o.far / o.speed + o.rest,
            n = Math.floor(u / leg),
            gone = Math.min(o.far, (u - n * leg) * o.speed),
            back = n % 2 === 1,
            still = gone >= o.far;
          draw[kind](
            g,
            still ? (kind === "pigeon" ? "peck" : "idle") : "walk",
            t,
            x + o.dx + (back ? o.far - gone : gone),
            y + o.dy,
            back ? -1 : 1,
          );
        }
      };
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      for (const b of w.__plaza.animals().pigeons)
        Object.assign(b, { x: 60, y: 60, fly: 0, z: 0, wait: 99, st: "idle" });
    },
    { gfx: await gfxOf(page), WALKERS, x, y },
  );
  await page.waitForTimeout(1600);
  mkdirSync(`${OUT}/walk`, { recursive: true });
  await stopClock(page);
  await page.evaluate(() => ((window as any).__start = undefined));
  const box = { x: 172, y: 95, width: 500, height: 290 };
  for (let i = 0; i < 240; i++) {
    // The corgi kept in one place in front of you all, so it is always in view.
    await page.evaluate(
      ([x, y]) => (window as any).__plaza.sendPet(x, y + 170, x, y + 170),
      [x, y],
    );
    await tick(page, i % 3 ? 0.033 : 0.034);
    await page.screenshot({
      path: `${OUT}/walk/${String(i).padStart(4, "0")}.png`,
      clip: box,
      animations: "allow",
    });
  }
  await ctx.close();
});
