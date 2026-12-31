/**
 * What Sandstorm Canyon costs, today's or the new one (ART=new): a line of
 * JSON a run, added to NUMBERS.
 *
 *   `cost`: the same moments of one seeded fight of six, counted at the
 *   WebGL calls (tests/visual/frame-cost.ts). Counts hold on any machine,
 *   the times only compare two courts on the same one.
 *   `load`: how long the court's ground takes from the first time it is
 *   asked for until it stands, on the real clock, at the machine's own
 *   speed and slowed four times. The files come from this machine: a
 *   phone's download is on top.
 *
 *   ART=new NUMBERS=<file> npx playwright test \
 *     --config scripts/court-blender/look/playwright.config.ts numbers.spec --workers=1
 */
import { test, type Page } from "@playwright/test";
import { appendFileSync } from "node:fs";
import {
  filledArea,
  frameCost,
  watchFrameCost,
} from "../../../tests/visual/frame-cost";
import {
  createRoom,
  openHub,
  openPlayPanel,
  skipTour,
} from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "../../../tests/visual/replayed-fight";
import { ART, COURT, useTrialArt } from "./trial-art";

const SIX = [
    "pyranda",
    "shadopus",
    "astrabun",
    "terradon",
    "voltkit",
    "mystowl",
  ],
  SAMPLES = 10,
  TICKS_BETWEEN = 20;

function record(line: object) {
  const text = JSON.stringify({ art: ART, ...line });
  if (process.env.NUMBERS) appendFileSync(process.env.NUMBERS, text + "\n");
  else console.log(text);
}
const mean = (list: number[]) =>
  list.reduce((sum, n) => sum + n, 0) / list.length;

for (const level of ["high", "medium", "low"] as const)
  test(`cost ${level}`, async ({ browser }) => {
    const page = await replayPage(browser, level, { perf: true });
    await page.clock.install();
    await skipTour(page);
    await useTrialArt(page);
    await openHub(page);
    await startFight(page, { mode: "ffa", court: COURT, heroes: SIX, level });
    await settleFight(page);
    await watchFrameCost(page);
    const costs = [];
    for (let i = 0; i < SAMPLES; i++) {
      await stepFight(page, TICKS_BETWEEN);
      costs.push(await frameCost(page, 5));
    }
    const { fought, textures } = await page.evaluate(() => {
      const w = window as any,
        all = Object.entries(w.__battle.textures.list) as [string, any][];
      const megabytes = (of: [string, any][]) =>
        of
          .flatMap(([, t]) => t.source)
          .reduce((sum, s) => sum + (s.width * s.height * 4) / 2 ** 20, 0);
      return {
        fought: w.__fought,
        textures: {
          all: megabytes(all),
          ground: megabytes(
            all.filter(([key]) => /^(arena-floor|court-)/.test(key)),
          ),
        },
      };
    });
    record({
      kind: "cost",
      level,
      draws: mean(costs.map((c) => c.draws)),
      triangles: mean(
        costs.map((c) => Object.values(c.by).reduce((n, [, t]) => n + t, 0)),
      ),
      screens: mean(costs.map(filledArea)),
      ms: mean(costs.map((c) => c.ms)),
      js: mean(costs.map((c) => c.js)),
      textures,
      fought,
    });
  });

/** Notes when the court's ground is first asked for and when it stands. */
const watchGround = (page: Page, court: string) =>
  page.evaluate((court) => {
    const w = window as any,
      ground = (w.__ground = { asked: 0, stood: 0, longest: 0 });
    let last = 0;
    const look = () => {
      const now = w.__now(),
        scene = w.__battle?.scene?.getScene("arena");
      if (scene && !scene.__watched) {
        scene.__watched = true;
        const show = scene.showArena;
        scene.showArena = function (arena: string, ...rest: unknown[]) {
          if (arena === court) ground.asked ||= w.__now();
          show.call(this, arena, ...rest);
          if (`${scene.floorArena}`.includes(court)) ground.stood ||= w.__now();
        };
      }
      if (ground.asked && !ground.stood && last)
        ground.longest = Math.max(ground.longest, now - last);
      last = now;
      if (!ground.stood) requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }, court);

for (const slowed of [1, 4])
  test(`load ${slowed}x`, async ({ browser }) => {
    const page = await replayPage(browser, "high");
    await skipTour(page);
    await useTrialArt(page);
    await openHub(page);
    await page.evaluate(
      (arena) =>
        (window as any).__room("pvp", {
          mode: "duel",
          phase: "playing",
          arena,
        }),
      COURT,
    );
    await openPlayPanel(page);
    await watchGround(page, COURT);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: slowed });
    await createRoom(page);
    // The match is entered on the server's word, sent as often as it does.
    await page.evaluate(() => setInterval((window as any).__push, 50));
    await page.waitForFunction(
      () => (window as any).__ground.stood > 0,
      undefined,
      { timeout: 90_000 },
    );
    const ground = await page.evaluate(() => (window as any).__ground);
    record({
      kind: "load",
      slowed,
      ms: ground.stood - ground.asked,
      longestFrame: ground.longest,
    });
  });
