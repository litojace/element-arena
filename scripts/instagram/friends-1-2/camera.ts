/**
 * The Reel's camera, for each frame of a take: it starts wide on everyone
 * still in the fight and closes in steadily on the two friends. It looks a
 * little ahead, eases both ways (no lag, no jolt) and never turns sharply.
 */
import type { Spot } from "../../app-store/preview/battle-sim";

/** Centre in world units; z multiplies the court-wide view (1600 units). */
export type Cam = { x: number; y: number; z: number };

const COURT = 1600;
/** World units shown across the frame: the widest and the closest. */
export const WIDEST = 900;
export const CLOSEST = 420;
/** The widest an Echo is let in for: past it, the friends come first. */
const FOES = 520;
/** Room to the right of the filmed winner for the High Five (its paws meet
 * a step out from it, signature/high-five.ts). */
const PAWS = 165;
const FRIENDS = ["me", "p2"];
/** Room each side of a fighter for its body, name and health bar. */
const SIDE = 95;
/** Seconds the camera averages over, each way. */
const SMOOTH = 0.9;

function smooth(v: number[], frames: number) {
  const pass = (list: number[]) =>
    list.map((_, i) => {
      let sum = 0,
        weight = 0;
      for (let k = -frames; k <= frames; k++) {
        const j = Math.max(0, Math.min(list.length - 1, i + k));
        const w = 1 + Math.cos((Math.PI * k) / (frames + 1));
        sum += list[j] * w;
        weight += w;
      }
      return sum / weight;
    });
  return pass(v);
}

/** `won`: the frame the climb is won on; the winners' victory plays from it. */
export function camera(frames: Spot[][], won: number): Cam[] {
  const raw = frames.map((spots, i) => {
    const alive = spots.filter((s) => FRIENDS.includes(s.id));
    const mid = (k: "x" | "y") =>
      alive.reduce((n, s) => n + s[k], 0) / alive.length;
    // The friends fill the frame; the nearest Echo is let in when it fits.
    let [x0, x1] = [
      Math.min(...alive.map((s) => s.x)),
      Math.max(...alive.map((s) => s.x)),
    ];
    const foes = spots
      .filter((s) => !FRIENDS.includes(s.id) && s.alive)
      .sort((a, b) => Math.abs(a.x - mid("x")) - Math.abs(b.x - mid("x")));
    for (const f of foes) {
      const [a, b] = [Math.min(x0, f.x), Math.max(x1, f.x)];
      if (b - a + 2 * SIDE <= FOES) [x0, x1] = [a, b];
    }
    if (i >= won)
      x1 = Math.max(x1, alive.find((s) => s.id === "me")!.x + PAWS - SIDE);
    const progress = i / Math.max(1, frames.length - 1);
    const floor = CLOSEST + (1 - progress) * 60;
    return {
      x: (x0 + x1) / 2,
      y: mid("y"),
      w: Math.max(floor, Math.min(WIDEST, x1 - x0 + 2 * SIDE)),
    };
  });
  const n = Math.round(SMOOTH * 30);
  const x = smooth(
    raw.map((r) => r.x),
    n,
  );
  const y = smooth(
    raw.map((r) => r.y),
    n,
  );
  const w = smooth(
    raw.map((r) => r.w),
    n,
  );
  return raw.map((_, i) => ({ x: x[i], y: y[i], z: COURT / w[i] }));
}
