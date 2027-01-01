/** The pond's three koi: where they swim, and when one leaps. */
import { koiCanLeap } from "../plaza-koi";
import { POND } from "../plaza-scene-layout";

export function makeKoi() {
  const koi = [0, 1, 2].map(
    (
      i,
    ): {
      a: number;
      x: number;
      y: number;
      s: number;
      jump: number;
      c: string;
      ang?: number;
      /** In the air when last drawn. */
      out?: boolean;
    } => ({
      a: i * 2,
      x: POND.x,
      y: POND.y,
      s: 0.3 + i * 0.1,
      jump: 0,
      c: ["#ff8a3d", "#ffffff", "#ffd65b"][i],
    }),
  );
  function step(dt: number) {
    koi.forEach((f) => {
      if (f.jump) {
        f.jump += dt * 1.4;
        if (f.jump >= 1) f.jump = 0;
        return;
      }
      f.a += f.s * dt;
      const nx = POND.x + Math.cos(f.a) * POND.rx * 0.55,
        ny = POND.y + Math.sin(f.a * 1.3) * POND.ry * 0.5;
      f.ang = Math.atan2(ny - f.y, nx - f.x);
      f.x = nx;
      f.y = ny;
      if (Math.random() < dt * 0.03 && koiCanLeap(POND, nx, ny)) f.jump = 0.01;
    });
  }
  return { koi, step };
}
