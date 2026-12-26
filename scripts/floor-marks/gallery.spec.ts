/**
 * Every look of floor-marks/looks/ side by side on real courts, at a few
 * moments of its life, to judge the drawing by:
 *
 *   COURTS=classic,frostbite-lake OUT=/tmp/marks \
 *     npx playwright test --config scripts/floor-marks/playwright.config.ts gallery
 *
 * GRAPHICS=low and MOTION=reduced as in scripts/ult-video; LOOKS=fire for one
 * file of looks alone.
 */
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";

const COURTS = (
  process.env.COURTS ?? "classic,neon-rooftop,tide-pools,frostbite-lake"
).split(",");
const OUT = resolve(process.env.OUT ?? "floor-marks");
const LOOKS = (
  process.env.LOOKS ?? "stone,fire,lightning,water,settled,plant,shadow,light"
).split(",");
/** Seconds after the blow. */
const MOMENTS = [0.15, 1, 2];
/** An ordinary move's mark and an ultimate's, in turn: together they are over the cap. */
const SIZES = [34, 64];

/** In the page: every look at once, in a row, each `size` px. */
async function strikeAll({
  root,
  size,
  files,
}: {
  root: string;
  size: number;
  files: string[];
}) {
  const w = window as any,
    at = (file: string) =>
      import(/* @vite-ignore */ `/@fs${root}/apps/client/src/${file}`),
    { fxFor } = await at("fx-engine.ts"),
    looks = Object.assign(
      {},
      ...(await Promise.all(
        files.map((name) => at(`floor-marks/looks/${name}.ts`)),
      )),
    ),
    scene = w.__game.scene.getScene("arena"),
    fx = fxFor(scene),
    view = scene.cameras.main.worldView,
    all = Object.values(looks).filter((look: any) => look?.paint),
    across = view.width / all.length;
  all.forEach((look, i) =>
    fx.mark({
      look,
      x: view.x + across * (i + 0.5),
      y: view.y + 170,
      r: size,
      color: 0xffd76a,
    }),
  );
}

for (const court of COURTS)
  test(`marks on ${court}`, async ({ browser }) => {
    test.setTimeout(240_000);
    mkdirSync(OUT, { recursive: true });
    const page = await browser.newPage({
      viewport: { width: 844, height: 390 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
    await exposeBattleGame(page, "__game");
    await page.addInitScript(
      ([graphics, reduced]) => {
        localStorage.setItem("ea-graphics", graphics as string);
        if (reduced) localStorage.setItem("ea-reduce-motion", "on");
      },
      [
        process.env.GRAPHICS ?? "high",
        process.env.MOTION === "reduced",
      ] as const,
    );
    await page.clock.install();
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    await page.evaluate(async (court) => {
      const w = window as any,
        m = await import("/rooms.ts" as string),
        a = new m.Arena("PVP123", "duel");
      a.serial = w.__arena?.serial ?? 0;
      a.add("me", "Player 1", "terradon");
      a.add("dummy", "Dummy", "voltkit");
      a.fixedCourt = court;
      a.start();
      a.phase = "playing";
      a.deadline = a.time + 185;
      [a.players[0].x, a.players[0].y] = [800, 600];
      [a.players[1].x, a.players[1].y] = [1000, 600];
      w.__tick = () => {
        a.tick();
        w.__snap = m.packSnapshot(a.snapshot());
        w.__push();
      };
    }, court);
    const run = async (seconds: number) => {
      for (let i = 0; i < Math.round(seconds * 30); i++) {
        await page.evaluate(() => (window as any).__tick());
        await page.clock.runFor(1000 / 30);
      }
    };
    await run(1.2);
    await page.waitForTimeout(1500);
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await run(0.5);
    // Only the court and its marks: what stands on it would hide them.
    await page.addStyleTag({
      content:
        "body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }",
    });
    for (const size of SIZES) {
      await page.evaluate(strikeAll, {
        root: process.cwd(),
        size,
        files: LOOKS,
      });
      let past = 0;
      for (const moment of MOMENTS) {
        await run(moment - past);
        past = moment;
        await page.screenshot({
          path: join(OUT, `${court}-r${size}-${moment}.png`),
        });
      }
      // Until the last of them has gone.
      await run(3);
    }
    await page.close();
  });
