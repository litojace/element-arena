import { describe, expect, it } from "vitest";
import { PlazaWorld } from "../../apps/server/src/plaza";
import {
  pitchVisitor,
  type PitchGame,
} from "../../apps/server/src/plaza-pitch";
import { PITCH_BOTS } from "../../packages/shared/src/plaza-cast";
import {
  PITCH_YOURS,
  WalkLog,
  ballPerson,
  pitchMatch,
  stepPitch,
} from "../../packages/shared/src/plaza-pitch";
import { PLAZA_KICK } from "../../packages/shared/src/plaza-ball";
import { PLAZA_PITCH, plazaBallStart } from "../../packages/shared/src/plaza";
import {
  botsAlone,
  newMatch,
  seededDice,
} from "../../scripts/perf/plaza-bots-alone";

// Orb Ball: four bots, two a side for good, and people on neither (owner,
// 25 Dec 2026: "đội đá banh bot 4 người trở lại cho cân, người chơi đi vào
// tham gia thì chỉ là trung lập thôi đá vô khung thành nào cũng được").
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

function plaza(random = () => 0.5) {
  const world = new PlazaWorld(random);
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
  return { world, join, put, pitch, bots, run };
}
/** A corner of the pitch, out of the bots' way. */
const CORNER = { x: P.x0 + 30, y: P.y0 + 30 };

describe("who plays Orb Ball", () => {
  it("four bots, two a side with one in goal, whoever comes and goes", () => {
    const p = plaza(),
      sides = () =>
        p.bots().map((b) => [b.profile.name, b.side, b.keeper, b.profile.kit]);
    p.join("ann", P.x0 - 200, 900, 2);
    const first = sides();
    expect(first).toHaveLength(4);
    for (const side of [0, 1])
      expect(
        p
          .bots()
          .filter((b) => b.side === side)
          .map((b) => b.keeper)
          .sort(),
      ).toEqual([false, true]);
    for (const b of p.bots()) expect(b.profile.kit!.side).toBe(b.side);
    expect(new Set(PITCH_BOTS.map((b) => b.name)).size).toBe(4);
    for (let i = 0; i < 6; i++) {
      p.join(`p${i}`, CORNER.x + i * 50, CORNER.y, 2);
      p.run(2);
      expect(sides()).toEqual(first);
    }
  });

  it("a person is on no side, and plays from the first step", () => {
    const p = plaza();
    p.join("ann", 2200, 700, 2);
    p.run(0.1);
    Object.assign(p.pitch().match.ball, plazaBallStart(), { x: 2230, y: 700 });
    p.world.kick("ann", 0, 1);
    p.run(0.05);
    expect(p.pitch().match.ball.vy).toBeGreaterThan(PLAZA_KICK.speed * 0.9);
    expect(p.world.view("ann")!.state.pitch!.side).toBeNull();
  });
});

describe("a person's goal", () => {
  /** Ann shoots from just before that goal, with no bot on the pitch. */
  const shot = (p: ReturnType<typeof plaza>, right: boolean) => {
    const x = right ? P.x1 - 120 : P.x0 + 120;
    p.put("ann", x, 900);
    p.run(0.6);
    Object.assign(p.pitch().match.ball, plazaBallStart(), { x, y: 900 });
    p.world.kick("ann", right ? 1 : -1, 0);
    p.run(4);
  };
  it("counts at either end, for the side that didn't let it in, and for them", () => {
    const p = plaza();
    p.join("ann", 2200, 800, 2);
    p.join("ben", P.x0 - 40, 700, 2);
    p.pitch().match.bots = [];
    shot(p, true);
    expect(p.pitch().score).toEqual([1, 0]);
    shot(p, false);
    expect(p.pitch().score).toEqual([1, 1]);
    // Ann's own count, on her screen and on her friend's.
    const ann = p.world.view("ann")!.state,
      ben = p.world.view("ben")!.state;
    expect(ann.pitch!.goals).toBe(2);
    expect(ann.pitch!.players).toEqual([[ben.me, -1, 2, 0]]);
    expect(ben.pitch!.goals).toBe(0);
    expect(ben.pitch!.players).toEqual([[ann.me, -1, 2, 2]]);
  });
});

