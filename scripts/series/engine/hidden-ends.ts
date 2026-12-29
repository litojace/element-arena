/**
 * The ends of a body's parts that nobody may see: the top of a leg, the root of
 * a tail, the shoulder's end of an arm, and the top of a torso under its head.
 * Whoever draws one marks where it ends, right after it; what is drawn later
 * must cover that mark. A frame with the marks and the same frame without them
 * are then alike, or a cut end shows: for check-cut-ends.mts.
 */
import type { Point } from "./arms";
import { MARK_INK, measureMarks, type Marked, type MarksSeen } from "./marks";
import type { Studio } from "./studio";

/** A part's end, as whoever draws it knows it, in the units the pen is in. */
export interface HiddenEnd {
  who: string;
  part: string;
  /** Its joint, round which the part ends. */
  at: Point;
  /** How far from there it ends. */
  half: number;
  /** The way it goes from that joint, and how much of the round end there is to
   *  either side of the other way, in radians. */
  goes: Point;
  spread: number;
  /** The units the pen is in, a rig unit. */
  size: number;
}
/** One that was marked: spots all along it. */
export interface MarkedEnd extends Marked {
  who: string;
  part: string;
}
export interface EndShown extends MarksSeen {
  who: string;
  part: string;
}
/** How thick a mark is, in rig units: on the end's own line. */
const THICK = 0.6;
/** Spots along each end. */
const SPOTS = 13;
/** Marks an end, if somebody looks at them just now. */
export function markEnd({ c, ends }: Studio, end: HiddenEnd) {
  if (!ends) return;
  const { who, part, at, half, goes, size, spread } = end,
    back = Math.atan2(-goes.y, -goes.x),
    view = c.getTransform();
  c.save();
  c.lineCap = "butt";
  c.lineWidth = THICK * size;
  c.strokeStyle = MARK_INK;
  c.beginPath();
  c.arc(at.x, at.y, half, back - spread, back + spread);
  c.stroke();
  c.restore();
  const spots = Array.from({ length: SPOTS }, (_, i) => {
    // (Inside the mark's own ends, or a spot falls beside it.)
    const turn = back + spread * 0.96 * ((2 * i) / (SPOTS - 1) - 1);
    return view.transformPoint({
      x: at.x + Math.cos(turn) * half,
      y: at.y + Math.sin(turn) * half,
    });
  });
  ends.push({ who, part, spots });
}

/** The ends in the frame that `draw` makes, and how much of each shows. */
export const measureEnds = async (
  studio: Studio,
  draw: () => Promise<void>,
): Promise<EndShown[]> =>
  (
    await measureMarks<MarkedEnd>(studio, draw, {
      on: () => (studio.ends = []),
      off: () => (studio.ends = undefined),
    })
  ).map(({ who, part, shows, inPicture }) => ({ who, part, shows, inPicture }));
