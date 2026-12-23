// The topknot: a tumble of clean cream curls between the horns, some falling
// over the brow and some flicking up. It rides on the head as its own piece.
import { lerp } from "../kit/color";
import type { Ctx } from "../kit/brush";
import { paintLock } from "../kit/lock";
import type { View } from "../kit/view";
import type { Materials } from "./palette";

/** x and y from the topknot's root as the front shows it, z towards the brow. */
interface Curl {
  x: number;
  y: number;
  z: number;
  /** Degrees on screen: 0 right, 90 down. */
  angle: number;
  length: number;
  width: number;
  curl: number;
  light: number;
}
const CURLS: Curl[] = [
  // Behind: flicking up and out, as if the wind had just been through it.
  {
    x: -9,
    y: -4,
    z: -8,
    angle: -128,
    length: 25,
    width: 16,
    curl: -0.6,
    light: 0.5,
  },
  {
    x: 2,
    y: -7,
    z: -7,
    angle: -84,
    length: 32,
    width: 17,
    curl: 0.62,
    light: 0.6,
  },
  {
    x: 11,
    y: -5,
    z: -7,
    angle: -48,
    length: 36,
    width: 16,
    curl: 0.6,
    light: 0.52,
  },
  // The sides, falling by the horns.
  {
    x: -13,
    y: -5,
    z: 0,
    angle: 158,
    length: 25,
    width: 17,
    curl: -0.7,
    light: 0.68,
  },
  {
    x: 13,
    y: -6,
    z: 0,
    angle: 14,
    length: 30,
    width: 17,
    curl: 0.72,
    light: 0.52,
  },
  // The crown and the fringe over the brow.
  {
    x: -3,
    y: -13,
    z: 3,
    angle: 152,
    length: 31,
    width: 20,
    curl: -0.62,
    light: 0.84,
  },
  {
    x: 5,
    y: -12,
    z: 3,
    angle: 40,
    length: 32,
    width: 19,
    curl: 0.66,
    light: 0.68,
  },
  {
    x: 1,
    y: -9,
    z: 9,
    angle: 104,
    length: 31,
    width: 18,
    curl: -0.72,
    light: 0.86,
  },
];

/** Standing up: fanned by where the curl grows, the middle one straight. */
const risenAngle = ({ x, z }: Curl) => -Math.PI / 2 + x * 0.075 + z * 0.02;
/** The sides and the fringe stay down over the horns' roots. */
const stands = ({ z }: Curl) => z < 0 || z === 3;

/** `raised`: the curls stand up and back, as the hackles do. */
export function paintTuft(
  ctx: Ctx,
  view: View,
  m: Materials,
  size = 1,
  raised = false,
) {
  const c = Math.cos(view.yaw),
    s = Math.sin(view.yaw);
  const curls = CURLS.map((curl) => ({
    curl,
    x: curl.x * c + curl.z * s,
    depth: -curl.x * s + curl.z * c - curl.y * 0.2,
  })).sort((a, b) => a.depth - b.depth);
  for (const { curl, x } of curls) {
    const up = raised && stands(curl),
      a = up ? risenAngle(curl) : (curl.angle * Math.PI) / 180,
      // A curl that falls to the side seen from the front falls forward or
      // back seen from the side.
      across = Math.cos(a) * lerp(1, 0.75, Math.abs(s)) * (c < -0.05 ? -1 : 1);
    paintLock(
      ctx,
      {
        at: { x: x * size, y: curl.y * size },
        angle: Math.atan2(Math.sin(a), across),
        length: curl.length * size * (up ? 1.35 : 1),
        width: curl.width * size * (up ? 0.95 : 1),
        curl: (up ? 0.35 : 1) * curl.curl * (c < -0.05 ? -1 : 1),
        light: curl.light,
        strands: 3,
      },
      m.cream,
      m.shade,
      1.2,
    );
  }
}
