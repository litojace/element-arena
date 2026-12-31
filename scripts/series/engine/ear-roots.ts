/** Does each ear and horn seen from the side still stand on its head? Its root
 *  is where its drawing is cut off or closed: turned off the skull, that end
 *  shows in the air. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import type { Figures } from "./figures";
import { pathPoints, type Point } from "./path-points";

/** Every champion's head from the left, and the point its ears turn about, in
 *  the drawings' own units. */
export const HEAD =
  "M100 54Q122 54 133 70Q140 80 139 93Q138 108 125 116Q113 123 96 123Q78 123 66 118Q54 115 52 107Q51 101 57 97Q56 82 65 70Q77 54 100 54Z";
const TURNS_ABOUT: Point = { x: 100, y: 65 };
/** The drawings are laid so much wider than high. */
const WIDER = 1.08;

interface Root {
  /** Which of its ears, for whoever reads of it. */
  ear: string;
  part: Part;
  /** The corners of its lower end. */
  at: readonly (readonly [number, number])[];
}
const ROOTS: Partial<Record<CharacterId, readonly Root[]>> = {
  pyranda: [
    {
      ear: "back ear",
      part: "earFar",
      at: [
        [102, 68],
        [96, 84],
        [122, 80],
      ],
    },
    {
      ear: "front ear",
      part: "earFar",
      at: [
        [73, 68],
        [67, 84],
        [93, 80],
      ],
    },
  ],
  // (Whole discs: the lowest point of each.)
  voltkit: [
    { ear: "back ear", part: "earFar", at: [[119, 70.9]] },
    { ear: "front ear", part: "earFar", at: [[89, 67.8]] },
  ],
  mossloth: [{ ear: "ear", part: "ears", at: [[124, 86]] }],
  cindrake: [
    {
      ear: "near horn",
      part: "ears",
      at: [
        [105, 64],
        [105, 72],
        [111, 76],
      ],
    },
    {
      ear: "far horn",
      part: "earFar",
      at: [
        [94, 59],
        [94, 67],
        [109, 67],
      ],
    },
  ],
};

const outline = pathPoints(HEAD);
/** Whether a point is inside the head's outline. */
function onSkull({ x, y }: Point) {
  let inside = false;
  outline.forEach((a, i) => {
    const b = outline[(i + 1) % outline.length];
    if (
      a.y > y !== b.y > y &&
      x < a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)
    )
      inside = !inside;
  });
  return inside;
}
/** A point of an ear that has turned on the head, clockwise from the left. */
function turnedBy(by: number, [x, y]: readonly [number, number]): Point {
  const across = (x - TURNS_ABOUT.x) * WIDER,
    down = y - TURNS_ABOUT.y;
  return {
    x: TURNS_ABOUT.x + (across * Math.cos(by) - down * Math.sin(by)) / WIDER,
    y: TURNS_ABOUT.y + across * Math.sin(by) + down * Math.cos(by),
  };
}
/** The ears whose root is off the skull, each part turned on it by `turnOf`
 *  radians in the picture. */
export function rootsOff(
  id: CharacterId,
  facing: Facing,
  turnOf: (part: Part) => number,
): string[] {
  if (facing !== "left" && facing !== "right") return [];
  const way = facing === "left" ? 1 : -1;
  return (ROOTS[id] ?? []).flatMap(({ ear, part, at }) =>
    at.some((corner) => !onSkull(turnedBy(way * turnOf(part), corner)))
      ? [`${id}'s ${ear} is off its head, turned ${turnOf(part).toFixed(2)}`]
      : [],
  );
}
/** How the ears of a figure stand just now. */
export interface SeenEars {
  who: CharacterId;
  /** Those off its head, in words. */
  off: string[];
  /** How far they are folded about their own roots, in radians. */
  fold: number;
}
export function seenEars(figures: Figures, id: CharacterId): SeenEars {
  const parts = figures.onHead(id),
    turnOf = (part: Part) => parts.find((it) => it.part === part)?.turn ?? 0;
  return {
    who: id,
    off: rootsOff(id, figures.facing(id), turnOf),
    fold: figures.earsFold(id),
  };
}
