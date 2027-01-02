import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Person } from "../../apps/client/src/plaza/animals/mind";
import { LINE_ZONE } from "../../apps/client/src/plaza/wildlife/pond-edge";
import { bodyOf, hides } from "../../apps/client/src/plaza/wildlife/round-them";
import { makeWildlife } from "../../apps/client/src/plaza/wildlife/wildlife";
import {
  inSquare,
  PLAZA_BUSHES,
  PLAZA_DOCK,
  PLAZA_FISHING,
  PLAZA_FOUNTAIN,
  PLAZA_POND,
  PLAZA_SQUARE,
  segmentDistance,
} from "../../packages/shared/src/plaza";

/*
 * The Plaza's small animals mind the people round them (owner, 1 Jan: "tất
 * cả con vật trong plaza đều thông minh biết né người khi di chuyển và tương
 * tác đúng ko?").
 */
const DT = 1 / 60,
  P = PLAZA_POND;
type Spot = { x: number; y: number };
const gap = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);

/** Somebody who stands there, as the scene's watcher has them. */
const person = (x: number, y: number): Person => ({
  x,
  y,
  vx: 0,
  vy: 0,
  sp: 0,
  still: 0,
  emoteT: 0,
});
/** Moved there this frame. */
function walkTo(p: Person, x: number, y: number) {
  const d = Math.hypot(x - p.x, y - p.y);
  p.vx = (x - p.x) / DT;
  p.vy = (y - p.y) / DT;
  p.sp = d / DT;
  p.still = d ? 0 : p.still + DT;
  p.x = x;
  p.y = y;
}
type Life = ReturnType<typeof makeWildlife>;
function run(
  life: Life,
  seconds: number,
  people: Person[],
  each: (s: number) => void = () => {},
  move: (s: number) => void = () => {
    for (const p of people) walkTo(p, p.x, p.y);
  },
  beasts: Spot[] = [],
) {
  for (let i = 0; i < seconds / DT; i++) {
    move(i * DT);
    life.step(DT, { people, beasts, time: i * DT });
    each(i * DT);
  }
}
const plaza = () => makeWildlife(PLAZA_BUSHES);
/** At the water's edge, this far round it (radians; 0 is east, a quarter
 *  turn on is the near side), a step from the water. */
const bank = (a: number) =>
  person(P.x + Math.cos(a) * (P.rx + 24), P.y + Math.sin(a) * (P.ry + 24));
const BANKS = [-2.4, -1.57, -0.8, 0, 0.8, 1.57, 2.3];

// The same dice every time.
beforeEach(() => {
  let seed = 7;
  vi.spyOn(Math, "random").mockImplementation(() => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  });
});
afterEach(() => vi.restoreAllMocks());

/** Nothing jumps: the most px one of them goes in a frame. */
function jumps(of: readonly Spot[]) {
  let was = of.map((b) => ({ x: b.x, y: b.y })),
    most = 0;
  return {
    look() {
      of.forEach((b, i) => (most = Math.max(most, gap(b, was[i]))));
      was = of.map((b) => ({ x: b.x, y: b.y }));
    },
    get speed() {
      return most / DT;
    },
  };
}

describe("the ducks", () => {
  const offLine = (d: Spot) => {
      const { ax, ay, bx, by } = LINE_ZONE;
      return segmentDistance(d.x, d.y - 14, { x: ax, y: ay }, { x: bx, y: by });
    },
    apart = (life: Life) => {
      const [a, b] = life.ducks;
      return Math.hypot(a.x - b.x, (a.y - b.y) * 1.6);
    };
  /** What holds whatever they do. */
  function rules(life: Life) {
    for (const d of life.ducks) {
      expect(offLine(d), "on the line").toBeGreaterThan(60);
      expect(
        ((d.x - P.x) / (P.rx - 20)) ** 2 + ((d.y - P.y) / (P.ry - 20)) ** 2,
        "out of the water",
      ).toBeLessThan(1);
    }
    expect(apart(life), "over each other").toBeGreaterThan(66);
  }

  it("swim their round when nobody is there", () => {
    const life = plaza(),
      j = jumps(life.ducks);
    run(life, 2, []);
    j.look();
    run(life, 90, [], () => {
      rules(life);
      expect(life.ducks.some((d) => d.looks)).toBe(false);
    });
  });

  it.each(BANKS)("glide over to somebody at the edge (%f)", (a) => {
    const life = plaza(),
      who = bank(a);
    run(life, 5, []);
    const before = Math.min(...life.ducks.map((d) => gap(d, who))),
      j = jumps(life.ducks);
    run(life, 14, [who], () => {
      rules(life);
      j.look();
    });
    const near = Math.min(...life.ducks.map((d) => gap(d, who)));
    // (On the dock's side they come as far as the line lets them.)
    expect(near).toBeLessThan(Math.cos(a) < -0.5 ? before + 1 : 95);
    expect(life.ducks.every((d) => d.looks || d.dab > 0)).toBe(true);
    for (const d of life.ducks)
      expect(hides(who, d, 20), "behind them").toBe(false);
    expect(j.speed, "glide").toBeLessThan(60);
    // They walk on: both are back on their round, and no jump on the way.
    run(
      life,
      30,
      [who],
      () => {
        rules(life);
        j.look();
      },
      (s) => walkTo(who, who.x + 240 * DT, who.y + (s ? 0 : 1)),
    );
    expect(life.ducks.every((d) => !d.stray.x && !d.stray.y)).toBe(true);
    expect(j.speed, "back").toBeLessThan(60);
  });

  it("leave an angler on the dock alone", () => {
    const life = plaza(),
      { x, y } = PLAZA_DOCK.stand;
    run(life, 30, [person(x, y)], () => rules(life));
    expect(life.ducks.every((d) => !d.stray.x)).toBe(true);
  });

  it("swim off from a splash", () => {
    const life = plaza();
    run(life, 3, []);
    const [d] = life.ducks,
      at = { x: d.x - 30, y: d.y };
    life.splash(at, 1);
    run(life, 1.6, [], () => rules(life));
    expect(gap(d, at)).toBeGreaterThan(70);
    run(life, 20, [], () => rules(life));
    expect(d.stray.x).toBe(0);
  });
});

