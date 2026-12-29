/** Their plank bridge again (footbridge.ts), small and far behind them: from
 *  its near end to its far one, over the brook. */
import {
  css,
  ink,
  mix,
  tone,
  trace,
} from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { VALE } from "../../../apps/client/src/story/comic/scenery/paint/palette";

type P = readonly [x: number, y: number];
/** Half its width, how much its deck arches, how high its rail is, there where
 *  it is nearest; at its far end all of it is this much smaller. */
const HALF = 9,
  ARCH = 5,
  RAIL = 21,
  SMALLER = 0.62;
const PLANKS = 15,
  POSTS = 5;

export function paintSmallBridge(
  c: CanvasRenderingContext2D,
  { near, far }: { near: P; far: P },
) {
  /** A spot on it: so far along, on its left or right edge, so high up. */
  const at = (k: number, side: number, up = 0): P => {
    const size = 1 + (SMALLER - 1) * k;
    return [
      near[0] + (far[0] - near[0]) * k + side * HALF * 0.55 * size,
      near[1] +
        (far[1] - near[1]) * k -
        ARCH * Math.sin(Math.PI * k) +
        (side * HALF * 0.5 - up * RAIL) * size,
    ];
  };
  const steps = Array.from({ length: 21 }, (_, i) => i / 20);
  const edge = (side: number, up = 0, down = 0): P[] =>
    steps.map((k) => {
      const [x, y] = at(k, side, up);
      return [x, y + down];
    });
  /** One side's posts, and the rail on them. */
  const rail = (side: number) => {
    for (let i = 0; i < POSTS; i++) {
      const k = 0.02 + (i / (POSTS - 1)) * 0.96,
        [x, y] = at(k, side),
        [, top] = at(k, side, 1.08),
        wide = 1.5 * (1 - 0.35 * k);
      c.fillStyle = css(mix(VALE.woodLit, VALE.wood, side > 0 ? 0.3 : 0.8));
      c.beginPath();
      c.rect(x - wide, top, wide * 2, y - top + 1.5);
      c.fill();
      ink(c, 0.9, 0.7);
    }
    for (const up of [0.92, 0.48]) {
      trace(c, [...edge(side, up), ...edge(side, up - 0.12).reverse()]);
      c.fillStyle = css(mix(VALE.woodLit, VALE.wood, side > 0 ? 0.1 : 0.7));
      c.fill();
      ink(c, 0.9, 0.7);
    }
  };
  // Its shade on the water.
  c.fillStyle = "rgba(38,46,48,.34)";
  trace(c, [...edge(-0.4, 0, 6), ...edge(1.6, 0, 9).reverse()]);
  c.fill();
  rail(-1);
  // The beam under its near edge, then the planks.
  trace(c, [...edge(1), ...edge(1, 0, 4).reverse()]);
  c.fillStyle = css(VALE.woodShade);
  c.fill();
  ink(c, 1, 0.7);
  for (let i = PLANKS - 1; i >= 0; i--) {
    const [a, b] = [i / PLANKS, (i + 1) / PLANKS];
    trace(c, [at(a, -1), at(b, -1), at(b, 1), at(a, 1)]);
    c.fillStyle = css(tone(VALE.woodLit, ((i * 7) % 5) * 0.05 - 0.1));
    c.fill();
    ink(c, 0.6, 0.5);
  }
  rail(1);
}
