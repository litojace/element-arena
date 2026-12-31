/**
 * Pyranda's flame burns upward in every frame, however the tail or the whole
 * body is turned; only a fast way blows it back (the owner, 30 Dec: on the
 * crawler it lay over its own tail).
 *   npx tsx scripts/series/episodes/ep3/clips/check-flames.mts [shot…]
 * All shots if none is named. Tells each shot's angles, in degrees from
 * straight up, clockwise, and its height in the film's pixels.
 */
import { burnsWrong } from "./burns-upright";
import { eachShot } from "./each-shot";
import type { flamesIn } from "./flames-page";

type Seen = Awaited<ReturnType<typeof flamesIn>>;
const range = (all: readonly number[]) =>
  `${Math.min(...all).toFixed(0)} to ${Math.max(...all).toFixed(0)}`;
let [looks, wrong] = [0, 0];
await eachShot<Seen>("flames-page.ts", "flamesIn", (shot, seen) => {
  if (!seen.length) return;
  const off = seen.filter(burnsWrong);
  looks += seen.length;
  wrong += off.length;
  console.log(
    `${off.length ? "WRONG " : ""}shot ${shot}: leans ${range(seen.map((it) => it.leans))}, ${range(seen.map((it) => it.tall))} px tall, ${seen.length} frames${off.length ? `, wrong in ${off.map((it) => it.frame).join(" ")}` : ""}`,
  );
});
console.log(`${looks} flames looked at, ${wrong} not upward`);
if (!looks) throw new Error("No flame burnt: nothing was seen");
if (wrong) process.exitCode = 1;
