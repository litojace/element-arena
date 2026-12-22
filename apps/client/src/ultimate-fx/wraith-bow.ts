import type Phaser from "phaser";
import type { Zone } from "@arena/shared";
import { smoothstep } from "../animation/fade-curves";
import type { Fx } from "../fx-engine";
import { rounded } from "./rounded";
import type { Pt } from "./solids";
import { WRAITH, onHead, type WraithPose } from "./wraith-figure";

/**
 * Duskveil's wraith takes somebody: it bows its head over them, the light in
 * its hood goes out like a candle's, and one small cold flame curls up from
 * it. If there is anybody left to hunt, its light comes back as it leaves.
 */

/** Where somebody was taken, and when (`fx.time`). */
type Reap = Pt & { time: number };
/** What one wraith remembers of it. */
export interface Taking {
  /** Whom it took last, and when it left them for the next. */
  took?: Reap;
  left?: number;
}

const reaps = new WeakMap<Phaser.Scene, Reap>();
export const tookSomebody = (scene: Phaser.Scene, reap: Reap) =>
  void reaps.set(scene, reap);

/** Was the one just taken its own prey? A second wraith elsewhere hunts on. */
export function noticeReap(
  scene: Phaser.Scene,
  kept: Taking,
  z: Zone,
  now: number,
) {
  const { took } = kept,
    reap = reaps.get(scene),
    far = (p: Pt) => Math.hypot(p.x - z.x, p.y - z.y);
  if (
    reap &&
    reap !== took &&
    now - reap.time < 200 &&
    far(reap) < z.radius * 2
  )
    Object.assign(kept, { took: reap, left: undefined });
  else if (took && kept.left === undefined && far(took) > z.radius * 1.6)
    kept.left = now;
}
/** Its bow over whom it took: how far, how lit it still is, its flame. */
export interface Bow {
  down: number;
  light: number;
  /** The flame that leaves the hood, 0 to 1 of its way. */
  flame?: number;
}
export function bowing({ took, left }: Taking, now: number): Bow {
  if (!took) return { down: 0, light: 1 };
  const t = (now - took.time) / 1000,
    // Off to the next one, its head comes up and its light comes back.
    back = left === undefined ? 0 : smoothstep(0, 0.35, (now - left) / 1000);
  return {
    down: smoothstep(0.05, 0.35, t) * (1 - back),
    // It flickers once before it goes.
    light: Math.max(
      back,
      1 - smoothstep(0.25, 0.36, t),
      0.6 * smoothstep(0.36, 0.44, t) * (1 - smoothstep(0.44, 0.55, t)),
    ),
    flame: t > 0.42 && t < 1.3 ? (t - 0.42) / 0.88 : undefined,
  };
}

/** The light in its hood; as it goes out, a small flame curls up from it. */
export function hoodLight(fx: Fx, depth: number, p: WraithPose, bow: Bow) {
  const face = onHead(p, 4, 0);
  if (bow.light > 0) fx.glow(face.x, face.y, 15, WRAITH.cold, 0.45 * bow.light);
  if (bow.flame === undefined) return;
  const k = bow.flame,
    // Out from under the brim, clear of the blade, and up in one curl.
    curl = (u: number): Pt => ({
      x:
        face.x + p.face * (44 * smoothstep(-0.1, 0.4, u) + 7 * Math.sin(u * 8)),
      y: face.y + 8 - 74 * u,
    }),
    size = 8.5 * smoothstep(0, 0.18, k) * (1 - 0.6 * k),
    alpha = smoothstep(0, 0.14, k) * (1 - smoothstep(0.6, 1, k)),
    n = 7,
    // A candle's flame: a round foot, and a tip drawn out along its way.
    tongue = (share: number, long: number) => {
      const foot = curl(k),
        ribs = Array.from({ length: n }, (_, i) => {
          const u = (i + 1) / n,
            q = curl(k + u * long);
          return { ...q, w: size * share * Math.cos((u * Math.PI) / 2) ** 0.8 };
        });
      return rounded([
        { x: foot.x - size * share * 0.85, y: foot.y + size * share * 0.35 },
        { x: foot.x, y: foot.y + size * share },
        { x: foot.x + size * share * 0.85, y: foot.y + size * share * 0.35 },
        ...ribs.map((q) => ({ x: q.x + q.w, y: q.y })),
        ...ribs.map((q) => ({ x: q.x - q.w, y: q.y })).reverse(),
      ]);
    },
    g = fx.stand(depth);
  g.fillStyle(WRAITH.ink, 0.75 * alpha).fillPoints(tongue(1.3, 0.4), true);
  g.fillStyle(WRAITH.flame, alpha).fillPoints(tongue(1, 0.36), true);
  g.fillStyle(WRAITH.cold, alpha).fillPoints(tongue(0.62, 0.22), true);
  g.fillStyle(0xf4fffc, alpha).fillPoints(tongue(0.3, 0.1), true);
  const at = curl(k);
  fx.glow(at.x, at.y, 20, WRAITH.flame, 0.3 * alpha);
}