describe("the bots around a person", () => {
  /** Ann walks with the ball at her feet toward a goal for a second. */
  const withBall = (way: 1 | -1) => {
    const p = plaza();
    p.join("ann", CX - way * 60, 900, 2);
    p.run(0.1);
    const { match } = p.pitch();
    p.world.input("ann", way, 0);
    const seen: { mine: boolean; near: number[] }[] = [];
    p.run(1.2, () => {
      const ann = p.world.bodyOf("ann")!;
      // Kept at her feet: this asks what the bots do, not how she dribbles.
      if (match.ball.lock <= 0)
        Object.assign(match.ball, { x: ann.x + way * 34, y: ann.y });
      match.last = p.world.view("ann")!.state.me;
      seen.push({
        mine: true,
        near: match.bots
          .filter(
            (b) =>
              Math.hypot(b.body.x - match.ball.x, b.body.y - match.ball.y) <
              PITCH_YOURS.keep - 40,
          )
          .map((b) => match.bots.indexOf(b)),
      });
    });
    return { p, match, seen };
  };
  it.each([
    [1, 1],
    [-1, 0],
  ] as const)(
    "running %i, only the field bot of side %i comes at her",
    (way, side) => {
      const { match, seen } = withBall(way);
      const last = seen.slice(-6).flatMap((s) => s.near);
      for (const i of last) expect(match.bots[i].side).toBe(side);
      const field = (s: number) =>
          match.bots.find((b) => b.side === s && !b.keeper)!.body,
        far = (b: { x: number; y: number }) =>
          Math.hypot(b.x - match.ball.x, b.y - match.ball.y);
      expect(far(field(side))).toBeLessThan(far(field(side === 1 ? 0 : 1)));
      expect(far(field(side === 1 ? 0 : 1))).toBeGreaterThan(120);
    },
  );

  it("the ball is with the person who touched it, not with one who stands far off", () => {
    const at = (x: number) => () => ({
        x,
        y: 900,
        z: 0,
        speed: 0,
        dash: 0,
        stick: { x: 0, y: 0 },
      }),
      m = { ...pitchMatch(0), ball: { ...plazaBallStart(), x: CX, y: 900 } },
      who = (id: number, x: number) => ({
        id,
        rules: 2 as const,
        at: at(x),
        kicks: () => [],
      });
    const near = who(1, CX - 60),
      far = who(2, CX + PITCH_YOURS.loose + 20);
    expect(ballPerson(m, [far])).toBeNull();
    expect(ballPerson(m, [far, near])!.x).toBe(CX - 60);
    m.last = 2;
    expect(ballPerson(m, [far, near])!.x).toBe(CX - 60);
    m.last = 3;
    expect(ballPerson(m, [who(3, CX + 100), near])!.x).toBe(CX + 100);
  });
});

describe("the bots' game", () => {
  it.each([
    ["nobody on the pitch", P.x0 - 200, 900, true],
    // Two of them shot it into each other for 8 minutes, a person looking on.
    ["a person standing in the middle", CX, 760, false],
    ["a person standing by a goal", P.x0 + 80, 1000, false],
  ])(
    "never locks up with %s",
    (_, x, y, bothScore) => {
      const p = plaza(seededDice(1));
      p.join("ann", x, y, 2);
      let still = 0,
        longest = 0,
        from = { x: 0, y: 0 };
      p.run(900, () => {
        const { ball } = p.pitch().match;
        if (Math.hypot(ball.x - from.x, ball.y - from.y) > 90) {
          from = { x: ball.x, y: ball.y };
          still = 0;
        }
        longest = Math.max(longest, ++still);
      });
      expect((longest * TICK) / 1000).toBeLessThan(10);
      const { score } = p.pitch();
      expect(score[0] + score[1]).toBeGreaterThan(0);
      if (bothScore) expect(Math.min(...score)).toBeGreaterThan(0);
    },
    60_000,
  );
});

