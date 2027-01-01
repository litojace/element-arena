/**
 * A court in real, seeded fights, at the sizes the owner judges by: the same
 * moments on any build, so two can be set side by side.
 *
 *   COURT=sandstorm-canyon OUT=<folder> SIZES=844x390,1440x900 LEVEL=high \
 *     VIEWS=wide,fight npx playwright test --config scripts/court-blender/look/playwright.config.ts
 *
 * CLIP=5 also plays that many seconds on from each view, a JPEG a tick (30 a
 * second) in <picture>-clip/, for clip.sh to lay two builds side by side.
 *
 * HEROES=voltkit,lumoth plays a view with other champions, and
 * SAVED=<key>=<value> starts the game with a setting saved on the device.
 * INSETS=59,21 keeps the HUD clear of a phone's Dynamic Island (px at each
 * side) and home bar (px at the bottom).
 *
 * To see another build, copy this folder and tests/visual/replayed-fight.ts
 * into its worktree and give it a VISUAL_PORT of its own (4180).
 */
import { test, type BrowserContextOptions, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openHub } from "../../../tests/visual/helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  stepFight,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";
import { VIEWS, type View } from "./views";

const COURT = process.env.COURT ?? "sandstorm-canyon",
  OUT = resolve(process.env.OUT ?? "court-look"),
  LEVEL = (process.env.LEVEL ?? "high") as ReplayedFight["level"],
  SIZES = (process.env.SIZES ?? "844x390").split(","),
  CLIP_TICKS = Math.round(Number(process.env.CLIP ?? 0) * 30),
  HEROES = process.env.HEROES?.split(","),
  SAVED = process.env.SAVED?.split("="),
  INSETS = process.env.INSETS?.split(",").map(Number),
  WANTED = (process.env.VIEWS ?? Object.keys(VIEWS).join(",")).split(",");

/** Wider than any phone, and not a tablet's 4:3: a computer's window. */
const DESKTOP_FROM = 1000,
  TABLET_SHAPE = 1.5;
function screenOf(size: string): BrowserContextOptions {
  const [width, height] = size.split("x").map(Number);
  const touch = width < DESKTOP_FROM || width / height < TABLET_SHAPE;
  return {
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: touch,
    hasTouch: touch,
  };
}

/** Everybody put where the view wants them, and held there or let fight on. */
const place = (view: View) => {
  const w = window as any,
    people = w.__arena.players;
  view.at.forEach(([x, y], i) => {
    if (people[i]) Object.assign(people[i], { x, y, vx: 0, vy: 0 });
  });
};

/** The safe area a phone would report (notch-insets.ts reads it on a real one). */
const keepClear = ([side, bottom]: number[]) => {
  for (const [edge, px] of Object.entries({ left: side, right: side, bottom }))
    document.documentElement.style.setProperty(`--safe-${edge}`, `${px}px`);
};

/** Plays on; a held view's fighters are put back after every tick. */
async function play(page: Page, view: View, ticks: number) {
  if (!view.held) return stepFight(page, ticks);
  for (let tick = 0; tick < ticks; tick++) {
    await stepFight(page, 1);
    await page.evaluate(place, view);
  }
}

/** The fight goes on, a picture a tick. */
async function film(page: Page, view: View, folder: string) {
  mkdirSync(folder, { recursive: true });
  for (let tick = 0; tick < CLIP_TICKS; tick++) {
    await play(page, view, 1);
    const path = join(folder, `${String(tick).padStart(4, "0")}.jpg`);
    await page.screenshot({ path, type: "jpeg", quality: 88, scale: "css" });
  }
}

for (const size of SIZES)
  test(`${COURT} at ${size}, ${LEVEL}`, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    for (const name of WANTED) {
      const view = VIEWS[name];
      if (!view)
        throw new Error(
          `VIEWS=${name}: known are ${Object.keys(VIEWS).join(", ")}`,
        );
      const page = await replayPage(browser, LEVEL, { screen: screenOf(size) });
      if (SAVED)
        await page.addInitScript(
          ([key, value]) => localStorage.setItem(key, value),
          SAVED,
        );
      await page.clock.install();
      await openHub(page);
      if (INSETS) await page.evaluate(keepClear, INSETS);
      await startFight(page, {
        mode: view.mode,
        court: COURT,
        heroes: HEROES ?? view.heroes ?? REPLAY_HEROES[view.mode],
        level: LEVEL,
        still: view.still,
      });
      await page.evaluate(place, view);
      await settleFight(page);
      await play(page, view, view.ticks);
      const file = `${COURT}-${size}-${LEVEL}-${name}.png`;
      await page.screenshot({ path: join(OUT, file) });
      if (CLIP_TICKS)
        await film(page, view, join(OUT, file.replace(".png", "-clip")));
      await page.context().close();
      console.log(file);
    }
  });
