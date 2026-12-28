/**
 * The fur of a limb the film draws itself, along its middle line: solid, so
 * nothing under it shows through, but where one that lies `across` its own body
 * comes out of it. In the body's own art units (champion-redesign/frame.ts).
 */
import { mixHex } from "../../../apps/client/src/champion-markings";
import type { Point } from "../engine/arms";
import type { Armed } from "../engine/resting";
import { BODY_ART_IN_RIG } from "../engine/studio";
import { mix } from "../engine/time";
import {
  DOWN_THE_BODY,
  SHOULDER_FURS,
  type LimbFur,
  type FrontShoulder,
} from "./furs";

/** Behind its body, whole; or across it, open where it leaves it. */
export type Lies = "behind" | "across";

/** Steps its fur changes tone in. */
const SHADES = 60;
/** How much of it, from the root, is laid in one stroke. */
const UPPER = 0.6;

const between = (a: Point, b: Point, k: number): Point => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
});
const apart = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.y - a.y);

/** Fur that begins as its body's own at that shoulder, so where no line parts
 *  the two nobody sees where one ends (from the front, props/crook.ts). */
interface Grows {
  who: Armed;
  at: FrontShoulder;
  lean: number;
  /** How far behind its joint the middle line begins. */
  root: number;
}
/** So far past the joint, in the body's art units, the body's own fur goes on
 *  into the arm; from there it turns to the arm's all the way to the elbow. */
const BODYS_TO = 1;
/** What the body's own fur is that far down it from the shoulder, in the
 *  body's art units. */
function bodysAt({ who, at }: Grows, down: number) {
  const colors = SHOULDER_FURS[who][at],
    rig = down * BODY_ART_IN_RIG,
    next = DOWN_THE_BODY.findIndex((it) => it >= rig);
  if (next === 0) return colors[0];
  if (next < 0) return colors[colors.length - 1];
  const from = DOWN_THE_BODY[next - 1];
  return mixHex(
    colors[next - 1],
    colors[next],
    (rig - from) / (DOWN_THE_BODY[next] - from),
  );
}
/** The fur along the middle line, each stretch over the one before it, so a
 *  forearm folded back lies over its own upper arm. */
export function layFur(
  c: CanvasRenderingContext2D,
  line: readonly Point[],
  wide: number,
  {
    fur,
    lies,
    joint,
    grows,
  }: {
    fur: LimbFur;
    lies: Lies;
    /** How far along it, 0 to 1, an open one is still its body's fur. */
    joint: number;
    grows?: Grows;
  },
) {
  const tones = (k: number) =>
    k < 0.55
      ? mixHex(fur.root, fur.middle, k / 0.55)
      : mixHex(fur.middle, fur.tip, (k - 0.55) / 0.45);
  const last = SHADES,
    fine: Point[] = Array.from({ length: SHADES + 1 }, (_, i) => {
      const at = (i / SHADES) * (line.length - 1),
        j = Math.min(line.length - 2, Math.floor(at));
      return between(line[j], line[j + 1], at - j);
    }),
    // The upper stretch, in one stroke: what fades in must not lie twice.
    upper = Math.ceil(last * UPPER);
  const along = (from: number, to: number) => {
    c.beginPath();
    c.moveTo(fine[from].x, fine[from].y);
    for (let i = from + 1; i <= to; i++) c.lineTo(fine[i].x, fine[i].y);
    c.stroke();
  };
  const long = line.reduce(
      (sum, it, i) => sum + (i ? apart(line[i - 1], it) : 0),
      0,
    ),
    [begins, next] = line,
    // (Straight along the upper arm, for one whose fur is its body's there.)
    ends = grows
      ? between(begins, next, (long * UPPER) / (apart(begins, next) || 1))
      : fine[upper];
  const shade = c.createLinearGradient(begins.x, begins.y, ends.x, ends.y);
  if (lies === "across") {
    // (Nothing, over its body's fur, which is under it already.)
    shade.addColorStop(0, `${fur.middle}00`);
    shade.addColorStop(Math.min(joint / UPPER, 0.4), `${fur.middle}00`);
    shade.addColorStop(Math.min((joint * 3) / UPPER, 0.8), tones(joint * 3));
  } else if (grows) {
    const down =
        (Math.cos(grows.lean) * (next.y - begins.y) -
          Math.sin(grows.lean) * (next.x - begins.x)) /
        (apart(begins, next) || 1),
      stop = (past: number) => (grows.root + past) / (long * UPPER);
    for (const past of [-grows.root, -5, 0, BODYS_TO])
      shade.addColorStop(stop(past), bodysAt(grows, past * down));
  } else shade.addColorStop(0, mixHex(fur.root, fur.shade, 0.7));
  shade.addColorStop(grows ? 0.8 : 0.9, tones(UPPER));
  c.lineWidth = wide * 1.5;
  c.lineJoin = "round";
  c.lineCap = "butt";
  c.strokeStyle = shade;
  along(0, upper);
  // Then on past the paw's middle, over its round end. (Flat ends: a round one
  // would lie back over the stretch before it, and show as a ring.)
  const [near, end] = [fine[last - 1], fine[last]];
  const past = wide / (apart(near, end) || 1);
  fine.push({
    x: end.x + (end.x - near.x) * past,
    y: end.y + (end.y - near.y) * past,
  });
  for (let i = upper; i <= last; i++) {
    c.strokeStyle = tones(Math.min(1, (i + 0.5) / last));
    along(i - 3, i + 1);
  }
}
