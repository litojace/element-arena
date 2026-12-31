/**
 * Every shot with the spoon in it, for whoever draws it anew: the seconds of
 * the film, who has it in which paw, the way that one faces, from how many
 * degrees to how many it turns there, and what lies in it.
 *
 *   npx tsx episodes/ep2/film/list-spoon.mts [first shot] [last shot]
 */
import { FPS } from "../../../engine/scene";
import { readSpoon } from "./read-staged";

const [from = 1, to = 99] = process.argv.slice(2).map(Number);
type Frame = Awaited<ReturnType<typeof readSpoon>>[number]["frames"][number];
const kindOf = ({ held, loose }: Frame) =>
  held
    ? `${held.id}, ${held.facing ?? "down"}, ${held.arm}, ${held.cake ?? "empty"}`
    : loose
      ? "in no paw"
      : "";
for (const { shot, at, frames } of await readSpoon(from, to)) {
  let start = 0;
  frames.forEach((frame, i) => {
    const kind = kindOf(frame);
    if (i + 1 < frames.length && kindOf(frames[i + 1]) === kind) return;
    const turns = frames
      .slice(start, i + 1)
      .flatMap(({ held }) => (held ? [Math.round(held.turn)] : []));
    if (kind)
      console.log(
        `| ${shot} | ${(at + start / FPS).toFixed(2)} to ${(at + (i + 1) / FPS).toFixed(2)} | ${kind} | ${turns.length ? `${Math.min(...turns)} to ${Math.max(...turns)}` : ""} |`,
      );
    start = i + 1;
  });
}
