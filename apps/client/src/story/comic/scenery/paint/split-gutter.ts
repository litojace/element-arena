/**
 * The gutter that splits one panel into frames (chapter 7, panel 11): the
 * page's paper between two ink edges, a little aslant. A prop, in front.
 */
import { css, trace, type Ctx, type RGB } from "./brush";
import type { ScenerySet } from "./scene-picture";

const PAPER: RGB = [255, 243, 214];
const INK: RGB = [23, 20, 31];
const W = 132;
const H = 760;
/** How far its foot stands left of its top, its paper's width, its edges. */
const SLANT = 84;
const PAPER_WIDTH = 26;
const EDGE = 7;

function band(c: Ctx, half: number, col: RGB) {
  const top = W / 2 + SLANT / 2,
    foot = W / 2 - SLANT / 2;
  trace(c, [
    [top - half, 0],
    [top + half, 0],
    [foot + half, H],
    [foot - half, H],
  ]);
  c.fillStyle = css(col);
  c.fill();
}

export const SPLIT_GUTTER_SET: ScenerySet = {
  id: "split-gutter",
  pictures: {
    "split-gutter": {
      w: W,
      h: H,
      paint(c) {
        band(c, PAPER_WIDTH / 2 + EDGE, INK);
        band(c, PAPER_WIDTH / 2, PAPER);
      },
    },
  },
};
