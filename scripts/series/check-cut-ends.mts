/**
 * No cut end shows (HANDOVER.md), over the whole film or from one second of it
 * to another:
 *   npx tsx scripts/series/check-cut-ends.mts [from to]
 * In every frame the top of each leg, the root of each tail, the shoulder's
 * end of each arm and the top of each torso are marked where they are drawn
 * (engine/hidden-ends.ts); what lies over them must
 * hide every mark. Fails where one shows, and says when it shows the most:
 * look there.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { stretchesOf } from "./stretches";

/** Pages looking side by side: no more, the machine is shared. */
const PAGES = 3;
/** One spot alone is an edge that touches. */
const TOUCHES = 1;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const waiting = stretchesOf(
  EPISODE_1.parts,
  Math.round(from * FPS),
  Math.round(to * FPS),
);
/** One end that shows, from one frame to another without a break. */
interface Shown {
  name: string;
  from: number;
  to: number;
  most: { t: number; shows: number; inPicture: number };
}
const seen: {
  frame: number;
  name: string;
  shows: number;
  inPicture: number;
}[] = [];
let ends = 0;
const look = () =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (let s = waiting.shift(); s; s = waiting.shift()) {
      const { from, to } = s,
        frames = Array.from({ length: to - from }, (_, i) => from + i),
        times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
      for (const [i, { ends: marked }] of (await film.ends(times)).entries()) {
        ends += marked.length;
        for (const { who, part, shows, inPicture } of marked)
          if (shows > TOUCHES)
            seen.push({
              ...{ frame: frames[i], name: `${who}'s ${part}` },
              ...{ shows, inPicture },
            });
      }
    }
  });
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));

const stretches: Shown[] = [],
  open = new Map<string, Shown>();
for (const { frame, name, shows, inPicture } of seen.sort(
  (a, b) => a.frame - b.frame,
)) {
  const last = open.get(name),
    most = { t: frame / FPS, shows, inPicture };
  if (last && frame - last.to <= 1) {
    last.to = frame;
    if (shows > last.most.shows) last.most = most;
    continue;
  }
  const begun = { name, from: frame, to: frame, most };
  open.set(name, begun);
  stretches.push(begun);
}
for (const { name, from, to, most } of stretches)
  console.log(
    `BROKEN ${(from / FPS).toFixed(2)} to ${(to / FPS).toFixed(2)} s: the end of ${name} shows, most at ${most.t.toFixed(2)} s (${most.shows} of ${most.inPicture} spots)`,
  );
console.log(
  `${ends} ends looked at, ${stretches.length} stretches with one that shows`,
);
if (!ends) throw new Error("No end was marked: the check saw nothing");
if (stretches.length) process.exitCode = 1;