describe("the koi", () => {
  const offLine = (f: Spot) =>
    segmentDistance(
      f.x,
      f.y,
      { x: LINE_ZONE.ax, y: LINE_ZONE.ay },
      { x: LINE_ZONE.bx, y: LINE_ZONE.by },
    );
  it.each(BANKS)("gather below somebody at the edge (%f)", (a) => {
    const life = plaza(),
      who = bank(a),
      j = jumps(life.koi);
    run(life, 3, []);
    j.look();
    run(life, 9, [who]);
    // (As near as they can be seen, out of the anglers' water.)
    expect(Math.min(...life.koi.map((f) => gap(f, who)))).toBeLessThan(135);
    const came = life.koi.filter((f) => gap(f, who) < 200);
    expect(came.length).toBeGreaterThan(1);
    for (const f of came) {
      expect(offLine(f), "in the anglers' water").toBeGreaterThan(70);
    }
    // (Where there is no room for all three, one goes on with its round.)
    expect(came.filter((f) => !hides(who, f, 4)).length).toBeGreaterThan(1);
    // They don't lie on each other.
    const [x, y, z] = life.koi;
    expect(Math.min(gap(x, y), gap(y, z), gap(x, z))).toBeGreaterThan(24);
  });
  it("turn without a flick, and never jump aside", () => {
    const life = plaza(),
      who = bank(0.3);
    run(life, 2, []);
    const was = life.koi.map((f) => f.ang),
      j = jumps(life.koi);
    j.look();
    run(
      life,
      40,
      [who],
      () => {
        life.koi.forEach((f, i) => {
          const turn = Math.abs(
            Math.atan2(Math.sin(f.ang - was[i]), Math.cos(f.ang - was[i])),
          );
          expect(turn / DT).toBeLessThan(5.1);
          was[i] = f.ang;
        });
        j.look();
      },
      (s) => walkTo(who, who.x + (s > 20 ? 1 : 0), who.y),
    );
    // (The round's own speed is up to 90.)
    expect(j.speed).toBeLessThan(160);
  });
  it("dart from a splash", () => {
    const life = plaza();
    run(life, 3, []);
    const [f] = life.koi,
      at = { x: f.x + 20, y: f.y };
    f.jump = 0;
    life.splash(at, 1);
    run(life, 0.6, []);
    expect(gap(f, at)).toBeGreaterThan(60);
  });
});

