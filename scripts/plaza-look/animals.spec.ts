// The Plaza's animals in the real game, for judging their drawing beside
// another checkout's (playwright.config.ts here says how to run it):
//
//   LOOK=animals       the corgi, the pigeons, the cat and the ducks where
//                      they live, by day and by night, at two phone sizes
//   LOOK=animals-walk  frames of them walking past, one every 1/30 s of the
//                      game's own clock, however slow this machine draws:
//                      ffmpeg -framerate 30 -i walk/%04d.png walk.mp4
//
//   LOOK=animals-film  frames of every animal in the real Plaza, by the pond
//                      and by the cat's bench, by day and by night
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

/** Every animal in two scenes of the real Plaza, by day and by night. The
 *  butterflies over the lawn and the dragonflies keep to paths of their own,
 *  so they stay in view; all else is the game's, sent on its way at the start
 *  or at the frame named. At `LEAPS_AT` all three koi leap and the ducks
 *  upend. */
const FLIERS = {
  butterflies: [
    [-150, -30],
    [-105, -62],
    [-60, -36],
    [70, -56],
    [120, -24],
    [165, -58],
    [-190, -66],
  ],
  dragonflies: {
    "#4fd0ff": [-120, 90],
    "#ff7fb8": [-60, 120],
    "#8fe36a": [30, 100],
  },
};
const LEAPS_AT = [45, 125];
/** Places are off your feet; a pigeon takes wing at the frame `flies`. */
const SCENES = {
  pond: {
    you: [2210, 1300],
    dog: { from: [-300, -34], to: [330, -34] },
    sparrow: { from: [-130, 24], to: [-70, 24] },
    pigeons: [
      { from: [40, 14], to: [130, 14], flies: 0 },
      { from: [90, -88], to: [-260, -60], flies: 100 },
    ],
    frames: 180,
  },
  bench: {
    you: [1085, 700],
    dog: { from: [-75, 60], to: [-75, 60] },
    sparrow: { from: [120, 62], to: [60, 62] },
    pigeons: [
      { from: [-190, 44], to: [-110, 44], flies: 0 },
      { from: [60, 92], to: [-40, 92], flies: 0 },
    ],
    frames: 150,
  },
} as const;

/** Keeps the fliers over the lawn and the pond on their own paths. */
const steerFliers = async (page: Page, [x, y]: readonly [number, number]) =>
  page.evaluate(
    async ({ gfx, FLIERS, x, y }) => {
      const { GFX } = await import(/* @vite-ignore */ gfx),
        { butterfly, dragonfly } = GFX,
        order = new Map<object, number>();
      GFX.butterfly = (...a: any[]) => {
        const [g, t, , , c, s, who] = a;
        // The little ones round the trees are the game's.
        if (s < 1) return butterfly(...a);
        if (!order.has(who)) order.set(who, order.size);
        const i = order.get(who)! % FLIERS.butterflies.length,
          [dx, dy] = FLIERS.butterflies[i];
        butterfly(
          g,
          t,
          x + dx + Math.sin(t * 0.7 + i) * 26 + Math.sin(t * 1.9 + i) * 9,
          y + dy + Math.cos(t * 0.9 + i) * 12 + Math.sin(t * 3 + i) * 4,
          c,
          s,
          who,
        );
      };
      GFX.dragonfly = (...a: any[]) => {
        const [g, t, , , , c, who] = a,
          [dx, dy] = (FLIERS.dragonflies as any)[c],
          u = t * 0.6 + dx + 500,
          hop = Math.floor(u) + Math.min(1, (u % 1) * 4) ** 2,
          from = Math.floor(hop),
          spot = (k: number) => Math.sin(k * 2.4 + dy) * 34;
        dragonfly(
          g,
          t,
          x + dx + spot(from) + (spot(from + 1) - spot(from)) * (hop - from),
          y + dy - 34 + Math.sin(t * 5 + dx) * 2,
          spot(from + 1) > spot(from) ? 1 : -1,
          c,
          who,
        );
      };
    },
    { gfx: await gfxOf(page), FLIERS, x, y },
  );

for (const [name, scene] of Object.entries(SCENES))
  for (const [when, tod] of TIMES)
    test(`animals film ${name} ${when}`, async ({ browser }) => {
      test.skip(!SETS.includes("animals-film"));
      const ctx = await browser.newContext({
          viewport: { width: 844, height: 390 },
          deviceScaleFactor: 2,
        }),
        page = await ctx.newPage();
      await openAll(page);
      if (name === "pond") await steerFliers(page, scene.you);
      await page.evaluate(
        ({ you: [x, y], tod }) => {
          const w = window as any;
          w.__plazaPosition(x, y);
          w.__plaza.place({ x, y, vx: 0, vy: 0 });
          w.__plaza.setTod(tod);
          for (const b of w.__plaza.animals().pigeons)
            Object.assign(b, { x: 60, y: 60, fly: 0, z: 0, wait: 99 });
        },
        { you: scene.you, tod },
      );
      await stopClock(page);
      // No koi leaps but when they all do.
      await page.evaluate(() => {
        const w = window as any,
          chance = Math.random;
        Math.random = () => w.__chance ?? 0.02 + chance() * 0.98;
      });
      for (let i = 0; i < 18; i++) await tick(page, 0.1);
      await page.evaluate(({ you: [x, y], dog, sparrow, pigeons }) => {
        const p = (window as any).__plaza,
          birds = p.animals().pigeons,
          of = (kind: string) => birds.filter((b: any) => b.kind === kind),
          send = (b: any, o: { from: any; to: any }) =>
            Object.assign(
              b,
              { x: x + o.from[0], y: y + o.from[1], st: "walk", wait: 0 },
              { tx: x + o.to[0], ty: y + o.to[1], fly: 0, z: 0 },
            );
        p.place({ x, y, vx: 0, vy: 0 });
        p.sendPet(
          x + dog.from[0],
          y + dog.from[1],
          x + dog.to[0],
          y + dog.to[1],
        );
        send(of("sparrow")[0], sparrow);
        pigeons.forEach((o, i) => send(of("pigeon")[i], o));
      }, scene);
      const dir = `${OUT}/film/${name}-${when}`;
      mkdirSync(dir, { recursive: true });
      for (let i = 0; i < scene.frames; i++) {
        await page.evaluate(
          ({ leap, away }) => {
            const w = window as any;
            w.__chance = leap ? 0.00001 : undefined;
            if (away >= 0)
              w.__plaza
                .animals()
                .pigeons.filter((b: any) => b.kind === "pigeon")[away].fly =
                2.32;
          },
          {
            leap: LEAPS_AT.includes(i),
            away: scene.pigeons.findIndex((o) => o.flies && o.flies === i),
          },
        );
        await tick(page, 1 / 30);
        await page.screenshot({
          path: `${dir}/${String(i).padStart(4, "0")}.png`,
          animations: "allow",
        });
      }
      await ctx.close();
    });
