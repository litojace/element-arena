/**
 * No limb goes from behind a thing to before it, or back, in plain sight, over
 * the whole film or from one second of it to another:
 *   npx tsx scripts/series/check-layers.mts [from to]
 * Every frame is asked how each arm and leg its scene bends lies: behind its
 * body, as that, over the table, over everything. Where that changes with no
 * cut between, the frame is drawn once more with that limb laid as it was, and
 * the points that differ are what jumps in one picture: it fails on more than
 * an edge of them, but for those let stand by eye
 * (episodes/ep1/layers-accepted.ts), which it still tells. (The rigs' own limbs never change their layer. A forearm
 * that folds in over its own belly is check-order.mts's.)
 */
import { canBeLaid } from "./engine/limb-layers";
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { LAYERS_ACCEPTED } from "./episodes/ep1/layers-accepted";
import { changeAcceptedAs, layerChanges, type LaidAt } from "./layer-changes";
import { lookOver } from "./look-over";
import { stretchesOf } from "./stretches";

/** So many points of the picture may change: a line that lies a hair off. */
const AN_EDGE = 150;

const { script, parts } = EPISODE_1;
const [from = 0, to = script.seconds] = process.argv.slice(2).map(Number);
const first = Math.round(from * FPS);
const cuts = new Set(
  [...(script.cuts ?? []), ...parts.map(({ start }) => start)].map((at) =>
    Math.round(at * FPS),
  ),
);
const told: { frame: number; wrong: boolean; line: string }[] = [];
let limbs = 0;
await lookOver(
  stretchesOf(parts, first, Math.round(to * FPS)),
  async (film, s) => {
    // (From the frame before it, or a change between two stretches is missed.)
    const start = Math.max(first, s.from - 1),
      frames = Array.from({ length: s.to - start }, (_, i) => start + i),
      seen: LaidAt[] = (await film.layers(frames.map((f) => f / FPS))).map(
        (it, i) => ({ frame: frames[i], limbs: it }),
      );
    limbs += seen.reduce((sum, it) => sum + it.limbs.length, 0);
    for (const change of layerChanges(seen, cuts)) {
      const { who, limb, frame, was, is } = change;
      // Now as it was, or, if only the scene knows how, before as it is now.
      const [at, layer] = canBeLaid(was) ? [frame, was] : [frame - 1, is],
        jumps = await film.changesIfLaid(at / FPS, { who, limb, layer }),
        accepted =
          jumps > AN_EDGE
            ? changeAcceptedAs(change, jumps, LAYERS_ACCEPTED)
            : undefined,
        wrong = jumps > AN_EDGE && !accepted,
        word = wrong ? "WRONG" : accepted ? "let stand" : "unseen";
      told.push({
        ...{ frame, wrong },
        line: `${word} ${(frame / FPS).toFixed(2)} s, ${who} ${limb}: from "${was}" to "${is}", ${jumps} points of the picture jump${accepted ? ` (${accepted.why})` : ""}`,
      });
    }
  },
);
for (const { line } of told.sort((a, b) => a.frame - b.frame))
  console.log(line);
const wrong = told.filter((it) => it.wrong).length;
console.log(
  `${limbs} limbs looked at, ${told.length} changes of layer, ${wrong} in plain sight and not let stand`,
);
if (!limbs) throw new Error("No limb was found: the check saw nothing");
if (wrong) process.exitCode = 1;
