import { describe, expect, it } from "vitest";
import { boxStyle } from "../../apps/client/src/story/comic/comic-backdrops";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

// A picture of part of a scene (backdrops/backdrop.ts `box`) lies on its
// place whatever the panel's size: the frame is fitted to the panel's
// height and centred, its sides cropped.
describe("a boxed picture in a comic's backdrop", () => {
  const percent = (v: string) => Number.parseFloat(v) / 100;
  /** Where the browser puts it, in px of a panel. */
  const placed = (
    box: { x: number; y: number; w: number; h: number },
    panel: { w: number; h: number },
  ) => {
    const css = boxStyle(box);
    const h = percent(css.height) * panel.h;
    const w = (h * box.w) / box.h;
    return {
      left: panel.w / 2 + percent(css.translate) * w,
      top: panel.h - percent(css.bottom) * panel.h - h,
      w,
      h,
    };
  };

  it.each([
    ["a phone's wide panel", { w: 640, h: 206 }],
    ["a desktop's", { w: 1300, h: 530 }],
    ["a narrow one", { w: 300, h: 330 }],
  ])("lies where the frame puts it in %s", (_, panel) => {
    const box = { x: 900, y: 240, w: 120, h: 90 };
    const unit = panel.h / FRAME.h;
    const at = placed(box, panel);
    expect(at.left).toBeCloseTo(panel.w / 2 + (box.x - FRAME.w / 2) * unit, 1);
    expect(at.top).toBeCloseTo(box.y * unit, 1);
    expect(at.w).toBeCloseTo(box.w * unit, 1);
    expect(at.h).toBeCloseTo(box.h * unit, 1);
  });

  it("the whole frame as a box is the frame", () => {
    expect(boxStyle({ x: 0, y: 0, ...FRAME })).toEqual({
      height: "100.0000%",
      bottom: "0.0000%",
      translate: "-50.0000% 0",
    });
  });
});
