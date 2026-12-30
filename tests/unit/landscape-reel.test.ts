import { describe, expect, it } from "vitest";
import { endCard } from "../../scripts/instagram/landscape-reel/end-card";
import { WIDEST, track } from "../../scripts/instagram/landscape-reel/camera";
import { WARM_UP } from "../../scripts/instagram/reels-2-0/scene";
import { AFTER, FPS } from "../../scripts/instagram/landscape-reel/plan";
import {
  COVERED,
  MATCH,
  PANEL,
  UPRIGHT,
  WIDE,
  turned,
} from "../../scripts/instagram/landscape-reel/plan";
import {
  OPENING_FRAMES,
  openingAt,
  turnedBy,
} from "../../scripts/instagram/landscape-reel/turn";
import {
  DISSOLVE,
  END_FRAMES,
  WINNER_FRAMES,
  fallsOf,
  framesOf,
  startsOf,
} from "../../scripts/instagram/landscape-reel/timing";

describe("the sideways Reel's frame", () => {
  it("puts the header left, the caption right and the buttons on top", () => {
    expect(turned(COVERED.header)).toMatchObject({ x: 0, width: 270 });
    const caption = turned(COVERED.caption);
    expect(caption.x + caption.width).toBe(WIDE.width);
    expect(turned(COVERED.buttons)).toMatchObject({ y: 0, height: 140 });
  });

  it("keeps the panel's words out of all three", () => {
    for (const covered of Object.values(COVERED)) {
      const c = turned(covered);
      const apart =
        c.x + c.width <= PANEL.x ||
        c.x >= PANEL.x + PANEL.width ||
        c.y + c.height <= PANEL.y ||
        c.y >= PANEL.y + PANEL.height;
      expect(apart).toBe(true);
    }
    expect(PANEL.x + PANEL.width).toBeLessThan(MATCH.x);
  });
});

describe("the turn", () => {
  it("ends as the wide picture lying in the whole upright file", () => {
    const { window, turn, stage } = openingAt(OPENING_FRAMES - 1);
    expect(turn).toBeCloseTo(90);
    expect(window).toMatchObject({ width: WIDE.width, height: WIDE.height });
    expect(window.x + window.width / 2).toBeCloseTo(UPRIGHT.width / 2);
    expect(window.y + window.height / 2).toBeCloseTo(UPRIGHT.height / 2);
    expect(stage.x).toBeCloseTo(0);
    expect(stage.y).toBeCloseTo(0);
    expect(stage.scale).toBeCloseTo(1);
  });

  it("goes one way, without a jump", () => {
    for (let f = 1; f < OPENING_FRAMES; f++) {
      const step = turnedBy(f) - turnedBy(f - 1);
      expect(step).toBeGreaterThanOrEqual(0);
      expect(step).toBeLessThan(0.06);
    }
  });
});

it("finds the frame each fighter falls on, once", () => {
  const frames = [
    [5, 5],
    [5, 0],
    [5, 0],
    [0, 0],
  ].map((hp) => ({ left: 0, hp }));
  expect(fallsOf({ frames } as never)).toEqual([1, 3]);
});

it("keeps the last one to fall in the picture as the blow lands", () => {
  const FALLS = 300;
  const where = Array.from({ length: FALLS + AFTER * FPS }, (_, i) =>
    [400, 850].map((x, seat) => ({
      id: `p${seat + 1}`,
      x,
      y: 450,
      alive: !seat || i < FALLS,
      boss: false,
    })),
  );
  const shots = track(where, [0, 1]);
  // Nobody moves, so the camera has no reason to.
  expect(shots.at(-1)!.x).toBeCloseTo(shots[FALLS - 60].x, 0);
});

it("ends on one App Store badge, the purchases line and Apple's credit", () => {
  const card = endCard("#000", "");
  expect(card.match(/data-keep="badge"/g)).toHaveLength(1);
  expect(card).toContain("In-App Purchases");
  expect(card).toContain(
    "Apple, the Apple logo and App Store are trademarks of Apple Inc.",
  );
});

it("keeps everybody in the picture when they run far apart", () => {
  // Three together, then two of them run to the court's far ends.
  const where = Array.from({ length: 400 }, (_, i) => {
    const run = Math.min(1, Math.max(0, (i - 150) / 90));
    return [700 - 630 * run, 750, 800 + 650 * run].map((x, seat) => ({
      id: `p${seat + 1}`,
      x,
      y: 450,
      alive: true,
      boss: false,
    }));
  });
  track(where, [0, 1]).forEach((shot, i) => {
    // From the turn's end on: half the picture's width, less half a name.
    if (i < WARM_UP + OPENING_FRAMES) return;
    const half = ((WIDEST / shot.z) * MATCH.width) / MATCH.height / 2 - 60;
    for (const { x } of where[i])
      expect(Math.abs(x - shot.x), `frame ${i}`).toBeLessThan(half);
  });
});

it("shows the winner's moment between the match and the end card", () => {
  const log = { frames: Array(900) } as never;
  const { winner, end } = startsOf(log);
  expect(winner).toBe(900 - DISSOLVE);
  // Whole for over four seconds: the victory (3 s), then the podium.
  expect(end - (winner + DISSOLVE)).toBeGreaterThan(4 * FPS);
  expect(end + DISSOLVE - winner).toBe(WINNER_FRAMES);
  expect(framesOf(log)).toBe(end + END_FRAMES);
});
