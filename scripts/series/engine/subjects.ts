/**
 * What a shot is about: the box, what is written on it, a face, a pair of
 * feet. Whoever draws one marks spots all over it, right after it; what is
 * drawn later may cover some, and the picture's edge may leave some out. So a
 * shot tells how much of its own subject is seen: for check-subjects.mts.
 */
import type { Point } from "./arms";
import { MARK_INK, measureMarks, type Marked, type MarksSeen } from "./marks";
import type { Placed } from "./stage";
import { BOX } from "../props/box-size";
import type { SeenBox } from "../props/box-view";
import type { Studio } from "./studio";

/** The box and what is on it: every one, wherever a box is drawn. */
const ON_BOX = ["the box", "the label", "the tag", "the number"] as const;
/** The ear on our side of a box that is on a head: whole, and before it. */
const NEAR_EAR = "the near ear";
export type Subject =
  | (typeof ON_BOX)[number]
  | typeof NEAR_EAR
  | Placed["id"]
  | `${Placed["id"]}'s feet`;
export interface MarkedSubject extends Marked {
  name: Subject;
}
export interface SubjectSeen extends MarksSeen {
  name: Subject;
  of: number;
  /** How far down the frame its lowest spot is, in pixels. */
  low: number;
}
/** What is there to be read, or looks at us: no app may write over it. */
export const isRead = (name: Subject) =>
  name !== "the box" && name !== NEAR_EAR && !name.endsWith("feet");
/** As big as a mark is, in the picture's own points, unless told. */
const DOT = 2.5;

const grid = (xs: readonly number[], ys: readonly number[]): Point[] =>
  ys.flatMap((y) => xs.map((x) => ({ x, y })));
/** On a face, from its neck, in rig units: brow, eyes and cheeks. */
const FACE = grid([-16, -8, 0, 8, 16], [-24, -16, -8]);
/** From the middle between its soles, in rig units: a spot on each foot. */
const FEET = [
  { x: -7, y: -2 },
  { x: 7, y: -2 },
] as const;
/** From the middle of the box's foot, in the box's own units (props/box.ts):
 *  its corners are the outermost. */
const BOX_SPOTS: Record<(typeof ON_BOX)[number], readonly Point[]> = {
  "the box": grid([-47, -28, -9, 9, 28, 47], [-67, -52, -36, -20, -4]),
  "the label": grid([-32, -20, -8, 4], [-52, -44, -36]),
  "the tag": grid([-25, -17, -9, -1], [-13, -8]),
  "the number": grid([19, 27, 35], [-36, -24, -12]),
};

/** Whatever a mark is made with: the studio, or its pen on another sheet. */
export type Marking = Pick<Studio, "c"> &
  Partial<Pick<Studio, "subjects" | "marksOnly" | "markSize">>;
/** Marks those spots, given where the pen is, if somebody looks just now. */
function mark(
  { c, subjects, marksOnly, markSize = DOT }: Marking,
  name: Subject,
  at: readonly Point[],
) {
  if (!subjects || (marksOnly && marksOnly !== name)) return;
  const view = c.getTransform(),
    spots = at.map((spot) => view.transformPoint(spot));
  c.save();
  c.resetTransform();
  c.fillStyle = MARK_INK;
  for (const { x, y } of spots) {
    c.beginPath();
    c.arc(x, y, markSize, 0, 7);
    c.fill();
  }
  c.restore();
  subjects.push({ name, spots: spots.map(({ x, y }) => ({ x, y })) });
}
const sized = (at: readonly Point[], size: number) =>
  at.map(({ x, y }) => ({ x: x * size, y: y * size }));
/** The face on that neck, in the units the pen is in. */
export function markFace(
  studio: Studio,
  p: Placed,
  neck: Point & { turn: number },
) {
  const { c } = studio;
  c.save();
  c.translate(neck.x, neck.y);
  c.rotate(neck.turn);
  mark(studio, p.id, sized(FACE, studio.sizeOf(p)));
  c.restore();
}
/** Its two feet, on both sides of that spot between its soles. */
export function markFeet(studio: Studio, p: Placed, soles: Point) {
  const { c } = studio;
  c.save();
  c.translate(soles.x, soles.y);
  mark(studio, `${p.id}'s feet`, sized(FEET, studio.sizeOf(p)));
  c.restore();
}
/** The ear by a box: the pen is at its middle; half its width and height. */
export function markNearEar(studio: Studio, rx: number, ry: number) {
  // (Its lower half is behind its head.)
  const out = 0.72;
  mark(studio, NEAR_EAR, [
    ...Array.from({ length: 5 }, (_, i) => ({
      x: out * rx * Math.cos((i * Math.PI) / 4),
      y: -out * ry * Math.sin((i * Math.PI) / 4),
    })),
  ]);
}
/** The box: the pen is at the middle of its foot. What is written on it is on
 *  its front, which may be turned away. */
export function markBox(studio: Marking, seen: SeenBox) {
  const front = -BOX.deep / 2,
    isRead = seen.faces([0, 0, front], [0, 0, -1]);
  for (const name of ON_BOX) {
    if (name !== "the box" && !isRead) continue;
    // (All of it from its middle, whichever side is to us.)
    const deep = name === "the box" && !isRead ? 0 : front;
    mark(
      studio,
      name,
      BOX_SPOTS[name].map((spot) => {
        const [x, y] = seen.at([spot.x, -spot.y, deep]);
        return { x, y };
      }),
    );
  }
}
/** What of them all is seen in the frame that `draw` makes. */
export const measureSubjects = async (
  studio: Studio,
  draw: () => Promise<void>,
): Promise<SubjectSeen[]> =>
  (
    await measureMarks<MarkedSubject>(studio, draw, {
      on: () => (studio.subjects = []),
      off: () => (studio.subjects = undefined),
    })
  ).map(({ name, spots, shows, inPicture }) => ({
    ...{ name, shows, inPicture, of: spots.length },
    low: Math.max(...spots.map(({ y }) => y)),
  }));
