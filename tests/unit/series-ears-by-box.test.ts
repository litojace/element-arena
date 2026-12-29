/** The box stands between Voltkit's ears: it touches neither, from the front or
 *  from behind, and is turned as the head under it (the owner, 29 Dec). */
import { describe, expect, it } from "vitest";
import {
  earPlaces,
  SKULL,
  type MovedEar,
} from "../../scripts/series/props/ear-places";
import { BODY, corners, lidOf } from "../../scripts/series/props/box-panels";
import { seenBox } from "../../scripts/series/props/box-view";
import {
  FROM_THE_SIDE,
  HEAD_TURNS,
  onCrown,
  type Facing,
} from "../../scripts/series/props/on-crown";

type Spot = { x: number; up: number };
const RIG_TALL = 85,
  /** One of the box's units, in the rig's. */
  UNIT = 0.5,
  /** As far as it rocks in a film, in degrees. */
  ROCKS = [-7, -5, -2, 0, 2, 5, 7],
  STRAIGHT: readonly Facing[] = ["down", "up"],
  ASIDE: readonly Facing[] = ["left", "right"];
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** Every corner of the box on that head, from the middle of the skull. */
function boxOn(turn: number, tip = 0): Spot[] {
  const seen = seenBox({ turn, tilt: 0, above: 5, far: 1400 }),
    foot = -onCrown({ x: 0, y: 0, tall: RIG_TALL }).y - SKULL.up,
    a = rad(tip);
  return [BODY, lidOf(0)]
    .flatMap((block) => Object.values(block).flatMap(corners))
    .map((spot) => {
      const [x, y] = seen.at(spot);
      return {
        x: UNIT * (x * Math.cos(a) - y * Math.sin(a)),
        up: foot - UNIT * (x * Math.sin(a) + y * Math.cos(a)),
      };
    });
}
/** All round an ear, as it leans. */
const rimOf = ({ at, drawn, lean }: MovedEar): Spot[] =>
  Array.from({ length: 72 }, (_, i) => {
    const x = drawn.rx * Math.cos(rad(5 * i)),
      y = drawn.ry * Math.sin(rad(5 * i));
    return {
      x: at.x + x * Math.cos(lean) - y * Math.sin(lean),
      up: at.up - (x * Math.sin(lean) + y * Math.cos(lean)),
    };
  });
/** The air between two shapes that bulge nowhere inward; below 0 they overlap
 *  by so much. */
function air(one: readonly Spot[], other: readonly Spot[]) {
  let most = -Infinity;
  for (let a = 0; a < 360; a += 1) {
    const along = ({ x, up }: Spot) =>
      x * Math.cos(rad(a)) + up * Math.sin(rad(a));
    most = Math.max(
      most,
      Math.min(...one.map(along)) - Math.max(...other.map(along)),
    );
  }
  return most;
}
/** How far an ear reaches in behind the skull's line. */
const isRooted = (ear: MovedEar) =>
  Math.min(
    ...rimOf(ear).map(({ x, up }) =>
      Math.hypot(x / SKULL.wide, up / SKULL.high),
    ),
  );

describe("the ears of one with the box on its head", () => {
  for (const facing of STRAIGHT) {
    it(`leave air on both sides of the box, seen ${facing}`, () => {
      for (const tip of ROCKS)
        for (const said of [tip, undefined])
          for (const ear of earPlaces(facing, { by: 1, tip: said }))
            expect(
              air(rimOf(ear), boxOn(HEAD_TURNS[facing], tip)),
              `rocking ${tip}, told ${said}`,
            ).toBeGreaterThan(0);
    });
    it(`would overlap it where the game draws them, seen ${facing}`, () => {
      for (const ear of earPlaces(facing, { by: 0 }))
        expect(air(rimOf(ear), boxOn(HEAD_TURNS[facing]))).toBeLessThan(-5);
    });
    it(`mirror each other, seen ${facing}`, () => {
      const [right, left] = earPlaces(facing, { by: 1 });
      expect(right.at.x).toBeCloseTo(-left.at.x);
      expect(right.at.up).toBeCloseTo(left.at.up);
      expect(right.lean).toBeCloseTo(-left.lean);
    });
  }
  it("stand higher beside a box at rest than beside one that rocks", () => {
    const [still] = earPlaces("down", { by: 1, tip: 0 }),
      [low, high] = earPlaces("down", { by: 1, tip: 7 });
    expect(still.at.up).toBeGreaterThan(low.at.up + 1.5);
    expect(high.at.up).toBeCloseTo(still.at.up);
  });
  it("grow out of the head, however far they have moved", () => {
    for (const facing of [...STRAIGHT, ...ASIDE])
      for (let by = 0; by <= 1; by += 0.1)
        for (const ear of earPlaces(facing, { by }))
          expect(isRooted(ear), `${facing} ${by}`).toBeLessThan(0.9);
  });
  it("move without a jump as the box comes on", () => {
    for (const facing of [...STRAIGHT, ...ASIDE])
      for (let by = 0; by < 1; by += 0.05) {
        const then = earPlaces(facing, { by: by + 0.05 });
        earPlaces(facing, { by }).forEach((ear, i) =>
          expect(
            Math.hypot(ear.at.x - then[i].at.x, ear.at.up - then[i].at.up),
          ).toBeLessThan(2.5),
        );
      }
  });
  it("keep off the front of the box from the side: the near one is before its bare side", () => {
    for (const facing of ASIDE) {
      const turn = HEAD_TURNS[facing],
        front = corners(BODY.front).map((spot) => {
          const [x] = seenBox({ turn, tilt: 0, above: 5, far: 1400 }).at(spot);
          return UNIT * x;
        }),
        [near] = earPlaces(facing, { by: 1 }).filter((ear) => ear.isNear),
        ahead = facing === "left" ? 1 : -1;
      expect(
        Math.min(...rimOf(near).map(({ x }) => x * ahead)),
      ).toBeGreaterThan(Math.max(...front.map((x) => x * ahead)));
    }
  });
  it("go over from the drawing from the side to the one from the front where they are", () => {
    const turn = FROM_THE_SIDE / 2,
      aside = earPlaces("left", { by: 1, turn }),
      toUs = earPlaces("down", { by: 1, turn });
    aside.forEach((ear, i) => expect(ear.at).toEqual(toUs[i].at));
  });
});
