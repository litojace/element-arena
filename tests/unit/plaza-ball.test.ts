import { describe, expect, it } from "vitest";
import {
  PLAZA,
  PLAZA_PITCH,
  PLAZA_STEP_MS,
  plazaBallStart,
  type PlazaBall,
} from "../../packages/shared/src/plaza";
import {
  BALL_CONTACT,
  PLAZA_DRIBBLE,
  PLAZA_KICK,
  goalPull,
  holdBall,
  kickAim,
  meetsBall,
  plazaKick,
  touchBall,
  type BallBody,
  type Way,
} from "../../packages/shared/src/plaza-ball";
import { plazaBallRoll } from "../../packages/shared/src/plaza";
import { plazaBallStep as shippedStep } from "../fixtures/plaza-ball-app-1-1";

// Orb Ball's touches (owner, 25 Dec 2026: "tăng độ phản hồi và chính xác"):
// the server and the browser run these very functions.
const DEG = Math.PI / 180;
const P = PLAZA_PITCH;
const mouthY = (P.gy0 + P.gy1) / 2;
const ballAt = (x: number, y: number): PlazaBall => ({
  ...plazaBallStart(),
  x,
  y,
});
const bodyAt = (
  x: number,
  y: number,
  stick: Way = { x: 0, y: 0 },
  more: Partial<BallBody> = {},
): BallBody => ({
  x,
  y,
  z: 0,
  speed: Math.hypot(stick.x, stick.y) * PLAZA.speed,
  dash: 0,
  stick,
  ...more,
});
const wayOf = (b: PlazaBall) => Math.atan2(b.vy, b.vx) / DEG;

describe("the moment a body meets the ball", () => {
  it("is the same however the step is cut", () => {
    const ball = { ...ballAt(2280, 900), vx: -40, vy: 25 },
      a = { x: 2236, y: 880 },
      b = { x: 2246, y: 883 };
    const whole = meetsBall(ball, a, b, 0.01)!;
    expect(whole).toBeGreaterThan(0);
    // Halfway there first, then the rest: the same moment.
    const k = whole / 2,
      later = { ...ball, x: ball.x + ball.vx * 0.01 * k };
    later.y = ball.y + ball.vy * 0.01 * k;
    const rest = meetsBall(
      later,
      { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k },
      b,
      0.01 * (1 - k),
    )!;
    expect(k + rest * (1 - k)).toBeCloseTo(whole, 6);
  });

  it("isn't missed by a dash that would step past the ball", () => {
    const ball = ballAt(2280, 900);
    expect(
      meetsBall(ball, { x: 2200, y: 900 }, { x: 2360, y: 900 }, 0.05),
    ).toBeCloseTo((80 - BALL_CONTACT) / 160, 3);
    expect(
      meetsBall(ball, { x: 2200, y: 980 }, { x: 2360, y: 980 }, 0.05),
    ).toBeNull();
  });
});

describe("KICK", () => {
  it("goes exactly where the stick points, wherever the ball lay from you", () => {
    for (const lay of [-60, 0, 45, 120])
      for (const aim of [-90, -30, 0, 70, 180]) {
        const way = { x: Math.cos(aim * DEG), y: Math.sin(aim * DEG) },
          ball = ballAt(2100, 700),
          body = {
            x: ball.x - Math.cos(lay * DEG) * 50,
            y: ball.y - Math.sin(lay * DEG) * 50,
          };
        plazaKick(ball, kickAim(body, way, ball));
        const off = wayOf(ball) - aim;
        expect(Math.abs(Math.sin(off * DEG))).toBeLessThan(1e-9);
        expect(Math.hypot(ball.vx, ball.vy)).toBeCloseTo(PLAZA_KICK.speed, 6);
      }
  });

  it("standing, goes straight on from you through the ball", () => {
    const ball = ballAt(2100, 700);
    expect(kickAim({ x: 2060, y: 670 }, { x: 0, y: 0 }, ball)).toEqual({
      x: 0.8,
      y: 0.6,
    });
  });

  it("is pulled to the mouth only a little, at either goal, and never to one it heads away from", () => {
    const from = { x: P.x1 - 300, y: mouthY },
      at = (deg: number) => ({
        x: Math.cos(deg * DEG),
        y: Math.sin(deg * DEG),
      }),
      /** `end` -1: the same shot, mirrored, at the other goal. */
      turned = (deg: number, end = 1) => {
        const w = goalPull(
          { x: end > 0 ? from.x : P.x0 + P.x1 - from.x, y: from.y },
          { x: at(deg).x * end, y: at(deg).y },
        );
        return Math.atan2(w.y, w.x * end) / DEG - deg;
      },
      /** The post's inside, seen from there. */
      post = Math.atan2(P.gy1 - PLAZA_KICK.inside - from.y, 300) / DEG;
    // On target: not touched. Just wide: in by the post. Well wide: a pass.
    for (const end of [1, -1]) {
      expect(turned(post - 1, end)).toBeCloseTo(0, 9);
      expect(turned(post + PLAZA_KICK.pull, end)).toBeCloseTo(
        -PLAZA_KICK.pull,
        6,
      );
      expect(turned(post + PLAZA_KICK.pull + 1, end)).toBeCloseTo(0, 9);
      // Straight across the pitch heads for neither.
      expect(turned(90, end)).toBeCloseTo(0, 9);
    }
    expect(PLAZA_KICK.pull).toBeLessThanOrEqual(10);
  });
});

