/**
 * A leg over its own body, seen from the side, with one soft line: thin at both
 * its ends, however near its hip its ankle comes (leg-line.ts). Behind, the two
 * are one outline, as in grown-leg.ts.
 *
 * And what is behind the front of that thigh is the body's flank: its coat, not
 * its pale belly. A thigh that swung ahead left a pale sliver between itself
 * and the rump.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import type { Point } from "../engine/arms";
import { BODY_ART_IN_RIG } from "../engine/studio";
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
import { smooth, thicknessOf, type LegLine } from "./leg-line";
import { besideBody } from "./beside-body";
import { bandAlong, drawLineAlong, pathOf } from "./one-line";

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

/** Where its line is not, its fur goes over into the body's within so far of
 *  its edge, in so many steps: a dark foot had an edge of its own there. */
const OPEN = { wide: 8, steps: 8 } as const;
/** One that looks out past its body has a line there, and its own fur up to
 *  that: from so far out it goes over into that body less, from so far on not
 *  at all. Each point of it takes the mean of so many on either side. */
const OWN_FUR = { from: 1, all: 4, evens: 8 } as const;
/** How far it goes over into that body, at each point of its edge, and that
 *  body's coat where it looks out past it. */
function joinsOnto(c: CanvasRenderingContext2D, leg: SideLeg, bare: Draw) {
  const { edge, joined } = lineOf(leg);
  if (leg.falls) return { joined };
  const { length } = edge,
    { out, coat } = besideBody(c, bare, edge, builtOf(leg)),
    still = joined.map(
      (it, i) => it * (1 - smooth(OWN_FUR.from, OWN_FUR.all, out[i])),
    ),
    evened = joined.map((it, i) => {
      let sum = 0;
      for (let n = -OWN_FUR.evens; n <= OWN_FUR.evens; n++)
        sum += still[(i + n + length) % length];
      return Math.min(it, sum / (OWN_FUR.evens * 2 + 1));
    });
  return { joined: evened, coat };
}
/** Paint all along that edge, from all there to nothing so far inside it; the
 *  more of its line there is, the nearer. */
function drawOpenEdge(
  c: CanvasRenderingContext2D,
  leg: SideLeg,
  joined: readonly number[],
) {
  const { from, unit } = builtOf(leg),
    { edge } = lineOf(leg);
  c.save();
  c.translate(from.x, from.y);
  c.scale(unit, unit);
  c.globalCompositeOperation = "lighter";
  c.fillStyle = `rgba(0,0,0,${1 / OPEN.steps})`;
  for (let step = 1; step <= OPEN.steps; step++) {
    const wide = (OPEN.wide * step) / OPEN.steps;
    c.fill(
      bandAlong(edge, (i) => ({
        inside: wide * joined[i],
        outside: joined[i] ? 1 : 0,
      })),
    );
  }
  c.restore();
}

/** Its body moved by so many of its line's widths. */
const moved =
  (
    drawsTorso: Draw,
    { size, ahead }: SideLeg,
    on: number,
    down: number,
  ): Draw =>
  (c) => {
    const line = CHAMPION_OUTLINE * size * BODY_ART_IN_RIG;
    c.translate(line * on * Math.sign(ahead), line * down);
    drawsTorso(c);
  };
/** Its body's coat along that open edge, and none of that body's own line:
 *  out past that body, one flat tone of it; where the line under it is, the
 *  coat from a little over that; then the rest in its own place, so nothing
 *  shows where they meet. */
function drawCoatAtOpenEdge(
  c: CanvasRenderingContext2D,
  leg: SideLeg,
  { draw: drawsTorso, bare }: Torso,
) {
  const { joined, coat } = joinsOnto(c, leg, bare.draw),
    open = [
      (on) => drawItsFur(on, leg),
      (on) => drawOpenEdge(on, leg, joined),
    ] satisfies Draw[];
  if (coat)
    drawWithin(
      c,
      (on) => {
        on.fillStyle = coat;
        on.fillRect(leg.from.x - WIDE, leg.from.y - WIDE, WIDE * 2, WIDE * 2);
      },
      ...open,
    );
  const lay = (picture: Draw, clearUp: number) =>
    drawWithin(
      c,
      picture,
      ...open,
      aheadOfItsRump(drawsTorso, leg),
      moved(drawsTorso, leg, -2, clearUp),
    );
  lay(moved(bare.draw, leg, 0, 2), 0);
  lay(bare.draw, -2);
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
  torso: Torso,
) {
  const { draw: drawsTorso, bare } = torso,
    drawLine = () => drawSoftLine(c, leg, drawsTorso),
    stillBody = [
      (on) => drawItsFur(on, leg),
      (on) => drawStillBody(on, leg),
      aheadOfItsRump(drawsTorso, leg),
    ] satisfies Draw[];
  drawWithin(c, bare.draw, (on) => drawFlank(on, leg, bare.side));
  drawLine();
  drawItsFur(c, leg);
  drawWithin(c, bare.draw, ...stillBody);
  drawCoatAtOpenEdge(c, leg, torso);
  drawWithin(c, drawsTorso, ...stillBody, (on) =>
    drawFlank(on, leg, bare.side, true),
  );
  drawLine();
}
