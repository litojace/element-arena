import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import type { PitchGame } from "../../apps/server/src/plaza-pitch";
import { PlazaBallView } from "../../apps/client/src/plaza/plaza-ball-view";
import { OrbBall } from "../../apps/client/src/plaza/orb-ball";
import { PLAZA_BALL_RULES } from "../../packages/shared/src/plaza-ball";
import {
  PLAZA_PITCH,
  plazaBallStart,
  plazaBody,
  type PlazaState,
} from "../../packages/shared/src/plaza";

// What the browser makes of the match (plaza-ball-view.ts, orb-ball.ts): the
// bots by the same brain as the server's, the button, and the goals.
const TICK = 50,
  person = (name: string) => ({
    name,
    title: null,
    titleColor: null,
    level: null,
    character: "voltkit" as const,
    skin: null,
  });

function plaza(seed = 11) {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    world = new PlazaWorld(random);
  let now = Date.parse("2026-11-02T21:16:00.000Z");
  return {
    world,
    join(key: string, x: number, y: number, rules?: unknown) {
      world.join(key, `acc-${key}`, person(key), now, rules);
      Object.assign(world.bodyOf(key)!, { x, y });
    },
    tick() {
      now += TICK;
      world.step(TICK / 1000, now);
    },
    state: (key: string): PlazaState => structuredClone(world.view(key)!.state),
    match: () =>
      (
        world as unknown as { copies: Map<number, { pitch: PitchGame }> }
      ).copies.get(1)!.pitch.match,
  };
}
const nowhere = () => undefined;
/** Beside the pitch: near enough to see the game, no part of it. */
const ASIDE = { x: PLAZA_PITCH.x0 - 120, y: PLAZA_PITCH.y0 + 40 };

describe("the bots, run on by the browser", () => {
  it("think as the server's do: 400 ms ahead of the news, they are where the server has them", () => {
    const offs: number[] = [],
      // Several matches: each has its own dice, and one says little.
      matches = [11, 12, 13, 14, 15].map((seed) => plaza(seed));
    for (const p of matches) p.join("ann", ASIDE.x, ASIDE.y, PLAZA_BALL_RULES);
    for (let round = 0; round < 1000; round++) {
      const p = matches[round % matches.length];
      for (let i = 0; i < 7; i++) p.tick();
      const s = p.state("ann"),
        view = new PlazaBallView();
      view.news(s, 0, 400, nowhere);
      for (let i = 0; i < 8; i++) p.tick();
      const m = p.match(),
        at = view.drawn(0);
      // (Back at the centre after a goal, a step apart, is no thinking.)
      if (m.ball.lock > 0) continue;
      let off = Math.hypot(at.x - m.ball.x, at.y - m.ball.y);
      for (const b of view.bots(0)) {
        const real = m.bots.find((o) => o.id === b.id)!.body;
        off = Math.max(off, Math.hypot(b.x - real.x, b.y - real.y));
      }
      offs.push(off);
    }
    offs.sort((a, b) => a - b);
    expect(offs.length).toBeGreaterThan(750);
    // To the hundredth of a pixel the news is sent in. (Three or four times in
    // a hundred that rounding falls on the edge of a decision and a bot steps
    // the other way until the next news, 100 ms on: it glides back, below.)
    expect(offs[Math.floor(offs.length * 0.95)]).toBeLessThan(0.1);
  });

  it("never jump on your screen when news is lost or late", () => {
    const p = plaza();
    p.join("ann", ASIDE.x, ASIDE.y, PLAZA_BALL_RULES);
    const view = new PlazaBallView(),
      FRAME = 10,
      me = plazaBody(ASIDE.x, ASIDE.y),
      mail: { at: number; s: PlazaState; t: number }[] = [];
    let before = new Map<number, { x: number; y: number }>(),
      worst = 0;
    for (let t = 0, n = 0; t < 60_000; t += FRAME) {
      if (t % TICK === 0) p.tick();
      if (t % 100 === 0 && ++n % 10 !== 0)
        // One in ten never comes, one in fifteen comes 300 ms late.
        mail.push({ at: t + 80 + (n % 15 ? 0 : 300), s: p.state("ann"), t });
      while (mail.length && mail[0].at <= t) {
        const { s, t: from } = mail.shift()!;
        view.news(s, from, t, nowhere);
      }
      if (!view.started) continue;
      view.walked(t, me, { x: 0, y: 0 });
      view.frame(FRAME / 1000);
      const now = new Map(view.bots(0).map((b) => [b.id, b]));
      for (const [id, b] of now) {
        const w = before.get(id);
        if (w) worst = Math.max(worst, Math.hypot(b.x - w.x, b.y - w.y));
      }
      before = now;
    }
    // A walk is 2.4 px a frame here; a correction glides on top of it.
    expect(worst).toBeLessThan(8);
  });
});

