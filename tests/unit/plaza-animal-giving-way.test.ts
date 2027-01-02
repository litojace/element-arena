import { describe, expect, it } from "vitest";
import {
  PLAZA,
  PLAZA_BENCHES,
  PLAZA_FOUNTAIN,
  plazaCollide,
} from "../../packages/shared/src/plaza";
import type { Seen } from "../../apps/client/src/plaza/animals/people";
import { makeAnimalLife } from "../../apps/client/src/plaza/animals/animal-life";
import { standable } from "../../apps/client/src/plaza/plaza-path";

/*
 * The corgi and the cat among people (giving-way.ts): never through anybody,
 * never through the basin, the pond or a prop, never to and fro, and back in
 * time with everybody else's after. Stepped as the scene steps them.
 */
const DT = 1 / 60,
  T0 = 1_800_000_000_000;
/** Half a body's width on the ground (plaza-animals.ts). */
const ROOM = { corgi: PLAZA.radius + 13, cat: PLAZA.radius + 10 };
type Who = keyof typeof ROOM;
const WHO: Who[] = ["corgi", "cat"];
const plaza = () => makeAnimalLife(PLAZA_BENCHES[2]);
const around = (people: readonly Seen[], ball = { x: 2280, y: 900 }) => ({
  people,
  ball,
  night: 0,
  orbs: [],
  few: false,
  calm: false,
});
const gap = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

/** Steps the Plaza; `people` may move them each time. */
function run(
  from: number,
  seconds: number,
  people: (s: number, a: ReturnType<typeof plaza>) => readonly Seen[],
  each: (s: number, a: ReturnType<typeof plaza>, now: number) => void,
  a = plaza(),
  ball?: () => { x: number; y: number },
) {
  for (let i = 0; i < seconds / DT; i++) {
    const now = from + i * DT * 1000;
    a.step(DT, now, around(people(i * DT, a), ball?.()));
    each(i * DT, a, now);
  }
  return a;
}
/** Moments an animal is some seconds into a walk, and where it will be. */
function walks(who: Who, n: number, ahead = 1.8) {
  const found: { at: number; on: { x: number; y: number } }[] = [];
  const a = plaza();
  let since = 0,
    was = { x: 0, y: 0 };
  const track: { x: number; y: number }[] = [];
  run(
    T0,
    n * 60,
    () => [],
    (s, p) => {
      const m = p[who];
      track.push({ x: m.x, y: m.y });
      since = gap(m, was) > 0.4 ? since + DT : 0;
      was = { x: m.x, y: m.y };
      if (since > ahead + 0.6 && since < ahead + 0.6 + DT && found.length < n) {
        const i = Math.round((s - ahead) / DT);
        if (gap(track[i], m) > 90)
          found.push({ at: T0 + i * DT * 1000, on: { x: m.x, y: m.y } });
      }
    },
    a,
  );
  return found;
}
/** Turns of more than a right angle a second and a half apart or less, as a
 *  body makes that can't make up its mind. */
function dither() {
  let was: { x: number; y: number } | null = null,
    way: { x: number; y: number } | null = null,
    back: number[] = [],
    worst = 0;
  return {
    see(s: number, m: { x: number; y: number }) {
      if (was && gap(m, was) > 3) {
        const d = { x: m.x - was.x, y: m.y - was.y };
        if (way && d.x * way.x + d.y * way.y < 0) back.push(s);
        way = d;
        was = { x: m.x, y: m.y };
      }
      was ??= { x: m.x, y: m.y };
      back = back.filter((t) => s - t < 1.5);
      worst = Math.max(worst, back.length);
    },
    get worst() {
      return worst;
    },
  };
}

