import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import {
  PITCH_ROSTER,
  type GameBot,
  type PitchGame,
} from "../../apps/server/src/plaza-pitch";
import {
  PITCH_BENCH,
  WalkLog,
  pitchMatch,
  stepPitch,
} from "../../packages/shared/src/plaza-pitch";
import { BALL_CONTACT, PLAZA_KICK } from "../../packages/shared/src/plaza-ball";
import {
  PLAZA_PITCH,
  inPitch,
  plazaBallStart,
  plazaCollide,
  plazaPathGap,
} from "../../packages/shared/src/plaza";

// Who plays Orb Ball (owner, 25 Dec 2026: "giảm bot xuống còn 3 đi, người
// chơi nữa là 4 cho đỡ rối"): sides of two, three bots to fill them, and a
// bot's place for every person who comes.
const P = PLAZA_PITCH,
  CX = (P.x0 + P.x1) / 2,
  T0 = Date.parse("2026-11-02T21:16:00.000Z"),
  TICK = 50;
const person = (name: string) => ({
  name,
  title: null,
  titleColor: null,
  level: null,
  character: "voltkit" as const,
  skin: null,
});

function plaza() {
  const world = new PlazaWorld(() => 0.5);
  let now = T0;
  const join = (key: string, x: number, y: number, rules?: unknown) => {
    world.join(key, `acc-${key}`, person(key), now, rules);
    put(key, x, y);
  };
  const put = (key: string, x: number, y: number) =>
    Object.assign(world.bodyOf(key)!, { x, y });
  const pitch = () =>
    (
      world as unknown as { copies: Map<number, { pitch: PitchGame }> }
    ).copies.get(1)!.pitch;
  const bots = () => pitch().match.bots;
  const run = (seconds: number, each?: () => void) => {
    for (let t = 0; t < seconds * 1000; t += TICK) {
      now += TICK;
      world.step(TICK / 1000, now);
      each?.();
    }
  };
  const playing = (side: 0 | 1) =>
    bots()
      .filter((b) => !b.out && b.side === side)
      .map((b) => b.profile.name);
  return { world, join, put, pitch, bots, run, playing, now: () => now };
}
/** A corner of the pitch, out of the bots' way. */
const CORNER = { x: P.x0 + 30, y: P.y0 + 30 };

