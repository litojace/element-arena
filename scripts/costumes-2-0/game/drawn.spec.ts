/**
 * What a frame of a fight draws, counted: six of one champion in the costume,
 * as it was drawn before and as it is now, through the same fight on a fixed
 * clock. Counts come out the same on every machine, where milliseconds jump.
 *
 *   CHAMPIONS=shadopus OUT=<folder> npx playwright test \
 *     --config scripts/costumes-2-0/game/playwright.config.ts -g drawn
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { test, type Page } from "@playwright/test";
import { withFight } from "../../champion-redesign/court/arena-page";
import type { CharacterId } from "@arena/shared";
import { COSTUMED } from "../champions";
import { ask, cropsOf, VERSIONS } from "./versions";

const OUT = resolve(process.env.OUT ?? "costumes-2-0");
mkdirSync(OUT, { recursive: true });
const FPS = 30;
/** Every basic, skill and ultimate has been cast by then (startFight). */
const FRAMES = 330;

/** In the page: adds up what the arena's scene shows, by the kind of thing. */
function countFrame() {
  const w = window as any,
    scene = w.__game.scene.getScene("arena");
  const kinds: Record<string, { pieces: number; area: number }> = {};
  const add = (kind: string, area: number) => {
    const sum = (kinds[kind] ??= { pieces: 0, area: 0 });
    sum.pieces++;
    sum.area += area;
  };
  const walk = (thing: any, scale: number) => {
    if (!thing.visible || !thing.alpha) return;
    const own = scale * Math.abs((thing.scaleX ?? 1) * (thing.scaleY ?? 1));
    if (thing.list) return thing.list.forEach((t: any) => walk(t, own));
    // A Graphics has no area of its own: count its drawing commands.
    if (thing.commandBuffer)
      return add(`graphics ${thing.name}`, thing.commandBuffer.length);
    if (thing.frame)
      add(
        `image ${String(thing.texture.key).replace(/[-:.\d].*/, "")}`,
        thing.frame.cutWidth * thing.frame.cutHeight * own,
      );
  };
  scene.children.list.forEach((thing: any) => walk(thing, 1));
  return kinds;
}

async function countFight(page: Page) {
  const step = async () => {
    await page.evaluate(() => (window as any).__tick());
    await page.clock.runFor(1000 / FPS);
  };
  await step();
  // The fighters' art loads in real time.
  await page.waitForTimeout(2500);
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
  const sums: ReturnType<typeof countFrame> = {};
  for (let f = 0; f < FRAMES; f++) {
    await step();
    for (const [kind, { pieces, area }] of Object.entries(
      await page.evaluate(countFrame),
    )) {
      const sum = (sums[kind] ??= { pieces: 0, area: 0 });
      sum.pieces += pieces / FRAMES;
      sum.area += area / FRAMES;
    }
  }
  return sums;
}

for (const id of COSTUMED)
  for (const version of VERSIONS)
    test(`drawn ${id} ${version}`, async ({ browser }) => {
      const cast = Array<CharacterId>(6).fill(id);
      await withFight(
        browser,
        {
          mode: "ffa",
          court: "lantern-yard",
          cast,
          skins: { name: "hon-viet", ids: cast.map(() => `${id}-hon-viet`) },
        },
        "polished",
        async (page) =>
          writeFileSync(
            join(OUT, `drawn-${id}-${version}.json`),
            JSON.stringify(await countFight(page), null, 2),
          ),
        {
          crops: await cropsOf(browser, version),
          prepare: async (page) => {
            await ask(page, version);
            await page.clock.install();
          },
        },
      );
    });