describe.each(WHO)("the %s among people", (who) => {
  const moments = walks(who, 12);

  it("has walks to try it on", () => {
    expect(moments.length).toBeGreaterThan(5);
  });

  it("curves round somebody who stands on its path, and is back in time", () => {
    for (const { at, on } of moments) {
      const alone = plaza(),
        still = [{ x: on.x, y: on.y, emoteT: 0 }],
        sees = dither();
      let near = Infinity,
        fast = 0,
        was = { ...alone[who] };
      const a = run(
        at,
        9,
        () => still,
        (s, p) => {
          near = Math.min(near, gap(p[who], on));
          if (s > 0) fast = Math.max(fast, gap(p[who], was) / DT);
          was = { ...p[who] };
          sees.see(s, p[who]);
        },
      );
      expect(near, "through them").toBeGreaterThanOrEqual(ROOM[who] - 0.5);
      expect(near, "it goes by them").toBeLessThan(200);
      expect(sees.worst, "to and fro").toBeLessThan(2);
      expect(fast, "a jump").toBeLessThan(300);
      // They go: it is where everybody else has it, soon after.
      run(
        at + 9000,
        40,
        () => [],
        () => {},
        a,
      );
      alone.step(DT, at + 49000, around([]));
      a.step(DT, at + 49000, around([]));
      expect(gap(a[who], alone[who]), "late for good").toBeLessThan(30);
    }
  });

  it("steps aside for somebody who walks right at it", () => {
    for (const { at, on } of moments)
      for (const from of [0, 1.6, 3.1, 4.7]) {
        const p = {
          x: on.x + Math.cos(from) * 420,
          y: on.y + Math.sin(from) * 420,
          emoteT: 0,
        };
        let near = Infinity;
        run(
          at,
          4,
          () => {
            p.x -= Math.cos(from) * PLAZA.speed * DT;
            p.y -= Math.sin(from) * PLAZA.speed * DT;
            // Round the basin and the trees, as anybody.
            plazaCollide(p);
            return [p];
          },
          (_, a) => (near = Math.min(near, gap(a[who], p))),
        );
        expect(near, `from ${from}`).toBeGreaterThan(ROOM[who] - 2);
      }
  });

  it("finds its way through ten people standing about", () => {
    for (const { at, on } of moments) {
      const crowd: Seen[] = [];
      for (let i = 0; crowd.length < 10; i++) {
        const c = {
          x: on.x + Math.cos(i * 2.4) * (20 + i * 17),
          y: on.y + Math.sin(i * 2.4) * (20 + i * 17),
          emoteT: 0,
        };
        if (standable(c.x, c.y)) crowd.push(c);
      }
      const sees = dither();
      let near = Infinity;
      run(
        at,
        14,
        () => crowd,
        (s, a) => {
          if (s > 0.7)
            for (const c of crowd) near = Math.min(near, gap(a[who], c));
          sees.see(s, a[who]);
        },
      );
      expect(near).toBeGreaterThanOrEqual(ROOM[who] - 1);
      expect(sees.worst).toBeLessThan(3);
    }
  });

  it("leaves where it lies for somebody who stops right on it", () => {
    const a = plaza(),
      on: Seen[] = [];
    let near = 0,
      settled = 0,
      stoodS = -1;
    run(
      T0,
      120,
      (s, p) => {
        const m = p[who],
          plan = who === "corgi" ? p.dogPlan : p.catPlan;
        // The first time it is settled somewhere on the ground.
        if (!on.length && plan && !plan.seated && plan.left > 7) {
          on.push({ x: m.x + 4, y: m.y + 3, emoteT: 0 });
          stoodS = s;
        }
        return on;
      },
      (s, p) => {
        if (stoodS >= 0 && s > stoodS + 1 && s < stoodS + 4)
          near = near ? Math.min(near, gap(p[who], on[0])) : gap(p[who], on[0]);
        if (stoodS >= 0 && s < stoodS + 4) settled = gap(p[who], on[0]);
      },
      a,
    );
    expect(near).toBeGreaterThanOrEqual(ROOM[who] - 0.5);
    // The corgi shifts a step; the cat slips off further.
    expect(settled).toBeGreaterThan(ROOM[who] + (who === "cat" ? 20 : 5));
  });

  it("is pinned by nobody, and pushed off open ground by nobody", () => {
    const a = plaza(),
      p = { x: 1400, y: 1100, emoteT: 0 };
    let held = 0,
      most = 0;
    run(
      T0,
      240,
      () => {
        const d = gap(p, a[who]) || 1,
          k = Math.min(1, (PLAZA.speed * DT) / d);
        p.x += (a[who].x - p.x) * k;
        p.y += (a[who].y - p.y) * k;
        plazaCollide(p);
        return [p];
      },
      (_, now) => {
        const m = now[who];
        if (who === "cat" && now.catPlan!.seated) return;
        held = gap(m, p) < ROOM[who] - 12 ? held + DT : 0;
        most = Math.max(most, held);
        const b = plazaCollide({ x: m.x, y: m.y }, 2);
        // (The cat claws at the very foot of its tree.)
        expect(gap(b, m), "inside something").toBeLessThan(12);
      },
      a,
    );
    expect(most, "somebody stays on top of it").toBeLessThan(2.5);
  });

  it("finds another way round people who close its path", () => {
    // Arms linked right across its way, the two ends bent toward it.
    for (const { at, on } of moments) {
      const first = plaza();
      first.step(DT, at, around([]));
      const from = { ...first[who] },
        d = gap(from, on),
        x = (on.x - from.x) / d,
        y = (on.y - from.y) / d,
        wall: Seen[] = [];
      for (let side = -3; side <= 3; side++) {
        const back = Math.abs(side) * 14;
        wall.push({
          x: on.x - x * back - y * side * 48,
          y: on.y - y * back + x * side * 48,
          emoteT: 0,
        });
      }
      let near = Infinity;
      const sees = dither();
      const a = run(
        at,
        30,
        () => wall,
        (s, p) => {
          sees.see(s, p[who]);
          if (s > 0.7)
            for (const w of wall) near = Math.min(near, gap(w, p[who]));
        },
      );
      expect(near, "through them").toBeGreaterThanOrEqual(ROOM[who] - 1);
      expect(sees.worst, "to and fro").toBeLessThan(3);
      expect(a.late(who), "still held up").toBeLessThan(6);
    }
  });

  it("waits where there is no room, and goes on once there is", () => {
    // Shoulder to shoulder right round it: nowhere to go.
    const { at } = moments[0],
      a = plaza();
    a.step(DT, at, around([]));
    const me = { ...a[who] },
      ring = Array.from({ length: 12 }, (_, i) => ({
        x: me.x + Math.cos((i * Math.PI) / 6) * 62,
        y: me.y + Math.sin((i * Math.PI) / 6) * 62,
        emoteT: 0,
      }));
    let near = Infinity,
      moved = 0;
    run(
      at,
      6,
      () => ring,
      (_, p) => {
        for (const r of ring) near = Math.min(near, gap(r, p[who]));
        moved = Math.max(moved, gap(me, p[who]));
      },
      a,
    );
    expect(near).toBeGreaterThanOrEqual(ROOM[who] - 0.5);
    expect(moved, "out of the ring").toBeLessThan(62);
    expect(a.late(who)).toBeGreaterThan(2);
    run(
      at + 6000,
      45,
      () => [],
      () => {},
      a,
    );
    expect(a.late(who)).toBeLessThan(0.05);
  });
});

