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
import { lookOver } from "./look-over";
import { spellsOf, spellTold, type Seen } from "./spells";
import { stretchesOf } from "./stretches";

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
const seen: Seen[] = [];
let ends = 0;
await lookOver(waiting, async (film, s) => {
  const { from, to } = s,
    frames = Array.from({ length: to - from }, (_, i) => from + i),
    times = frames.map((frame) => Number((frame / FPS).toFixed(5)));
  for (const [i, { ends: marked }] of (await film.ends(times)).entries()) {
    ends += marked.length;
    for (const { who, part, shows, inPicture } of marked)
      if (shows > TOUCHES)
        seen.push({
          ...{ frame: frames[i], much: shows },
          name: `the end of ${who}'s ${part} shows`,
          what: `${shows} of ${inPicture} spots`,
        });
  }
});

const spells = spellsOf(seen);
for (const it of spells) console.log(spellTold(it));
console.log(
  `${ends} ends looked at, ${spells.length} stretches with one that shows`,
);
if (!ends) throw new Error("No end was marked: the check saw nothing");
if (spells.length) process.exitCode = 1;
