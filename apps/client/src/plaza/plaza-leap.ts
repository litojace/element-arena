/**
 * A caught fish's way in (plaza-fishing.ts, phase "leap"): out of the water
 * in an arc to the fisher's belly, held there a moment in one paw
 * (plaza-catch-hand.ts), then gone in a fade as its card opens. Reduce
 * motion: no flight, it fades in already held. leapPose says where it is at
 * each moment; drawLeapFish draws it, drawSpray its splash and sparkles (not
 * on Low graphics).
 */
import type { PlazaFish } from "../../../../packages/shared/src/plaza";
import { fadeInOut, smoothstep } from "../animation/fade-curves";
import { FISH_TIER_COLOR } from "./fish-tier-color";
import { leapPicture } from "./plaza-leap-picture";

export interface Point {
  x: number;
  y: number;
}
/** In the air, in the paws, and fading as the card opens (s). */
const FLY = 0.7,
  HOLD = 0.4,
  FADE = 0.3;
/** Until the card opens. */
export const LEAP_SECONDS = FLY + HOLD;
/** Until the fish is gone. */
export const LEAP_GONE = LEAP_SECONDS + FADE;
/** Reduce motion: how long it takes to fade in, held (s). */
const APPEAR = 0.3;
/** The fish as it leaps (world px), in the shape of its 64 × 40 box, and
 * the share of that it is held at: a belly is narrow, with the face above it
 * and the rod's paw beside it. */
const SIZE = { w: 54, h: 34 } as const,
  HELD_SIZE = 0.62;
/** The arm starts for it this long before it lands (s). */
const REACH = 0.25;

export interface LeapPose extends Point {
  /** Its lean (radians). */
  turn: number;
  /** Which way it faces: 1 toward the fisher (its head leads as it flies)
   * to -1 toward the water (it lands tail first in the paw, its face in
   * sight), turning over between. */
  facing: number;
  /** Its size, against the leap's. */
  size: number;
  /** How solid it is, 0 to 1. */
  alpha: number;
  /** How solid the line to it is: let go as it comes in. */
  line: number;
  /** How far the paw has come in to hold it, 0 to 1. */
  paw: number;
  /** It has landed: it lies on the belly, the paw over it. */
  held: boolean;
}
/** The fish `t` seconds after it left the water at `from`, bound for the
 * belly at `to`. */
export function leapPose(
  t: number,
  from: Point,
  to: Point,
  still: boolean,
): LeapPose {
  const side = from.x >= to.x ? 1 : -1,
    { x, y } = to,
    out = 1 - smoothstep(LEAP_SECONDS, LEAP_GONE, t);
  if (still) {
    const alpha = smoothstep(0, APPEAR, t) * out;
    return {
      ...{ x, y, turn: 0, facing: -1, size: HELD_SIZE, alpha, line: 0 },
      ...{ paw: alpha, held: true },
    };
  }
  const k = Math.min(1, t / FLY),
    e = 1 - (1 - k) * (1 - k),
    // Highest early: it comes down on the water's side, not over the face.
    lift = Math.sin((k + 0.6 * k * (1 - k)) * Math.PI) * 66,
    held = Math.max(0, t - FLY);
  return {
    x: from.x + (x - from.x) * k,
    y: from.y + (y - from.y) * e - lift,
    // Head first along its arc, level in the paw, then a last wriggle.
    turn:
      (0.5 - k) * 1.2 * side * (1 - smoothstep(0.6, 1, k)) +
      Math.sin(held * 26) * 0.12 * Math.exp(-held * 7),
    facing: Math.cos(smoothstep(0.35, 0.75, k) * Math.PI),
    size: 1 + (HELD_SIZE - 1) * smoothstep(0.35, 1, k),
    alpha: out,
    paw: smoothstep(FLY - REACH, FLY, t) * out,
    held: t >= FLY,
    line: 1 - smoothstep(FLY - 0.25, FLY - 0.05, t),
  };
}

/** The splash where it left the water, and sparkles round it in the air. */
export function drawSpray(
  g: CanvasRenderingContext2D,
  fish: PlazaFish,
  t: number,
  from: Point,
  p: LeapPose,
) {
  const s = Math.min(1, t / 0.4);
  if (s < 1) {
    g.strokeStyle = `rgba(255,255,255,${0.85 * (1 - s)})`;
    g.lineWidth = 3;
    g.beginPath();
    g.ellipse(from.x, from.y + 2, 10 + s * 36, 4 + s * 12, 0, 0, 7);
    g.stroke();
  }
  // They gather as it leaps and fade while it is held (never pop).
  g.globalAlpha = 0.8 * fadeInOut(Math.min(1, t / LEAP_SECONDS), 0.1, 0.3);
  g.fillStyle = FISH_TIER_COLOR[fish.rarity];
  for (let i = 0; i < 5; i++) {
    const a = t * 6 + (i * Math.PI * 2) / 5,
      r = 34 + Math.sin(t * 9 + i) * 4;
    g.beginPath();
    g.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.7, 2.5, 0, 7);
    g.fill();
  }
  g.globalAlpha = 1;
}

/** The fish at `p`, on its way from `from`. */
export function drawLeapFish(
  g: CanvasRenderingContext2D,
  fish: PlazaFish,
  from: Point,
  p: LeapPose,
) {
  const img = leapPicture(fish);
  if (!img || p.alpha <= 0) return;
  const w = SIZE.w * p.size,
    h = SIZE.h * p.size;
  g.save();
  g.globalAlpha = p.alpha;
  g.translate(p.x, p.y);
  g.rotate(p.turn);
  g.scale(from.x >= p.x ? -p.facing : p.facing, 1);
  g.drawImage(img, -w / 2, -h / 2, w, h);
  g.restore();
}
