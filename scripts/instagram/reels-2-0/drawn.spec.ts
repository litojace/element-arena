/**
 * Measures how the real client draws each throw of a fight (throws.ts): the
 * world units the thrown fighter crosses in every drawn frame round the hit.
 * Films nothing. The snapshots are cast.ts's, and arrive steadily, 1/FPS apart.
 *
 *   npx tsx scripts/instagram/reels-2-0/cast.ts 1 sunbara-morning
 *   SCENES=sunbara-morning HZ=60 npx playwright test \
 *     --config scripts/instagram/reels-2-0/playwright.config.ts drawn.spec.ts --trace off
 *
 * HZ=30 (default) draws as the films do, HZ=60 as most phones.
 */
import { test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { showSteered } from "../../app-store/preview/battles";
import { frameMs } from "../../app-store/preview/film";
import {
  unpackSnapshot,
  type WireSnapshot,
} from "../../../packages/shared/src/index";
import { openFight } from "../launch-reel/open-fight";
import { FPS, OUT, PAGE, PART } from "./plan";
import { LOADS, stopClockAfter } from "./repeatable";
import { SCENES } from "./scenes";
import { throwsOf } from "./throws";

type Place = { x: number; y: number };

const hz = Number(process.env.HZ ?? 30);
if (hz !== 30 && hz !== 60) throw new Error(`HZ=${hz}: 30 or 60`);
/** The clock's steps (whole ms) through the n-th snapshot, one a drawn frame. */
const steps = (n: number) => {
  const ms = frameMs(n);
  return hz === 30 ? [ms] : [Math.ceil(ms / 2), Math.floor(ms / 2)];
};

/** Snapshots shown before and after the one that brings the throw. */
const BEFORE = 2;
const AFTER = 8;

/** Where the client has just drawn every fighter (arena-scene.ts, positions). */
const drawn = (page: Page): Promise<Record<string, Place>> =>
  page.evaluate(() => {
    const arena = (window as any).__edgeGame.scene.getScene("arena");
    return Object.fromEntries(
      [...arena.positions].map(([id, { x, y }]: [string, Place]) => [
        id,
        { x, y },
      ]),
    );
  });

for (const name of process.env.SCENES?.split(",") ?? [])
  test(name, async ({ browser }) => {
    test.setTimeout(1_800_000);
    const ticks = (
      JSON.parse(
        readFileSync(`${OUT}/dumps/${name}.json`, "utf8"),
      ) as WireSnapshot[]
    ).map(unpackSnapshot);
    const throws = throwsOf(ticks);
    const { page, context } = await openFight(browser, name, {
      page: PAGE,
      seen: PART.width,
      out: OUT,
      bare: true,
    });
    try {
      await stopClockAfter(page, LOADS);
      /** The places drawn while each snapshot was the newest, frame by frame. */
      const places: Record<string, Place>[][] = [];
      const end = Math.max(-1, ...throws.map(({ at }) => at + AFTER));
      for (let f = 0; f <= Math.min(end, ticks.length - 1); f++) {
        await showSteered(page, f, { ...ticks[f].players[0], z: 1 });
        places.push([]);
        for (const ms of steps(f + 1)) {
          await page.clock.runFor(ms);
          places[f].push(await drawn(page));
        }
      }
      for (const { at, who, units, by } of throws) {
        const path = places
          .slice(Math.max(0, at - BEFORE), at + AFTER + 1)
          .flat()
          .map((all) => all[who]);
        const moved = path
          .slice(1)
          .map((p, i) =>
            Math.round(Math.hypot(p.x - path[i].x, p.y - path[i].y)),
          );
        console.log(
          `${name} ${((at - SCENES[name].warm) / FPS).toFixed(2)} s, ${who} by ${by.join("+")}: ` +
            `${Math.round(units)} units; each frame at ${hz}/s: ${moved.join(" ")}; at most ${Math.round((100 * Math.max(...moved)) / units)}% of it in one`,
        );
      }
      if (!throws.length) console.log(`${name}: nobody is thrown`);
    } finally {
      await context.close();
    }
  });
