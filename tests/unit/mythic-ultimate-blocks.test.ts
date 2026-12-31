import { describe, expect, it } from "vitest";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART, isMythicArt } from "../../apps/client/src/skins/skin-art";
import { MENU_GROUND_FLAT } from "../../apps/client/src/ground";

/**
 * No Mythical's ultimate lays a plain block on the court. A line has flat
 * ends, so one drawn nearly as thick as it is long is a bare rectangle:
 * Goldmend's Shadow blade was seven of them, and its pale first one stood
 * beside Duskveil's and Shadopus's floor ring like a missing picture
 * (22 Dec).
 */
const FRAME_MS = 12;
const FRAMES = 100;
/** A stroke or rectangle this thick (rig units) shows as a shape. */
const THICK = 6;
/** Under this many times as long as it is thick, it reads as a block. */
const BLOCK_RATIO = 3;
const FAINT = 0.1;

const MYTHICALS = Object.entries(SKIN_ART).filter(([, art]) =>
  isMythicArt(art),
);

/** A Graphics stand-in that notes each block drawn on it. */
function blockSpotter(blocks: string[], frame: () => number) {
  let lineWidth = 0,
    lineAlpha = 0,
    fillAlpha = 0;
  const note = (what: string, a: number, b: number, alpha: number) => {
    const thin = Math.min(Math.abs(a), Math.abs(b)),
      long = Math.max(Math.abs(a), Math.abs(b));
    if (thin >= THICK && long < thin * BLOCK_RATIO && alpha > FAINT)
      blocks.push(
        `${what} ${a.toFixed(1)}x${b.toFixed(1)} at ${frame() * FRAME_MS} ms`,
      );
  };
  const seen: Record<string, (...a: number[]) => void> = {
    lineStyle: (width, _color, alpha = 1) => {
      lineWidth = width;
      lineAlpha = alpha;
    },
    fillStyle: (_color, alpha = 1) => {
      fillAlpha = alpha;
    },
    lineBetween: (x0, y0, x1, y1) =>
      note("line", Math.hypot(x1 - x0, y1 - y0), lineWidth, lineAlpha),
    fillRect: (_x, _y, w, h) => note("rectangle", w, h, fillAlpha),
  };
  const g: any = new Proxy(
    {},
    {
      get:
        (_, method: string) =>
        (...args: number[]) => {
          seen[method]?.(...args);
          return g;
        },
    },
  );
  return g;
}

/** Every block a skin's Stage III ultimate draws, start to end. */
function blocksOf(skin: string, flat: number | undefined) {
  const blocks: string[] = [];
  let frame = 0;
  const g = blockSpotter(blocks, () => frame),
    under = blockSpotter(blocks, () => frame);
  for (frame = 0; frame < FRAMES; frame++) {
    const ctx: FxContext = {
      g,
      under,
      emit: () => {},
      chance: () => false,
      x: 200,
      y: 174,
      headX: 200,
      headY: 120,
      sc: 1,
      now: 10_000 + frame * FRAME_MS,
      dt: FRAME_MS / 1000,
      angle: Math.PI / 2,
      moving: false,
      dashing: false,
      hurt: false,
      defeated: false,
      greeting: false,
      celebrating: false,
      knockedOut: false,
      ultimate: frame === 0,
      ambient: true,
      flat,
    };
    drawSkinFx(ctx, SKIN_ART[skin], 3);
  }
  return blocks;
}

describe("a Mythical's ultimate lays no plain block", () => {
  it("covers both Mythical sets", () => expect(MYTHICALS.length).toBe(36));

  it.each(MYTHICALS.map(([skin]) => skin))("%s", (skin) => {
    expect(blocksOf(skin, undefined), "on the court").toEqual([]);
    expect(blocksOf(skin, MENU_GROUND_FLAT), "on a menu's stage").toEqual([]);
  });
});
