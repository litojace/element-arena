import { describe, expect, it } from "vitest";
import {
  PLAZA_BENCHES,
  PLAZA_FOUNTAIN,
  PLAZA_POND,
} from "../../packages/shared/src/plaza";
import { CAT_POSES } from "../../apps/client/src/hub-art/animals/cat-poses";
import { CORGI_POSES } from "../../apps/client/src/hub-art/animals/corgi-poses";
import { Turner } from "../../apps/client/src/plaza/animals/facing";
import {
  CAT_SPEED,
  CAT_TURN_S,
  catMind,
  catPlaces,
} from "../../apps/client/src/plaza/animals/cat-mind";
import {
  CORGI_PLACES,
  CORGI_SPEED,
  CORGI_TURN_S,
  corgiMind,
} from "../../apps/client/src/plaza/animals/corgi-mind";
import { peopleWatcher } from "../../apps/client/src/plaza/animals/people";
import type { Person, World } from "../../apps/client/src/plaza/animals/mind";
import {
  makeTimetable,
  type Plan,
  type Spot,
} from "../../apps/client/src/plaza/animals/timetable";
import { plazaPath } from "../../apps/client/src/plaza/plaza-path";

/*
 * The Plaza's corgi and cat keep a timetable worked out from the server's
 * clock, so everyone sees them in the same place, and act on what is near
 * them on top of it (apps/client/src/plaza/animals/).
 */
const corgiDay = () =>
  makeTimetable({
    places: CORGI_PLACES,
    turnS: CORGI_TURN_S,
    speed: CORGI_SPEED,
    seed: 11,
    route: plazaPath,
  });
const catDay = () =>
  makeTimetable({
    places: catPlaces(PLAZA_BENCHES[2]),
    turnS: CAT_TURN_S,
    speed: CAT_SPEED,
    seed: 29,
    home: { name: "its bench", turns: 2, every: 4 },
    route: plazaPath,
  });
const T0 = 1_800_000_000_000,
  FRAME = 1000 / 30,
  HOUR = 3_600_000;
const DAYS = [
  {
    name: "the corgi",
    make: corgiDay,
    speed: CORGI_SPEED,
    places: CORGI_PLACES,
  },
  {
    name: "the cat",
    make: catDay,
    speed: CAT_SPEED,
    places: catPlaces(PLAZA_BENCHES[2]),
  },
];

describe("what the cat looks at is there", () => {
  it("hunts a butterfly in front of it, and looks after it", () => {
    const day = catDay(),
      seen = new Set<string>();
    for (let t = 0; t < HOUR; t += 50) {
      const p = day(T0 + t);
      if (!["stalk", "wiggle", "pounce", "lookUp"].includes(p.do)) continue;
      if (p.seated) continue;
      expect(p.prey, `${p.do} at nothing`).not.toBeNull();
      const ahead = (p.prey!.x - p.x) * p.face;
      expect(ahead, p.do).toBeGreaterThan(15);
      expect(ahead, p.do).toBeLessThan(95);
      // It is there until the paws come down, and then it is off.
      if (p.do === "stalk" || p.do === "wiggle") expect(p.prey!.fled).toBe(0);
      if (p.do === "lookUp") expect(p.prey!.fled).toBeGreaterThan(0);
      seen.add(p.do);
    }
    expect([...seen].sort()).toEqual(["lookUp", "pounce", "stalk", "wiggle"]);
  });
  it("looks down at the water from the bank", () => {
    const pond = catPlaces(PLAZA_BENCHES[2]).find(
      (p) => p.name === "the pond",
    )!;
    expect((PLAZA_POND.x - pond.x) * pond.face).toBeGreaterThan(0);
  });
});