describe("who plays Orb Ball", () => {
  it("three bots play on while nobody is on the pitch", () => {
    const p = plaza();
    p.join("ann", P.x0 - 60, 900, 2);
    p.run(20);
    expect(p.bots()).toHaveLength(3);
    expect(p.bots().every((b) => !b.out)).toBe(true);
    // Two against one: one in blue, two in red, each in a shirt that says so.
    expect(p.playing(0)).toHaveLength(1);
    expect(p.playing(1)).toHaveLength(2);
    expect(new Set(p.bots().map((b) => b.profile.kit!.number)).size).toBe(3);
    for (const b of p.bots()) expect(b.profile.kit!.side).toBe(b.side);
    expect(p.world.view("ann")!.state.pitch!.side).toBeNull();
  });

  it("you make four: you and a bot against two", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y);
    p.run(3);
    expect(p.pitch().sideOf("ann")).toBe(0);
    expect(p.playing(0)).toHaveLength(1);
    expect(p.playing(1)).toHaveLength(2);
  });

  it("just crossing the pitch sends nobody off", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y);
    p.run((PITCH_ROSTER.joinMs - 150) / 1000);
    p.put("ann", P.x0 - 200, 900);
    p.run(3);
    expect(p.pitch().sideOf("ann")).toBeNull();
    expect(p.bots().every((b) => !b.out)).toBe(true);
  });

  it("a second person takes a bot's place, and the bot comes back when they go", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y);
    p.run(3);
    p.join("ben", CORNER.x + 60, CORNER.y);
    p.run(12);
    expect(p.pitch().sideOf("ben")).toBe(1);
    expect(p.playing(0)).toHaveLength(1);
    expect(p.playing(1)).toHaveLength(1);
    const off = p.bots().find((b) => b.out)!;
    // It waits at the touchline, off the pitch.
    expect(inPitch(off.body.x, off.body.y, 0)).toBe(false);
    expect(Math.abs(off.body.y - PITCH_BENCH.y)).toBeLessThan(40);
    p.put("ben", P.x0 - 200, 900);
    p.run(PITCH_ROSTER.leaveMs / 1000 + 8);
    expect(p.pitch().sideOf("ben")).toBeNull();
    expect(p.playing(1)).toHaveLength(2);
    expect(p.bots().some((b) => b.out)).toBe(false);
  });

  it("with four people and more the bots all watch, and everyone may play", () => {
    const p = plaza();
    for (let i = 0; i < 6; i++) {
      p.join(`p${i}`, CORNER.x + i * 50, CORNER.y);
      p.run(1.5);
    }
    p.run(15);
    expect(p.bots().every((b) => b.out)).toBe(true);
    const sides = [0, 1, 2, 3, 4, 5].map((i) => p.pitch().sideOf(`p${i}`));
    expect(sides.filter((s) => s === 0)).toHaveLength(3);
    expect(sides.filter((s) => s === 1)).toHaveLength(3);
  });

  it("no bot ever goes off with the ball at its feet, nor changes shirt on the pitch", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y);
    p.join("ben", CORNER.x + 60, CORNER.y);
    p.join("cat", CORNER.x + 120, CORNER.y);
    const keys = ["ann", "ben", "cat"],
      was = new Map<string, { out: boolean; side: number }>();
    let offs = 0,
      changes = 0,
      n = 0;
    // People come and go every 5 s: who is on the pitch, in turn. (Ben alone
    // in red leaves blue two short: the third bot has to change its shirt.)
    const there = ["abc", "b", "ab", "", "c", "bc", "a", "abc"];
    p.run(240, () => {
      if (++n % 100 === 0) {
        const now = there[(n / 100) % there.length];
        keys.forEach((k, i) =>
          now.includes(k[0])
            ? p.put(k, CORNER.x + i * 60, CORNER.y)
            : p.put(k, P.x0 - 200, 900),
        );
      }
      const { ball } = p.pitch().match;
      for (const b of p.bots() as GameBot[]) {
        const before = was.get(b.key);
        if (before && b.out && !before.out) {
          offs++;
          if (ball.lock <= 0)
            expect(
              Math.hypot(b.body.x - ball.x, b.body.y - ball.y),
            ).toBeGreaterThan(BALL_CONTACT + 10);
        }
        if (before && b.side !== before.side) {
          changes++;
          expect(inPitch(b.body.x, b.body.y, 0)).toBe(false);
        }
        was.set(b.key, { out: b.out, side: b.side });
      }
    });
    expect(offs).toBeGreaterThan(3);
    expect(changes).toBeGreaterThan(0);
  });
});

describe("the bots' game", () => {
  it("never locks up: the ball keeps moving about, and both sides score", () => {
    const p = plaza();
    p.join("ann", P.x0 - 200, 900);
    let still = 0,
      longest = 0,
      from = { x: 0, y: 0 };
    p.run(300, () => {
      const { ball } = p.pitch().match;
      if (Math.hypot(ball.x - from.x, ball.y - from.y) > 90) {
        from = { x: ball.x, y: ball.y };
        still = 0;
      }
      longest = Math.max(longest, ++still);
    });
    // (Two of them used to pass it back and forth between them for good.)
    expect((longest * TICK) / 1000).toBeLessThan(8);
    expect(p.pitch().score[0]).toBeGreaterThan(0);
    expect(p.pitch().score[1]).toBeGreaterThan(0);
  });
});

