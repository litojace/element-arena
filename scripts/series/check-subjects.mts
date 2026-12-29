/**
 * Every shot shows what it is about, over the whole film or from one second of
 * it to another (HANDOVER.md, "Each shot's subject"):
 *   npx tsx scripts/series/check-subjects.mts [from to]
 * The box, what is written on it, every face and every pair of feet are marked
 * where they are drawn (engine/subjects.ts); episodes/ep1/subjects.ts says
 * which of them each shot is about. Fails where less of one is seen than
 * SHOWN for more than BRIEF frames together, and at once where that is so in a
 * shot's first frame; and where a cut has no word on what comes after it. What
 * is to be read, and every face, is also held to the part of the frame no app
 * writes over (SAFE, engine/captions.ts).
 */
import { SAFE } from "./engine/captions";
import { FPS } from "./engine/scene";
import { isRead } from "./engine/subjects";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { SUBJECTS } from "./episodes/ep1/subjects";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

/** Pages looking side by side: no more, the machine is shared. */
const PAGES = 3;
/** A page looks at so many stretches, then a fresh one goes on: what it keeps
 *  grows with every frame, to gigabytes over a whole film. */
const PER_PAGE = 4;
/** So much of a subject is seen, at least. */
const SHOWN = 0.9;
/** A paw or a drop may pass over it for so many frames. */
const BRIEF = 3;

const frameOf = (t: number) => Math.round(t * FPS);
const marks = SUBJECTS.map((mark) => ({ ...mark, frame: frameOf(mark.at) }));
const cuts = (EPISODE_1.script.cuts ?? []).map(frameOf);
for (const cut of cuts)
  if (!marks.some(({ frame }) => frame === cut))
    throw new Error(
      `The shot from ${(cut / FPS).toFixed(2)} s: say what it is about, in episodes/ep1/subjects.ts`,
    );
const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const waiting = stretchesOf(EPISODE_1.parts, frameOf(from), frameOf(to));
const seen: Seen[] = [];
let looked = 0;
const look = () =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (const s of waiting.splice(0, PER_PAGE)) {
      const { from, to } = s,
        frames = Array.from({ length: to - from }, (_, i) => from + i).filter(
          (frame) => marks.findLast((it) => it.frame <= frame)?.shows.length,
        ),
        times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
      for (const [i, { subjects }] of (await film.subjects(times)).entries()) {
        const frame = frames[i],
          { shows } = marks.findLast((it) => it.frame <= frame)!;
        for (const name of shows) {
          looked++;
          const found = subjects.filter((it) => it.name === name),
            share = Math.max(0, ...found.map((it) => it.shows / it.of));
          if (share < SHOWN)
            seen.push({
              ...{ frame, much: 1 - share, name: `${name} is not seen whole` },
              what: `${Math.round(100 * share)}% of it`,
            });
          const low = Math.max(0, ...found.map((it) => it.low));
          if (isRead(name) && low > SAFE.bottom)
            seen.push({
              ...{ frame, much: low, name: `${name} is where an app writes` },
              what: `down to ${Math.round(low)} of ${SAFE.bottom}`,
            });
        }
      }
    }
  });
const lookOn = async () => {
  while (waiting.length) await look();
};
await withServer(() => Promise.all(Array.from({ length: PAGES }, lookOn)));

const spells = spellsOf(seen).filter(
  ({ from, to }) => to - from >= BRIEF || cuts.includes(from),
);
for (const it of spells) console.log(spellTold(it));
console.log(
  `${marks.length} marks, ${looked} subjects looked at, ${spells.length} stretches with one missing or too low`,
);
if (!looked) throw new Error("No subject was marked: the check saw nothing");
if (spells.length) process.exitCode = 1;