describe("the ball at your feet", () => {
  /** Walk with the ball held, the stick turned by `stick(t)`. */
  const walk = (seconds: number, stick: (t: number) => Way) => {
    const ball = ballAt(2140, 900),
      body = { x: 2100, y: 900 },
      dt = PLAZA_STEP_MS / 1000;
    let most = 0;
    for (let t = 0; t < seconds; t += dt) {
      const s = stick(t),
        b = bodyAt(body.x, body.y, s);
      if (Math.hypot(ball.x - b.x, ball.y - b.y) < BALL_CONTACT)
        touchBall(ball, b, 2);
      holdBall(ball, b, dt);
      plazaBallRoll(ball, dt);
      body.x += s.x * PLAZA.speed * dt;
      body.y += s.y * PLAZA.speed * dt;
      most = Math.max(most, Math.hypot(ball.x - body.x, ball.y - body.y));
    }
    return { ball, body, most };
  };

  it("stays close in front, straight on and through a turn", () => {
    const straight = walk(1, () => ({ x: 1, y: 0 }));
    expect(straight.most).toBeLessThan(PLAZA_DRIBBLE.hold);
    expect(straight.ball.x).toBeGreaterThan(straight.body.x + 40);
    expect(straight.ball.y).toBeCloseTo(900, 6);
    // Right round in a second and a half: still at your feet, ahead of you.
    const curve = walk(1.5, (t) => ({
      x: Math.cos((t / 1.5) * Math.PI),
      y: Math.sin((t / 1.5) * Math.PI),
    }));
    expect(curve.most).toBeLessThan(PLAZA_DRIBBLE.hold);
    expect(curve.ball.x).toBeLessThan(curve.body.x);
  });

  it("stops at your feet when it rolls into you standing", () => {
    const ball = { ...ballAt(2140, 900), vx: -500, vy: 80 };
    touchBall(ball, bodyAt(2100, 900), 2);
    expect(Math.hypot(ball.vx, ball.vy)).toBeLessThan(60);
  });

  it("goes off fast when you dash through it, near where you aim", () => {
    const ball = ballAt(2138, 910),
      shot = touchBall(
        ball,
        bodyAt(2100, 900, { x: 1, y: 0 }, { dash: 0.1, speed: 680 }),
        2,
      );
    expect(shot).toBe(true);
    expect(Math.hypot(ball.vx, ball.vy)).toBeCloseTo(PLAZA_KICK.speed, 6);
    // It lay 15 degrees off your way: a quarter of that is left.
    expect(wayOf(ball)).toBeGreaterThan(0);
    expect(wayOf(ball)).toBeLessThan(5);
  });
});

describe("a player whose app knows only the first rules", () => {
  it("kicks as the 1.0 and 1.1 apps predict they do", () => {
    for (const dash of [0, 0.1])
      for (const y of [885, 900, 915]) {
        const body = bodyAt(2245, y, { x: 1, y: 0 }, { dash });
        const app = { ...ballAt(2280, 900), vx: -30 },
          ours = { ...app };
        // (A step of no time: the touch alone.)
        shippedStep(app, [{ key: 1, body: body as any }], 0, {});
        touchBall(ours, body, 1);
        expect(ours.vx).toBeCloseTo(app.vx, 9);
        expect(ours.vy).toBeCloseTo(app.vy, 9);
        expect(ours.x).toBeCloseTo(app.x, 9);
      }
  });
});
