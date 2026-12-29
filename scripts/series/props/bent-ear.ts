/**
 * Voltkit's ear at the lid it listens at. Up it is round, as the rig has it;
 * bent down onto the wood it gives way as a soft thing does: lower, wider and
 * flat underneath, whole all round, and never cut by what it lies on.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import { furOf } from "../../../apps/client/src/champion-redesign/plush/base";
import { voltkitPolished } from "../../../apps/client/src/champion-redesign/plush/voltkit";
import type { Point } from "../engine/arms";
import { pathOf } from "./polyline";
import type { Studio } from "../engine/studio";
import { clamp, mix } from "../engine/time";
import type { OverTheLid } from "./over-the-lid";

/** Where the bent ear's base and middle are on the head, from its neck. */
export const BASE = { x: -44.4, y: -28.4 } as const;
const EAR = { x: -45, y: -50.6, round: 24.6 } as const;
/** How far it bends: outward, and down past the cheek. */
const BENDS = -2;
/** The wood under that ear, about the middle of the lid's depth. */
const WOOD = 494;

/** The game's own ear (plush/voltkit.ts) in art units: half as wide and as high,
 *  then its pale inside, and the glow in that; each so far under its middle. */
const ROUND = { half: 19, high: 19.95, under: 0 } as const,
  INSIDE = { half: 12.54, high: 13.3, under: 1.6 } as const,
  GLOW = { half: 9.5, high: 10.26, under: 3 } as const;
/** Pressed: so much lower and wider; its widest line so far down it; and how
 *  square its underside's corners are, 2 for a round one. */
const PRESSED = { low: 0.63, wide: 1.17, widest: 0.6, square: 3.1 } as const;
/** So far into the wood a round one would be when it is pressed all the way. */
const WHOLLY = 7;

/** The room's units one of that art is. */
const UNIT = EAR.round / (ROUND.high + CHAMPION_OUTLINE / 2);

type Ring = typeof ROUND | typeof INSIDE | typeof GLOW;
const POINTS = 72;
/** Where on the ear something is that is so far under its middle, with the ear
 *  turned that far, pressed `k` of the way. */
const underIt = (under: number, turn: number, k: number): Point => ({
  x: -Math.sin(turn) * under * mix(1, PRESSED.wide, k),
  y: Math.cos(turn) * under * mix(1, PRESSED.low, k),
});
/** One of those rings about the ear's middle, pressed `k` of the way. (All but
 *  round, they show a turn only by where they are.) */
function ringOf({ half, high, under }: Ring, turn: number, k: number): Path2D {
  const wide = half * mix(1, PRESSED.wide, k),
    tall = 2 * high * mix(1, PRESSED.low, k),
    { x: aside, y: middle } = underIt(under, turn, k),
    widest = middle - tall / 2 + tall * mix(0.5, PRESSED.widest, k),
    over = widest - (middle - tall / 2),
    below = tall - over;
  const around = Array.from({ length: POINTS }, (_, i): Point => {
    const angle = (i / POINTS) * 2 * Math.PI,
      [cos, sin] = [Math.cos(angle), Math.sin(angle)],
      power = 2 / (sin > 0 ? mix(2, PRESSED.square, k) : 2);
    return {
      x: aside + wide * Math.sign(cos) * Math.abs(cos) ** power,
      y: widest + (sin > 0 ? below * sin ** power : over * sin),
    };
  });
  const ring = pathOf(around);
  ring.closePath();
  return ring;
}
const { palette } = voltkitPolished,
  FUR = furOf(palette!, 0.3),
  CREAM = mixHex(palette!.light, "#ffffff", 0.4),
  GLOWS = palette!.glow!;
/** Lit from up and left, as the rest of it is. */
function furLight(c: CanvasRenderingContext2D, turn: number) {
  const { half } = ROUND,
    [x, y] = [
      half * (-0.24 * Math.cos(turn) + 0.5 * Math.sin(turn)),
      half * (-0.24 * Math.sin(turn) - 0.5 * Math.cos(turn)),
    ],
    light = c.createRadialGradient(x, y, 0, x, y, 1.62 * half);
  light.addColorStop(0, FUR.lit);
  light.addColorStop(0.3, FUR.coat);
  light.addColorStop(0.66, FUR.mid);
  light.addColorStop(1, FUR.deep);
  return light;
}
function glowLight(c: CanvasRenderingContext2D) {
  const light = c.createRadialGradient(0, 0, 0, 0, 0, GLOW.high);
  light.addColorStop(0, `${GLOWS}f2`);
  light.addColorStop(1, `${GLOWS}1a`);
  return light;
}
/** The ear about its middle, in art units. */
function drawEar(c: CanvasRenderingContext2D, turn: number, k: number) {
  const round = ringOf(ROUND, turn, k);
  // (Light and glow are pressed with it.)
  const fill = (ring: Path2D, under: number, light: CanvasGradient) => {
    c.save();
    c.clip(ring);
    const { x, y } = underIt(under, turn, k);
    c.translate(x, y);
    c.scale(mix(1, PRESSED.wide, k), mix(1, PRESSED.low, k));
    c.fillStyle = light;
    c.fillRect(-60, -60, 120, 120);
    c.restore();
  };
  fill(round, 0, furLight(c, turn));
  c.fillStyle = CREAM;
  c.fill(ringOf(INSIDE, turn, k));
  fill(ringOf(GLOW, turn, k), GLOW.under, glowLight(c));
  c.strokeStyle = FUR.ink;
  c.lineWidth = CHAMPION_OUTLINE;
  c.lineJoin = "round";
  c.stroke(round);
}

/** `at.neck` says where its head is, in the room's units. */
export function drawBentEar(studio: Studio, at: OverTheLid) {
  const { c } = studio,
    { neck, bent, onLid } = at,
    turn = neck.turn + BENDS * bent;
  const middle = new DOMMatrix()
    .translate(neck.x, neck.y)
    .rotate((neck.turn * 180) / Math.PI)
    .translate(BASE.x, BASE.y)
    .rotate((BENDS * bent * 180) / Math.PI)
    .transformPoint({ x: EAR.x - BASE.x, y: EAR.y - BASE.y });
  const reach = ROUND.high * UNIT,
    deep = onLid ? middle.y + reach - WOOD : -Infinity,
    k = clamp(deep / WHOLLY),
    near = clamp(1 + deep / 10);
  if (near) studio.contactShadow(middle.x, WOOD + 0.8, 17 * near, 0.8 * near);
  c.save();
  // On the wood its underside is where the wood is, however low its head.
  c.translate(middle.x, k ? WOOD - reach * mix(1, PRESSED.low, k) : middle.y);
  c.scale(UNIT, UNIT);
  drawEar(c, turn * (1 - k), k);
  c.restore();
}
