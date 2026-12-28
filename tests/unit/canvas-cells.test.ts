import type Phaser from "phaser";
import { readdirSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import {
  pageTexture,
  type PageMap,
} from "../../apps/client/src/boss-redesign/kit/page";
import { shippedPage } from "../../apps/client/src/boss-redesign/kit/shipped";

const CANVAS = 1,
  WEBGL = 2;
const PAGES = readdirSync(
  new URL("../../apps/client/src/boss-redesign/painted/", import.meta.url),
)
  .filter((file) => file.endsWith(".webp"))
  .map((file) => file.replace(".webp", ""))
  .filter((name) => Object.keys(shippedPage(name)?.splits ?? {}).length);

/** A page as a scene of this renderer has it, and every frame put on its texture. */
function pageOn(type: number, name: string) {
  const add = vi.fn(),
    texture = { add };
  const scene = {
    sys: { game: { renderer: { type } } },
    textures: { exists: () => true, get: () => texture },
  } as unknown as Phaser.Scene;
  const ask = () =>
    pageTexture(scene, {
      boss: "gloomshade",
      key: name,
      pieces: () => [],
      picture: shippedPage(name),
    });
  return { map: ask(), ask, add };
}
/** Where a cell lies in its piece, in page pixels. */
const span = ({ frames }: PageMap, name: string) => {
  const { q, ox, oy, w, h } = frames[name];
  return { x: -ox * q, y: -oy * q, w, h };
};
/** How far two cells of a piece reach over each other; under 0, how far apart they are. */
function overlap(map: PageMap, one: string, other: string) {
  const [a, b] = [span(map, one), span(map, other)];
  return Math.min(
    Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x),
    Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y),
  );
}
/** The pairs of cells that meet on a page as it ships. */
const meeting = (page: PageMap) =>
  Object.entries(page.splits).flatMap(([first, rest]) => {
    const cells = [first, ...rest];
    return cells.flatMap((one, i) =>
      cells
        .slice(i + 1)
        .filter((other) => overlap(page, one, other) > 0)
        .map((other) => [one, other] as const),
    );
  });

describe("a boss's page on a 2D canvas, as a comic draws it", () => {
  it("is asked of every design's", () => {
    // Seven bosses in use, two of them with a page of their own as Ascendant.
    expect(PAGES.length).toBeGreaterThanOrEqual(9);
  });

  it.each(PAGES)(
    "%s: laps its cells, so no line shows across a piece, and keeps off the next piece on the page",
    (name) => {
      const page = shippedPage(name)!,
        pairs = meeting(page),
        { map, add } = pageOn(CANVAS, name);
      expect(pairs.length).toBeGreaterThan(0);
      for (const [one, other] of pairs) {
        expect(overlap(page, one, other), one).toBeLessThan(0.5);
        expect(overlap(map, one, other), one).toBeGreaterThan(0.7);
      }
      // A canvas blends in half a pixel more, which has to be the cell's own rim.
      for (const cell of new Set(pairs.flat())) {
        const was = page.frames[cell],
          now = map.frames[cell];
        expect(now.x - Math.floor(was.x), cell).toBeGreaterThanOrEqual(0.5);
        expect(
          Math.ceil(was.x + was.w) - (now.x + now.w),
          cell,
        ).toBeGreaterThanOrEqual(0.5);
        expect(now.y - Math.floor(was.y), cell).toBeGreaterThanOrEqual(0.5);
        expect(
          Math.ceil(was.y + was.h) - (now.y + now.h),
          cell,
        ).toBeGreaterThanOrEqual(0.5);
      }
      const [cell] = pairs[0],
        { x, y, w, h } = map.frames[cell];
      expect(add).toHaveBeenCalledWith(cell, 0, x, y, w, h);
    },
  );

  it("is made once, however often it is asked for", () => {
    const { map, ask, add } = pageOn(CANVAS, "inkpurr-pot"),
      times = add.mock.calls.length;
    expect(ask()).toBe(map);
    expect(add).toHaveBeenCalledTimes(times);
  });

  it("keeps a whole piece, and the raid's page, as they are", () => {
    const whole = "arm_0_L_rest_0",
      { frames, splits } = shippedPage("inkpurr-pot")!;
    expect(pageOn(CANVAS, "inkpurr-pot").map.frames[whole]).toEqual(
      frames[whole],
    );
    expect(pageOn(WEBGL, "inkpurr-pot").map).toEqual({ frames, splits });
  });
});
