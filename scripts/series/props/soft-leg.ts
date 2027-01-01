/**
 * A leg over its own body, seen from the side, with one soft line: thin at both
 * its ends, however near its hip its ankle comes (leg-line.ts). Behind, the two
 * are one outline, as in grown-leg.ts.
 *
 * And what is behind the front of that thigh is the body's flank: its coat, not
 * its pale belly. A thigh that swung ahead left a pale sliver between itself
 * and the rump.
 */
import type { Point } from "../engine/arms";
import { drawBut, drawWithin, type Draw } from "../engine/within";
import { aheadOfItsRump } from "./grown-leg";
import { LIMB_FURS } from "./furs";
import { DOWN } from "./heel";
import {
  between,
  builtOf,
  drawItsFur,
  drawStillBody,
  edgeOf,
  localOf,
  opensAt,
  type Leg,
} from "./leg";
import { thicknessOf, type LegLine } from "./leg-line";
import { drawLineAlong, pathOf } from "./one-line";

/** One with its sole down, its body looking to one side. */
export type SideLeg = Leg & { ahead: number };

/** Its body: as it is, and `bare`, with no belly on it. */
export interface Torso {
  draw: Draw;
  bare: {
    draw: Draw;
    /** How far we see it from its side, 0 from the front to 1: there its flank
     *  has all of its coat. */
    side: number;
  };
}
/** One over its body, seen from the side: its edge, and how thick the line is
 *  along that (leg-line.ts); in the body's own art units, from its hip. */
export function lineOf(leg: SideLeg): LegLine {
  const built = builtOf(leg),
    edge = edgeOf(built),
    [from, to] = opensAt(leg, "line"),
    local = localOf(leg);
  return {
    edge,
    ...thicknessOf({
      edge,
      ahead: leg.ahead > 0 ? 1 : -1,
      swells: { way: built.way, from, to },
      melts: leg.melts ?? 1,
      arms: (leg.under ?? []).map(({ from, to, half }) => ({
        ...{ from: local(from), to: local(to) },
        half: half / built.unit,
      })),
    }),
  };
}
/** The line of one over its own body, seen from the side: thin at both its ends
 *  there. What is out past that body is whole, up to where the two are one
 *  outline. */
function drawSoftLine(
  c: CanvasRenderingContext2D,
  leg: SideLeg,
  drawsTorso: Draw,
) {
  const { from, unit } = builtOf(leg),
    { ink } = LIMB_FURS[leg.who].leg,
    { edge, over, past } = lineOf(leg),
    drawn =
      (thick: readonly number[]): Draw =>
      (on) => {
        on.save();
        on.translate(from.x, from.y);
        on.scale(unit, unit);
        drawLineAlong(on, edge, thick, ink);
        on.restore();
      };
  drawBut(c, drawn(past), drawsTorso);
  drawn(over)(c);
}

/** From so far over its hip to so far under it, the way out of its body, that
 *  flank goes from nothing to all there. */
const FLANK = { from: -14, to: -6 } as const;
/** So far behind its front it goes, in steps that leave no gap: straight back,
 *  and a little down, or a sliver of belly showed under the sole. */
const BEHIND = { far: 36, step: 3, slopes: [0, 0.3] } as const;
/** Paint where the flank is; or where it isn't, `but` there. */
function drawFlank(
  c: CanvasRenderingContext2D,
  leg: SideLeg,
  side: number,
  but = false,
) {
  const built = builtOf(leg),
    { from, unit } = built,
    path = pathOf(edgeOf(built)),
    { x, y }: Point = leg.out ?? DOWN,
    fades = between(c, { x, y }, FLANK.from, FLANK.to),
    back = -Math.sign(leg.ahead);
  fades.addColorStop(0, `rgba(0,0,0,${but ? 1 : 0})`);
  fades.addColorStop(1, `rgba(0,0,0,${but ? 1 - side : side})`);
  const behind = new Path2D();
  for (const slope of BEHIND.slopes)
    for (let far = 0; far <= BEHIND.far; far += BEHIND.step)
      // (Square to the way out of its body, and along it.)
      behind.addPath(
        path,
        new DOMMatrix([
          ...[1, 0, 0, 1],
          (y * back + x * slope) * far,
          (-x * back + y * slope) * far,
        ]),
      );
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.fillStyle = fades;
  if (but) {
    // (All of it that is no flank is whole.)
    c.fillStyle = "#000";
    c.fillRect(-WIDE, -WIDE, WIDE * 2, WIDE * 2);
    c.globalCompositeOperation = "destination-out";
    c.fill(behind);
    c.globalCompositeOperation = "source-over";
    c.fillStyle = fades;
  }
  c.fill(behind);
  c.restore();
}
/** Further than any body goes. */
const WIDE = 200;

export function drawSoftLeg(
  c: CanvasRenderingContext2D,
  leg: SideLeg,
  { draw: drawsTorso, bare }: Torso,
) {
  const drawLine = () => drawSoftLine(c, leg, drawsTorso),
    stillBody = [
      (on) => drawItsFur(on, leg),
      (on) => drawStillBody(on, leg),
      aheadOfItsRump(drawsTorso, leg),
    ] satisfies Draw[];
  drawWithin(c, bare.draw, (on) => drawFlank(on, leg, bare.side));
  drawLine();
  drawItsFur(c, leg);
  drawWithin(c, bare.draw, ...stillBody);
  drawWithin(c, drawsTorso, ...stillBody, (on) =>
    drawFlank(on, leg, bare.side, true),
  );
  drawLine();
}
