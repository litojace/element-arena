/**
 * Pictures of Sandstorm Canyon in the real game, today's or the new one
 * (ART=new), at the same moments of the same seeded fight:
 *
 *   ART=new OUT=<folder> npx playwright test \
 *     --config scripts/court-blender/look/playwright.config.ts court.spec
 *
 * SCREENS=844,667,1440 and LEVELS=high,low choose some; SCENES=ground,duel,six.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { framePicture, watchFrameCost } from "../../../tests/visual/frame-cost";
import { openHub, skipTour } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
  type ReplayScreen,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";
import { ART, COURT, useTrialArt } from "./trial-art";

const OUT = resolve(process.env.OUT ?? "test-results/court-look");
const wanted = (name: string, all: string[]) =>
  process.env[name]?.split(",") ?? all;

const SCREENS: Record<string, ReplayScreen> = {
  "844": { width: 844, height: 390, density: 2, touch: true },
  "667": { width: 667, height: 375, density: 2, touch: true },
  "1440": { width: 1440, height: 900, density: 2, touch: false },
};
/** Fights, and the ticks (30 a second) each is pictured at. */
const FIGHTS: Record<string, { heroes: string[]; at: number[] }> = {
  // A pale and a dark champion.
  duel: { heroes: ["astrabun", "shadopus"], at: [40, 150] },
  // Red, violet, gold and pale at once, everyone's ultimate among them.
  six: {
    heroes: [
      "pyranda",
      "shadopus",
      "astrabun",
      "terradon",
      "voltkit",
      "mystowl",
    ],
    at: [60, 135, 195],
  },
};

const ROUND_SECONDS = 75;

/** World rects of the ground alone: the whole court, and close ones. */
const GROUND: Record<string, { x: number; y: number; w: number }> = {
  whole: { x: -60, y: -110, w: 1720 },
  around: { x: -800, y: -288, w: 3200 },
  pillar: { x: 420, y: 350, w: 260 },
  "pillar-right": { x: 980, y: 390, w: 260 },
  rock: { x: 640, y: 80, w: 260 },
  "rock-low": { x: 770, y: 700, w: 260 },
  rim: { x: 520, y: -100, w: 420 },
  "rim-left": { x: -60, y: -100, w: 420 },
  "rim-foot": { x: 60, y: 770, w: 420 },
  middle: { x: 640, y: 360, w: 320 },
  band: { x: 380, y: 190, w: 320 },
};

async function open(page: Page, fight: ReplayedFight) {
  await page.clock.install();
  await skipTour(page);
  await useTrialArt(page);
  await openHub(page);
  await startFight(page, fight);
  await settleFight(page);
  // The clock a player reads: a match's, not the harness's endless one.
  await page.evaluate((seconds) => {
    const arena = (window as any).__arena;
    arena.deadline = arena.time + seconds;
  }, ROUND_SECONDS);
}

/** The ground with nobody on it, looked at through the battle's own camera. */
async function pictureGround(page: Page, name: string) {
  await watchFrameCost(page);
  for (const [part, { x, y, w }] of Object.entries(GROUND)) {
    await page.evaluate(
      ({ x, y, w }) => {
        const game = (window as any).__battle,
          scene = game.scene.getScene("arena"),
          camera = scene.cameras.main;
        for (const o of scene.children.list)
          o.setVisible?.(
            /^(arena-floor|court-)/.test(o.texture?.key ?? "") && o.visible,
          );
        camera.removeBounds();
        camera.setZoom(camera.width / w);
        camera.centerOn(x + w / 2, y + (w * camera.height) / camera.width / 2);
      },
      { x, y, w },
    );
    writeFileSync(
      join(OUT, `${ART}-${name}-${part}.jpg`),
      await framePicture(page),
    );
  }
}

for (const level of wanted("LEVELS", ["high", "low"]) as ("high" | "low")[])
  for (const size of wanted("SCREENS", Object.keys(SCREENS)))
    for (const scene of wanted("SCENES", ["ground", "duel", "six"]))
      test(`${scene} ${size} ${level}`, async ({ browser }) => {
        mkdirSync(OUT, { recursive: true });
        const page = await replayPage(browser, level, {
          screen: SCREENS[size]!,
        });
        const { heroes, at } = FIGHTS[scene] ?? {
          heroes: FIGHTS.duel!.heroes,
          at: [],
        };
        await open(page, {
          mode: heroes.length > 2 ? "ffa" : "duel",
          court: COURT,
          heroes,
          level,
          apart: 280,
          still: scene === "ground",
        });
        if (scene === "ground")
          return pictureGround(page, `ground-${size}-${level}`);
        let played = 0;
        for (const tick of at) {
          await stepFight(page, tick - played);
          played = tick;
          await page.screenshot({
            path: join(OUT, `${ART}-${scene}-${size}-${level}-${tick}.png`),
          });
        }
      });