describe.each(DAYS)("$name's day", ({ make, speed, places }) => {
  it("is the same for whoever opens the Plaza, whenever they do", () => {
    const early = make();
    for (let t = 0; t < HOUR / 4; t += 1000) early(T0 + t);
    const late = make();
    for (let t = HOUR / 4; t < HOUR / 2; t += 997)
      expect(late(T0 + t)).toEqual(early(T0 + t));
  });

  it("moves it no faster than it walks, but for a spring or a hop", () => {
    const day = make();
    let was = day(T0);
    for (let t = FRAME; t < HOUR / 2; t += FRAME) {
      const p = day(T0 + t),
        far = Math.hypot(p.x - was.x, p.y - was.y),
        springs = p.do === "pounce" || was.do === "pounce";
      expect(far, `${was.do} to ${p.do} at ${p.place.name}`).toBeLessThan(
        springs ? 4 : (speed * FRAME) / 1000 + 0.1,
      );
      was = p;
    }
  });

  it("never takes it through the basin or the pond", () => {
    const day = make();
    for (let t = 0; t < HOUR; t += 100) {
      const p = day(T0 + t);
      for (const W of [PLAZA_FOUNTAIN, PLAZA_POND])
        expect(
          Math.hypot((p.x - W.x) / W.rx, (p.y - W.y) / W.ry),
          `${p.do}, ${p.place.name}`,
        ).toBeGreaterThan(1);
    }
  });

  it("brings it to no outing twice running, and to all of them", () => {
    const day = make(),
      outings: string[] = [];
    let turn = -1;
    for (let t = 0; t < HOUR; t += 1000) {
      const p = day(T0 + t);
      if (p.turn !== turn && !p.place.seat) outings.push(p.place.name);
      turn = p.turn;
    }
    outings.slice(1).forEach((o, i) => expect(o).not.toBe(outings[i]));
    expect(new Set(outings).size).toBe(places.filter((p) => !p.seat).length);
  });
});

it("every act is a pose that is drawn", () => {
  const known = {
    corgi: new Set([
      ...Object.keys(CORGI_POSES),
      "sit",
      "idle",
      "bark",
      "circle",
    ]),
    cat: new Set([...Object.keys(CAT_POSES), "bench"]),
  };
  const check = (places: typeof CORGI_PLACES, has: Set<string>) => {
    for (const p of places)
      for (const act of p.acts.flat()) {
        expect(has, `${p.name}: ${act.do}`).toContain(act.do);
        if (act.atNight) expect(has).toContain(act.atNight);
      }
  };
  check(CORGI_PLACES, known.corgi);
  check(catPlaces(PLAZA_BENCHES[2]), known.cat);
});

describe("turning", () => {
  it("goes by way of every side between, never straight to the other", () => {
    const t = new Turner(),
      seen: string[] = [];
    t.sideways(-1);
    for (let i = 0; i < 60; i++) {
      t.step(1 / 60);
      const now = `${t.now.heading} ${t.now.face}`;
      if (seen[seen.length - 1] !== now) seen.push(now);
    }
    expect(seen).toEqual([
      "side 1",
      "frontSide 1",
      "front 1",
      "frontSide -1",
      "side -1",
    ]);
  });
  it("holds its side on a walk between two of them", () => {
    const t = new Turner();
    let turns = 0,
      was = t.now;
    for (let i = 0; i < 200; i++) {
      const a = Math.PI / 8 + (i % 2 ? 0.04 : -0.04);
      t.toward(Math.cos(a) * 1.3, Math.sin(a));
      t.step(0.1);
      if (t.now !== was) turns++;
      was = t.now;
    }
    expect(turns).toBeLessThan(2);
  });
});