describe("a KICK on the server", () => {
  const ready = (rules?: unknown) => {
    const p = plaza();
    p.join("ann", 2200, 800, rules);
    p.pitch().match.bots = [];
    p.run(0.2);
    Object.assign(p.pitch().match.ball, plazaBallStart(), { x: 2250, y: 800 });
    return p;
  };
  const speed = (p: ReturnType<typeof plaza>) => {
    const { vx, vy } = p.pitch().match.ball;
    return Math.hypot(vx, vy);
  };

  it("sends the ball where it was aimed", () => {
    const p = ready(2);
    p.world.kick("ann", 0, 1);
    p.run(0.05);
    const { vx, vy } = p.pitch().match.ball;
    expect(vy).toBeGreaterThan(PLAZA_KICK.speed * 0.9);
    expect(Math.abs(vx)).toBeLessThan(1);
  });

  it("does nothing out of reach, too soon, aimless, or from an app that doesn't know it", () => {
    let p = ready(2);
    p.pitch().match.ball.x = 2200 + PLAZA_KICK.reach + PLAZA_KICK.slack + 20;
    p.world.kick("ann", 1, 0);
    p.run(0.05);
    expect(speed(p)).toBe(0);

    p = ready(2);
    for (const bad of [
      [0, 0],
      [NaN, NaN],
      ["1", null],
      [undefined, undefined],
    ])
      p.world.kick("ann", bad[0], bad[1]);
    p.run(0.05);
    expect(speed(p)).toBe(0);

    p = ready(2);
    p.world.kick("ann", 1, 0);
    p.run(0.1);
    Object.assign(p.pitch().match.ball, plazaBallStart(), { x: 2250, y: 800 });
    p.world.kick("ann", 1, 0);
    p.run(0.1);
    expect(speed(p)).toBe(0);

    p = ready();
    p.world.kick("ann", 1, 0);
    p.run(0.05);
    expect(speed(p)).toBe(0);
  });
});

describe("a bot waiting beside the pitch", () => {
  it("stands clear of the pitch, the paths and anything solid, and blocks nobody", () => {
    for (const x of [-1, 0, 1].map(
      (k) => PITCH_BENCH.x + k * PITCH_BENCH.gap,
    )) {
      const at = { x, y: PITCH_BENCH.y };
      expect(inPitch(at.x, at.y, 20)).toBe(false);
      expect(plazaPathGap(at.x, at.y).gap).toBeGreaterThan(20);
      expect(plazaCollide({ ...at })).toEqual(at);
    }
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y, 2);
    p.join("bo", CORNER.x + 60, CORNER.y, 2);
    p.run(12);
    const waits = p.bots().find((b) => b.out)!;
    expect(
      Math.hypot(waits.body.x - PITCH_BENCH.x, waits.body.y - PITCH_BENCH.y),
    ).toBeLessThan(10);
    // Straight through where it stands: as far as on open grass.
    p.put("ann", PITCH_BENCH.x - 100, PITCH_BENCH.y);
    p.world.input("ann", 1, 0);
    p.run(0.8);
    const ann = p.world.bodyOf("ann")!;
    expect(ann.x).toBeGreaterThan(PITCH_BENCH.x + 60);
    expect(ann.y).toBeCloseTo(PITCH_BENCH.y, 5);
  });
});

describe("what each app is told of the match", () => {
  it("only a browser that knows the rules gets the match; an older app gets the ball as it always did", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y, 2);
    p.join("old", CORNER.x + 60, CORNER.y);
    p.run(1);
    const now = p.world.view("ann")!.state,
      old = p.world.view("old")!.state;
    expect(now.pitch!.bots).toHaveLength(3);
    expect(now.pitch!.players).toEqual([[old.me, expect.any(Number), 1]]);
    expect(old.pitch).toBeUndefined();
    expect(old.ball).toHaveLength(7);
    for (const n of old.ball!.slice(0, 6))
      expect(Number.isInteger(n)).toBe(true);
  });
});

describe("the path a body walked", () => {
  const step = (x: number) => ({ x, y: 0, z: 0, speed: 240, dash: 0 });
  it("is read at any moment, and moved whole by a correction", () => {
    const log = new WalkLog();
    log.push(0, step(0), { x: 1, y: 0 });
    log.push(10, step(2.4), { x: 1, y: 0 });
    expect(log.at(5)!.x).toBeCloseTo(1.2);
    expect(log.at(99)!.x).toBe(2.4);
    log.shift(10, 0);
    expect(log.at(5)!.x).toBeCloseTo(11.2);
  });
  it("doesn't sweep the pitch when you are put somewhere else", () => {
    const log = new WalkLog(),
      m = { ...pitchMatch(0), ball: { ...plazaBallStart(), x: CX } };
    log.push(0, { ...step(CX - 200), y: m.ball.y }, { x: 1, y: 0 });
    log.push(10, { ...step(CX + 200), y: m.ball.y }, { x: 1, y: 0 });
    stepPitch(m, [
      { id: 1, side: 0, rules: 2, at: (t) => log.at(t)!, kicks: () => [] },
    ]);
    expect(m.last).toBeNull();
    expect(m.ball.vx).toBe(0);
  });
});
