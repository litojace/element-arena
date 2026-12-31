/**
 * Does every fire in episode 2's kitchen that somebody holds or throws go on
 * as one: no picture where it is all at once smaller, larger, of another color
 * (continuity/fire-jumps.ts), or behind who it was before?
 *   npx tsx scripts/series/episodes/ep2/film/check-fires.mts [from-to | from to] [--all]
 * It draws the figures: about a second for each picture. `--all` also tells
 * the size and color in each picture. What is drawn over the finished picture
 * (the lightning, the blast) it does not see.
 */
import {
  fireJumps,
  fireJumpTold,
  type FireSeen,
} from "../../../continuity/fire-jumps";
import { swapsIn, type Over } from "../../../continuity/order-swaps";
import { FPS } from "../../../engine/scene";
import { withServer } from "../../../page";
import { labelOf } from "../plan/shots";
import { timedShots } from "../plan/timed";
import { askedNumbers } from "./asked-numbers";
import type { Fires } from "./fires-of-shot";
import { followFrames } from "./follow-frames";
import { isMeant } from "./swaps-that-are-meant";

const args = process.argv.slice(2),
  all = args.includes("--all"),
  [from, to] = askedNumbers(args.filter((it) => it !== "--all"));
/** So many pictures in one question. */
const AT_ONCE = 15;
let seen = 0,
  jumps = 0,
  swapped = 0;
await withServer(async () => {
  for (const shot of timedShots()) {
    if (shot.number < from || shot.number > to) continue;
    const frames: FireSeen[][] = [],
      orders: Over[][] = [],
      label = labelOf(shot.number);
    await followFrames<Fires>(shot, {
      ...{ module: "fires-of-shot.ts", asks: "firesAt", atOnce: AT_ONCE },
      each(frame, { fires, order }) {
        frames[frame] = fires;
        const burning = new Set(fires.map(({ whose }) => whose));
        orders[frame] = order.filter(
          (it) => burning.has(it.behind) || burning.has(it.before),
        );
        if (all)
          for (const { whose, what, area, color } of fires)
            console.log(
              `       ${label} ${frame} ${whose}'s ${what} ${Math.round(area)} ${color.map(Math.round).join(" ")}`,
            );
      },
    });
    seen += frames.filter((it) => it.length).length;
    for (const jump of fireJumps(frames)) {
      jumps += 1;
      console.log(`JUMP   ${label}, ${fireJumpTold(jump)}`);
    }
    for (const swap of swapsIn(orders)) {
      if (isMeant(shot.number, swap, swap.frame / FPS)) continue;
      swapped += 1;
      console.log(
        `SWAP   ${label}, ${swap.comes} comes before ${swap.past} at ${(swap.frame / FPS).toFixed(2)} s`,
      );
    }
  }
});
console.log(
  `${seen} pictures with a fire held or thrown, ${jumps} jumps in size or color, ${swapped} changes of who is before it`,
);
if (jumps || swapped) process.exitCode = 1;
