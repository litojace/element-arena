/**
 * Does any shadow in episode 2's kitchen lie on a thing or on somebody instead
 * of on the ground, does one lie there without whoever makes it, and does who is behind come to be before while the two
 * touch (kitchen/over-each-other.ts, continuity/order-swaps.ts)?
 *   npx tsx scripts/series/episodes/ep2/film/check-over.mts [from-to | from to] [--every 3]
 * It draws the figures: about a second for each picture. With `--every`, one
 * picture of so many: for a first look; a swap is then told a little late.
 */
import { swapsIn } from "../../../continuity/order-swaps";
import { FPS } from "../../../engine/scene";
import { withServer } from "../../../page";
import type { OnThing, Order, Overlaps } from "../kitchen/over-each-other";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import { followFrames } from "./follow-frames";
import { isMeant } from "./swaps-that-are-meant";

const args = process.argv.slice(2),
  flag = args.indexOf("--every"),
  every = flag < 0 ? 1 : Number(args.splice(flag, 2)[1]);
const [from, to] = askedNumbers(args);
/** So many pictures in one question. */
const AT_ONCE = 15;
const seconds = (frame: number) => (frame / FPS).toFixed(2);
let looked = 0,
  lying = 0,
  lonely = 0,
  swapped = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const onThings = new Map<string, (OnThing & { frame: number })[]>(),
      orders: Order[][] = [],
      loose = new Map<string, number[]>(),
      label = labelOf(shot.number);
    await followFrames<Overlaps>(shot, {
      ...{ module: "overlaps-of-shot.ts", asks: "overlapsAt" },
      ...{ atOnce: AT_ONCE, every },
      each(frame, told) {
        orders[frame / every] = told.order;
        for (const whose of told.loose)
          loose.set(whose, [...(loose.get(whose) ?? []), frame]);
        for (const it of told.onThings) {
          const what = `${it.shadow}'s shadow on ${it.on}`;
          onThings.set(what, [...(onThings.get(what) ?? []), { ...it, frame }]);
        }
      },
    });
    looked += orders.length;
    lying += onThings.size;
    for (const [what, all] of onThings) {
      const most = all.reduce((a, b) => (b.pixels > a.pixels ? b : a));
      console.log(
        `ON IT  ${label}, ${what}: ${seconds(all[0].frame)} to ${seconds(all.at(-1)!.frame)} s, at most ${most.pixels} pixels, ${Math.max(...all.map(({ dark }) => dark)).toFixed(2)} dark, round ${most.x}, ${most.y} at ${seconds(most.frame)} s`,
      );
    }
    lonely += loose.size;
    for (const [whose, frames] of loose)
      console.log(
        `LOOSE  ${label}, ${whose}'s shadow without ${whose}: ${seconds(frames[0])} to ${seconds(frames.at(-1)!)} s`,
      );
    const swaps = swapsIn(orders).filter(
      (it) => !isMeant(shot.number, it, (it.frame * every) / FPS),
    );
    swapped += swaps.length;
    for (const { frame, comes, past, share } of swaps)
      console.log(
        `SWAP   ${label}, ${comes} comes before ${past} at ${seconds(frame * every)} s, ${(share * 100).toFixed(1)}% shared`,
      );
  }
});
console.log(
  `${looked} pictures, ${lying} times a shadow lies on a thing, ${lonely} times one lies there alone, ${swapped} times who was behind comes before`,
);
if (lying || lonely || swapped) process.exitCode = 1;
