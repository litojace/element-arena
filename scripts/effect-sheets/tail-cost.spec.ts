/**
 * What bending tails cost (README.md). A match: six fighters with a tail that
 * bends, walking, the time of a whole frame with the tails bent and with the
 * same pictures drawn whole. The two alternate frame by frame, so the machine's
 * own swings hit both.
 *
 * GRAPHICS=high|medium|low; TAILS picks champions; FRAMES sizes the sample.
 * This machine draws on its CPU: only the comparison means something, not the ms.
 */
import { test } from "@playwright/test";
import { mean } from "./frame-time";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { clearLane, learnedLevel, openMatch, seat, step } from "./stage";

const FRAMES = Number(process.env.FRAMES) || 400;
const TAILS = (
  process.env.TAILS ?? "pyranda,voltkit,tidefin,shadopus,auralynx,cindrake"
).split(",");

test("six bending tails", async ({ browser }) => {
  const page = await openMatch(browser);
  await seat(
    page,
    TAILS.map((champion, i) => ({
      id: i ? `f${i}` : "me",
      champion,
      dx: (i % 3) * 125,
      dy: Math.floor(i / 3) * 110,
      facing: (["front", "left", "back"] as const)[i % 3],
      stroll: 1,
    })),
    { court: "classic", at: clearLane("classic", 250) },
  );
  await step(page, 30);
  const { bent, whole, tails, flushes } = await page.evaluate((count) => {
    const w = window as any,
      game = w.__battle,
      { renderer } = game,
      { gl } = renderer,
      pixel = new Uint8Array(4);
    // The pictures that bend are the ones with a way of their own to be drawn.
    const tails: any[] = [];
    const look = (list: any[]) => {
      for (const one of list) {
        if (Object.hasOwn(one, "renderWebGL") && one.type === "Image")
          tails.push(one);
        if (one.list) look(one.list);
      }
    };
    for (const scene of game.scene.getScenes(true)) look(scene.children.list);
    const own = tails.map((tail) => tail.renderWebGL);
    let flushed = 0;
    const draw = gl.drawArrays;
    gl.drawArrays = (...all: unknown[]) => {
      flushed++;
      return draw.apply(gl, all);
    };
    const times = { bent: [] as number[][], whole: [] as number[][] },
      flushes = { bent: 0, whole: 0 };
    let at = performance.now();
    const one = (how: "bent" | "whole") => {
      tails.forEach((tail, i) => {
        if (how === "bent") tail.renderWebGL = own[i];
        else delete tail.renderWebGL;
      });
      flushed = 0;
      const start = w.__realNow();
      game.step((at += 1000 / 60), 1000 / 60);
      const code = w.__realNow() - start;
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      times[how].push([code, w.__realNow() - start]);
      flushes[how] += flushed;
    };
    for (let i = 0; i < count; i++)
      for (const how of (i % 2
        ? ["bent", "whole"]
        : ["whole", "bent"]) as (keyof typeof times)[])
        one(how);
    return { ...times, tails: tails.length, flushes };
  }, FRAMES);
  const line = (k: number) => {
    const more = bent.map((ms, i) => ms[k] - whole[i][k]).sort((a, b) => a - b),
      half = more.slice(more.length / 4, (3 * more.length) / 4);
    return `${mean(half).toFixed(3)} ms more (of ${mean(whole.map((ms) => ms[k])).toFixed(1)})`;
  };
  console.log(
    `graphics ${process.env.GRAPHICS ?? "high"} (${await learnedLevel(page)}), ${tails} bent pictures, ${FRAMES} pairs: frame ${line(1)}, code ${line(0)}; draw calls ${flushes.bent / FRAMES} bent, ${flushes.whole / FRAMES} whole`,
  );
  if (process.env.OUT)
    await page.screenshot({ path: `${process.env.OUT}/tails.png` });
});

/** A stage of the menus (the Lobby's, the results') is a canvas of its own. */
for (const champion of TAILS)
  test(`the Lobby's stage: ${champion}`, async ({ browser }) => {
    const page = await (
      await browser.newContext({
        viewport: { width: 844, height: 390 },
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
      })
    ).newPage();
    await page.route(/\/animation\/bent-picture\.ts/, async (route) => {
      const response = await route.fetch(),
        body = await response.text(),
        from = "bents.set(image, {";
      if (!body.includes(from))
        throw new Error("bent-picture.ts: no bents.set");
      await route.fulfill({
        response,
        body: body.replace(from, `window.__bentPicture = image; ${from}`),
      });
    });
    await shopServer(page, {} as never);
    await page.addInitScript(
      (id) => localStorage.setItem("ea-character", id),
      champion,
    );
    await openLobby(page);
    await page.waitForFunction(() => (window as any).__bentPicture, null, {
      timeout: 60_000,
    });
    const { more, whole, name } = await page.evaluate((count) => {
      const tail = (window as any).__bentPicture,
        { game } = tail.scene,
        own = tail.renderCanvas,
        g = game.canvas.getContext("2d"),
        more: number[] = [],
        whole: number[] = [];
      let at = performance.now();
      const one = (bent: boolean) => {
        if (bent) tail.renderCanvas = own;
        else delete tail.renderCanvas;
        const start = performance.now();
        game.step((at += 1000 / 60), 1000 / 60);
        g.getImageData(0, 0, 1, 1);
        return performance.now() - start;
      };
      for (let i = 0; i < count; i++) {
        const first = one(i % 2 === 0),
          second = one(i % 2 === 1);
        more.push(i % 2 ? second - first : first - second);
        whole.push(i % 2 ? first : second);
      }
      return { more, whole, name: tail.texture.key };
    }, FRAMES);
    more.sort((a, b) => a - b);
    console.log(
      `Lobby ${name}: ${mean(more.slice(FRAMES / 4, (3 * FRAMES) / 4)).toFixed(3)} ms more (of ${mean(whole).toFixed(2)})`,
    );
    if (process.env.OUT)
      await page.screenshot({
        path: `${process.env.OUT}/lobby-${champion}.png`,
      });
  });
