/**
 * The Spire's foot on the finale's trail, the heart of its last stop: the
 * great stone peg come down through the Coliseum's floor, the slabs it broke
 * still hanging round it, the roots that caught it, and the ones that knit
 * under it and stand on the floor, so it never hangs from nothing.
 */
import {
  bloom,
  css,
  fbm,
  grain,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import {
  block,
  held,
  spireFoot,
} from "../../../../comic/scenery/paint/roots-stone";
import { brokenBlock } from "./broken-block";
import { GRIPS } from "./hall-roots";
import { inHall, inUnits, standingAt, stopX } from "./place";
import { paintRoots } from "./root-paint";
import type { P } from "./rim";

const S = stopX(5);

/** The hole it broke in the roof: its ragged edge, from the stop's middle. */
const HOLE: readonly P[] = [
  [-262, -30],
  [-250, 6],
  [-214, 22],
  [-206, 48],
  [-160, 58],
  [-128, 84],
  [-60, 92],
  [-10, 82],
  [44, 96],
  [118, 82],
  [150, 56],
  [196, 50],
  [214, 20],
  [252, 10],
  [262, -30],
];
/** Slabs it broke that still hang on: four corners each. */
const HANGING: readonly (readonly [P, P, P, P])[] = [
  [
    [-300, -4],
    [-222, 4],
    [-214, 40],
    [-286, 34],
  ],
  [
    [-216, 14],
    [-158, 34],
    [-172, 78],
    [-222, 54],
  ],
  [
    [-150, 44],
    [-98, 66],
    [-120, 100],
    [-160, 82],
  ],
  [
    [104, 62],
    [156, 40],
    [172, 72],
    [122, 104],
  ],
  [
    [166, 26],
    [232, 8],
    [240, 46],
    [184, 66],
  ],
  [
    [232, -8],
    [306, -4],
    [292, 32],
    [240, 38],
  ],
];
/** What fell from there: across, down from the wall's foot, how big. */
const RUBBLE: readonly (readonly [number, number, number])[] = [
  [-188, 24, 62],
  [-236, 40, 34],
  [-142, 46, 30],
  [176, 30, 70],
  [232, 46, 38],
  [128, 54, 26],
  [268, 24, 24],
];

export function spire(c: Ctx) {
  brokenRoof(c);
  // Its shade on the floor, and the earth it brought down with it.
  footShadeAt(c, S, 420, 250);
  heap(c);
  inHall(c, (own) => held(own, () => spireFoot(own)));
  HANGING.forEach((slab, i) => {
    block(
      c,
      slab.map(([x, y]) => [S + x, y] as const),
      1891 + i,
      0.1,
      0.05,
    );
  });
  paintRoots(c, GRIPS);
  rubble(c);
}

/** The stones that fell from there. */
export function rubble(c: Ctx) {
  for (const [x, down, s] of RUBBLE)
    standingAt(c, S + x, 388 + down, (own, px, py) => {
      footShade(own, px, py + 2, inUnits(s) * 0.95, 0.7);
      brokenBlock(own, px, py, inUnits(s), 11 + Math.round(Math.abs(x)));
    });
}

const footShadeAt = (c: Ctx, x: number, y: number, rx: number) =>
  standingAt(c, x, y, (own, px, py) =>
    footShade(own, px, py, inUnits(rx), 0.9),
  );

function brokenRoof(c: Ctx) {
  const hole = HOLE.map(([x, y]) => [S + x, y] as const);
  trace(c, hole);
  grain(c, { x: S - 270, y: -30, w: 540, h: 130 }, 2, (x, y) => {
    const n = fbm(x / 24, y / 18, 1895, 4);
    return mix([26, 22, 34], ROOTS.earth, n * 0.5);
  });
  trace(c, hole);
  ink(c, 2.6, 0.8);
  // Fine roots out of the broken earth.
  const r = rng(1897);
  for (let i = 0; i < 22; i++) {
    const [x, y] = hole[1 + Math.floor(r() * (hole.length - 2))];
    const long = 14 + r() * 30;
    c.beginPath();
    c.moveTo(x, y - 4);
    c.quadraticCurveTo(
      x + (r() - 0.5) * 16,
      y + long * 0.5,
      x + (r() - 0.5) * 20,
      y + long,
    );
    c.strokeStyle = css(ROOTS.bark, 0.8);
    c.lineWidth = pen(1.6 + r() * 1.3);
    c.stroke();
  }
}

/** Earth and small stone under it, low and wide. */
function heap(c: Ctx) {
  const top = (x: number) => {
    const t = (x - S) / 250;
    const n = fbm(x / 34, 4, 1899, 3) - 0.5;
    return 410 - Math.max(0, 1 - t * t) * 40 + n * 16;
  };
  c.beginPath();
  c.moveTo(S - 250, 418);
  for (let x = S - 250; x <= S + 250; x += 5) c.lineTo(x, top(x));
  c.bezierCurveTo(S + 180, 446, S - 180, 446, S - 250, 418);
  c.closePath();
  grain(c, { x: S - 252, y: 350, w: 504, h: 100 }, 1.5, (x, y) => {
    const clods = fbm(x / 12, y / 8, 1901, 4) - 0.5;
    const lit = Math.exp(-(y - top(x)) / 9) * 0.5;
    return mix(
      ROOTS.earthDeep,
      ROOTS.earthLit,
      Math.max(0, Math.min(1, 0.34 + clods * 1.2 + lit)),
    );
  });
  bloom(c, S, 424, 220, 16, ROOTS.earthDeep, 0.4);
}
