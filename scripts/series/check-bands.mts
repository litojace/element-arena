/**
 * Looks for goggles whose band comes off the head it goes round:
 *   npx tsx scripts/series/check-bands.mts
 * In every frame where a scene lays them itself, slipped or not, both ends of
 * the band must be at the head's edge, where they are when it sits straight.
 * Fails if one sticks out past it or stops short of it.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";

/** As far as an end may be off, in rig units (a head is 54 wide, its outline
 *  about 2): still on that line. */
const OFF = 1.3;
/** One frame in so many: each takes more than a second to measure. */
const STEP = 10;
/** The scenes that lay a head over a lid, or whose goggles have slipped. */
const SCENES = ["ep1-cold-open", "ep1-peeking", "ep1-nine", "ep1-the-eye"];
const parts = EPISODE_1.parts.filter((it) => SCENES.includes(it.scene.name));
if (parts.length < SCENES.length)
  throw new Error(`The film has not all of these: ${SCENES.join(", ")}`);
const times = parts.flatMap(({ start, from, to }) =>
  Array.from({ length: Math.ceil(((to - from) * FPS) / STEP) }, (_, i) =>
    Number((start + (i * STEP) / FPS).toFixed(5)),
  ),
);
const seen = await withServer(() =>
  withFilmPage(async (page) => (await openFilm(page)).bands(times)),
);
let looked = 0,
  slipped = 0,
  wrong = 0,
  most = 0;
for (const { t, bands } of seen)
  for (const { who, askew, left, right } of bands) {
    looked++;
    if (askew) slipped++;
    const off = Math.max(Math.abs(left), Math.abs(right));
    most = Math.max(most, off);
    if (off <= OFF) continue;
    wrong++;
    console.log(
      `BROKEN ${t.toFixed(2)} s: ${who}'s band, ${left.toFixed(2)} left and ${right.toFixed(2)} right of its place`,
    );
  }
if (!looked)
  throw new Error("These scenes lay no goggles themselves: nothing was seen");
console.log(
  `${wrong} of ${looked} frames (${slipped} with slipped goggles) have a band off the head, at most ${most.toFixed(2)} off`,
);
process.exit(wrong ? 1 : 0);
