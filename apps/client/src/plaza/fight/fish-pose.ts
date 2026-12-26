/**
 * How the hooked fish moves from frame to frame: where it swims, which way
 * it faces, and its leap. A leap is one timeline that everything drawn in it
 * reads: the foam comes up, the fish rises through it, thrashes, sinks back
 * behind the front wave, the foam falls. It keeps the side it swam to until
 * the foam is gone, and only then comes about.
 */
import type { FightView } from "../plaza-fishing";
import { HORIZON } from "./scene-frame";
import { tackleScale, type Scene } from "./scene";

/** Where the fish is, how large, which way it swims (1 right, -1 left). */
export interface FishSpot {
  x: number;
  y: number;
  s: number;
  /** Its facing, thinner than 1 while it comes about. */
  dir: number;
  /** How far its nose tips (radians, down is positive), out of the water. */
  tilt: number;
  /** How far it is out of the water, 0 under .. 1 out. */
  out: number;
  /** How far the splash stands, 0 flat .. 1 whole. */
  foam: number;
}

/** Seconds: the foam up and down, the fish up and down, a turn. */
const FOAM_UP = 0.1,
  FOAM_DOWN = 0.22,
  RISE = 0.12,
  SINK = 0.16,
  TURN = 0.3;
/** How deep it is when it starts up through the foam (fish px). */
const DEPTH = 44;
/** The mouth on the drawn fish, and how low the line follows it in: to the
 * water's face, not under it (fish px). */
const MOUTH = { x: 42, y: 1 },
  WATERLINE = 8;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** How far under its place a rising or sinking fish still is (fish px). */
export const sunkBy = (f: FishSpot) => DEPTH * (1 - f.out) ** 2;

export function createFishPose() {
  let foam = 0,
    out = 0,
    /** -1 left .. 1 right, passing through 0 as it comes about. */
    face: number | null = null;
  return {
    /** A frame on: the fish as it is now. */
    step(v: FightView, sc: Scene, clock: number, dt: number): FishSpot {
      const { w, h, calm } = sc,
        hz = h * HORIZON,
        k = v.progress,
        swims = Math.cos(clock * 1.3) < 0 ? -1 : 1;
      foam = clamp01(
        foam + (v.thrash ? dt / FOAM_UP : out > 0 ? 0 : -dt / FOAM_DOWN),
      );
      if (!v.thrash) out = clamp01(out - dt / SINK);
      else if (foam > 0.6) out = clamp01(out + dt / RISE);
      face ??= swims;
      // In a leap it holds its side; swimming, it follows its way.
      const to = v.thrash || foam > 0 ? (face < 0 ? -1 : 1) : swims,
        most = (dt / TURN) * 2;
      face += Math.max(-most, Math.min(most, to - face));
      return {
        x:
          w * 0.36 +
          Math.sin(clock * 1.3) * w * (0.18 - k * 0.07) +
          Math.sin(clock * 28) * (calm ? 3 : 10) * out,
        y: hz + (h - hz) * (0.14 + 0.58 * k),
        s: (0.6 + k * 1.0) * tackleScale(sc),
        // Never edge-on, where it would thin to a line.
        dir: (face < 0 ? -1 : 1) * Math.max(0.3, Math.abs(face)),
        tilt:
          (Math.sin(clock * (calm ? 5 : 14)) * (calm ? 0.1 : 0.25) - 0.2) * out,
        out,
        foam,
      };
    },
    /** A new fight: under the water, no foam. */
    reset() {
      foam = out = 0;
      face = null;
    },
  };
}

/** A point of the drawn fish (fish px) on the screen, as the line meets it. */
function pointOn(f: FishSpot, p: { x: number; y: number }) {
  const cos = Math.cos(f.tilt),
    sin = Math.sin(f.tilt),
    under =
      f.out > 0 ? Math.min(sunkBy(f), WATERLINE * Math.min(1, f.out * 4)) : 0;
  return {
    x: f.x + f.dir * (p.x * cos - p.y * sin) * f.s,
    y: f.y + (p.x * sin + p.y * cos + under) * f.s,
  };
}
/** Where the line is hooked: its mouth. */
export const mouthOf = (f: FishSpot) => pointOn(f, MOUTH);

/**
 * Leaping away from the rod, the line comes over its brow and round its
 * snout to the mouth, clear of its eye: where it meets the brow, and the
 * bend before the snout. Both are the mouth while the fish is under.
 */
export function roundSnout(f: FishSpot) {
  const toward = (x: number, y: number) =>
    pointOn(f, {
      x: MOUTH.x + (x - MOUTH.x) * f.out,
      y: MOUTH.y + (y - MOUTH.y) * f.out,
    });
  return { brow: toward(27, -13.5), bend: toward(49, -9) };
}
