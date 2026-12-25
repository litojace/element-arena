/** What the trial costumes add to the loading of a match with six of them:
 * the time to draw, decode and paint every layer of six rigs, one after the
 * other, as fighter-prepaint.ts does it (without its waits for idle time).
 *
 *   ROUNDS=3 OUT=<folder> npx playwright test --config scripts/costumes-2-0/game/playwright.config.ts loading */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import { tailoredLooks, TRIAL } from "../looks";
import { ask, cropsOf, VERSIONS, type Version } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
/** The CPU as it is, and slowed as a cheap phone's. */
const SLOWED = [1, 4];
/** Six rigs that share no texture: the three costumes at two stages. */
const SIX = tailoredLooks([1, 3]).map(({ id, look }) => ({ id, look }));

/** Milliseconds to draw the six rigs' layers, and to paint them. */
const paintSix = (page: Page) =>
  page.evaluate(async (six) => {
    const moduleUrl = (file: string) => {
      const found = performance
        .getEntriesByType("resource")
        .map(({ name }) => name)
        .find((name) => name.includes(file));
      if (!found) throw Error(`${file} is not on the page`);
      return found;
    };
    const { rigAssets } = await import(
      moduleUrl("/apps/client/src/animation/assets.ts")
    );
    const { sizedSvg } = await import(
      moduleUrl("/apps/client/src/svg-raster.ts")
    );
    const time = {
      drawn: 0,
      parts: 0,
      lights: 0,
      lightLayers: 0,
      layers: 0,
      megapixels: 0,
    };
    for (const { id, look } of six) {
      let from = performance.now();
      // Its own list of facings: the game's would answer from memory. As a fight draws it.
      const layers = rigAssets(id, look, ["down", "left", "right", "up"], true);
      time.drawn += performance.now() - from;
      for (const { key, url, width, height } of layers) {
        from = performance.now();
        const text = sizedSvg(
          atob(url.slice(url.indexOf(",") + 1)),
          width,
          height,
        );
        const image = new Image();
        image.src = URL.createObjectURL(
          new Blob([text], { type: "image/svg+xml;charset=utf-8" }),
        );
        await image.decode();
        URL.revokeObjectURL(image.src);
        const canvas = document.createElement("canvas");
        Object.assign(canvas, { width, height });
        // In memory, so the paint is done, and counted, when it is read.
        const g = canvas.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        g.getImageData(0, 0, 1, 1);
        const light = key.includes("~lume");
        time[light ? "lights" : "parts"] += performance.now() - from;
        time.lightLayers += Number(light);
        time.layers++;
        time.megapixels += (width * height) / 1e6;
      }
    }
    return time;
  }, SIX);

test("loading", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const rows: object[] = [];
  const crops = Object.fromEntries(
    await Promise.all(
      VERSIONS.map(async (v) => [v, await cropsOf(browser, v)] as const),
    ),
  ) as Record<Version, Awaited<ReturnType<typeof cropsOf>>>;
  for (let round = 0; round < (Number(process.env.ROUNDS) || 3); round++)
    // Each goes first in turn: a machine that warms up favors none.
    for (const version of VERSIONS.map((_, i) => VERSIONS[(i + round) % 3]!))
      await withFight(
        browser,
        {
          mode: "duel",
          court: "lantern-yard",
          cast: TRIAL.slice(0, 2),
          skins: { name: "own", ids: [] },
        },
        "polished",
        async (page) => {
          await page.waitForTimeout(2000);
          // Behind a loading screen no fight runs: this one would take its turn
          // between any two layers.
          await page.evaluate(() => (window as any).__game.loop.sleep());
          const cpu = await page.context().newCDPSession(page);
          for (const rate of SLOWED) {
            await cpu.send("Emulation.setCPUThrottlingRate", { rate });
            rows.push({ version, round, rate, ...(await paintSix(page)) });
            console.log(JSON.stringify(rows.at(-1)));
          }
          writeFileSync(
            join(OUT, "loading.json"),
            JSON.stringify(rows, null, 2),
          );
        },
        { crops: crops[version], prepare: (page) => ask(page, version) },
      );
});
