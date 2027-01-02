/**
 * What bending tails cost outside a match (README.md): on the Lobby's stage, on
 * the results', and in a Plaza with 20 players in it. Each frame is drawn twice
 * in turn, with the tails bent and with the same pictures whole.
 *
 * GRAPHICS=high|low; FRAMES sizes the sample. This machine draws on its CPU:
 * only the comparison means something, not the ms.
 */
import { expect, test, type Browser, type Page } from "@playwright/test";
import { ENDS, PHONE, playOut, settled } from "../results-2-0/ends";
import { openLobby, openPlaza } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { mean, middle } from "./frame-time";

const FRAMES = Number(process.env.FRAMES) || 400,
  GRAPHICS = process.env.GRAPHICS ?? "high";
const BENDS =
  "pyranda,voltkit,tidefin,shadopus,auralynx,cindrake,coilemur,pangrove".split(
    ",",
  );

async function phone(browser: Browser): Promise<Page> {
  const context = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(
    (graphics) => localStorage.setItem("ea-graphics", graphics),
    GRAPHICS,
  );
  return context.newPage();
}

/** The game's file at `path` is served with `from` changed to `to`. */
const serveChanged = (page: Page, path: RegExp, from: string, to: string) =>
  page.route(path, async (route) => {
    const response = await route.fetch(),
      body = await response.text();
    if (!body.includes(from)) throw new Error(`${path}: no "${from}"`);
    await route.fulfill({ response, body: body.replace(from, to) });
  });

/** Times `__frame`, which the page draws one with, bent and whole in turn. */
async function timeBoth(page: Page, what: string) {
  const { more, whole } = await page.evaluate((count) => {
    const draw = (window as any).__frame as (bent: boolean) => void,
      more: number[] = [],
      whole: number[] = [];
    const time = (bent: boolean) => {
      const start = performance.now();
      draw(bent);
      return performance.now() - start;
    };
    for (let i = 0; i < count; i++) {
      const bentFirst = i % 2 === 0,
        first = time(bentFirst),
        second = time(!bentFirst);
      more.push(bentFirst ? first - second : second - first);
      whole.push(bentFirst ? second : first);
    }
    return { more, whole };
  }, FRAMES);
  console.log(
    `graphics ${GRAPHICS}, ${what}: ${middle(more).toFixed(3)} ms more a frame (of ${mean(whole).toFixed(2)})`,
  );
  if (process.env.OUT)
    await page.screenshot({ path: `${process.env.OUT}/tails-${what}.png` });
}

/** Keeps each picture that bends, as it first does. */
const keepBent = (page: Page) =>
  serveChanged(
    page,
    /\/animation\/bent-picture\.ts/,
    "bents.set(image, {",
    "(window.__bent ??= []).push(image); bents.set(image, {",
  );
/** A frame of every stage that shows one now. Says how many bend. */
const framesOfStages = (page: Page) =>
  page.evaluate(() => {
    const w = window as any,
      tails = (w.__bent as any[]).filter(
        // (Not the fight's, which is under the results.)
        ({ scene }) =>
          scene && !scene.game.renderer.gl && scene.game.canvas.isConnected,
      ),
      own = tails.map((tail) => tail.renderCanvas),
      games = [...new Set(tails.map((tail) => tail.scene.game))];
    let at = performance.now();
    w.__frame = (bent: boolean) => {
      tails.forEach((tail, i) => {
        if (bent) tail.renderCanvas = own[i];
        else delete tail.renderCanvas;
      });
      at += 1000 / 60;
      for (const game of games) {
        game.step(at, 1000 / 60);
        game.canvas.getContext("2d").getImageData(0, 0, 1, 1);
      }
    };
    return tails.length;
  });

/** On Low a stage is a still picture: nothing bends. */
const stagesMove = () =>
  test.skip(GRAPHICS === "low", "a still picture at this level");

test("the Lobby's stage", async ({ browser }) => {
  stagesMove();
  const page = await phone(browser);
  await keepBent(page);
  await shopServer(page, {} as never);
  await openLobby(page);
  await page.waitForFunction(() => (window as any).__bent, null, {
    timeout: 60_000,
  });
  await timeBoth(page, `lobby-${await framesOfStages(page)}`);
});

test("the results' stage", async ({ browser }) => {
  stagesMove();
  const page = await phone(browser);
  await keepBent(page);
  const end = ENDS.find(({ name }) => name === "teams-win")!;
  await playOut(page, end, PHONE);
  await settled(page);
  await timeBoth(page, `results-${await framesOfStages(page)}`);
});

test("a full Plaza", async ({ browser }) => {
  const page = await phone(browser);
  await serveChanged(
    page,
    /\/plaza\/plaza-tail\.ts/,
    "bend && !calm",
    "bend && !window.__whole && !calm",
  );
  await openPlaza(page);
  await page.evaluate((bends) => {
    const world = (window as any).__plazaWorld,
      me = world.bodyOf("local");
    for (let i = 0; i < 19; i++) {
      const turn = i * 2.4,
        far = 60 + i * 9;
      world.join(`p${i}`, `acct-p${i}`, {
        name: `P${i}`,
        level: 20,
        character: bends[i % bends.length],
        skin: null,
      });
      Object.assign(world.bodyOf(`p${i}`), {
        x: me.x + Math.cos(turn) * far,
        y: me.y + Math.sin(turn) * far,
      });
    }
  }, BENDS);
  const gaited = () =>
    page.evaluate(() => {
      const { gaitSet, gaited } = (window as any).__plaza;
      return [...gaitSet()].filter(gaited).length;
    });
  await expect
    .poll(gaited, { timeout: 60_000 })
    .toBe(GRAPHICS === "low" ? 3 : 6);
  const on = await gaited();
  await page.evaluate(async () => {
    const w = window as any,
      canvas = document.querySelector<HTMLCanvasElement>("#pz-cv")!,
      g = canvas.getContext("2d")!;
    // From here on the Plaza's next frame waits for __frame.
    let next: FrameRequestCallback[] = [];
    w.requestAnimationFrame = (run: FrameRequestCallback) => next.push(run);
    await new Promise((done) => setTimeout(done, 200));
    let at = performance.now();
    w.__frame = (bent: boolean) => {
      w.__whole = !bent;
      const due = next;
      next = [];
      at += 1000 / 60;
      for (const run of due) run(at);
      g.getImageData(0, 0, 1, 1);
    };
  });
  await timeBoth(page, `plaza-${on}-of-20`);
});
