/**
 * Holds every figure to the one order a body is drawn in (HANDOVER.md, "One
 * order"), over the whole film or from one second of it to another:
 *   npx tsx scripts/series/check-order.mts [from to]
 * Several times a second, each figure is drawn alone. Fails where its own
 * scarf, strap, bag or belly lies over a near arm past the elbow, or where
 * anything shows through an arm or a leg; where an arm has no line over a bag,
 * a scarf or a lid, or smears the scarf over its shoulder, or comes out of the bag it holds; where a forearm folded in
 * before one who faces us has a part of it, or of its line, cut off, by a foot
 * raised with its sole to us above all (measure-laps.ts). And where two who are over each
 * other in the picture change places, front to back, with no cut between; or
 * somebody is between a thing and what it is round.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import {
  coveredOnPurpose,
  type CoveredOnPurpose,
} from "./episodes/ep1/order-accepted";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** Every so many frames. */
const EVERY = 5;
/** Each page takes a stretch of the film. */
const PAGES = 3;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const times: number[] = [];
for (let frame = Math.round(from * FPS); frame < to * FPS; frame += EVERY)
  times.push(Number((frame / FPS).toFixed(5)));
const each = Math.ceil(times.length / PAGES);
const seen = (
  await withServer(() =>
    Promise.all(
      Array.from({ length: PAGES }, (_, i) =>
        withFilmPage(async (page) =>
          (await openFilm(page)).order(times.slice(i * each, (i + 1) * each)),
        ),
      ),
    ),
  )
).flat();

type Limb = (typeof seen)[number]["order"]["limbs"][number];
/** Of a forearm folded in before one who faces us, looked at spot by spot, so
 *  much may be the meeting of its own lines: Voltkit's at the crook are 3 or 4
 *  of 550, and the one cut by a foot in cut 8c was 48 to 61. */
const OWN_LINES = 0.01;
const isCovered = ({ limb, spots, covered }: Limb) =>
  covered > (limb.endsWith("folded in") ? spots * OWN_LINES : 0);
const meant = new Set<CoveredOnPurpose>();
let limbs = 0,
  wrong = 0;
for (const { t, order } of seen)
  for (const limbSeen of order.limbs) {
    const { who, limb, spots, covered, seenThrough } = limbSeen,
      { unlined, outOfTheBag } = limbSeen;
    limbs++;
    const onPurpose = isCovered(limbSeen) && coveredOnPurpose(t, who, limb);
    if (onPurpose) meant.add(onPurpose);
    if (
      (!isCovered(limbSeen) || onPurpose) &&
      !seenThrough &&
      unlined < 2 &&
      !outOfTheBag
    )
      continue;
    wrong++;
    console.log(
      `WRONG ${t.toFixed(2)} s, ${who} ${limb}: ${covered} of ${spots} spots covered, ${seenThrough} seen through, ${unlined} of its edge without a line${outOfTheBag ? ", its shoulder on the bag" : ""}`,
    );
  }
/** So near each other, in the place's units, two are over each other. */
const TOUCHING = 70;
type Stacked = (typeof seen)[number]["order"]["stacked"];
/** Those over each other, each pair as "one behind the other". */
const pairs = (stacked: Stacked) =>
  stacked.flatMap((back, i) =>
    stacked
      .slice(i + 1)
      .filter(
        (front) =>
          Math.abs(front.x - back.x) <
          TOUCHING + (front.half ?? back.half ?? 0),
      )
      .map((front) => [back.who, front.who] as const),
  );
const cutBetween = (a: number, b: number) =>
  (EPISODE_1.script.cuts ?? []).some((cut) => cut > a && cut <= b + 1e-6);
seen.slice(1).forEach(({ t, order }, i) => {
  const before = seen[i];
  if (cutBetween(before.t, t)) return;
  const was = pairs(before.order.stacked).map(String);
  for (const [back, front] of pairs(order.stacked))
    if (was.includes(String([front, back]))) {
      wrong++;
      console.log(
        `WRONG ${t.toFixed(2)} s: ${front} was behind ${back}, and is before it now`,
      );
    }
});
// What is round something is one with it: nobody between the two.
for (const { t, order } of seen)
  for (const { who, round } of order.stacked) {
    if (!round) continue;
    const names = order.stacked.map((it) => it.who);
    if (names.indexOf(who) === names.indexOf(round) + 1) continue;
    wrong++;
    console.log(`WRONG ${t.toFixed(2)} s: ${who} is not right on ${round}`);
  }
for (const { from, to, who, limb, why } of meant)
  console.log(`meant ${from} to ${to} s, ${who} ${limb}: ${why}`);
console.log(`${seen.length} frames, ${limbs} limbs, ${wrong} wrong`);
if (wrong || !limbs) process.exitCode = 1;
