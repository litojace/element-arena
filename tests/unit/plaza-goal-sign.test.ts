import { describe, expect, it } from "vitest";
import {
  SIGN,
  figureBox,
  goalSignAt,
  underScreen,
  type SignSize,
} from "../../apps/client/src/plaza/plaza-goal-sign";
import {
  underCover,
  type CoverRect,
} from "../../apps/client/src/plaza/plaza-hud-cover";
import { goalMouth } from "../../packages/shared/src/plaza-pitch";

/*
 * "GOAL!" is whole on the screen (plaza-goal-sign.ts): standing low on the
 * pitch, the name card cut its G and the coins stood on its end.
 */
const box = (x0: number, y0: number, x1: number, y1: number): CoverRect => ({
  x0,
  y0,
  x1,
  y1,
});
/** A small phone's HUD, about as the Plaza measures it at 667×375. */
const HUD = [
  box(14, 10, 165, 52),
  box(186, 20, 210, 42),
  box(275, 8, 392, 48),
  box(508, 10, 598, 44),
  box(620, 14, 648, 40),
  box(268, 60, 402, 80),
  box(24, 60, 60, 113),
  box(594, 68, 652, 92),
  box(608, 108, 646, 160),
  box(497, 214, 530, 264),
  box(556, 214, 588, 264),
  box(612, 214, 648, 264),
  box(484, 290, 554, 360),
  box(565, 272, 652, 360),
];
const size: SignSize = { half: 90, up: 66 + SIGN.rise, down: 6 };
const view = (x: number, y: number) => ({
  cam: { x, y },
  Z: 0.8,
  NW: 667,
  NH: 375,
  covers: HUD,
});
/** The sign's box over its whole rise. */
const shown = (at: { x: number; y: number }, Z = 0.8) =>
  box(
    at.x - size.half * Z,
    at.y - size.up * Z,
    at.x + size.half * Z,
    at.y + size.down * Z,
  );

describe("goalSignAt", () => {
  for (const [name, side, inward] of [
    ["right", 0, -1],
    ["left", 1, 1],
  ] as const)
    it(`is clear of the HUD from anywhere on the pitch: the ${name} goal`, () => {
      for (let x = 1980; x <= 2580; x += 40)
        for (let y = 650; y <= 1150; y += 25) {
          const b = shown(
              goalSignAt(view(x, y), goalMouth(side), inward, size),
            ),
            from = `from ${x},${y}`;
          expect(underCover(b, HUD), from).toBe(false);
          // Under the whole top row, never between two of its pieces.
          expect(b.y0, from).toBeGreaterThan(52);
          expect(b.x0, from).toBeGreaterThanOrEqual(14);
          expect(b.x1, from).toBeLessThanOrEqual(653);
          expect(b.y1, from).toBeLessThanOrEqual(361);
        }
    });
  it("stands on the pitch's side of the mouth when nothing is in the way", () => {
    const v = { ...view(2280, 900), NW: 1440, NH: 900, covers: [] };
    const mouth = goalMouth(0),
      at = underScreen(v, goalSignAt(v, mouth, -1, size));
    expect(at.x + size.half).toBeCloseTo(mouth.x);
    expect(at.y).toBeCloseTo(mouth.y - 50);
  });
  it("steps aside for who stands at the goal, and stays by it", () => {
    // The keeper on the line and the one who scored: the sign lay on both
    // (25 Dec 2026).
    for (const [side, inward] of [
      [0, -1],
      [1, 1],
    ] as const)
      for (let y = 800; y <= 1000; y += 25) {
        const mouth = goalMouth(side),
          v = view(mouth.x + inward * 150, y),
          who = [
            { x: mouth.x + inward * 36, y: 900 },
            { x: mouth.x + inward * 150, y },
          ].map((at) => figureBox(v, at)),
          before = goalSignAt(v, mouth, inward, size),
          at = goalSignAt(v, mouth, inward, size, who),
          b = shown(at);
        expect(underCover(b, who), `side ${side}, from ${y}`).toBe(false);
        expect(underCover(b, HUD)).toBe(false);
        expect(Math.hypot(at.x - before.x, at.y - before.y)).toBeLessThan(200);
      }
  });
  it("stays at the goal when only a far spot hides nobody", () => {
    const v = view(2430, 900),
      crowd = [{ x0: 200, y0: 0, x1: 667, y1: 375 }];
    expect(goalSignAt(v, goalMouth(0), -1, size, crowd)).toEqual(
      goalSignAt(v, goalMouth(0), -1, size),
    );
  });
  it("is at the edge on the goal's side when that goal is off the screen", () => {
    // By the left goal, the right one is 600 px away: off a phone's screen.
    const right = shown(goalSignAt(view(2000, 900), goalMouth(0), -1, size)),
      left = shown(goalSignAt(view(2560, 900), goalMouth(1), 1, size));
    expect(right.x0).toBeGreaterThan(667 / 2);
    expect(left.x1).toBeLessThan(667 / 2);
  });
});
