/**
 * An arm bent at its elbow: only its line, from the shoulder to the paw's
 * end (arm-strip.ts lays the arm's own picture along it).
 *
 * The line is kept as its heading at every step of its length, never as
 * points: bending it turns the headings and leaves the steps alone, so an arm
 * is as long in every pose and on every picture between two. A heading is
 * radians out from straight down: 0 hangs, a quarter turn points out to the
 * arm's own side, less than 0 is in across the body.
 */
import type { Spine } from "../champion-redesign/plush/materials";
import { alongSpine } from "../champion-redesign/kit";
import { framed } from "../champion-redesign/frame";

/** One place on the line, art units, and which way it runs there. */
export interface ArmPlace {
  x: number;
  y: number;
  heading: number;
}
/** An arm at rest, on the viewer's right (or facing left in profile). */
export interface ArmLine {
  /** Where it turns: the shoulder, and how many steps down the line it is. */
  joint: readonly [x: number, y: number];
  jointAt: number;
  /** The heading of every step, from its root to the paw's end. */
  headings: readonly number[];
  /** Half its thickness where the elbow is, art units. */
  half: number;
  /**
   * Its shoulder turns whole with the upper arm, as the rig turns it: a raised
   * drawing's, whose open shoulder lies over the torso. Bent there, it would
   * lose the line along its upper side and show its faded root. A resting
   * arm's stays behind under the torso and the arm bends out of it.
   */
  turnsWhole: boolean;
}
/** What it does: the upper arm's heading and the forearm's, radians. */
export interface ArmPose {
  upper: number;
  fore: number;
}
/** That, and how far each half of it has come there from rest, 0 to 1: a
 *  forearm follows its upper arm. */
export interface ArmBend extends ArmPose {
  came: ArmPose;
}

/** Art units a step. */
export const STEP = 0.5;
/** The elbow, of the length from the joint to the paw's end. */
const ELBOW = 0.46;
/** The bend is round over so many of the arm's half thicknesses. */
const ROUND = 2;
/** The upper arm has turned wholly this far down from the joint. */
const SHOULDER = 5;
/** What of the root over the joint turns along with it. */
const ROOT = 0.35;

/** The line runs smooth over so many steps to each side: a kink in it would
 *  show a piece of the arm twice. */
const SMOOTH = 10;

const smoothed = (headings: readonly number[]) =>
  headings.map((_, i) => {
    // As far to one side as to the other, so its ends stay.
    const n = Math.min(SMOOTH, i, headings.length - 1 - i),
      near = headings.slice(i - n, i + n + 1);
    return near.reduce((a, b) => a + b, 0) / near.length;
  });

/** Gentle at both ends, 0 to 1. */
export const ease = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/** A spine of the body's own art, in the finished picture's units. */
export const framedSpine = (spine: Spine): Spine =>
  spine.map(([x, y, half]) => [
    ...framed(x, y),
    half * (framed(1, 0)[0] - framed(0, 0)[0]),
  ]);

/** The line of an arm drawn along `spine`, turning about `joint`, both in the
 *  finished picture's units. */
export function armLine(
  spine: Spine,
  joint: readonly [number, number],
  /** Which way is out: 1 to the viewer's right, -1 to the left. */
  out: 1 | -1 = 1,
  turnsWhole = false,
): ArmLine {
  const fine = alongSpine(spine, 400);
  const headings: number[] = [];
  let [from, jointAt, near] = [fine[0], 0, Infinity];
  for (const p of fine) {
    const off = Math.hypot(p.x - joint[0], p.y - joint[1]);
    if (off < near) [near, jointAt] = [off, headings.length];
    if (Math.hypot(p.x - from.x, p.y - from.y) < STEP) continue;
    headings.push(Math.atan2((p.x - from.x) * out, p.y - from.y));
    from = p;
  }
  const { half } = alongSpine(spine, 1, [0.6, 0.6])[0];
  const at = fine.reduce((a, b) =>
    Math.hypot(a.x - joint[0], a.y - joint[1]) <=
    Math.hypot(b.x - joint[0], b.y - joint[1])
      ? a
      : b,
  );
  return {
    joint: [at.x, at.y],
    jointAt,
    headings: smoothed(headings),
    half,
    turnsWhole,
  };
}

const mixed = (a: number, b: number, k: number) => a + (b - a) * k;

/** How far step `i` of a line turns with its upper arm, 0 to 1. */
function turnedAt({ jointAt, turnsWhole }: ArmLine, i: number) {
  if (turnsWhole) return 1;
  return i < jointAt
    ? ROOT * ease(i / Math.max(1, jointAt))
    : mixed(ROOT, 1, ease(((i - jointAt) * STEP) / SHOULDER));
}

/** Its headings, bent. */
export function bentHeadings(line: ArmLine, { came, ...pose }: ArmBend) {
  const { headings, jointAt, half } = line,
    long = headings.length - jointAt,
    elbow = jointAt + long * ELBOW,
    bend = (ROUND * half) / STEP;
  return headings.map((rest, i) => {
    const folded = ease((i - elbow + bend / 2) / bend);
    const posed = mixed(pose.upper, pose.fore, folded),
      share = mixed(came.upper, came.fore, folded);
    return rest + (posed - rest) * turnedAt(line, i) * share;
  });
}

/** Where each step of `headings` lies, the joint held where it is. */
export function placesOf(
  { joint, jointAt }: ArmLine,
  headings: readonly number[],
  out: 1 | -1 = 1,
): ArmPlace[] {
  const places: ArmPlace[] = [];
  let [x, y] = [0, 0];
  for (const heading of headings) {
    places.push({ x, y, heading });
    x += Math.sin(heading) * STEP * out;
    y += Math.cos(heading) * STEP;
  }
  const at = places[Math.min(jointAt, places.length - 1)];
  const [dx, dy] = [joint[0] - at.x, joint[1] - at.y];
  return places.map((p) => ({ ...p, x: p.x + dx, y: p.y + dy }));
}
