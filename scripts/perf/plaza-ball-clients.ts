/** The browser's balls plaza-ball-sim.ts can play with. */
import { BallPrediction } from "../../tests/fixtures/plaza-ball-app-1-1.js";
import { plazaBallStart } from "../../packages/shared/src/plaza.js";
import { PLAZA_BALL_RULES } from "../../packages/shared/src/plaza-ball.js";
import { PlazaBallView } from "../../apps/client/src/plaza/plaza-ball-view.js";
import type { BallClient } from "./plaza-ball-sim.js";

/** The 1.0 and 1.1 apps, as they shipped. */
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

/** Today's browser (plaza-scene.ts). */
export function newBallClient(): BallClient {
  const view = new PlazaBallView();
  let rest = 0;
  return {
    rules: PLAZA_BALL_RULES,
    state: (s, lag, _now, steps) =>
      view.news(s, steps.now - lag, steps.core, () => undefined),
    walked: (core, body, stick) => view.walked(core, body, stick),
    shift: (dx, dy) => view.shift(dx, dy),
    kick: (core, body, stick, tell) =>
      view.kick(core, { ...body, stick }, stick, tell),
    frame(_me, dt, _now, left) {
      view.frame(dt);
      rest = left;
    },
    drawn: () => view.drawn(rest),
  };
}
