// What a match's loading spends on the light layers of twelve costumes, drawn
// with all of each part and with only what the light needs (light-shift.ts):
// the time to decode and paint each, the quickest of some rounds, both ways in
// turn, on the CPU as it is and slowed as a cheap phone's.
//   npx tsx scripts/costumes-2-0/light-loading.ts [skin,skin…]
import {
  CHAMPION_SKINS,
  CHAMPION_SKIN_BY_ID,
} from "../../packages/shared/src/shop";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import "../../apps/client/src/skins/tailored";
import { withPage } from "../champion-redesign/browser";
import { lightPairs } from "./light-shift";

const ROUNDS = 5;
const SAMPLE = 12;
const SLOWED = [1, 4];
const WAYS = ["whole", "lean"] as const;
for (const id of Object.keys(POLISHED) as (keyof typeof POLISHED)[])
  useRedesign(id, POLISHED[id]!);

const pairsOf = (skin: string) =>
  lightPairs(CHAMPION_SKIN_BY_ID[skin]!.champion, { skin, stage: 3 });
/** Skins with lights, spread evenly over the Shop's list. */
function sample() {
  const lit = CHAMPION_SKINS.map(({ id }) => id).filter(
    (skin) => pairsOf(skin).length,
  );
  return Array.from(
    { length: SAMPLE },
    (_, i) => lit[Math.floor((i * lit.length) / SAMPLE)]!,
  );
}
const skins = process.argv[2]?.split(",") ?? sample();

await withPage({ width: 200, height: 200 }, async (page) => {
  const cpu = await page.context().newCDPSession(page);
  for (const rate of SLOWED) {
    await cpu.send("Emulation.setCPUThrottlingRate", { rate });
    const total = { whole: 0, lean: 0 };
    for (const skin of skins) {
      const pairs = pairsOf(skin);
      const quickest = {
        whole: pairs.map(() => Infinity),
        lean: pairs.map(() => Infinity),
      };
      for (let round = 0; round < ROUNDS; round++)
        for (const way of round % 2 ? WAYS.toReversed() : WAYS) {
          const times = await page.evaluate(
            async (layers) => {
              const times: number[] = [];
              for (const { svg, width, height } of layers) {
                const from = performance.now();
                const image = new Image(width, height);
                image.src = URL.createObjectURL(
                  new Blob([svg], { type: "image/svg+xml" }),
                );
                await image.decode();
                URL.revokeObjectURL(image.src);
                const g = new OffscreenCanvas(width, height).getContext("2d", {
                  willReadFrequently: true,
                })!;
                g.drawImage(image, 0, 0, width, height);
                g.getImageData(0, 0, 1, 1);
                times.push(performance.now() - from);
              }
              return times;
            },
            pairs.map((pair) => ({ ...pair, svg: pair[way] })),
          );
          times.forEach((ms, i) => {
            quickest[way][i] = Math.min(quickest[way][i]!, ms);
          });
        }
      const sum = (way: (typeof WAYS)[number]) =>
        quickest[way].reduce((all, ms) => all + ms, 0);
      for (const way of WAYS) total[way] += sum(way);
      console.log(
        `${rate}x ${skin}: ${pairs.length} lights, whole ${sum("whole").toFixed(0)} ms, lean ${sum("lean").toFixed(0)} ms`,
      );
    }
    console.log(
      `${rate}x all ${skins.length}: whole ${total.whole.toFixed(0)} ms, lean ${total.lean.toFixed(0)} ms`,
    );
  }
});