describe("the birds on the square", () => {
  const F = PLAZA_FOUNTAIN,
    onFeet = (life: Life) => life.pigeons.filter((b) => !(b.fly > 0)),
    /** In the middle of the paving, clear of the fountain. */
    middle = () =>
      person(PLAZA_SQUARE.x + PLAZA_SQUARE.rx * 0.62, PLAZA_SQUARE.y + 40);

  it("stay on the ground round somebody who stands still, never on them", () => {
    const life = plaza(),
      who = middle();
    run(life, 6, [who]);
    let took = 0,
      near = Infinity;
    const up = life.pigeons.map(() => false);
    run(life, 150, [who], () => {
      life.pigeons.forEach((b, i) => {
        const flies = b.fly > 0;
        if (flies && !up[i]) took++;
        up[i] = flies;
        if (!b.z) near = Math.min(near, gap(b, who));
        if (!flies) expect(inSquare(b.x, b.y, 1)).toBe(true);
      });
    });
    expect(near, "walks round them").toBeGreaterThan(30);
    expect(took, "flies up from somebody who only stands").toBe(0);
    // And somebody came to look for crumbs.
    expect(near).toBeLessThan(60);
  });

  it("one that comes near stops beside them, in sight", () => {
    const life = plaza(),
      who = middle();
    let stood = 0;
    run(life, 150, [who], () => {
      for (const b of onFeet(life))
        if (b.st !== "walk" && gap(b, who) < 54 && !hides(who, b, 10))
          stood += DT;
    });
    expect(stood).toBeGreaterThan(4);
  });

  it("walk round each of a few people who stand about", () => {
    const life = plaza(),
      them = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
        person(
          PLAZA_SQUARE.x + Math.cos(i * 0.8) * PLAZA_SQUARE.rx * 0.66,
          PLAZA_SQUARE.y + Math.sin(i * 0.8) * PLAZA_SQUARE.ry * 0.66,
        ),
      );
    run(life, 8, them);
    let near = Infinity;
    run(life, 300, them, () => {
      for (const b of onFeet(life))
        for (const p of them) near = Math.min(near, gap(b, p));
    });
    expect(near).toBeGreaterThan(30);
  });

  it("fly up from a runner, and land clear of everybody", () => {
    const life = plaza(),
      runner = person(PLAZA_SQUARE.x - 330, PLAZA_SQUARE.y + 90),
      still = [middle(), person(PLAZA_SQUARE.x - 60, PLAZA_SQUARE.y + 190)],
      people = [runner, ...still];
    let flights = 0;
    const was = life.pigeons.map(() => false);
    run(
      life,
      60,
      people,
      () =>
        life.pigeons.forEach((b, i) => {
          const flies = b.fly > 0;
          if (flies && !was[i]) flights++;
          if (!flies && was[i]) {
            for (const p of still) expect(gap(b, p)).toBeGreaterThan(44);
            const e =
              ((b.x - F.x) / F.rx) ** 2 +
              ((b.y - F.y - F.wall / 2) / (F.ry + F.wall / 2)) ** 2;
            expect(e, "in the basin").toBeGreaterThan(1);
          }
          was[i] = flies;
        }),
      (s) => {
        for (const p of still) walkTo(p, p.x, p.y);
        const a = s * 0.75;
        walkTo(
          runner,
          PLAZA_SQUARE.x + Math.cos(a) * 320,
          PLAZA_SQUARE.y + Math.sin(a) * 190,
        );
      },
    );
    expect(flights).toBeGreaterThan(5);
  });

  it("fly up from the corgi", () => {
    const life = plaza(),
      [b] = onFeet(life);
    run(life, 0.1, [], undefined, undefined, [{ x: b.x + 40, y: b.y }]);
    expect(b.fly).toBeGreaterThan(0);
  });
});

describe("the butterflies and the dragonflies", () => {
  /** Seconds a fly has been on somebody's head or body without a break. */
  function onBody(flies: () => Spot[], p: Person) {
    const held = new Map<number, number>();
    let most = 0;
    return {
      look() {
        flies().forEach((b, i) => {
          const on = gap(bodyOf(p), b) < 30;
          held.set(i, on ? (held.get(i) ?? 0) + DT : 0);
          most = Math.max(most, held.get(i)!);
        });
      },
      get most() {
        return most;
      },
    };
  }

  it("keep off somebody who stands at their flowers", () => {
    for (let i = 0; i < 7; i++) {
      const life = plaza(),
        b = life.butterflies[i],
        who = person(b.hx, b.hy + 50),
        on = onBody(() => life.butterflies, who);
      run(life, 2, [who]);
      run(life, 60, [who], () => on.look());
      expect(on.most, `butterfly ${i}`).toBeLessThan(0.3);
    }
  });

  it("lift aside from somebody who walks into them", () => {
    const life = plaza(),
      b = life.butterflies[0],
      who = person(b.hx - 300, b.hy + 50),
      on = onBody(() => life.butterflies, who);
    run(
      life,
      2.5,
      [who],
      () => on.look(),
      () => walkTo(who, who.x + 240 * DT, who.y),
    );
    expect(on.most).toBeLessThan(0.25);
  });

  it("one comes down beside somebody who stands still, then goes home", () => {
    const life = plaza(),
      b = life.butterflies[0],
      who = person(b.hx + 150, b.hy + 110);
    let beside = 0;
    run(life, 60, [who], () => {
      if (
        life.butterflies.some((f) => gap(f, { x: who.x, y: who.y - 16 }) < 60)
      )
        beside += DT;
    });
    expect(beside).toBeGreaterThan(5);
    // Not for good.
    expect(beside).toBeLessThan(45);
  });

  it("the dragonflies dart off from a body", () => {
    const life = plaza(),
      who = bank(0.1),
      on = onBody(
        () => life.dragonflies.map((d) => ({ x: d.x, y: d.y - 34 })),
        who,
      );
    let beside = 0;
    run(life, 240, [who], () => {
      on.look();
      if (life.dragonflies.some((d) => gap(d, who) < 90)) beside += DT;
      for (const d of life.dragonflies)
        expect(d.x).toBeGreaterThan(PLAZA_FISHING.bobber.x + 41);
    });
    expect(on.most).toBeLessThan(0.4);
    expect(beside, "one hangs beside them").toBeGreaterThan(4);
  });
});

it("Low graphics goes without them", () => {
  const life = plaza();
  life.clear();
  expect(
    [
      life.ducks,
      life.koi,
      life.pigeons,
      life.butterflies,
      life.dragonflies,
    ].flat(),
  ).toHaveLength(0);
});
