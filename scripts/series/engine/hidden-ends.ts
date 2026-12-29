/**
 * The ends of a body's parts that nobody may see: the top of a leg, the root of
 * a tail, the shoulder's end of an arm, and the top of a torso under its head.
 * Whoever draws one marks where it ends, right after it; what is drawn later
 * must cover that mark. A frame with the marks and the same frame without them
 * are then alike, or a cut end shows: for check-cut-ends.mts.
 */
import type { Point } from "./arms";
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
/** One that was marked: spots all along it, in the picture's own points. */
export interface MarkedEnd {
  who: string;
  part: string;
  spots: Point[];
}
export interface EndShown {
  who: string;
  part: string;
  /** Of the spots along its end, how many show, and how many are in the
   *  picture at all. */
  shows: number;
  inPicture: number;
}
/** How thick a mark is, in rig units: on the end's own line. */
const THICK = 0.6;
/** Spots along each end. */
const SPOTS = 13;
/** Nothing in the film has this color. */
const INK = "#ff00ff";
/** How much more of that color a spot has where a mark shows, whatever light is
 *  on it. (A rig asked twice for one moment has eased on a little: an edge
 *  may have moved.) */
const MARKED = 24;

/** Marks an end, if somebody looks at them just now. */
export function markEnd({ c, ends }: Studio, end: HiddenEnd) {
  if (!ends) return;
  const { who, part, at, half, goes, size, spread } = end,
    back = Math.atan2(-goes.y, -goes.x),
    view = c.getTransform();
  c.save();
  c.lineCap = "butt";
  c.lineWidth = THICK * size;
  c.strokeStyle = INK;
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

/** How much of the marks' color is in the point at `at`. */
const inked = ({ data }: ImageData, at: number) =>
  Math.min(data[at], data[at + 2]) - data[at + 1];
const picture = ({ c }: Studio) =>
  c.getImageData(0, 0, c.canvas.width, c.canvas.height);
/** The ends in the frame that `draw` makes, and how much of each shows. */
export async function measureEnds(
  studio: Studio,
  draw: () => Promise<void>,
): Promise<EndShown[]> {
  await draw();
  const plain = picture(studio);
  studio.ends = [];
  let marked: MarkedEnd[];
  try {
    await draw();
    marked = studio.ends;
  } finally {
    studio.ends = undefined;
  }
  const now = picture(studio),
    { width, height } = now;
  return marked.map(({ who, part, spots }) => {
    const seen = spots
      .map(({ x, y }) => ({ x: Math.round(x), y: Math.round(y) }))
      .filter(({ x, y }) => x >= 0 && y >= 0 && x < width && y < height);
    const changed = seen.filter(({ x, y }) => {
      const at = (y * width + x) * 4;
      return inked(now, at) > Math.max(0, inked(plain, at) + MARKED);
    });
    return { who, part, shows: changed.length, inPicture: seen.length };
  });
}
