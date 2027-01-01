/** The pigeons and the sparrow on the square: where they walk, peck and fly. */
import { inSquare } from "../../../../../packages/shared/src/plaza";
import { CROUCH_S, FLIGHT_S } from "../plaza-birds";
import { FOUNT, SQ } from "../plaza-scene-layout";
import type { Pt, Wanderer } from "../plaza-scene-types";

/** Somebody the birds look out for. */
export interface Walker extends Pt {
  sp: number;
  dash: number;
}
/**
 * The fountain's basin, rim to foot, with some room round it: animals
 * keep out of it as bodies do (PLAZA_OBSTACLES). They used to check only
 * where they were going, so a straight walk crossed the basin (owner).
 */
const inFount = (x: number, y: number, pad = 14) =>
  ((x - FOUNT.x) / (FOUNT.rx + pad)) ** 2 +
    ((y - (FOUNT.y + FOUNT.wall / 2)) / (FOUNT.ry + FOUNT.wall / 2 + pad)) **
      2 <
  1;
/** A straight walk from a to b that keeps clear of the basin. */
const clearWalk = (
  ax: number,
  ay: number,
  bx: number,
  by: number,
  pad: number,
) => {
  for (let k = 0; k <= 12; k++) {
    const t = k / 12;
    if (inFount(ax + (bx - ax) * t, ay + (by - ay) * t, pad)) return false;
  }
  return true;
};

export function makeSquareBirds() {
  const birds = Array.from(
    { length: 9 },
    (
      _,
      i,
    ): Wanderer & {
      z: number;
      fly: number;
      kind: string;
    } => {
      const a = i * 0.7 + 1,
        r = 0.35 + (i % 3) * 0.18,
        x = SQ.x + Math.cos(a) * SQ.rx * r;
      let y = SQ.y + Math.sin(a) * SQ.ry * r + 30;
      // Never placed in the fountain's basin (one of the nine was, and only
      // stepped out on its first update: on a slow first frame it stood in
      // the water). The same ellipse as inFount, with a margin.
      const fy = FOUNT.y + FOUNT.wall / 2,
        fry = FOUNT.ry + FOUNT.wall / 2 + 16;
      if (((x - FOUNT.x) / (FOUNT.rx + 16)) ** 2 + ((y - fy) / fry) ** 2 < 1)
        y = FOUNT.y + FOUNT.wall + FOUNT.ry + 24;
      return {
        x,
        y,
        z: 0,
        st: "idle",
        face: i % 2 ? 1 : -1,
        tx: null,
        ty: null,
        wait: Math.random() * 3,
        fly: 0,
        kind: i === 4 ? "sparrow" : "pigeon",
      };
    },
  );
  /** `people` are everybody here, `beasts` the corgi and the cat. */
  function step(dt: number, people: readonly Walker[], beasts: readonly Pt[]) {
    birds.forEach((b) => {
      // (One standing in the basin, as placed at the start, steps out.)
      if (!(b.fly > 0) && inFount(b.x, b.y, 2))
        b.y = FOUNT.y + FOUNT.wall + FOUNT.ry + 24;
      const threat =
        people.some(
          (n) =>
            Math.hypot(n.x - b.x, n.y - b.y) <
            (n.dash > 0 || n.sp > 200 ? 110 : 55),
        ) || beasts.some((a) => Math.hypot(a.x - b.x, a.y - b.y) < 70);
      if (b.fly > 0) {
        b.fly -= dt;
        const dx = (b.tx as number) - b.x,
          dy = (b.ty as number) - b.y,
          d = Math.hypot(dx, dy) || 1;
        b.face = dx > 0 ? 1 : -1;
        b.st = "crouch";
        if (b.fly > FLIGHT_S) return;
        b.x += (dx / d) * Math.min(d, 260 * dt);
        b.y += (dy / d) * Math.min(d, 260 * dt);
        b.z =
          b.fly > 0.6
            ? Math.min(90, b.z + 200 * dt)
            : Math.max(0, b.z - 160 * dt);
        if (b.fly <= 0) {
          b.fly = b.z = 0;
          b.st = "idle";
          b.wait = 1;
        }
        return;
      }
      if (threat) {
        // Fly off and land somewhere on the square, never in the basin.
        for (let k = 0; k < 8; k++) {
          const a = Math.random() * Math.PI * 2,
            r = 0.3 + Math.random() * 0.6;
          b.tx = SQ.x + Math.cos(a) * SQ.rx * r;
          b.ty = SQ.y + Math.sin(a) * SQ.ry * r;
          if (!inFount(b.tx, b.ty, 10)) break;
        }
        if (inFount(b.tx as number, b.ty as number, 10))
          b.ty = FOUNT.y + FOUNT.wall + FOUNT.ry + 40;
        b.fly = CROUCH_S + FLIGHT_S;
        return;
      }
      if (b.wait > 0) {
        b.wait -= dt;
        return;
      }
      if (b.tx == null || b.st !== "walk") {
        const r = Math.random();
        if (r < 0.35) {
          b.st = "peck";
          b.wait = 1 + Math.random() * 1.5;
          b.tx = null;
          return;
        }
        if (r < 0.5) {
          b.st = "idle";
          b.wait = 1 + Math.random() * 2;
          b.tx = null;
          return;
        }
        b.tx = b.x + (Math.random() - 0.5) * 120;
        b.ty = b.y + (Math.random() - 0.5) * 70;
        if (
          !inSquare(b.tx, b.ty, 0.95) ||
          !clearWalk(b.x, b.y, b.tx, b.ty, 10)
        ) {
          b.tx = null;
          return;
        }
        b.st = "walk";
      }
      const dx = (b.tx as number) - b.x,
        dy = (b.ty as number) - b.y,
        d = Math.hypot(dx, dy);
      if (d < 3) {
        b.tx = null;
        b.st = "idle";
        b.wait = 0.3 + Math.random();
        return;
      }
      b.face = dx > 0 ? 1 : -1;
      const px = b.x + (dx / d) * 34 * dt,
        py = b.y + (dy / d) * 34 * dt;
      // (A walker that finds itself at the basin stops and picks again.)
      if (inFount(px, py, 6)) {
        b.tx = null;
        b.st = "idle";
        b.wait = 0.3;
        return;
      }
      b.x = px;
      b.y = py;
    });
  }
  return { birds, step };
}
