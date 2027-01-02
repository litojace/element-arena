// Where each figure of a comic's panel is on its floor, for as long as the
// panel plays, and what on that floor is nearer to us than it is.
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type {
  Backdrop,
  FloorThing,
} from "../../apps/client/src/story/comic/backdrops/backdrop";
import type {
  ComicActor,
  ComicPanel,
} from "../../apps/client/src/story/comic/comic-types";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

/** A page's shape, wide over tall: 2.42 on a desktop, 2.52 at 667x375, 3.03 at
 *  852x393, up to 3.27 on the longest phones. */
export const SHAPES = [2.4, 2.55, 2.7, 2.85, 3, 3.15, 3.3];
/** From a figure's middle to the side of its body, in its own heights: feet,
 *  belly, a tail or a cape on the ground. */
const HALF = 0.42;

/** Where it goes, from its spot, in percent of the panel: from where it
 *  begins, one leg after another, and everywhere between two of them. (At its
 *  spot, too: a still, and Reduce motion, show it there.) */
const wayOf = ({ begins, legs }: ComicActor) => {
  const stops = [0, begins?.x ?? 0, ...(legs ?? []).map((l) => l.to.x ?? 0)];
  return { left: Math.min(...stops), right: Math.max(...stops) };
};

/** Its feet are on this floor: not up on a thing, in the air or out of it. */
const stands = (a: ComicActor) =>
  !a.on &&
  !a.floats &&
  a.spot.bottom >= 0 &&
  (!a.noShadow || a.noShadow === "an Echo");

/** From its left to its right along its whole way, in the frame's units. */
function floorBox(a: ComicActor, panel: ComicPanel, shape: number) {
  const { spot } = a;
  const wide = a.layer ? FRAME.w / FRAME.h : shape * panel.width;
  const at = (x: number) =>
    FRAME.w / 2 +
    FRAME.h *
      (((x - 50) / 100) * wide + ((spot.aside ?? 0) * spot.height) / 100);
  const half = (HALF * spot.height * FRAME.h) / 100;
  const way = wayOf(a);
  return {
    from: at(spot.x + way.left) - half,
    to: at(spot.x + way.right) + half,
  };
}

/** What `a` is drawn over though it is nearer to us: its foot lower on the
 *  floor than theirs. (A low thing they stand above is under nobody.) */
export function drawnOver(a: ComicActor, panel: ComicPanel): FloorThing[] {
  const { floor } = BACKDROPS[panel.backdrop] as Backdrop;
  if (!stands(a)) return [];
  return (floor?.things ?? []).filter(
    ({ from, to, foot, top }) =>
      foot > 0 &&
      foot < a.spot.bottom &&
      (top === undefined || top > a.spot.bottom) &&
      SHAPES.some((shape) => {
        const box = floorBox(a, panel, shape);
        return box.from < to && box.to > from;
      }),
  );
}
