/**
 * Voltkit's ear by the end of the lid it listens at: bent down to the wood, a
 * little flat there; what is past the lid's end hangs over it, round and soft.
 */
import { EARS, lay, turnAbout } from "../engine/lay-parts";
import { drawSagging } from "../engine/sag";
import type { Placed } from "../engine/stage";
import type { Studio } from "../engine/studio";
import { clamp, ease, mix } from "../engine/time";
import type { Point } from "../engine/arms";
import type { OverTheLid } from "./over-the-lid";

/** Where the bent ear's base and middle are on the head, from its neck. */
export const BASE = { x: -44.4, y: -28.4 } as const;
const EAR = { x: -45, y: -50.6, round: 24.6 } as const;
/** How far it bends: outward, and down past the cheek. */
const BENDS = -2;
/** The wood under that ear, about the middle of the lid's depth. */
const WOOD = 494;
/** The lid's end there, from the box's middle: past it that ear has nothing
 *  under it. */
const LID_END = -52.5;
/** How far down it hangs past that end, how far from the end it is lowest, how
 *  far on the wood its line leaves it, and how far on the wood its fur is
 *  drawn out by that. It begins to when so much of it is flat past the end,
 *  and does wholly with so much. */
const HANGS = {
  ...{ down: 5, lowest: 6, leaves: 3, pulls: 13 },
  ...{ begins: 4, wholly: 8 },
} as const;
const PEN = { ink: "#64431b", wide: 2 } as const;

/** Its line's middle, against that round. */
const INK_IN = 0.35;
/** How low its round edge is there, its line's middle. */
const edgeOf = ({ x, y }: Point, at: number) =>
  y + Math.sqrt(Math.max(0, (EAR.round + INK_IN) ** 2 - (at - x) ** 2));

/** `at.neck` says where its head is, in the room's units. */
export function drawBentEar(studio: Studio, p: Placed, at: OverTheLid) {
  const { c } = studio,
    { neck, bent } = at,
    lidLeft = at.box + LID_END;
  const middle = new DOMMatrix()
    .translate(neck.x, neck.y)
    .rotate((neck.turn * 180) / Math.PI)
    .translate(BASE.x, BASE.y)
    .rotate((BENDS * bent * 180) / Math.PI)
    .transformPoint({ x: EAR.x - BASE.x, y: EAR.y - BASE.y });
  const layIt = (on: CanvasRenderingContext2D) => {
    on.save();
    on.translate(neck.x, neck.y);
    on.rotate(neck.turn);
    turnAbout(on, BASE, BENDS * bent);
    lay({ ...studio, c: on }, p, EARS, "head", "left");
    on.restore();
  };
  const deep = at.onLid ? middle.y + EAR.round - WOOD : -Infinity,
    near = clamp(1 + deep / 10);
  if (near) shadeWood(studio, middle.x, near, lidLeft);
  if (deep <= 0) return layIt(c);
  const flat = Math.sqrt(EAR.round ** 2 - (EAR.round - deep) ** 2),
    past = lidLeft - (middle.x - flat),
    hangs = ease(past, HANGS.begins, HANGS.wholly),
    left = middle.x - EAR.round,
    lowest = lidLeft - HANGS.lowest,
    low = mix(WOOD, edgeOf(middle, lowest) + HANGS.down, hangs);
  /** Its lowest line, from the right end of what lies on the wood. */
  const underside = new Path2D();
  underside.moveTo(middle.x + flat - 2.2, WOOD);
  if (!hangs) underside.lineTo(middle.x - flat + 1, WOOD);
  else {
    underside.lineTo(lidLeft + HANGS.leaves, WOOD);
    underside.bezierCurveTo(
      ...([lidLeft - 0.5, WOOD] as const),
      ...([lidLeft - 1.5, low] as const),
      ...([lowest, low] as const),
    );
  }
  const seen = new Path2D(underside);
  if (hangs) seen.lineTo(lowest, low + 40);
  seen.lineTo(middle.x - 60, hangs ? low + 40 : WOOD);
  seen.lineTo(middle.x - 60, WOOD - 120);
  seen.lineTo(middle.x + 60, WOOD - 120);
  seen.lineTo(middle.x + 60, WOOD);
  c.save();
  c.clip(seen);
  if (hangs) {
    /** Round as a full bag from its side to where it is lowest; from there it
     *  is drawn out less and less. */
    const longer = (x: number) => {
      const was = edgeOf(middle, Math.max(x, left + 1.2)) - middle.y,
        out = Math.min(1, (lowest - x) / (lowest - left - 1)),
        hung = (low - middle.y) * Math.sqrt(Math.max(0, 1 - out * out));
      return x < lowest
        ? Math.max(0.2, hung / was)
        : mix((low - middle.y) / was, 1, ease(x, lowest, lowest + HANGS.pulls));
    };
    drawSagging(c, layIt, {
      ...{ from: left - 2, to: lowest + HANGS.pulls, under: middle.y },
      longer,
    });
  } else layIt(c);
  c.restore();
  c.strokeStyle = PEN.ink;
  c.lineWidth = PEN.wide;
  c.lineCap = "round";
  c.stroke(underside);
}
/** Its shadow gathers as it comes down on the wood, and is only there. */
function shadeWood(
  { c, contactShadow }: Studio,
  x: number,
  near: number,
  lidLeft: number,
) {
  c.save();
  c.beginPath();
  c.rect(lidLeft, WOOD - 40, 120, 80);
  c.clip();
  contactShadow(x + 1, WOOD + 0.6, 15 * near, 0.8 * near);
  c.restore();
}
