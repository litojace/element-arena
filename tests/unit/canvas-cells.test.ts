import type Phaser from "phaser";
import { describe, expect, it, vi } from "vitest";
import { cellsFor } from "../../apps/client/src/boss-redesign/canvas-cells";
import type { PageMap } from "../../apps/client/src/boss-redesign/kit/page";
import { shippedPage } from "../../apps/client/src/boss-redesign/kit/shipped";

const CANVAS = 1,
  WEBGL = 2;
const PAGE: PageMap = shippedPage("inkpurr-pot")!;
const TAIL = ["tail_0", "tail_0~1"];

/** A scene with the page's texture in it, and every size its frames are set to. */
function sceneOf(type: number) {
  const setSize = vi.fn(),
    texture = { get: () => ({ setSize }) };
  const scene = {
    sys: { game: { renderer: { type } } },
    textures: { get: () => texture },
  } as unknown as Phaser.Scene;
  return { scene, setSize };
}
/** How far two cells of a piece reach over each other, in page pixels. */
function overlap({ frames }: PageMap, [one, other]: string[]) {
  const span = (name: string) => {
    const { q, ox, oy, w, h } = frames[name];
    return { x: -ox * q, y: -oy * q, w, h };
  };
  const [a, b] = [span(one), span(other)];
  return Math.min(
    Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
    Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y),
  );
}

describe("a boss's piece in cells on a 2D canvas", () => {
  it("laps its cells by whole pixels, so no line shows across it", () => {
    const { scene, setSize } = sceneOf(CANVAS);
    expect(overlap(PAGE, TAIL)).toBeLessThan(0.5);
    const map = cellsFor(scene, "page", PAGE);
    expect(overlap(map, TAIL)).toBeGreaterThanOrEqual(1.9);
    const { x, y, w, h } = map.frames[TAIL[0]];
    expect(setSize).toHaveBeenCalledWith(w, h, x, y);
  });

  it("widens them once, however often it is asked", () => {
    const { scene, setSize } = sceneOf(CANVAS),
      first = cellsFor(scene, "page", PAGE),
      times = setSize.mock.calls.length;
    expect(cellsFor(scene, "page", PAGE)).toBe(first);
    expect(setSize).toHaveBeenCalledTimes(times);
  });

  it("leaves a whole piece, and the raid's page, as they are", () => {
    const whole = "arm_0_L_rest_0";
    expect(cellsFor(sceneOf(CANVAS).scene, "page", PAGE).frames[whole]).toEqual(
      PAGE.frames[whole],
    );
    expect(cellsFor(sceneOf(WEBGL).scene, "page", PAGE)).toBe(PAGE);
  });
});