describe("two even sides", () => {
  /** The pitch turned half round: every place, and the two sides with it. */
  const turned = (b: { x: number; y: number }) => ({
    x: P.x0 + P.x1 - b.x,
    y: P.y0 + P.y1 - b.y,
  });
  /** Somebody who stands there all along. */
  const standing = (at: { x: number; y: number }, now: () => number) => {
    const pitch = pitchVisitor(2),
      still = { x: 0, y: 0 },
      stand = () =>
        pitch.log.push(now(), { ...at, z: 0, speed: 0, dash: 0 }, still);
    stand();
    return { player: { key: "ann", id: 99, pitch }, stand };
  };

  // The dice of two matches are the same: what differs is only who is blue.
  // Listed first, blue took every ball two bots reached at once, and won 57%
  // of the goals (25 Dec 2026): a match and the same one turned half round
  // went their own ways within a second.
  it.each([
    ["the bots alone", null],
    ["a person looking on", { x: CX + 90, y: P.y0 + 60 }],
  ])("play the same match turned half round: %s", (_, person) => {
    for (let seed = 1; seed <= 12; seed++) {
      const dice = seededDice(seed),
        a = newMatch(seededDice(seed)),
        b = newMatch(seededDice(seed)),
        off = (by: number) => (dice() - 0.5) * by;
      a.match.ball.x += off(200);
      a.match.ball.y += off(300);
      for (const { body } of a.match.bots) {
        body.x += off(60);
        body.y += off(200);
      }
      Object.assign(b.match.ball, turned(a.match.ball));
      // Blue's two stand where red's stood, and the other way round.
      b.match.bots.forEach(({ body }, i) =>
        Object.assign(body, turned(a.match.bots[(i + 2) % 4].body)),
      );
      let now = 0;
      const people = person
        ? [person, turned(person)].map((at) => standing(at, () => now))
        : [];
      while (now < 20_000) {
        now += TICK;
        for (const p of people) p.stand();
        a.step(now, people[0] ? [people[0].player] : []);
        b.step(now, people[1] ? [people[1].player] : []);
        const as = turned(b.match.ball),
          { x, y } = a.match.ball;
        expect(
          Math.hypot(as.x - x, as.y - y),
          `start ${seed}, ${now / 1000} s in`,
        ).toBeLessThan(1);
      }
      expect([...b.score].reverse()).toEqual([...a.score]);
    }
  });

  it("no two matches alike, but the same dice give the same one", () => {
    const place = (seed: number) => {
      const game = newMatch(seededDice(seed));
      for (let t = TICK; t <= 120_000; t += TICK) game.step(t, []);
      return `${game.match.ball.x} ${game.match.ball.y}`;
    };
    expect(place(1)).toBe(place(1));
    expect(new Set([1, 2, 3, 4, 5, 6].map(place)).size).toBe(6);
  });

  // Always counted up, every miss turned on from the last the same way round:
  // one side won 59% with a person standing at the pitch's edge.
  it("counts the shots down in some matches, up in others", () => {
    const ways = [1, 2, 3, 4, 5, 6].map((seed) => {
      const game = newMatch(seededDice(seed)),
        from = game.match.shots;
      for (let t = TICK; game.match.shots === from; t += TICK) game.step(t, []);
      return Math.sign(game.match.shots - from);
    });
    expect(new Set(ways)).toEqual(new Set([1, -1]));
  });

  it("the bots alone score about once in 40 to 70 seconds, at both ends", () => {
    const { every, blue } = botsAlone(16);
    expect(every).toBeGreaterThan(35);
    expect(every).toBeLessThan(80);
    expect(blue).toBeGreaterThan(0.4);
    expect(blue).toBeLessThan(0.6);
  }, 60_000);

  it("and don't stop scoring for somebody who only stands by the pitch", () => {
    // About 80 s; once in nine minutes while the bots stood off for them.
    expect(botsAlone(10, { x: 2280, y: 670 }).every).toBeLessThan(130);
  }, 60_000);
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

describe("what each app is told of the match", () => {
  it("only a browser that knows the rules gets the match; an older app gets the ball as it always did", () => {
    const p = plaza();
    p.join("ann", CORNER.x, CORNER.y, 2);
    p.join("old", CORNER.x + 60, CORNER.y);
    p.run(1);
    const now = p.world.view("ann")!.state,
      old = p.world.view("old")!.state;
    expect(now.pitch!.bots).toHaveLength(4);
    expect(now.pitch!.players).toEqual([[old.me, -1, 1, 0]]);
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
    stepPitch(m, [{ id: 1, rules: 2, at: (t) => log.at(t)!, kicks: () => [] }]);
    expect(m.last).toBeNull();
    expect(m.ball.vx).toBe(0);
  });
});
