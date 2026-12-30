/** How everybody in the picture holds themselves: where each part turns, each
 *  joint of each limb and the tip of a tail, for check-seams.mts. */
import { placeOf, type Point } from "./arms";
import { FRAME } from "./camera";
import type { Built } from "./construction";
import { eachEar } from "./lay-parts";
import type { Studio } from "./studio";

/** One spot of a figure, in the set's units, whatever the lens. */
export interface Stand {
  who: string;
  facing: string;
  spot: string;
  x: number;
  y: number;
  /** How far that part is turned, in degrees, if it is one that turns. */
  turn?: number;
}
const DEGREES = 180 / Math.PI;
const isInPicture = ({ x, y }: Point) =>
  x > 0 && y > 0 && x < FRAME.width && y < FRAME.height;

export function measureStands(
  studio: Studio,
  built: readonly Built[],
): Stand[] {
  const { figures, limbsDrawn } = studio;
  return built.flatMap(({ p, view }) => {
    const its = { who: p.id, facing: figures.facing(p.id) },
      parts = figures.joints(p.id).map((joint) => ({
        ...its,
        ...{ spot: joint.part, ...placeOf(studio, p, joint) },
        turn: (joint.turn + (p.turn ?? 0)) * DEGREES,
      })),
      limbs = limbsDrawn
        .filter(({ who }) => who === p.id)
        .flatMap(({ part, joints }) =>
          joints.map(({ x, y }, i) => ({
            ...{ ...its, spot: `${part} joint ${i}`, x, y },
          })),
        ),
      tails = (studio.tails?.drawn ?? [])
        .filter(({ who }) => who === p.id)
        .map(({ chain }) => {
          const { x, y, heading } = chain[chain.length - 1];
          return { ...its, spot: "tail's tip", x, y, turn: heading };
        });
    // What a scene turns itself, past how the figure holds it.
    const ears = eachEar(p.turned?.ears ?? 0),
      own = [
        { spot: "goggles or crest, askew", turn: p.turned?.flame },
        { spot: "left ear, turned", turn: ears.left?.by },
        { spot: "right ear, turned", turn: ears.right?.by },
      ].map(({ spot, turn = 0 }) => ({
        ...{ ...its, spot, x: p.x, y: p.y, turn: turn * DEGREES },
      }));
    // (Whoever is all past the picture's edge is not seen to move.)
    return parts.some((it) => isInPicture(view.transformPoint(it)))
      ? [...parts, ...own, ...limbs, ...tails]
      : [];
  });
}