describe("minds", () => {
  const at = (o: Partial<Plan>): Plan => ({
    x: 1000,
    y: 1000,
    do: "sit",
    since: 0,
    left: 12,
    face: 1,
    place: CORGI_PLACES[0],
    turn: 0,
    seated: 0,
    prey: null,
    ...o,
  });
  const somebody = (o: Partial<Person>): Person => ({
    x: 1060,
    y: 1020,
    sp: 0,
    vx: 0,
    vy: 0,
    emoteT: 0,
    ...o,
  });
  const world = (o: Partial<World> = {}): World => ({
    people: [],
    ball: { x: 2280, y: 900 },
    night: 0,
    stir: null,
    other: null,
    calm: false,
    bodies: [],
    ...o,
  });
  const anywhere = {
    free: () => true,
    onto: (p: Spot) => p,
    clear: () => true,
    route: () => [],
  };

  it("the corgi looks at somebody who stops, head tilted, and is glad", () => {
    const dog = corgiMind(anywhere);
    for (let i = 0; i < 40; i++)
      dog.step(1 / 30, at({}), world({ people: [somebody({})] }));
    expect(dog.whimKind).toBe("friend");
    expect(dog.mood.glad).toBe(true);
    expect(dog.mood.tip).toBeGreaterThan(0.2);
    expect(dog.mood.face).toBe(1);
  });

  it("it trots after somebody passing, lets them go and is back in time", () => {
    const dog = corgiMind(anywhere),
      walker = somebody({ x: 1010, sp: 180 });
    let far = 0;
    for (let i = 0; i < 300; i++) {
      walker.x += 6;
      dog.step(1 / 30, at({ left: 12 - i / 30 }), world({ people: [walker] }));
      far = Math.max(far, dog.mood.x - 1000);
    }
    expect(far).toBeGreaterThan(50);
    expect(far).toBeLessThanOrEqual(120);
    expect(dog.mood.x).toBeCloseTo(1000, 1);
  });

  it("nothing takes either of them off while it walks", () => {
    for (const mind of [corgiMind(anywhere), catMind(anywhere)]) {
      for (let i = 0; i < 30; i++)
        mind.step(
          1 / 30,
          at({ do: "walk", x: 1000 + i * 3, left: 0 }),
          world({ people: [somebody({ emoteT: 3 })], stir: { x: 0, y: 0 } }),
        );
      expect(mind.whimKind).toBeNull();
      expect(mind.mood.x).toBe(1087);
    }
  });

  it("the cat blinks slowly at a friend, and turns its back on a crowd", () => {
    const cat = catMind(anywhere);
    let slow = 0;
    for (let i = 0; i < 90; i++) {
      cat.step(1 / 30, at({}), world({ people: [somebody({})] }));
      slow = Math.max(slow, cat.mood.slow);
    }
    expect(slow).toBeGreaterThan(0.9);
    const other = catMind(anywhere);
    for (let i = 0; i < 40; i++)
      other.step(
        1 / 30,
        at({}),
        world({ people: [somebody({ x: 1000, y: 1030 })] }),
      );
    expect(other.whimKind).toBe("crowd");
    expect(other.mood.heading).toBe("back");
  });

  it("a hunt is not broken off for anybody", () => {
    const cat = catMind(anywhere);
    for (let i = 0; i < 30; i++)
      cat.step(
        1 / 30,
        at({ do: "stalk" }),
        world({ people: [somebody({ x: 1010, y: 1005 })] }),
      );
    expect(cat.whimKind).toBeNull();
    expect(cat.mood.st).toBe("stalk");
  });

  it("knows who walks by from where they are, not from their own word", () => {
    // A stroller's `sp` from the server reads 0 as they pass: the corgi took
    // them for somebody who had stopped and turned after them without end.
    const watch = peopleWatcher(),
      body = { x: 1000, y: 1000, sp: 0, emoteT: 0 };
    let seen = watch([body], 1 / 30);
    for (let i = 0; i < 30; i++) {
      body.x += 4;
      seen = watch([body], 1 / 30);
    }
    expect(seen[0].sp).toBeGreaterThan(110);
    for (let i = 0; i < 30; i++) seen = watch([body], 1 / 30);
    expect(seen[0].sp).toBeLessThan(5);
  });
  it("doesn't turn with every step somebody takes round it", () => {
    const dog = corgiMind(anywhere),
      who = somebody({});
    let turns = 0,
      was = "";
    for (let i = 0; i < 120; i++) {
      const a = i / 12;
      who.x = 1000 + Math.cos(a) * 80;
      who.y = 1000 + Math.sin(a) * 80;
      const m = dog.step(1 / 30, at({}), world({ people: [who] })),
        now = m.heading + m.face;
      if (now !== was) turns++;
      was = now;
    }
    expect(turns).toBeLessThan(16);
  });

  it("the corgi goes after the ball and gives it up; looks up at a goal", () => {
    const dog = corgiMind(anywhere),
      ball = { x: 1100, y: 1000 };
    let far = 0;
    for (let i = 0; i < 240; i++) {
      if (i < 40) ball.x += 6;
      dog.step(1 / 30, at({ left: 12 - i / 30 }), world({ ball }));
      far = Math.max(far, dog.mood.x - 1000);
    }
    expect(far).toBeGreaterThan(100);
    expect(dog.mood.x).toBeCloseTo(1000, 1);
    const other = corgiMind(anywhere);
    for (let i = 0; i < 40; i++)
      other.step(1 / 30, at({}), world({ stir: { x: 600, y: 900 } }));
    expect(other.mood.st).toBe("alert");
    expect(other.mood.face, "toward it").toBe(-1);
  });
  it("on its back it stays the way it lies, whoever walks round it", () => {
    const dog = corgiMind(anywhere),
      who = somebody({ emoteT: 3 }),
      sides = new Set<number>();
    for (let i = 0; i < 90; i++) {
      who.x = 1000 + Math.cos(i / 10) * 60;
      const m = dog.step(1 / 30, at({}), world({ people: [who] }));
      if (m.st === "roll") sides.add(m.face);
    }
    expect(sides.size).toBe(1);
  });
});
