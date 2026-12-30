/**
 * Is anybody's face in episode 1 covered for longer than a moment, by another's
 * head, the box or a door (continuity/covered-faces.ts)?
 *   npx tsx scripts/series/episodes/ep1/cuts/check-faces.mts [from to]
 * Over the whole film or from one second of it to another. Some are meant (one
 * hides under the table): look at each. A back turned to us counts as one.
 */
import { coveredFaces, type FaceSeen } from "../../../continuity/covered-faces";
import { FPS } from "../../../engine/scene";
import { lookOver } from "../../../look-over";
import { stretchesOf } from "../../../stretches";
import { EPISODE_1 } from "../episode";

/** Every so many frames; and longer than so many is too long. */
const STEP = 3,
  MOST = 0.4 * FPS;
const { cuts = [], cast, seconds } = EPISODE_1.script;
const faces = new Set<string>(cast);
const [from = 0, to = seconds] = process.argv.slice(2).map(Number);
const seen: FaceSeen[] = [];
await lookOver(
  stretchesOf(EPISODE_1.parts, Math.round(from * FPS), Math.round(to * FPS)),
  async (film, { from, to }) => {
    const times: number[] = [];
    for (let frame = from; frame < to; frame += STEP)
      times.push(Number((frame / FPS).toFixed(5)));
    for (const { t, subjects } of await film.subjects(times))
      for (const { name, of, inPicture, shows } of subjects)
        if (faces.has(name))
          seen.push({
            ...{ frame: Math.round(t * FPS), who: name, of, inPicture, shows },
            shot: cuts.findLast((cut) => cut <= t + 1e-4) ?? 0,
          });
  },
);
if (!seen.length) throw new Error("No face was marked: the check saw nothing");
const covered = coveredFaces(seen, { most: MOST, step: STEP });
for (const { who, from, to } of covered)
  console.log(
    `COVERED ${(from / FPS).toFixed(2)} to ${(to / FPS).toFixed(2)} s: ${who}`,
  );
console.log(`${seen.length} faces looked at, ${covered.length} covered`);
