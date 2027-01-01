/** HEROES on a real court, standing, mid-step and attacking, every way, close
 *  up, each over a level line under its near sole: README.md beside this file. */
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { exposeBattleGame, openHub } from "../../tests/visual/helpers";
import { pauseClock } from "../../tests/visual/paused-clock";
import { openFight } from "../facing-clip/fight";
import { OPTIONS } from "../facing-clip/options";
import { phone, stepOf } from "../walk-clip/films";

const OUT = resolve(process.env.OUT ?? "ground-line");
const CLOSER = Number(process.env.CLOSER ?? 4);
const WAYS = { left: [-1, 0], down: [0, 1], up: [0, -1] } as const;
/** What it does, and the frames (60 a second) into it that are taken. */
const DOES = {
  stands: { frames: [30, 90] },
  walks: { walks: true, frames: [40, 46, 52] },
  attacks: { attacks: true, frames: [5, 9, 14] },
} as const;
/** The picture round its near sole (CSS pixels). */
const FRAME = { above: 205, below: 50, aside: 125 };

/** From now on the fight is drawn close up, round `hero`. */
const look = (page: Page, hero: string) =>
  page.evaluate(
    ({ hero, closer }) => {
      const w = window as any,
        scene = w.__battle.scene.getScene("arena");
      w.__closeUp ??= scene.game.events.on("prerender", () => {
        const cam = scene.cameras.main,
          rig = [...scene.rigs.values()].find(
            (r: any) => r.character === w.__hero,
          ) as any;
        // (The scene sets its own zoom again every frame.)
        cam.setZoom(cam.zoom * closer).centerOn(rig.lastX, rig.lastY - 20);
        cam.preRender();
      });
      w.__hero = hero;
    },
    { hero, closer: CLOSER },
  );
/** Where its near sole is on the page, with a level line there. */
const sole = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      scene = w.__battle.scene.getScene("arena"),
      cam = scene.cameras.main,
      box = scene.game.canvas.getBoundingClientRect(),
      rig = [...scene.rigs.values()].find(
        (r: any) => r.character === w.__hero,
      ) as any,
      on = (at: number, from: number, size: number, px: number) =>
        ((at - from) / size) * px,
      x =
        box.left +
        on(rig.lastX, cam.worldView.x, cam.worldView.width, box.width),
      y =
        box.top +
        on(
          rig.lastY + 23.5 * rig.baseY,
          cam.worldView.y,
          cam.worldView.height,
          box.height,
        ),
      line =
        document.querySelector<HTMLElement>(".level-line") ??
        document.body.appendChild(document.createElement("i"));
    line.className = "level-line";
    line.style.cssText = `position:fixed;left:0;right:0;top:${y}px;height:.5px;background:#e11;z-index:99999;pointer-events:none`;
    return { x, y };
  });

test("court: stills from a fight", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const context = await phone(browser),
    page = await context.newPage();
  await page.addInitScript(
    (graphics) => localStorage.setItem("ea-graphics", graphics),
    OPTIONS.graphics,
  );
  await page.clock.install();
  await exposeBattleGame(page, "__battle");
  await openHub(page);
  await openFight(page, { ...OPTIONS, who: "posed", mode: "teams" });
  await page.waitForTimeout(6000);
  await pauseClock(page);
  let frame = 0;
  const run = async (frames: number) => {
    for (let i = 0; i < frames; i++) await page.clock.runFor(stepOf(frame++));
  };
  const does = (what: object) =>
    page.evaluate((d) => ((window as any).__does = d), what);
  await does({ x: -1, y: 0 });
  // (The names keep to the fight's own camera.)
  await page.addStyleTag({
    content: ".battle-nameplate { visibility: hidden !important }",
  });
  await page.evaluate(() => (window as any).__begin());
  await run(60);
  for (const who of OPTIONS.heroes) {
    await look(page, who);
    for (const [way, [x, y]] of Object.entries(WAYS))
      for (const [name, { frames, ...doing }] of Object.entries(DOES)) {
        await does({ who, x, y });
        await run(70);
        await does({ who, x, y, ...doing });
        let at = 0;
        for (const [i, next] of frames.entries()) {
          await run(next - at);
          at = next;
          const s = await sole(page);
          await page.screenshot({
            path: join(OUT, `${who}-${way}-${name}-${i}.png`),
            clip: {
              x: s.x - FRAME.aside,
              y: s.y - FRAME.above,
              width: 2 * FRAME.aside,
              height: FRAME.above + FRAME.below,
            },
            animations: "allow",
          });
        }
      }
  }
  await context.close();
});
