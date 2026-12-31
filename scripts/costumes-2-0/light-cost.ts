// What each trial costume's light layers cost to paint, beside today's: the
// time to decode and paint every texture of one rig in a fight, its parts and
// its lights apart, the quickest of some rounds taken in turn.
//   [LAYERS=1] npx tsx scripts/costumes-2-0/light-cost.ts
import { rigAssets } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import "../../apps/client/src/skins/tailored";
import { previewUntailored } from "../../apps/client/src/skins/tailored/preview";
import type { Facing } from "../../apps/client/src/animation/controller";
import { withPage } from "../champion-redesign/browser";
import { COSTUMED, costumeOf } from "./champions";

const ROUNDS = 7;
const DIRS: Facing[] = ["down", "left", "right", "up"];
const rigs = COSTUMED.flatMap((id) => {
  useRedesign(id, POLISHED[id]!);
  const skin = costumeOf(id);
  return [true, false].map((before) => {
    previewUntailored(skin, before);
    // Its own list of facings: the game's would answer from memory.
    const layers = rigAssets(id, { skin, stage: 1 }, [...DIRS], true);
    return {
      name: `${id} ${before ? "before" : "now"}`,
      layers: layers.map(({ key, url, width, height }) => ({
        key,
        url,
        width,
        height,
      })),
    };
  });
});

await withPage({ width: 200, height: 200, scale: 1 }, async (page) => {
  const quickest = rigs.map(({ layers }) => layers.map(() => Infinity));
  for (let round = 0; round < ROUNDS; round++)
    for (const [i, { layers }] of rigs.entries()) {
      const times = await page.evaluate(async (layers) => {
        const times: number[] = [];
        for (const { url, width, height } of layers) {
          const from = performance.now();
          const image = new Image(width, height);
          image.src = url;
          await image.decode();
          const g = new OffscreenCanvas(width, height).getContext("2d", {
            willReadFrequently: true,
          })!;
          g.drawImage(image, 0, 0, width, height);
          g.getImageData(0, 0, 1, 1);
          times.push(performance.now() - from);
        }
        return times;
      }, layers);
      times.forEach(
        (ms, j) => (quickest[i]![j] = Math.min(quickest[i]![j]!, ms)),
      );
    }
  for (const [i, { name, layers }] of rigs.entries()) {
    const sum = (lights: boolean) =>
      layers.reduce(
        (total, { key }, j) =>
          key.includes("~lume") === lights ? total + quickest[i]![j]! : total,
        0,
      );
    const count = layers.filter(({ key }) => key.includes("~lume")).length;
    console.log(
      `${name}: parts ${sum(false).toFixed(0)} ms, ${count} lights ${sum(true).toFixed(0)} ms`,
    );
    if (process.env.LAYERS)
      layers.forEach(
        ({ key }, j) =>
          key.includes("~lume") &&
          console.log(`   ${key} ${quickest[i]![j]!.toFixed(1)}`),
      );
  }
});
