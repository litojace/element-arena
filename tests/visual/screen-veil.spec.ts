import { expect, test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { watchFrameCost } from "./frame-cost";
import { openHub, skipTour } from "./helpers";
import {
  REPLAY_HEROES,
  replayPage,
  settleFight,
  startFight,
  stepFight,
} from "./replayed-fight";

/**
 * An ultimate's dim and wash are one picture (screen-veil.ts) that must
 * look like the two it replaced (still what is drawn without WebGL), over the
 * same frame of a fight.
 */
const LIGHTS = [
    { name: "dark", color: 0x8b5cf6, dark: true },
    { name: "bright", color: 0xfff3b0, dark: false },
    { name: "coloured", color: 0xff5a2a, dark: false },
  ],
  MOMENTS = { start: 0.06, peak: 0.3, fade: 0.75 };

/** Runs in the page: the frame lit both ways, and how far they differ. */
async function lightBothWays({
  path,
  lights,
  moments,
}: {
  path: string;
  lights: typeof LIGHTS;
  moments: number[];
}) {
  const w = window as any,
    game = w.__battle,
    scene = game.scene.getScene("arena"),
    { ScreenVeil, makeDim } = await import(path);
  makeDim(scene.textures);
  const single = new ScreenVeil(scene, true),
    double = new ScreenVeil(scene, false),
    canvas = document.createElement("canvas"),
    c = canvas.getContext("2d", { willReadFrequently: true })!;
  const paint = () => {
    w.__picture();
    canvas.width = game.canvas.width;
    canvas.height = game.canvas.height;
    c.drawImage(game.canvas, 0, 0);
    return {
      data: c.getImageData(0, 0, canvas.width, canvas.height).data,
      url: canvas.toDataURL("image/png"),
    };
  };
  const plain = paint();
  const results = [];
  for (const { name, color, dark } of lights)
    for (const k of moments) {
      double.show(k, color, dark);
      const two = paint();
      double.hide();
      single.show(k, color, dark);
      const one = paint();
      single.hide();
      let most = 0,
        sum = 0,
        changed = 0;
      for (let i = 0; i < two.data.length; i++) {
        const off = Math.abs(two.data[i]! - one.data[i]!);
        most = Math.max(most, off);
        sum += off;
        changed += Math.abs(two.data[i]! - plain.data[i]!);
      }
      results.push({
        name,
        k,
        most,
        mean: sum / two.data.length,
        /** How much the light changes the frame at all. */
        light: changed / two.data.length,
        two: two.url,
        one: one.url,
      });
    }
  return results;
}

for (const level of ["low", "high"] as const)
  test(`an ultimate's light in one picture looks like the two before it: ${level}`, async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const page = await replayPage(browser, level);
    await page.clock.install();
    await skipTour(page);
    await openHub(page);
    await startFight(page, {
      mode: "teams",
      court: "frostbite-lake",
      heroes: REPLAY_HEROES.teams,
      level,
    });
    await settleFight(page);
    await watchFrameCost(page);
    await stepFight(page, 40);
    const results = await page.evaluate(lightBothWays, {
      path: `/@fs${resolve("apps/client/src/battle/screen-veil.ts")}`,
      lights: LIGHTS,
      moments: Object.values(MOMENTS),
    });
    const folder = process.env.VISUAL_SHOTS;
    for (const { two, one, ...r } of results) {
      if (folder) {
        mkdirSync(folder, { recursive: true });
        for (const [way, url] of Object.entries({ two, one }))
          writeFileSync(
            `${folder}/screen-veil-${level}-${r.name}-${r.k}-${way}.png`,
            Buffer.from(url.split(",")[1]!, "base64"),
          );
        console.log(level, JSON.stringify(r));
      }
      const which = `${r.name} at ${r.k}`;
      expect(r.light, `${which}: the light shows`).toBeGreaterThan(1);
      expect(r.most, `${which}: the furthest color`).toBeLessThanOrEqual(3);
      expect(r.mean, `${which}: on average`).toBeLessThan(0.6);
    }
  });

/** Runs in the page: a scene without WebGL, before and during an ultimate. */
async function lightWithoutWebgl(client: string) {
  const { loadPhaser } = await import(`${client}/phaser-runtime.ts`),
    { fxFor } = await import(`${client}/fx-engine.ts`),
    lib = await loadPhaser();
  const scene = await new Promise<any>((made) => {
    new lib.Game({
      type: lib.CANVAS,
      width: 400,
      height: 200,
      backgroundColor: "#808080",
      banner: false,
      audio: { noAudio: true },
      scene: {
        create(this: any) {
          made(this);
        },
      },
    });
  });
  const { game } = scene,
    fx = fxFor(scene);
  game.loop.sleep();
  let now = 1000;
  const look = () => {
    game.step((now += 16), 16);
    const c = game.canvas.getContext("2d")!;
    return {
      middle: [...c.getImageData(200, 100, 1, 1).data.slice(0, 3)],
      corner: [...c.getImageData(2, 2, 1, 1).data.slice(0, 3)],
    };
  };
  const before = look();
  fx.ultimate(0xff5a2a, 100_000);
  // Past its rise (12% of its life).
  now += 20_000;
  const during = look();
  return { before, during };
}

test("without WebGL an ultimate still dims the edges and lights the middle", async ({
  page,
}) => {
  await page.goto("/");
  const { before, during } = await page.evaluate(
    lightWithoutWebgl,
    `/@fs${resolve("apps/client/src")}`,
  );
  expect(before).toEqual({ middle: [128, 128, 128], corner: [128, 128, 128] });
  expect(during.corner[0], "the corner's red").toBeLessThan(110);
  expect(during.middle[0], "the middle's red").toBeGreaterThan(140);
});
