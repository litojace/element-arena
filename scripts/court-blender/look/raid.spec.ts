/**
 * A raid arena in its real raid, the boss and two raiders in it, at the sizes
 * the owner judges by: the same moments on any build (court.spec.ts does the
 * same for a duel court).
 *
 *   BOSS=grumblecrag OUT=<folder> SIZES=844x390,1440x900 LEVEL=high \
 *     VIEWS=middle,fight npx playwright test --config scripts/court-blender/look/playwright.config.ts raid.spec
 *
 * CLIP=5 also plays that many seconds on from each view, a JPEG a tick, and
 * HEROES=voltkit,lumoth plays with other champions. MOTION=reduced asks for less
 * motion, ISLAND=1 gives the screen an iPhone's insets.
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { openHub } from "../../../tests/visual/helpers";
import {
  replayPage,
  settleFight,
  startFight,
  stepFight,
  type ReplayedFight,
} from "../../../tests/visual/replayed-fight";
import { ISLAND, setInsets } from "../../../tests/visual/ui-measure";
import { film } from "./film";
import { RAID_VIEWS, type RaidView } from "./raid-views";
import { screenOf } from "./screens";

const BOSS = process.env.BOSS ?? "grumblecrag",
  OUT = resolve(process.env.OUT ?? "court-look"),
  LEVEL = (process.env.LEVEL ?? "high") as ReplayedFight["level"],
  SIZES = (process.env.SIZES ?? "844x390").split(","),
  CLIP_TICKS = Math.round(Number(process.env.CLIP ?? 0) * 30),
  HEROES = (process.env.HEROES ?? "voltkit,cindrake").split(","),
  WANTED = (process.env.VIEWS ?? Object.keys(RAID_VIEWS).join(",")).split(",");

/** Everybody put where the view wants them; in a still view the boss starts no attack. */
const place = (view: RaidView) => {
  const a = (window as any).__arena,
    [boss, second] = a.players.filter((p: any) => p.raidBoss),
    raiders = a.players.filter((p: any) => !p.raidBoss);
  view.raiders.forEach(([x, y], i) => {
    if (raiders[i]) Object.assign(raiders[i], { x, y, vx: 0, vy: 0 });
  });
  Object.assign(boss, { x: view.boss[0], y: view.boss[1], vx: 0, vy: 0 });
  if (second && view.second)
    Object.assign(second, {
      x: view.second[0],
      y: view.second[1],
      vx: 0,
      vy: 0,
    });
  for (const i of view.broken ?? []) a.raid.pillars[i].broken = true;
  if (view.still) a.nextAttack = a.time + 1e6;
  if (view.chapter) {
    a.raid.phase = view.chapter;
    boss.hp = a.raid.maxHp * (view.chapter === 2 ? 0.6 : 0.28);
  }
  if (view.closing !== undefined) {
    Object.assign(a.raid, { peril: 3, phase: 3 });
    a.phaseElapsed = view.closing;
  }
  if (view.attack) {
    a.raid.warnings = [];
    a.startAttack(view.attack, raiders[0]);
  }
};

for (const size of SIZES)
  test(`${BOSS}'s arena at ${size}, ${LEVEL}`, async ({ browser }) => {
    mkdirSync(OUT, { recursive: true });
    for (const name of WANTED) {
      const view = RAID_VIEWS[name];
      if (!view)
        throw new Error(
          `VIEWS=${name}: known are ${Object.keys(RAID_VIEWS).join(", ")}`,
        );
      const page: Page = await replayPage(browser, LEVEL, {
        screen: {
          ...screenOf(size),
          reducedMotion:
            process.env.MOTION === "reduced" ? "reduce" : "no-preference",
        },
      });
      await page.clock.install();
      await openHub(page);
      if (process.env.ISLAND) await setInsets(page, ISLAND);
      await startFight(page, {
        mode: "raid",
        boss: BOSS,
        heroes: HEROES,
        level: LEVEL,
        still: view.still,
      } as ReplayedFight);
      await page.evaluate(place, view);
      await settleFight(page);
      // It has walked a little while the art loaded.
      await page.evaluate(place, view);
      await stepFight(page, view.ticks);
      const file = `${BOSS}-${size}-${LEVEL}-${name}.png`;
      await page.screenshot({ path: join(OUT, file) });
      if (CLIP_TICKS)
        await film(page, join(OUT, file.replace(".png", "-clip")), CLIP_TICKS);
      await page.context().close();
      console.log(file);
    }
  });
