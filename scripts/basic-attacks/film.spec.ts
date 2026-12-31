/**
 * A few seconds of a recorded bot fight (record.ts), the same for every drawing of
 * Cinder Snap: OUT/<fight>-<drawing>-<level>/0000.png and on, 30 a second as
 * the arena ticks (PARTS=2: 60).
 *
 * FIGHTS=<names by commas>, DRAWING=today|a|b, GRAPHICS, MOTION, LONG=<s>.
 */
import { test } from "@playwright/test";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { FPS, openMatch, step } from "../effect-sheets/stage";
import { FIGHTS, type Recording } from "./bot-fight";
import { drawCinderSnapAs } from "./drawing";

const OUT = resolve(process.env.OUT ?? "basic-attacks"),
  /** What record.ts wrote. */
  FIGHTS_IN = resolve(process.env.FIGHTS_IN ?? OUT),
  DRAWING = process.env.DRAWING ?? "today",
  LEVEL =
    process.env.MOTION === "reduced"
      ? "reduced"
      : (process.env.GRAPHICS ?? "high"),
  PARTS = Number(process.env.PARTS) || 1,
  /** Seconds filmed, `BEFORE` of them before the crowd's attacks. */
  LONG = Number(process.env.LONG) || 3,
  BEFORE = Number(process.env.BEFORE) || 1,
  /** Ticks shown before that, for the camera to settle. */
  SETTLES = 60;
const wanted = process.env.FIGHTS?.split(",");

for (const fight of FIGHTS.filter((f) => !wanted || wanted.includes(f.name)))
  test(`${fight.name}, ${DRAWING}, ${LEVEL}`, async ({ browser }) => {
    const { snaps, at }: Recording = JSON.parse(
      readFileSync(join(FIGHTS_IN, `${fight.name}.json`), "utf8"),
    );
    const page = await openMatch(browser, undefined, async (page) => {
      await drawCinderSnapAs(page, DRAWING);
      await page.addInitScript(() => {
        // The same dice every run, so two drawings show the same fight.
        let seed = 0x5eed;
        Math.random = () => {
          seed = (seed + 0x6d2b79f5) | 0;
          let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      });
    });
    await page.evaluate(
      ({ snaps, from }) => {
        const w = window as any;
        // "me" is a bot too: the page's own keys play nobody, and each input's
        // step draws it where the recording has it.
        const scene = w.__battle.scene.scenes.find((s: any) => s.positions);
        scene.sendInput = () => {
          const me = w.__snap.players.find((p: any) => p.id === "me");
          scene.places.self.step(me.x, me.y, scene.inputClock.stepDue);
        };
        let tick = from,
          held = true;
        w.__go = () => (held = false);
        w.__tick = () => {
          w.__snap = structuredClone(snaps[Math.min(tick, snaps.length - 1)]);
          // Every input the page ever sent is answered: one that isn't is
          // played again from here, and draws "me" elsewhere.
          w.__snap.players.find((p: any) => p.id === "me").ack = 1e6;
          if (!held) tick++;
          w.__push();
        };
      },
      { snaps: snaps as any[], from: Math.round(at - BEFORE * FPS) - SETTLES },
    );
    // The fighters' art loads in real time, the fight held still.
    for (let i = 0; i < 3; i++) {
      await step(page, 8);
      await page.waitForTimeout(700);
    }
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await page.evaluate(() => (window as any).__go());
    await step(page, SETTLES);
    const dir = join(OUT, `${fight.name}-${DRAWING}-${LEVEL}`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    let n = 0;
    await step(page, Math.round(LONG * FPS), PARTS, async () => {
      writeFileSync(
        join(dir, `${String(n++).padStart(4, "0")}.png`),
        await page.screenshot({ animations: "allow" }),
      );
    });
    await page.context().close();
  });
