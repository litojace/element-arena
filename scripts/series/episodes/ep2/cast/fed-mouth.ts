/** A mouth with a spoon in it, from the front: it opens wide enough for bowl and
 *  cream, and closes round the handle. Drawn on a head without one, in the
 *  units of that head's own drawing, from where its smile is. */
import { INSIDE, TONGUE } from "../../../engine/talking-heads";
import { mix } from "../../../engine/time";

/** In the head's units, from the smile's place, down: its corners, the point
 *  its upper lip bends to, its lowest; where a spoon's middle goes in. */
interface Opening {
  wide: number;
  corner: number;
  upper: number;
  lower: number;
  spoon: number;
}
/** Shut, as its smile is, and wide open. */
const SHUT: Opening = {
    wide: 5.8,
    corner: 0,
    upper: 2,
    lower: 1.1,
    spoon: -0.5,
  },
  WIDE: Opening = { wide: 9, corner: -1, upper: -5, lower: 15.5, spoon: 6.6 };
const INK = "#4a2114",
  /** Its line, open and shut, as wide as its other mouths' (talking-heads.ts). */
  LINE = { open: 1.3, shut: 1.76 } as const,
  FANG_LINE = 0.9;
/** Its one fang, from the opening's middle: there only as the lips part. */
const FANG = { x: -2.6, half: 1.9, long: 4.2, from: 0.15 } as const;
/** Far past any face. */
const FAR = 400;

const openingAt = (open: number): Opening => {
  const at = (what: keyof Opening) => mix(SHUT[what], WIDE[what], open);
  return {
    ...{ wide: at("wide"), corner: at("corner"), upper: at("upper") },
    ...{ lower: at("lower"), spoon: at("spoon") },
  };
};
/** How far under the smile's place a spoon's middle goes in. */
export const spoonsPlace = (open: number) => openingAt(open).spoon;

function alongUpperLip(path: Path2D, { wide, corner, upper }: Opening) {
  path.moveTo(-wide, corner);
  path.quadraticCurveTo(0, upper, wide, corner);
}
/** The lips' line, all round. */
function lipsOf(at: Opening) {
  const { wide, corner, lower } = at,
    path = new Path2D(),
    /** Nearly shut, the lower lip lies along the upper. */
    side = mix(corner, lower, 0.62);
  alongUpperLip(path, at);
  path.bezierCurveTo(
    ...([wide * 1.02, side, wide * 0.6, lower, 0, lower] as const),
  );
  path.bezierCurveTo(
    ...([-wide * 0.6, lower, -wide * 1.02, side, -wide, corner] as const),
  );
  path.closePath();
  return path;
}
/** Where a spoon that comes from one side shows: before the face on that side,
 *  under the upper lip where the mouth is, and between the lips. `aside` is -1
 *  for a spoon from the picture's left. */
function whereASpoonShows(at: Opening, aside: -1 | 1) {
  const { wide, corner, upper } = at,
    path = lipsOf(at),
    [near, past] = [aside * wide, -aside * wide * 0.6];
  // (The upper lip at `past`: a curve from corner to corner.)
  const s = (past / wide + 1) / 2,
    lipThere = corner + 2 * s * (1 - s) * (upper - corner);
  path.moveTo(aside * FAR, -FAR);
  path.lineTo(near, -FAR);
  path.lineTo(near, corner);
  path.quadraticCurveTo(
    ...([mix(near, 0, 0.8), mix(corner, upper, 0.8)] as const),
    ...([past, lipThere] as const),
  );
  path.lineTo(past, FAR);
  path.lineTo(aside * FAR, FAR);
  path.closePath();
  return path;
}

/** What is behind the lips. */
function drawInside(c: CanvasRenderingContext2D, at: Opening) {
  const { wide, lower } = at;
  c.save();
  c.clip(lipsOf(at));
  c.fillStyle = INSIDE;
  c.fillRect(-wide * 2, -lower * 2, wide * 4, lower * 4);
  c.fillStyle = TONGUE;
  c.beginPath();
  c.ellipse(0, lower * 0.88, wide * 0.6, lower * 0.22, 0, 0, 2 * Math.PI);
  c.fill();
  c.restore();
}
/** Hangs from the upper lip, before what is in the mouth. */
function drawFang(c: CanvasRenderingContext2D, at: Opening, open: number) {
  const root = mix(at.corner, at.upper, 0.42),
    { x, half, long } = FANG;
  c.beginPath();
  c.moveTo(x - half, root);
  c.lineTo(x - 0.2, root + long * open);
  c.lineTo(x + half, root);
  c.closePath();
  c.fillStyle = "#fff";
  c.fill();
  c.lineWidth = FANG_LINE;
  c.stroke();
}
/** The mouth with `spoon` going in from `aside`, or still before the face. The
 *  upper lip lies over the spoon, the spoon on the lower one. */
export function drawFedMouth(
  c: CanvasRenderingContext2D,
  { open, into, aside }: { open: number; into: boolean; aside: -1 | 1 },
  spoon: () => void,
) {
  const at = openingAt(open);
  c.strokeStyle = INK;
  c.lineCap = c.lineJoin = "round";
  drawInside(c, at);
  if (open > FANG.from) drawFang(c, at, open);
  c.lineWidth = mix(LINE.shut, LINE.open, open);
  c.stroke(lipsOf(at));
  c.save();
  if (into) c.clip(whereASpoonShows(at, aside));
  spoon();
  c.restore();
  if (!into) return;
  const lip = new Path2D();
  alongUpperLip(lip, at);
  c.lineWidth = mix(LINE.shut, LINE.open, open);
  c.stroke(lip);
}
