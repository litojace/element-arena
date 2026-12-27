import {
  PLAZA_FISHING,
  plazaFishFor,
  plazaIsNight,
} from "../../packages/shared/src/plaza";
import { LEAP_SECONDS } from "../../apps/client/src/plaza/plaza-leap";
import { describe, expect, it } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  lookNext,
  type Place,
} from "../../scripts/instagram/reels-2-0/plaza-scene";
import { toldOf } from "../../scripts/instagram/reels-2-0/plaza-heard";
import { PLAZA_REEL } from "../../scripts/instagram/reels-2-0/plaza-reel";
import { PLAZA_SCENES } from "../../scripts/instagram/reels-2-0/plaza-scenes";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";

describe("the Plaza's camera", () => {
  const runners = [
    { x: 100, y: 200 },
    { x: 300, y: 400 },
  ];
  const look = { follow: [0, 30], watchedFrom: [0, 0] } satisfies {
    follow: Place;
    watchedFrom: Place;
  };

  it("stands still over a place", () => {
    expect(lookNext({ over: [5, 6] }, 1, runners, [90, 90])).toEqual([5, 6]);
  });

  it("opens right on the people it follows, then keeps a little behind", () => {
    expect(lookNext(look, 0, runners, null)).toEqual([200, 330]);
    const [x, y] = lookNext(look, 0, runners, [100, 330]);
    expect(x).toBeGreaterThan(100);
    expect(x).toBeLessThan(200);
    expect(y).toBeCloseTo(330);
  });

  it("goes from one place to the next, whoever runs", () => {
    const look = {
      path: [
        [1, 0, 50],
        [2, 100, 50],
      ] as [number, number, number][],
      watchedFrom: [0, 0] as Place,
    };
    expect(lookNext(look, 0, runners, null)).toEqual([0, 50]);
    const [x, y] = lookNext(look, 1.5, runners, null);
    expect(x).toBeCloseTo(50);
    expect(y).toBeCloseTo(50);
    expect(lookNext(look, 3, runners, null)[0]).toBeCloseTo(100);
  });
});

describe("what the pitch is told", () => {
  const ball = (x: number, lock: number, last: number | null) => ({
    x,
    y: 0,
    z: 0,
    vx: 0,
    vy: 0,
    lock,
    last,
    keeper: false,
  });
  const told = toldOf([
    { ball: ball(1, 0, 7), over: [10, 20] },
    { ball: ball(2, 1.5, null), over: [11, 20] },
    { ball: ball(2, 1.4, null), over: [12, 20] },
  ]);

  it("hears every frame, from the middle of its picture", () => {
    const seen = told.filter((e) => e.fn === "observe");
    expect(seen.map((e) => e.ear.x)).toEqual([10, 11, 12]);
    expect(seen[0].ear.me).toBe(7);
    expect(seen[1].t).toBeCloseTo(1000 / FPS);
  });

  it("says a goal once, on the frame the ball is in", () => {
    const goals = told.filter((e) => e.fn === "goal");
    expect(goals).toHaveLength(1);
    expect(goals[0].t).toBeCloseTo(1000 / FPS);
  });
});

describe("Reel 4", () => {
  it("shows no shot longer than it is filmed", () => {
    for (const { film, from, seconds } of PLAZA_REEL.shots)
      expect(from + seconds, film).toBeLessThanOrEqual(
        PLAZA_SCENES[film].seconds,
      );
  });

  it("cuts on whole frames, 10 to 20 s in all", () => {
    const { shots, end } = PLAZA_REEL;
    for (const { film, seconds } of shots)
      expect((seconds * FPS) % 1, film).toBeCloseTo(0);
    const total = shots.reduce((sum, s) => sum + s.seconds, end.seconds);
    expect(total).toBeGreaterThan(10);
    expect(total).toBeLessThan(20);
  });
});

describe("the pond", () => {
  const { angler, warm, tod } = PLAZA_SCENES["plaza-pond"];
  const { fish, casts, bites, reels } = angler!;
  const shown = PLAZA_REEL.shots.find((s) => s.film === "plaza-pond")!;

  it("opens with the line already in the water", () => {
    expect(casts).toBeGreaterThan(-warm);
    expect(casts).toBeLessThan(-1);
  });
  it("reels in while the float is under", () => {
    expect(reels).toBeGreaterThan(bites);
    expect((reels - bites) * 1000).toBeLessThan(PLAZA_FISHING.windowMs);
  });
  it("catches what bites at that hour, and shows it held", () => {
    const biting = plazaFishFor(plazaIsNight(tod)).map((f) => f.id);
    expect(biting).toContain(fish);
    expect(shown.seconds - reels).toBeGreaterThan(LEAP_SECONDS + 1);
  });
});

describe("the Plaza's costumes", () => {
  it("are ones the Shop has for that champion", () => {
    const worn = Object.values(PLAZA_SCENES).flatMap(({ people }) =>
      people.filter((p) => p.skin),
    );
    expect(worn.length).toBeGreaterThan(0);
    for (const { skin, character } of worn)
      expect(CHAMPION_SKINS.find((s) => s.id === skin)?.champion, skin).toBe(
        character,
      );
  });
});
