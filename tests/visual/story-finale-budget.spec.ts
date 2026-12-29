import { expect, test } from "@playwright/test";
import { FFA_LIMITS, LIMITS } from "./effect-limits";
import { countTextures, instrument, label, type Made } from "./made-in-fight";
import { onceQuiet, openFloorRoom, type FloorRoom } from "./story-floor-room";

/*
 * The finale's rooms, and chapter 4's mortar, played live, start to end, on
 * High (the heaviest): no frame draws more effects than one champion's kit may
 * (effect-budget.spec.ts; in Shh, friends and Echoes fight too, and their kits'
 * particles add up, as in a free-for-all), and nothing is made or fetched in
 * the fight (match-nothing-loads.spec.ts).
 */
const ROOMS: readonly {
  scene: FloorRoom["scene"];
  /** Until the room comes to this step, or for this long (s of its own: a
   *  slow renderer takes longer over them). */
  until?: string;
  seconds: number;
  /** Friends and Echoes fight in it: up to five kits at once. */
  crowd?: true;
}[] = [
  { scene: "octave", until: "hang", seconds: 80 },
  { scene: "tussle", until: "note", seconds: 30 },
  { scene: "shy", seconds: 14, crowd: true },
  { scene: "pound", seconds: 14 },
];

for (const { scene, until, seconds, crowd } of ROOMS)
  test(`${scene} keeps to a fight's budgets`, async ({ browser }) => {
    test.setTimeout(420_000);
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem("ea-perf", "1");
      localStorage.setItem("ea-graphics", "high");
    });
    await instrument(page, "__floorGame");
    const errors = await openFloorRoom(
      page,
      { lang: "en" },
      { scene, lastPage: scene === "tussle" },
    );
    await onceQuiet(page);
    await countTextures(page, "__floorGame");
    const { peak, steps, made } = await page.evaluate(
      async ({ scene, until, seconds }) => {
        const w = window as any,
          game = w.__floorGame,
          floor = w.__floor;
        const peak = {
          glowCover: 0,
          softCover: 0,
          pictureCover: 0,
          particles: 0,
          points: 0,
        };
        const step = game.loop.callback;
        game.loop.callback = (time: number, delta: number) => {
          step(time, delta);
          const perf = w.__arenaPerf;
          if (!perf) return;
          const now = { ...perf.fx(), points: perf.points() };
          for (const key of Object.keys(peak) as (keyof typeof peak)[])
            peak[key] = Math.max(peak[key], now[key]);
        };
        const told = () => {
          const { octave, tussle } = floor.arena.snapshot().story ?? {};
          return (octave ?? tussle)?.step as string | undefined;
        };
        const seen = new Set<string>();
        let t = 0;
        const stop = floor.play(() => {
          t += 1 / 30;
          seen.add(told() ?? "");
          if (scene === "octave") return "dance";
          if (scene === "tussle")
            return told() === "bonk" && t > 6 ? { skill: 3 } : {};
          // Walk at it, hold still, cast at it: all it does.
          return { dy: t < 1.4 ? -1 : 0, basic: t > 8 && t < 8.1 };
        });
        await new Promise<void>((done) => {
          const timer = setInterval(() => {
            if (t < seconds && !(until && told() === until)) return;
            clearInterval(timer);
            // …and what its last step begins, a second and a half.
            setTimeout(done, 1500);
          }, 100);
        });
        stop();
        w.__live = false;
        return {
          peak,
          steps: [...seen],
          made: w.__made as Made,
        };
      },
      { scene, until, seconds },
    );
    console.log(`FINALE_BUDGET ${scene} ${JSON.stringify(peak)}`);
    if (until) expect(steps).toContain(until);
    expect(peak.glowCover, "it drew some light").toBeGreaterThan(0);
    // Its light and smoke stay within one kit's, crowd or not. Shh's two
    // friends and two Echoes landing their hits together made 171 to 457
    // particles over 9 runs (29 Dec 2026), none of them the room's own.
    const limits = {
      ...LIMITS,
      ...(crowd && { particles: FFA_LIMITS.particles }),
    };
    for (const key of Object.keys(limits) as (keyof typeof limits)[])
      expect(peak[key], key).toBeLessThanOrEqual(limits[key]);
    // (A floating number, "-1", is a label's own canvas.)
    const textures = made.textures.filter((key) => !label(key));
    const { reads, fetched, decodes, from } = made;
    expect({ textures, reads, fetched, decodes }, from.join("\n")).toEqual({
      textures: [],
      reads: [],
      fetched: [],
      decodes: 0,
    });
    expect(errors).toEqual([]);
    await context.close();
  });
