/**
 * What burns at the tails' tips (Pyranda's flame, Voltkit's bead), in every
 * frame of the film or from one second of it to another:
 *   npx tsx scripts/series/check-lights.mts [from to]
 * Fails where one that burns is gone or all but gone in the next frame, without
 * ducking first (HANDOVER.md, "Tails"), and where one is out altogether.
 */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { openFilm } from "./open-film";
import { withFilmPage, withServer } from "./page";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

/** Pages looking side by side: no more, the machine is shared. */
const PAGES = 3;
/** Of 255: darker than this it is out; and this share of what it was a frame
 *  ago is the least that is a duck, not a light put out. */
const OUT = 70,
  LEAST_LEFT = 0.5;

const [from = 0, to = EPISODE_1.script.seconds] = process.argv
  .slice(2)
  .map(Number);
const waiting = stretchesOf(
  EPISODE_1.parts,
  Math.round(from * FPS),
  Math.round(to * FPS),
);
const cuts = (EPISODE_1.script.cuts ?? []).map((cut) => Math.round(cut * FPS));
const starts = EPISODE_1.parts.map((part) => Math.round(part.start * FPS));
const seen: Seen[] = [];
let lights = 0,
  dimmest = 255;
const look = () =>
  withFilmPage(async (page) => {
    const film = await openFilm(page);
    for (let s = waiting.shift(); s; s = waiting.shift()) {
      const isNew = cuts.includes(s.from) || starts.includes(s.from),
        // (One frame more, to know the last of the stretch before.)
        first = isNew ? s.from : s.from - 1,
        frames = Array.from({ length: s.to - first }, (_, i) => first + i);
      const all = await film.lights(
        frames.map((frame) => Number((frame / FPS).toFixed(5))),
      );
      for (const [i, now] of all.entries()) {
        const frame = frames[i];
        if (frame < s.from) continue;
        lights += now.length;
        for (const { who, bright } of now) {
          dimmest = Math.min(dimmest, bright);
          if (bright < OUT)
            seen.push({
              ...{ frame, much: OUT - bright, what: `${bright} of 255` },
              name: `${who}'s light is out`,
            });
        }
        if (cuts.includes(frame)) continue;
        for (const { who, bright: was } of all[i - 1] ?? []) {
          const left = (now.find((it) => it.who === who)?.bright ?? 0) / was;
          if (was >= OUT && left < LEAST_LEFT)
            seen.push({
              ...{ frame, much: 1 - left },
              what: `${Math.round(left * 100)}% left of it`,
              name: `${who}'s light goes out from one frame to the next`,
            });
        }
      }
    }
  });
await withServer(() => Promise.all(Array.from({ length: PAGES }, look)));
const spells = spellsOf(seen);
for (const it of spells) console.log(spellTold(it));
console.log(
  `${lights} lights looked at, the dimmest ${dimmest} of 255, ${spells.length} stretches wrong`,
);
if (!lights) throw new Error("No light was drawn: the check saw nothing");
if (spells.length) process.exitCode = 1;
