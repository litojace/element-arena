/** The browser's balls plaza-ball-sim.ts can play with. */
import {
  BallPrediction,
} from "../../apps/client/src/plaza/plaza-net.js";
import { plazaBallStart } from "../../packages/shared/src/plaza.js";
import type { BallClient } from "./plaza-ball-sim.js";

export function oldBallClient(): BallClient {
  let p: BallPrediction | null = null;
  return {
    state(s, lag, now) {
      if (!s.ball || s.ball.length < 7) return;
      const [x, y, z, vx, vy, vz, lock] = s.ball as number[];
      const srv = { x, y, z, vx, vy, vz, lock };
      p ??= new BallPrediction(srv);
      p.server(srv, lag, now);
    },
    frame(me, dt, now) {
      const n = Math.max(1, Math.ceil(dt / 0.05 - 1e-9));
      for (let i = 0; i < n; i++) p?.step(me, dt / n, now);
    },
    drawn() {
      if (!p) return plazaBallStart();
      return { x: p.ball.x + p.vis.x, y: p.ball.y + p.vis.y, z: p.ball.z };
    },
  };
}
