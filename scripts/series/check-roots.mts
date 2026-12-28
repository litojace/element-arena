/**
 * No paw without its arm, and no arm out of nowhere (HANDOVER.md, "Whose hand
 * is that?"), over the whole film or from one second of it to another:
 *   npx tsx scripts/series/check-roots.mts [from to]
 * Several times a second, each arm the film draws is followed to its shoulder.
 * That is on its own torso, or all of it is behind something that lies before
 * it: the frame is drawn again without the arm, and nothing changes there.
 * Fails where a shoulder is neither, and lists the hidden ones: look at what
 * hides each.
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
          (await openFilm(page)).roots(times.slice(i * each, (i + 1) * each)),
        ),
      ),
    ),
  )
).flat();

/** Each stretch of moments where one arm has the same kind of root. */
interface Stretch {
  name: string;
  from: number;
  to: number;
  most: number;
}
const open = new Map<string, Stretch>(),
  stretches: (Stretch & { root: string })[] = [];
let arms = 0;
for (const { t, roots } of seen)
  for (const { who, arm, root, shows } of roots) {
    arms++;
    if (root === "torso") continue;
    const name = `${who} ${arm}`,
      key = `${name} ${root}`,
      last = open.get(key);
    if (last && t - last.to < (EVERY + 1) / FPS) {
      last.to = t;
      last.most = Math.max(last.most, shows);
      continue;
    }
    const begun = { name, root, from: t, to: t, most: shows };
    open.set(key, begun);
    stretches.push(begun);
  }
let wrong = 0;
for (const { name, root, from, to, most } of stretches) {
  if (root === "loose") wrong++;
  console.log(
    `${root === "loose" ? "WRONG" : "look "} ${from.toFixed(2)} to ${to.toFixed(2)} s, ${name}: its shoulder is off its body and ${root === "loose" ? `shows (${most} spots)` : "out of sight"}`,
  );
}
console.log(
  `${arms} arms in ${seen.length} frames, ${wrong} stretches with a loose one`,
);
if (!arms) throw new Error("No arm was found: the check saw nothing");
if (wrong) process.exitCode = 1;
