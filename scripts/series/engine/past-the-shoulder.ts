/**
 * The near arm lies over everything its body wears, but its shoulder is tucked
 * under the cheek and the scarf's band. So it is drawn on the body first, under
 * those, and then once more over them, past the shoulder: from the elbow on
 * wherever it goes, and, from the side, of one with a scarf, all that is below
 * its band. (From the front the scarf hangs before the arms; figure.ts.)
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { LIMB_FURS } from "../props/furs";
import type { BentArm, Point } from "./arms";
import type { Armed } from "./resting";
import type { Placed } from "./stage";
import { BODY_ART_IN_RIG, type Studio } from "./studio";
import { clamp, mix } from "./time";

/** Where that band ends from the side, from the shoulder's joint down, in rig
 *  units. */
const BAND: Partial<Record<Armed, number>> = { voltkit: 0.8 };
/** (Under a coat it has none.) */
const bandOf = ({ figures }: Studio, who: Armed) =>
  figures.lookOf(who)?.sleeve ? undefined : BAND[who];
export const wearsScarf = (studio: Studio, who: Armed) =>
  bandOf(studio, who) !== undefined;
/** Beyond any picture, in rig units. */
const FAR = 400;

/** All of the picture on the far side of `at`, the way `way` goes. */
function halfPlane(path: Path2D, at: Point, way: Point, far: number) {
  const long = Math.hypot(way.x, way.y) || 1,
    x = (way.x / long) * far,
    y = (way.y / long) * far;
  path.moveTo(at.x + y, at.y - x);
  path.lineTo(at.x + y + x, at.y - x + y);
  path.lineTo(at.x - y + x, at.y + x + y);
  path.lineTo(at.x - y, at.y + x);
  path.closePath();
}
/** All that is under those three, `down` from them. */
function underneath(
  path: Path2D,
  [a, b, c]: readonly [Point, Point, Point],
  down: Point,
) {
  const all = [
    ...[a, b, c],
    ...[c, a].map((at) => ({ x: at.x + down.x, y: at.y + down.y })),
  ];
  // The way round `halfPlane` goes, or where the two meet would be a hole.
  if ((b.x - a.x) * down.y - (b.y - a.y) * down.x < 0) all.reverse();
  all.forEach(({ x, y }, i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)));
  path.closePath();
}
/** Over other things than its own body, from here on its upper arm, 0 at the
 *  shoulder and 1 at the elbow. */
const OVER_THINGS = 0.35;
/** So far along the upper arm its edge comes out from under the band. */
const OUT_BY = 0.7;
interface Edge {
  from: Point;
  to: Point;
  /** Down its body, and to its back, one long. */
  down: Point;
  back: Point;
}
/** The band's lower edge runs on over the arm: from the shoulder to where that
 *  arm's own upper edge is out from under it. *  None without a scarf, or from the front. */
export function bandsEdge(
  studio: Studio,
  p: Placed,
  { who, from, elbow, wide, size }: BentArm,
): Edge | undefined {
  const { figures } = studio,
    facing = figures.facing(p.id),
    band = facing === "down" ? undefined : bandOf(studio, who);
  if (band === undefined) return undefined;
  const lean = figures.joint(p.id, "body").turn + (p.turn ?? 0),
    down = { x: -Math.sin(lean), y: Math.cos(lean) },
    way = { x: elbow.x - from.x, y: elbow.y - from.y },
    long = Math.hypot(way.x, way.y) || 1,
    // Across the arm, to its upper edge: ahead of it, of one that hangs.
    ahead = facing === "right" ? 1 : -1,
    up = { x: (way.y / long) * ahead, y: (-way.x / long) * ahead };
  return {
    from: {
      x: from.x + down.x * band * size,
      y: from.y + down.y * band * size,
    },
    to: {
      x: from.x + way.x * OUT_BY + (up.x * wide) / 2,
      y: from.y + way.y * OUT_BY + (up.y * wide) / 2,
    },
    down,
    back: { x: -down.y * ahead, y: down.x * ahead },
  };
}
/** An upper arm this far ahead of its body's own line begins to go under all of
 *  the scarf, and this far ahead does: in degrees, 90 straight ahead. */
const RAISED = { from: 36, to: 42 } as const;
/** How far an arm is under all of the scarf, 0 to 1. */
export function raisedUnderBand(
  studio: Studio,
  p: Placed,
  arm: BentArm,
): number {
  const edge = bandsEdge(studio, p, arm);
  if (!edge) return 0;
  const { from, elbow } = arm,
    way = { x: elbow.x - from.x, y: elbow.y - from.y },
    turned =
      (Math.atan2(
        -(way.x * edge.back.x + way.y * edge.back.y),
        way.x * edge.down.x + way.y * edge.down.y,
      ) *
        180) /
      Math.PI;
  return clamp((turned - RAISED.from) / (RAISED.to - RAISED.from));
}
export function drawBandsEdge(
  c: CanvasRenderingContext2D,
  { who, size }: BentArm,
  { from, to }: { from: Point; to: Point },
) {
  c.save();
  c.strokeStyle = LIMB_FURS[who].arm.ink;
  c.lineWidth = CHAMPION_OUTLINE * BODY_ART_IN_RIG * size;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(from.x, from.y);
  c.lineTo(to.x, to.y);
  c.stroke();
  c.restore();
}
export function clipPastShoulder(
  studio: Studio,
  p: Placed,
  arm: BentArm,
  overThings: boolean,
) {
  const { from, elbow, paw, size } = arm,
    far = FAR * size,
    past = new Path2D(),
    edge = bandsEdge(studio, p, arm);
  /** All that is further along the upper arm than that. */
  const beyond = (along: number) =>
    halfPlane(
      past,
      { x: mix(from.x, elbow.x, along), y: mix(from.y, elbow.y, along) },
      { x: elbow.x - from.x, y: elbow.y - from.y },
      far,
    );
  if (edge) {
    // Under the band behind the shoulder, and under that edge before it.
    const { from: start, to, down, back } = edge,
      long = Math.hypot(to.x - start.x, to.y - start.y) || 1,
      ends = {
        x: start.x + ((to.x - start.x) / long) * far,
        y: start.y + ((to.y - start.y) / long) * far,
      },
      behind = { x: start.x + back.x * far, y: start.y + back.y * far };
    underneath(past, [behind, start, ends], {
      x: down.x * far,
      y: down.y * far,
    });
    beyond(OUT_BY);
  }
  if (overThings) beyond(OVER_THINGS);
  halfPlane(past, elbow, { x: paw.x - from.x, y: paw.y - from.y }, far);
  studio.c.clip(past);
}
