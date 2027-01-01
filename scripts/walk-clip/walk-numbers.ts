/**
 * What a walk is like in numbers, from the frames feet.ts kept: how often it
 * steps, how its body rises and trembles, how far a foot slides while it is on
 * the ground. Lengths are in rig units (a champion is about 75 tall).
 */
import type { Frame } from "./feet";

export interface WalkNumbers {
  /** How fast it goes, a second. */
  speed: number;
  /** Feet put down a second. */
  steps: number;
  /** The body, up and down: how far, and how often it turns round a second. */
  bounce: number;
  bounceTurns: number;
  /** The hardest the body is thrown from one frame to the next: how much its
   *  up and down speed changes, a frame. */
  jolt: number;
  /** The head's own way up and down. */
  headBounce: number;
  /** The ground a foot slides over while it is down, of all it is down for. */
  slides: number;
  /** The most a foot moves from one frame to the next, past its body. */
  legSnap: number;
  /** How far an arm swings, radians. */
  armSwing: number;
}
/** So near its lowest a sole is on the ground, where the walk doesn't say. */
const DOWN = 0.7;

const spread = (list: number[]) => Math.max(...list) - Math.min(...list);
const round = (n: number, by = 100) => Math.round(n * by) / by;

/** `frames` of one rig on a steady stretch. */
export function walkNumbers(frames: Frame[]): WalkNumbers {
  const seconds = (frames.at(-1)!.now - frames[0].now) / 1000,
    gone = frames
      .slice(1)
      .map((f, i) => Math.hypot(f.x - frames[i].x, f.y - frames[i].y)),
    way = gone.reduce((a, b) => a + b, 0);
  let steps = 0,
    slid = 0,
    under = 0,
    legSnap = 0;
  for (const leg of [0, 1]) {
    const height = frames.map((f) => f.feet[leg].y - f.y),
      ground = Math.max(...height),
      down = height.map(
        (h, i) => frames[i].feet[leg].down ?? h > ground - DOWN,
      );
    frames.forEach((f, i) => {
      if (!i) return;
      const was = frames[i - 1],
        a = f.feet[leg],
        b = was.feet[leg];
      const past = Math.hypot(
        a.x - f.x - (b.x - was.x),
        a.y - f.y - (b.y - was.y),
      );
      legSnap = Math.max(legSnap, past);
      if (down[i] && !down[i - 1]) steps++;
      if (down[i] && down[i - 1]) {
        slid += Math.hypot(a.x - b.x, a.y - b.y);
        under += gone[i - 1];
      }
    });
  }
  const root = frames.map((f) => f.root),
    head = frames.map((f) => f.root + f.head);
  let turns = 0,
    jolt = 0;
  for (let i = 2; i < root.length; i++) {
    const [v, u] = [root[i] - root[i - 1], root[i - 1] - root[i - 2]];
    if (v * u < 0) turns++;
    jolt = Math.max(jolt, Math.abs(v - u));
  }
  return {
    speed: round(way / seconds, 1),
    steps: round(steps / seconds, 10),
    bounce: round(spread(root)),
    bounceTurns: round(turns / seconds, 10),
    jolt: round(jolt),
    headBounce: round(spread(head)),
    slides: under ? round(slid / under) : NaN,
    legSnap: round(legSnap),
    armSwing: round(spread(frames.map((f) => f.armL))),
  };
}