describe("an old and a new app on one pitch", () => {
  /** Both on the pitch with the ball in front of `who`. */
  const ready = () => {
    const p = plaza();
    p.join("new", 2200, 800, PLAZA_BALL_RULES);
    p.join("old", 2200, 1000);
    for (let i = 0; i < 4; i++) p.tick();
    const near = (key: string) => {
      const b = p.world.bodyOf(key)!,
        m = p.match();
      m.bots.forEach((bot, i) => {
        Object.assign(bot.body, { x: 2500, y: 700 + i * 60 });
      });
      Object.assign(m.ball, plazaBallStart(), { x: b.x + 45, y: b.y });
    };
    return { p, near };
  };
  it("the new one's KICK rolls the ball on the old one's screen", () => {
    const { p, near } = ready();
    near("new");
    const from = p.state("old").ball!;
    p.world.kick("new", 1, 0);
    for (let i = 0; i < 4; i++) p.tick();
    const to = p.state("old").ball!;
    expect(to[0] - from[0]).toBeGreaterThan(60);
  });
  it("the old one's dash shoots, and the new one sees the ball where it is", () => {
    const { p, near } = ready();
    near("old");
    const start = p.match().ball.x;
    p.world.dash("old", 1, 0);
    for (let i = 0; i < 3; i++) p.tick();
    expect(p.match().ball.x - start).toBeGreaterThan(40);
    const view = new PlazaBallView();
    view.news(p.state("new"), 0, 200, nowhere);
    for (let i = 0; i < 4; i++) p.tick();
    const { x, y } = p.match().ball,
      at = view.drawn(0);
    expect(Math.hypot(at.x - x, at.y - y)).toBeLessThan(3);
  });
});

describe("a press of the button as the ball comes by", () => {
  /** You run right; the ball is `dx` ahead of you, KICK shown for `ms`. */
  const press = (dx: number, ms: number) => {
    const p = plaza();
    p.join("ann", 2200, 900, PLAZA_BALL_RULES);
    p.tick();
    p.match().bots.forEach((b) => {
      Object.assign(b.body, { x: 2500, y: 1190 });
    });
    Object.assign(p.match().ball, plazaBallStart(), { x: 2200 + dx, y: 900 });
    const body = { ...plazaBody(2200, 900), vx: 240, speed: 240 },
      steps = { core: 1000, now: 1000 },
      ball = { x: 2200 + dx, y: 900, z: 0, r: 12, spin: 0 },
      orb = new OrbBall({
        ball,
        body,
        steps,
        place: nowhere,
        shoot: () => 1,
        hear: () => {},
      });
    orb.news(p.state("ann"), 0);
    expect(orb.canKick).toBe(true);
    steps.now += ms;
    return orb.askKick();
  };
  it("is the dash it was meant for when the ball has only just rolled in behind you", () => {
    expect(press(-60, 60)).toBe(false);
  });
  it("is a shot when the ball is ahead, or has been at your feet a moment", () => {
    expect(press(60, 60)).toBe(true);
    expect(press(-60, 300)).toBe(true);
  });
});

describe("goals this visit", () => {
  it("are shown for you and your friend, and gone when the pitch is out of sight", () => {
    const p = plaza();
    p.join("ann", 2200, 800, PLAZA_BALL_RULES);
    p.join("ben", 2200, 1000, PLAZA_BALL_RULES);
    p.tick();
    const view = new PlazaBallView(),
      s = p.state("ann"),
      [ben] = s.pitch!.players[0];
    s.pitch!.goals = 2;
    s.pitch!.players[0][3] = 3;
    view.news(s, 0, 0, nowhere);
    expect(view.goals.get(s.me)).toBe(2);
    expect(view.goals.get(ben)).toBe(3);
    view.news({ ...s, pitch: undefined }, 100, 100, nowhere);
    expect(view.goals.get(s.me) ?? 0).toBe(0);
  });
});

describe("a server not yet replaced", () => {
  it("benches a bot and counts no goals: the bot stays out of the game", () => {
    const p = plaza();
    p.join("ann", 2200, 800, PLAZA_BALL_RULES);
    p.tick();
    const view = new PlazaBallView(),
      s = p.state("ann"),
      { goals: _goals, ...pitch } = s.pitch!,
      // As it was sent on 25 Dec 2026: no keeper, no goals.
      bots = pitch.bots.map((b, i) => [
        ...b.slice(0, 2),
        i ? 0 : 1,
        ...b.slice(3, 8),
      ]);
    view.news(
      { ...s, pitch: { ...pitch, bots } } as unknown as PlazaState,
      0,
      0,
      nowhere,
    );
    expect(view.bots(0)).toHaveLength(3);
    expect(view.goals.get(s.me)).toBe(0);
    view.frame(0.1);
    expect(Number.isFinite(view.drawn(0).x)).toBe(true);
  });
});
