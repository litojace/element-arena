/**
 * From behind a tail comes out of its coat: through a slit up from the hem, whose
 * edge lies over the tail's root. Without it the root lay open on the cloth.
 */
import { CHAMPION_OUTLINE } from "../../../../../apps/client/src/art-outline";
import type { Placed } from "../../../engine/stage";
import type { Studio } from "../../../engine/studio";
import type { CoatShape } from "../cast/coat-shapes";
import { line, type At } from "./cloth-folds";
import type { CoatCloth } from "./coat-cloth";
import { penOnTorso } from "./pen-on-torso";
import { softCoat, whole } from "./soft-coat";

/** Its edge, in the body's own art units: from its top, over the root, to so far
 *  along the hem. */
const EDGE: readonly At[] = [
    [95.6, 142.6],
    [94.8, 146.4],
    [96.6, 153],
  ],
  AT_HEM = 0.52,
  /** No further than here is anything of the root: the wing beside it stays. */
  PAST_ROOT = 109;
/** How wide its turned edge and the shade it throws on the tail are. */
const TURNED = 1.9,
  SHADE = 4.5;

export function drawTailSlit(
  studio: Studio,
  p: Placed,
  shape: CoatShape,
  coat: CoatCloth,
): void {
  const { c } = studio,
    view = c.getTransform(),
    middle = shape.hem[Math.floor(shape.hem.length / 2)],
    [from, to] = [shape.hem[0], shape.hem.at(-1)!],
    low: At = [from[0] + (to[0] - from[0]) * AT_HEM, middle[1]],
    edge = line([...EDGE, low]),
    beyond = new Path2D(`${edge}L${low[0]} 200H${PAST_ROOT}V${EDGE[0][1]}Z`),
    before = new Path2D(`${edge}L0 ${low[1]}V${EDGE[0][1]}Z`);
  const stroke = (color: string, wide: number) => {
    c.strokeStyle = color;
    c.lineWidth = wide;
    c.stroke(new Path2D(edge));
  };
  c.save();
  penOnTorso(c, studio, p);
  const pen = c.getTransform();
  c.lineCap = c.lineJoin = "round";
  c.save();
  c.clip(before);
  stroke(`${coat.cloth.deep}66`, SHADE * 2);
  c.restore();
  // The cloth beyond the edge again, over the root.
  c.save();
  c.clip(beyond);
  c.setTransform(view);
  softCoat(studio, p, shape, coat)(c);
  c.setTransform(pen);
  c.clip(whole(shape));
  stroke(coat.cloth.deep, (TURNED + 0.8) * 2);
  stroke((coat.hem ?? coat.cloth).base, TURNED * 2);
  c.restore();
  stroke(coat.ink, CHAMPION_OUTLINE);
  c.restore();
}
