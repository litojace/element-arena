/** A twig of the tree they live in, just outside the round window: as dark and
 *  blue as the forest, wet, and never still in the wind and rain. */
import {
  css,
  hex,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { wander } from "../engine/time";
import { LEAF_TIP, paintLeafIn, type LeafTones } from "./wet-leaf";

const NIGHT: LeafTones = {
  deep: hex("#0c1730"),
  mid: hex("#152a45"),
  lit: hex("#29486a"),
  vein: hex("#46688c"),
  edge: hex("#6f93c0"),
  edgeStrong: 0.55,
  veined: 0.45,
};
/** The light is behind it: it stays dark, with a bright rim. */
const LIGHTNING: LeafTones = {
  deep: hex("#14233f"),
  mid: hex("#23405a"),
  lit: hex("#4a6f8e"),
  vein: hex("#86a6c8"),
  edge: hex("#eef4ff"),
  edgeStrong: 0.95,
  veined: 0.6,
};
const WOOD = { night: hex("#0d1428"), rim: hex("#5d7daa") } as const;

const TWIG = { x: 546, y: 322 } as const;
/** Where each grows, which way it hangs, how long it is, and how much of its
 *  width is turned to us. */
const LEAVES = [
  { at: 0.3, turn: 1.75, long: 25, shows: 0.62 },
  { at: 0.44, turn: 2.95, long: 23, shows: 0.45 },
  { at: 0.56, turn: 2.05, long: 31, shows: 0.8 },
  { at: 0.72, turn: 3.2, long: 25, shows: 0.55 },
  { at: 0.8, turn: 1.8, long: 27, shows: 0.5 },
  { at: 0.92, turn: 2.75, long: 26, shows: 0.85 },
  { at: 1, turn: 2.2, long: 30, shows: 0.7 },
] as const;
const twigAt = (k: number) => ({ x: -88 * k, y: 30 * k ** 1.7 });

function drawWood(c: CanvasRenderingContext2D, flash: number) {
  c.lineCap = "round";
  for (const [color, alpha, thick, up] of [
    [WOOD.night, 1, 1, 0],
    [WOOD.rim, 0.35 + 0.55 * flash, 0.22, 0.3],
  ] as const) {
    c.strokeStyle = css(color, alpha);
    for (let i = 0; i < 14; i++) {
      const a = twigAt(i / 14),
        b = twigAt((i + 1) / 14),
        wide = 3.4 - i * 0.18;
      c.lineWidth = wide * thick;
      c.beginPath();
      c.moveTo(a.x, a.y - wide * up);
      c.lineTo(b.x, b.y - wide * up);
      c.stroke();
    }
  }
}

export function paintRainTwig() {
  const night = paintLeafIn(NIGHT),
    lightning = paintLeafIn(LIGHTNING);
  function drawLeaf(
    c: CanvasRenderingContext2D,
    long: number,
    shows: number,
    flash: number,
  ) {
    const k = long / LEAF_TIP.x,
      whole = c.globalAlpha;
    // (Turned so that its tip, which hangs, is on its own line.)
    c.rotate(-Math.atan2(LEAF_TIP.y, LEAF_TIP.x) * shows);
    c.scale(k, k * shows);
    for (const [picture, alpha] of [
      [night, 1],
      [lightning, flash],
    ] as const) {
      if (alpha <= 0) continue;
      c.globalAlpha = whole * alpha;
      const { canvas, x, y, w, h } = picture;
      c.drawImage(canvas, x, y, w, h);
    }
    c.globalAlpha = whole;
  }
  return (c: CanvasRenderingContext2D, t: number, flash: number) => {
    c.save();
    c.imageSmoothingQuality = "high";
    c.translate(TWIG.x, TWIG.y);
    // A gust takes all of it; it swings back.
    c.rotate(0.05 * wander(t * 1.5, 7) + 0.02 * Math.sin(t * 2.7));
    drawWood(c, flash);
    LEAVES.forEach(({ at, turn, long, shows }, i) => {
      const from = twigAt(at);
      c.save();
      c.translate(from.x, from.y);
      // Each nods when a drop hits it, in its own time.
      const beat = (t * 0.9 + i * 0.37 + 9) % 1;
      c.rotate(
        turn +
          0.1 * wander(t * 1.9, i + 11) -
          0.1 * Math.exp(-beat * 5) * Math.cos(beat * 17),
      );
      drawLeaf(c, long, shows, flash);
      c.restore();
    });
    c.restore();
  };
}
