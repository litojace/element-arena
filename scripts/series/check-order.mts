/**
 * Holds every figure to the one order a body is drawn in (HANDOVER.md, "One
 * order"), over the whole film or from one second of it to another:
 *   npx tsx scripts/series/check-order.mts [from to]
 * Several times a second, each figure is drawn alone. Fails where its own
 * scarf, strap, bag or belly lies over a near arm past the elbow, or where
 * anything shows through an arm or a leg.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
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

let limbs = 0,
  wrong = 0;
for (const { t, order } of seen)
  for (const { who, limb, spots, covered, seenThrough } of order) {
    limbs++;
    if (!covered && !seenThrough) continue;
    wrong++;
    console.log(
      `WRONG ${t.toFixed(2)} s, ${who} ${limb}: ${covered} of ${spots} spots covered, ${seenThrough} seen through`,
    );
  }
console.log(`${seen.length} frames, ${limbs} limbs, ${wrong} wrong`);
if (wrong || !limbs) process.exitCode = 1;
