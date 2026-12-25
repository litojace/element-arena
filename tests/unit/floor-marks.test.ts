import type Phaser from "phaser";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  drawMarksAsPictures,
  type FloorMark,
  FloorMarks,
  MOST_MARKS,
} from "../../apps/client/src/battle/floor-marks";

/** What each way of drawing has on the floor since it last began. */
const drawn = vi.hoisted(() => ({
  lines: 0,
  pictures: 0,
  painted: 0,
  alpha: 0,
}));
const way = vi.hoisted(() => (name: "lines" | "pictures") => ({
  begin: () => void (drawn[name] = 0),
  mark: (_mark: unknown, _k: number, alpha: number) => {
    drawn[name]++;
    drawn.alpha = alpha;
  },
  end() {},
  destroy() {},
}));
vi.mock("../../apps/client/src/battle/floor-mark-lines", () => ({
  FloorMarkLines: function () {
    return way("lines");
  },
}));
vi.mock("../../apps/client/src/battle/floor-mark-pictures", () => ({
  FloorMarkPictures: function () {
    drawn.painted++;
    return way("pictures");
  },
}));

const BURN: FloorMark = {
  kind: "scorch",
  x: 0,
  y: 0,
  r: 20,
  color: 0xff7a2a,
  life: 1,
};
const floor = () => new FloorMarks({} as Phaser.Scene, -5);

// In this order: nobody has asked for pictures until the second test does.
describe("the marks skills leave on the floor", () => {
  afterEach(() => Object.assign(drawn, { lines: 0, pictures: 0, painted: 0 }));

  it("are lines, and no picture is painted, unless the trial asks", () => {
    const marks = floor();
    marks.add(BURN);
    marks.draw(0.016);
    expect(drawn).toMatchObject({ lines: 1, pictures: 0, painted: 0 });
  });

  it("change over to pictures and back, painted before they are needed", () => {
    drawMarksAsPictures(false);
    const marks = floor();
    marks.add(BURN);
    marks.draw(0.016);
    expect(drawn).toMatchObject({ lines: 1, pictures: 0, painted: 1 });
    drawMarksAsPictures(true);
    marks.draw(0.016);
    expect(drawn).toMatchObject({ lines: 0, pictures: 1, painted: 1 });
    drawMarksAsPictures(false);
    marks.draw(0.016);
    expect(drawn).toMatchObject({ lines: 1, pictures: 0, painted: 1 });
  });

  it("start whole, fade in their last third, then go", () => {
    const marks = floor();
    marks.add(BURN);
    // Its first frame shows it at its start, however long that frame was.
    marks.draw(5);
    expect(drawn).toMatchObject({ lines: 1, alpha: 1 });
    marks.draw(0.85);
    expect(drawn.alpha).toBeCloseTo(0.5);
    marks.draw(0.2);
    expect(drawn.lines).toBe(0);
  });

  it("push out the oldest when there are too many", () => {
    const marks = floor();
    for (let i = 0; i < MOST_MARKS + 5; i++) marks.add(BURN);
    marks.draw(0.016);
    expect(drawn.lines).toBe(MOST_MARKS);
  });
});
