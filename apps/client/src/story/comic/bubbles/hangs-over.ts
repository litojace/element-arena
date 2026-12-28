/**
 * Whom a bubble seems to belong to by standing over them. The tail says who
 * speaks, but the eye takes the figure under the words first: words over
 * somebody else are read as theirs. (tests/visual/comic-bubble-over.ts reads
 * the same from what is drawn.)
 */
import type { Oval } from "./oval";
import type { Figure, PanelMap } from "./panel-map";
import type { Speech, TailTime } from "./speech";

/** A bubble's middle this near a figure's, in the figure's widths, is over
 *  it. (A hair more than the test's 0.3: a bubble is drawn in whole px.) */
const OVER = 0.32;

const isOver = ({ x, y }: Oval, { stands }: Figure) =>
  Math.abs(x - stands.x) < stands.width * OVER && y < stands.y;

/**
 * Whether a bubble hangs over somebody it doesn't belong to: over you, who
 * never speak in bubbles, or over anyone at all where neither a tail nor a
 * name says better. Over its own speaker too, it is theirs.
 */
export function hangsOverAnother(
  body: Oval,
  { goals, named }: Speech,
  tailTime: TailTime,
  { figures }: PanelMap,
): boolean {
  const under = figures.filter((figure) => isOver(body, figure));
  const speaks = ({ who }: Figure) =>
    goals.some((goal) => "figure" in goal && goal.figure.who === who);
  if (!under.length || under.some(speaks)) return false;
  return (
    (tailTime !== "settled" && !named) || under.some((f) => f.who === "you")
  );
}
