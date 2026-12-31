/**
 * From the side a tail grows between the hind legs (the owner, 30 Dec): the
 * near leg is over it, the far leg under it, in every shot.
 *   npx tsx scripts/series/episodes/ep3/clips/check-far-legs.mts [shot…]
 * All shots if none is named. Fails where a far leg lies over a tail, and tells
 * how much of it shows, in pixels of the figure's own sheet.
 */
import { eachShot } from "./each-shot";
import type { FarLegAt } from "./far-legs-page";

/** Where the two lines meet, some pixels belong to both. (One does, now and
 *  then; the least of a leg over its tail was 13.) */
const SEAM = 4;
let [looks, wrong] = [0, 0];
await eachShot<FarLegAt[]>("far-legs-page.ts", "farLegsIn", (shot, seen) => {
  for (const who of new Set(seen.map((it) => it.who))) {
    const its = seen.filter((it) => it.who === who),
      over = its.filter(({ overTail }) => overTail > SEAM),
      shows = its.map((it) => it.shows);
    looks += its.length;
    wrong += over.length;
    console.log(
      `${over.length ? "WRONG " : ""}shot ${shot}: ${who}'s far leg shows ${Math.min(...shows)} to ${Math.max(...shows)}, ${its.length} looks${over.length ? `, over its tail at ${over.map(({ t, overTail }) => `${t} s (${overTail})`).join(", ")}` : ""}`,
    );
  }
});
console.log(`${looks} far legs looked at, ${wrong} over a tail`);
if (!looks) throw new Error("Nobody was seen from the side");
if (wrong) process.exitCode = 1;
