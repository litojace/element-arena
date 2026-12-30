/**
 * Do the stretches that different pages film meet without a jerk?
 *   npx tsx scripts/series/check-stretches.mts
 * One page plays the film up to the first frame of each stretch; another is
 * asked for those frames alone, from the last to the first. Every part of
 * everybody must be in the same place in both, but for a seam that was let
 * stand (episodes/ep1/seams-accepted.ts), which it tells.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { seamAccepted } from "./episodes/ep1/seams-accepted";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { stretchesOf } from "./stretches";

/** As far as a part may be off, in rig units (a head is 54 wide), and as much
 *  as it may be turned, in radians. */
const OFF = 0.05,
  TURNED = 0.01;
/** The frames played before each one that is compared. */
const PLAYED = 60;
const { script, parts } = EPISODE_1;
const firsts = stretchesOf(parts, 0, Math.round(script.seconds * FPS)).map(
  ({ from }) => from,
);
const secondsOf = (frame: number) => Number((frame / FPS).toFixed(5));
const played = firsts.flatMap((frame) =>
  Array.from({ length: Math.min(PLAYED, frame) + 1 }, (_, i) =>
    secondsOf(frame - Math.min(PLAYED, frame) + i),
  ),
);
const jointsAt = (times: number[]) =>
  withFilmPage(async (page) => (await openFilm(page)).joints(times));
const [inOrder, alone] = await withServer(() =>
  Promise.all([jointsAt(played), jointsAt(firsts.map(secondsOf).reverse())]),
);

const asPlayed = new Map(inOrder.map(({ t, joints }) => [t, joints]));
let broken = 0;
for (const { t, joints } of alone.reverse()) {
  const before = asPlayed.get(t)!;
  let isMeant = true;
  const jerks = joints.flatMap((joint, i) => {
    const was = before[i],
      off = Math.hypot(joint.x - was.x, joint.y - was.y),
      turned = Math.abs(joint.turn - was.turn);
    if (off <= OFF && turned <= TURNED) return [];
    isMeant &&= seamAccepted(t, off, turned);
    return [`${joint.id} ${joint.part} ${off.toFixed(2)}/${turned.toFixed(3)}`];
  });
  if (jerks.length === 0) continue;
  if (!isMeant) broken++;
  console.log(
    `${isMeant ? "meant" : "BROKEN"} ${t.toFixed(2)} s: ${jerks.join(", ")}`,
  );
}
console.log(`${firsts.length} stretches, ${broken} that start with a jerk`);
if (broken) process.exitCode = 1;
