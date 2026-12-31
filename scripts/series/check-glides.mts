/**
 * Does what stands in the place glide while the camera moves? Each corner of
 * every painted thing and of the box, where it is in the picture, in every
 * frame of the film or from one second of it to another:
 *   npx tsx scripts/series/check-glides.mts [from to]
 * Fails where one is more than MOST pixels off its own smooth way. What moves
 * by itself (episodes/ep1/moving-things.ts) is told apart.
 */
import { EPISODE_1 } from "./episodes/ep1/episode";
import { whyMoving } from "./episodes/ep1/moving-things";
import { cutFrames, eachFrame } from "./each-frame";
import { spellsOf, spellTold, whenOf } from "./spells";
import { strayingIn, type SpotAt } from "./trembles";

/** Pixels of the picture, 1080 wide. */
const MOST = 0.3;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const tracks = new Map<string, Map<number, SpotAt[]>>();
await eachFrame(
  { from, to },
  (film, times) => film.things(times),
  (frame, laid) => {
    const times = new Map<string, number>();
    for (const { name, corners } of laid) {
      // (Two of a kind are told apart by which is put down first.)
      const nth = (times.get(name) ?? 0) + 1,
        its = nth > 1 ? `${name} ${nth}` : name;
      times.set(name, nth);
      corners.forEach(({ x, y }, i) => {
        const spots = tracks.get(its) ?? new Map<number, SpotAt[]>();
        tracks.set(its, spots);
        spots.set(i, [...(spots.get(i) ?? []), { frame, x, y }]);
      });
    }
  },
);
const spells = spellsOf(
  [...tracks].flatMap(([name, spots]) => {
    const worst = new Map<number, ReturnType<typeof strayingIn>[number]>();
    for (const track of spots.values())
      for (const it of strayingIn(name, track, cutFrames, MOST))
        if (it.much > (worst.get(it.frame)?.much ?? 0)) worst.set(it.frame, it);
    return [...worst.values()];
  }),
);
let wrong = 0;
for (const it of spells) {
  const why = whyMoving(it.name, whenOf(it));
  if (!why) wrong++;
  console.log(why ? `${spellTold(it, "meant")}: ${why}` : spellTold(it));
}
console.log(`${tracks.size} things followed, ${wrong} stretches off their way`);
if (!tracks.size) throw new Error("Nothing was laid: the check saw nothing");
if (wrong) process.exitCode = 1;
