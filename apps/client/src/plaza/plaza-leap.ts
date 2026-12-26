/**
 * A caught fish's way in (plaza-fishing.ts, phase "leap"): out of the water
 * in an arc into the fisher's paws, held there a moment, then gone in a fade
 * as its card opens. Reduce motion: no flight, it fades in already held.
 * leapPose says where it is at each moment; drawLeap draws it, with its
 * splash and sparkles (Low graphics: the fish alone).
 */
import type { PlazaFish } from "../../../../packages/shared/src/plaza";
import { fadeInOut, smoothstep } from "../animation/fade-curves";
import { FISH_TIER_COLOR } from "./fish-tier-color";
import { leapPicture } from "./plaza-leap-picture";

interface Point {
  x: number;
  y: number;
}
/** The fisher: their feet, and how high off the ground they are. */
export interface Fisher extends Point {
  z: number;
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
/** Where the paws hold it, from the feet: low at the rod's side, so the
 * fisher's face stays clear. */
const PAWS = { x: 28, y: 11 } as const;
/** The fish as drawn (world px), in the shape of its 64 × 40 box. */
const SIZE = { w: 54, h: 34 } as const;

export interface LeapPose extends Point {
  /** Its lean (radians). */
  turn: number;
  /** How solid it is, 0 to 1. */
  alpha: number;
  /** How solid the line to it is: let go once the fish is held. */
  line: number;
}
/** The fish `t` seconds after it left the water at `from`. */
export function leapPose(
  t: number,
  from: Point,
  me: Fisher,
  still: boolean,
): LeapPose {
  const side = from.x >= me.x ? 1 : -1,
    x = me.x + side * PAWS.x,
    y = me.y - me.z - PAWS.y,
    out = 1 - smoothstep(LEAP_SECONDS, LEAP_GONE, t);
  if (still)
    return { x, y, turn: 0, alpha: smoothstep(0, APPEAR, t) * out, line: 0 };
  const k = Math.min(1, t / FLY),
    e = 1 - (1 - k) * (1 - k),
    held = Math.max(0, t - FLY);
  return {
    x: from.x + (x - from.x) * e,
    y: from.y + (y - from.y) * e - Math.sin(k * Math.PI) * 66,
    // Head first along its arc, level in the paws, then a last wriggle.
    turn:
      (0.5 - k) * 1.2 * side * (1 - smoothstep(0.6, 1, k)) +
      Math.sin(held * 26) * 0.12 * Math.exp(-held * 7),
    alpha: out,
    line: 1 - smoothstep(FLY, FLY + 0.12, t),
  };
}

/** The splash where it left the water, and sparkles round it in the air. */
function drawSpray(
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

export function drawLeap(
  g: CanvasRenderingContext2D,
  fish: PlazaFish,
  t: number,
  from: Point,
  me: Fisher,
  { low, still }: { low: boolean; still: boolean },
) {
  const p = leapPose(t, from, me, still);
  if (!low && !still) drawSpray(g, fish, t, from, p);
  const img = leapPicture(fish);
  if (!img || p.alpha <= 0) return;
  g.save();
  g.globalAlpha = p.alpha;
  g.translate(p.x, p.y);
  g.rotate(p.turn);
  // It faces the way it flies, toward the fisher.
  if (from.x >= me.x) g.scale(-1, 1);
  g.drawImage(img, -SIZE.w / 2, -SIZE.h / 2, SIZE.w, SIZE.h);
  g.restore();
}
