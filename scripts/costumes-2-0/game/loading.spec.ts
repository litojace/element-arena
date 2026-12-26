/** What the trial costumes add to the loading of a match with six of them:
 * the time to draw, decode and paint every layer of six rigs, one after the
 * other, as fighter-prepaint.ts does it (without its waits for idle time).
 *
 *   VERSIONS=today,pick ROUNDS=3 OUT=<folder> npx playwright test --config scripts/costumes-2-0/game/playwright.config.ts loading */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import { COSTUMED, COSTUMES } from "../champions";
import { looksOf, type Version } from "../looks";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
/** The CPU as it is, and slowed as a cheap phone's. */
const SLOWED = [1, 4];
/**
 * Six rigs that share no texture, the three costumes at two stages, in an
 * order where no two neighbors share a drawing either (tailored/wear.ts keeps
 * the last outfit), as six different costumes would load.
 */
const SIX = [1, 3].flatMap((stage) =>
  looksOf(COSTUMES, [stage]).map(({ id, look }) => ({ id, look })),
);

/** One texture's way to the screen: its SVG sized, decoded, painted (ms). */
export interface Layer {
  key: string;
  sized: number;
  decoded: number;
  painted: number;
  pixels: number;
}
/** The six rigs' SVG drawn (ms), and each of their layers made, in order. */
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
    let drawn = 0;
    const layers: Layer[] = [];
    for (const { id, look } of six) {
      const from = performance.now();
      // Its own list of facings: the game's would answer from memory. As a fight draws it.
      const assets = rigAssets(id, look, ["down", "left", "right", "up"], true);
      drawn += performance.now() - from;
      for (const { key, url, width, height } of assets) {
        const start = performance.now();
        const text = sizedSvg(
          atob(url.slice(url.indexOf(",") + 1)),
          width,
          height,
        );
        const sized = performance.now();
        const image = new Image();
        image.src = URL.createObjectURL(
          new Blob([text], { type: "image/svg+xml;charset=utf-8" }),
        );
        await image.decode();
        const decoded = performance.now();
        URL.revokeObjectURL(image.src);
        const canvas = document.createElement("canvas");
        Object.assign(canvas, { width, height });
        // In memory, so the paint is done, and counted, when it is read.
        const g = canvas.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(image, 0, 0);
        g.getImageData(0, 0, 1, 1);
        layers.push({
          key,
          sized: sized - start,
          decoded: decoded - sized,
          painted: performance.now() - decoded,
          pixels: width * height,
        });
      }
    }
    return { drawn, layers };
  }, SIX);
interface Made {
  drawn: number;
  layers: Layer[];
}
/**
 * Each layer's quickest time over the rounds: one busy moment of the machine
 * is a second or more, far past what is measured here.
 */
const quickest = (rounds: Made[]): Made => {
  const least = (value: (made: Made) => number) =>
    Math.min(...rounds.map(value));
  return {
    drawn: least(({ drawn }) => drawn),
    layers: rounds[0]!.layers.map((layer, i) => ({
      ...layer,
      sized: least(({ layers }) => layers[i]!.sized),
      decoded: least(({ layers }) => layers[i]!.decoded),
      painted: least(({ layers }) => layers[i]!.painted),
    })),
  };
};
/** What they add up to, the lights apart from the parts. */
const summed = ({ drawn, layers }: Made) => {
  const of = (some: Layer[]) => {
    const add = (value: (layer: Layer) => number) =>
      Math.round(some.reduce((total, layer) => total + value(layer), 0));
    return {
      layers: some.length,
      sized: add(({ sized }) => sized),
      decoded: add(({ decoded }) => decoded),
      painted: add(({ painted }) => painted),
      pixels: add(({ pixels }) => pixels),
    };
  };
  const isLight = ({ key }: Layer) => key.includes("~lume");
  return {
    total: Math.round(
      layers.reduce((t, l) => t + l.sized + l.decoded + l.painted, drawn),
    ),
    drawn: Math.round(drawn),
    parts: of(layers.filter((layer) => !isLight(layer))),
    lights: of(layers.filter(isLight)),
  };
};

test("loading", async ({ browser }) => {
  mkdirSync(OUT, { recursive: true });
  const rows: (Made & { version: Version; round: number; rate: number })[] = [];
  const crops = Object.fromEntries(
    await Promise.all(
      VERSIONS.map(async (v) => [v, await cropsOf(browser, v)] as const),
    ),
  ) as Partial<Record<Version, Awaited<ReturnType<typeof cropsOf>>>>;
  for (let round = 0; round < (Number(process.env.ROUNDS) || 3); round++)
    // Each goes first in turn: a machine that warms up favors none.
    for (const version of VERSIONS.map(
      (_, i) => VERSIONS[(i + round) % VERSIONS.length]!,
    ))
      await withFight(
        browser,
        {
          mode: "duel",
          court: "lantern-yard",
          cast: COSTUMED.slice(0, 2),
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
            const made = await paintSix(page);
            console.log(
              JSON.stringify({ version, round, rate, ...summed(made) }),
            );
            rows.push({ version, round, rate, ...made });
          }
          writeFileSync(
            join(OUT, "loading.json"),
            JSON.stringify(rows, null, 2),
          );
        },
        { crops: crops[version], prepare: (page) => ask(page, version) },
      );
  for (const rate of SLOWED)
    for (const version of VERSIONS)
      console.log(
        "quickest",
        JSON.stringify({
          version,
          rate,
          ...summed(
            quickest(
              rows.filter((r) => r.version === version && r.rate === rate),
            ),
          ),
        }),
      );
});
