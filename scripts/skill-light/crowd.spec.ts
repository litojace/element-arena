/**
 * A crowded fight without and with the light of skills: six fighters, two of
 * them Cindrake, all holding their basic attack (MOVE=0 to 3: that skill, cast
 * once). Writes the same moments of both to OUT, and prints how much light lay
 * on the floor. GRAPHICS=high|low, COURT.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { test, type Page } from "@playwright/test";
import { mean } from "../effect-sheets/frame-time";
import {
  FPS,
  cast,
  openMatch,
  seat,
  step,
  type Seat,
  type Slot,
} from "../effect-sheets/stage";

const OUT = process.env.OUT ?? "test-results/skill-light/crowd";
const COURT = process.env.COURT ?? "lantern-yard";
const MOVE: Slot =
  process.env.MOVE === undefined ? "basic" : Number(process.env.MOVE);
/** Two sides close together, each next to whom it aims at. */
const SEATS: Seat[] = [
  { id: "me", champion: "cindrake", dx: 0, dy: 0, aimsAt: "b1" },
  { id: "b1", champion: "cindrake", dx: 105, dy: 5, team: 1, aimsAt: "me" },
  { id: "a2", champion: "terradon", dx: -20, dy: 105, aimsAt: "b2" },
  { id: "b2", champion: "pyranda", dx: 100, dy: 110, team: 1, aimsAt: "a2" },
  { id: "a3", champion: "voltkit", dx: -110, dy: 55, aimsAt: "b3" },
  { id: "b3", champion: "auralynx", dx: 215, dy: 60, team: 1, aimsAt: "b1" },
].map((s) => ({ ...s, casts: true })) as Seat[];
const SECONDS = 4;
const STILLS = [22, 45, 70, 95];

/** Notes each pool of light laid on the floor (skill-light/lamp.ts), by frame:
 * its area in screens, and that times how strong it is. */
const watchFloor = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any,
      load = (re: RegExp) =>
        import(w.__loaded().find((name: string) => re.test(name))),
      { setLightsOn } = await load(/\/skill-light\/asked\.ts(\?|$)/),
      { fxFor } = await load(/\/fx-engine\.ts(\?|$)/),
      scene = w.__battle.scene.scenes.find(
        (s: any) => s.cameras?.main && s.sys.isActive(),
      ),
      { width, height, zoom } = scene.cameras.main,
      fx = fxFor(scene),
      soft = fx.soft,
      draw = w.__battle.loop.callback;
    let now = { pools: 0, area: 0, light: 0 };
    fx.soft = function (...a: any[]) {
      const [, , r, , alpha, stretch = 1, depth] = a;
      if (depth === 0.24) {
        const area = (4 * r * r * stretch * zoom * zoom) / (width * height);
        now.pools++;
        now.area += area;
        now.light += area * alpha;
      }
      return soft.apply(this, a);
    };
    w.__floor = [];
    w.__battle.loop.callback = (...tick: unknown[]) => {
      now = { pools: 0, area: 0, light: 0 };
      draw(...tick);
      w.__floor.push(now);
    };
    w.__light = setLightsOn;
  });

test("a crowded fight, without and with its light", async ({ browser }) => {
  test.setTimeout(900_000);
  mkdirSync(OUT, { recursive: true });
  const page = await openMatch(browser);
  for (const on of [false, true]) {
    await seat(page, SEATS, { court: COURT, at: [560, 420] });
    if (!on) await watchFloor(page);
    await page.evaluate((on) => {
      const w = window as any;
      w.__light(on);
      w.__floor.length = 0;
      let n = 7;
      Math.random = () => (n = (n * 16807) % 2147483647) / 2147483647;
    }, on);
    await cast(page, MOVE);
    for (let f = 1; f <= SECONDS * FPS; f++) {
      await step(page);
      if (STILLS.includes(f))
        await page.screenshot({
          path: join(OUT, `${on ? "on" : "off"}-${f}.png`),
        });
    }
    const floor: { pools: number; area: number; light: number }[] =
      await page.evaluate(() => (window as any).__floor);
    const most = (k: "pools" | "area" | "light") =>
      Math.max(...floor.map((f) => f[k]));
    console.log(
      `CROWD ${process.env.GRAPHICS ?? "high"} ${MOVE} ${on ? "on " : "off"} pools mean ${mean(floor.map((f) => f.pools)).toFixed(1)} most ${most("pools")}  area mean ${mean(floor.map((f) => f.area)).toFixed(3)} most ${most("area").toFixed(3)}  light mean ${mean(floor.map((f) => f.light)).toFixed(4)} most ${most("light").toFixed(4)}  lit ${((100 * floor.filter((f) => f.light > 0.002).length) / floor.length).toFixed(0)}% of ${floor.length} frames`,
    );
  }
  await page.context().close();
});