it("the two go round each other", () => {
  let near = Infinity;
  run(
    T0,
    1500,
    () => [],
    (_, a) => {
      if (!a.catPlan!.seated) near = Math.min(near, gap(a.corgi, a.cat));
    },
  );
  expect(near).toBeGreaterThan(22);
});

describe("the fountain's basin", () => {
  const F = PLAZA_FOUNTAIN;
  /** 1 on the outline of the basin, rim to foot; less is in it. */
  const fromMiddle = (p: { x: number; y: number }) =>
    Math.hypot(
      (p.x - F.x) / F.rx,
      (p.y - F.y - F.wall / 2) / (F.ry + F.wall / 2),
    );

  // A slim body's half width let it stand inside the rim: about one walk past
  // somebody at the fountain in five went through it.
  it.each([PLAZA.radius, 11, 9])(
    "is no ground for a body half %d wide",
    (r) => {
      let least = Infinity;
      for (let x = F.x - F.rx; x <= F.x + F.rx; x += 2)
        for (let y = F.y - F.ry; y <= F.y + F.wall + F.ry; y += 2)
          if (standable(x, y, r)) least = Math.min(least, fromMiddle({ x, y }));
      expect(least).toBeGreaterThan(1);
    },
  );

  it("stays clear of the corgi on its way past somebody at the rim", () => {
    for (let k = 0; k < 40; k++) {
      const a = plaza(),
        angle = k * 1.7,
        at = {
          x: F.x + Math.cos(angle) * 150,
          y: F.y + F.wall / 2 + Math.sin(angle) * 114,
          emoteT: 0,
        };
      a.send(F.x - F.rx - 40, F.y + 10, F.x + F.rx + 40, F.y + 10);
      let least = Infinity;
      run(
        T0,
        8,
        () => [at],
        (_, p) => (least = Math.min(least, fromMiddle(p.corgi))),
        a,
      );
      expect(least, `somebody at angle ${angle}`).toBeGreaterThan(1);
      expect(a.corgi.x, "it gets by").toBeGreaterThan(F.x);
    }
  });
});
