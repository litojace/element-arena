/**
 * How many frames a second a Spire floor draws, in a real climb played on the
 * page: for two builds in turn, nothing else running. One line a run is added
 * to OUT.
 *
 *   TAG=new ZONE=1 FLOOR=9 LEVEL=high SECONDS=10 OUT=<file.jsonl> \
 *     npx playwright test --config scripts/court-blender/look/playwright.config.ts spire-pace
 *
 * HIDE=<part of a name>,… leaves those of the rig's pictures undrawn (`sky-near`,
 * `shade-`, `sky-`), to find which of them costs the frames.
 */
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openHub } from "../../../tests/visual/helpers";
import {
  climb,
  hookGame,
  raiseFloors,
} from "../../../tests/visual/spire-climb";

const ZONE = Number(process.env.ZONE ?? 1),
  FLOOR = Number(process.env.FLOOR ?? 9),
  LEVEL = process.env.LEVEL ?? "high",
  SECONDS = Number(process.env.SECONDS ?? 10),
  TAG = process.env.TAG ?? "",
  HIDE = (process.env.HIDE ?? "").split(",").filter(Boolean),
  OUT = process.env.OUT ?? "spire-pace.jsonl";
/** The server's snapshots a second. */
const HZ = 30;

test(`zone ${ZONE}, floor ${FLOOR}, ${LEVEL}`, async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(
    (level) => localStorage.setItem("ea-graphics", level),
    LEVEL,
  );
  const page = await context.newPage();
  await hookGame(page);
  await openHub(page);
  if (ZONE > 1) await raiseFloors(page, (ZONE - 1) * 10);
  await climb(page, FLOOR);
  await page.waitForFunction(() => {
    const scene = (window as any).__spireGame?.scene.getScene("arena");
    return !!scene?.floorArena && scene.floorPending.size === 0;
  });
  const hidden = await page.evaluate((parts) => {
    const scene = (window as any).__spireGame.scene.getScene("arena");
    const some = scene.children.list.filter((o: { name: string }) =>
      parts.some((part) => o.name.includes(part)),
    );
    for (const o of some) o.setVisible(false);
    return some.length;
  }, HIDE);
  if (HIDE.length && !hidden) throw new Error(`nothing is named ${HIDE}`);
  const frames = await page.evaluate(
    async ({ seconds, hz }) => {
      const w = window as any,
        times: number[] = [];
      const began = performance.now();
      let sent = 0;
      await new Promise<void>((done) => {
        const frame = () => {
          const t = (performance.now() - began) / 1000;
          // You walk round the ring; nobody falls, so the fight goes on.
          const [me] = w.__spireArena.heroes();
          Object.assign(me, {
            x: 800 + 620 * Math.cos(t * 0.7),
            y: 450 + 330 * Math.sin(t * 0.7),
            hp: me.maxHp,
          });
          const due = Math.floor(t * hz) - sent;
          if (due > 0) {
            w.__spireStep(due / hz);
            sent += due;
          }
          times.push(performance.now());
          if (t < seconds + 3) requestAnimationFrame(frame);
          else done();
        };
        requestAnimationFrame(frame);
      });
      // The first seconds settle.
      return times.filter((at) => at - began > 3000);
    },
    { seconds: SECONDS, hz: HZ },
  );
  const fps = ((frames.length - 1) * 1000) / (frames.at(-1)! - frames[0]);
  appendFileSync(
    OUT,
    JSON.stringify({ tag: TAG, zone: ZONE, floor: FLOOR, level: LEVEL, fps }) +
      "\n",
  );
  await context.close();
});
