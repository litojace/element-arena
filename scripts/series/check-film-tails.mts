/**
 * Every tail that bends, in every frame of the film or from one second of it to
 * another (HANDOVER.md, "Tails"):
 *   npx tsx scripts/series/check-film-tails.mts [from to]
 * Fails where one goes through the ground or its own feet, folds over itself,
 * shows its cut root, has its flame behind its own body, or where its tip jumps
 * from one frame to the next.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

/** Pages looking side by side: no more, the machine is shared. */
const PAGES = 3;
/** So far a tip may go from one frame to the next, in the body's art units: a
 *  tail is about 90 long. */
const JUMPS = 24;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const waiting = stretchesOf(
  EPISODE_1.parts,
  Math.round(from * FPS),
  Math.round(to * FPS),
);
const cuts = (EPISODE_1.script.cuts ?? []).map((cut) => Math.round(cut * FPS));
const seen: Seen[] = [];
let tails = 0;
const look = () =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (let s = waiting.shift(); s; s = waiting.shift()) {
      const { from, to } = s,
        frames = Array.from({ length: to - from }, (_, i) => from + i),
        times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
      const all = await film.tails(times);
      for (const [i, { tails: drawn }] of all.entries()) {
        const frame = frames[i];
        tails += drawn.length;
        for (const { who, facing, tip, faults } of drawn) {
          for (const fault of faults)
            seen.push({
              // (Its size is not part of its name.)
              name: `${who}'s tail: ${fault.replace(/[\d.]+/, "so far")}`,
              ...{ frame, what: fault },
              much: Number(/[\d.]+/.exec(fault)?.[0] ?? 1),
            });
          const before = all[i - 1]?.tails.find((it) => it.who === who);
          if (!before || before.facing !== facing || cuts.includes(frame))
            continue;
          const far = Math.hypot(tip.x - before.tip.x, tip.y - before.tip.y);
          if (far > JUMPS)
            seen.push({
              ...{ frame, much: far, what: far.toFixed(0) },
              name: `${who}'s tail: its tip jumps`,
            });
        }
      }
    }
  });
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));
const spells = spellsOf(seen);
for (const it of spells) console.log(spellTold(it));
console.log(`${tails} tails looked at, ${spells.length} stretches wrong`);
if (!tails) throw new Error("No tail was drawn: the check saw nothing");
if (spells.length) process.exitCode = 1;
