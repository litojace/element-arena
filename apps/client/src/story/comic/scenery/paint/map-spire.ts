/**
 * The Spire on the night map (map-night.ts), from the landmark's own stair
 * and windows (world/spire-landmark.ts): a round tower in courses of stone
 * on its rock, and, apart, the light that dips.
 */
import {
  SPIRE_LANDMARK_BOX,
  spireStair,
  spireWindows,
} from "../../../world/spire-landmark";
import { bloom, css, mix, type Ctx, type RGB } from "./brush";
import {
  block,
  CREAM,
  INK,
  LAND,
  line,
  lit,
  MOON,
  shaded,
  solid,
  type XY,
} from "./map-ink";

const VIOLET: RGB = [132, 108, 196];
const DEEP: RGB = [70, 50, 126];
/** The tower's half width at height `y`, the landmark's own taper. */
const halfAt = (y: number) => 7 + ((y - 22) / 75) * 11;

/** Draw in the landmark's units, its foot at (x, foot) and its tip at `top`. */
function atSpire(
  c: Ctx,
  { x, foot, top }: SpireSpot,
  draw: (k: number) => void,
) {
  const k = (foot - top) / SPIRE_LANDMARK_BOX.height;
  c.save();
  c.translate(x - (SPIRE_LANDMARK_BOX.width / 2) * k, top);
  c.scale(k, k);
  draw(k);
  c.restore();
}
export interface SpireSpot {
  x: number;
  foot: number;
  top: number;
}

/** The rock it stands on: broken faces, each its own light. */
function rock(c: Ctx) {
  const stone = mix(LAND, DEEP, 0.4);
  bloom(c, 34, 109, 40, 9, INK, 0.9);
  for (const [pts, tone] of [
    [
      [
        [3, 106],
        [9, 98],
        [18, 96],
        [21, 110],
        [6, 110],
      ],
      lit(stone, 0.24),
    ],
    [
      [
        [18, 96],
        [33, 94],
        [37, 110],
        [21, 110],
      ],
      lit(stone, 0.1),
    ],
    [
      [
        [33, 94],
        [46, 97],
        [48, 110],
        [37, 110],
      ],
      shaded(stone, 0.3),
    ],
    [
      [
        [46, 97],
        [53, 101],
        [57, 107],
        [48, 110],
      ],
      shaded(stone, 0.55),
    ],
  ] as const)
    block(c, pts, tone, { top: 0.3, foot: 0.45, outline: 1.3 });
}

/** The tower: round, in courses, a gutter of shade under its crown. */
function tower(c: Ctx) {
  const body: XY[] = [
    [12, 97],
    [23, 22],
    [37, 22],
    [48, 97],
  ];
  solid(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(...body[0]);
      p.lineTo(...body[1]);
      p.lineTo(...body[2]);
      p.lineTo(...body[3]);
      p.quadraticCurveTo(30, 101, 12, 97);
      p.closePath();
    },
    { x: 14, y: 22, w: 32, h: 77 },
    mix(VIOLET, DEEP, 0.25),
    { top: 0.2, foot: 0.4, round: 1, outline: 1.7 },
  );
  for (let y = 28, row = 0; y < 96; y += 4.6, row++) {
    const half = halfAt(y);
    c.beginPath();
    c.moveTo(30 - half, y);
    c.quadraticCurveTo(30, y + half * 0.2, 30 + half, y);
    line(c, 0.5, INK, 0.32);
    for (let i = -2; i <= 2; i++) {
      const u = (i + (row % 2) * 0.5) / 2.6;
      if (Math.abs(u) > 0.92) continue;
      const x = 30 + half * Math.sin((u * Math.PI) / 2);
      c.beginPath();
      c.moveTo(x, y + half * 0.1);
      c.lineTo(x, y + 4.6 + half * 0.1);
      line(c, 0.4, INK, 0.24);
    }
  }
}

/** The switchback stair: a ledge standing off the wall, its shade below it. */
function stair(c: Ctx) {
  const path = (dy: number) => {
    c.beginPath();
    spireStair().forEach(([x, y], i) =>
      i ? c.lineTo(x, y + dy) : c.moveTo(x, y + dy),
    );
  };
  path(1.7);
  line(c, 5, INK, 0.5);
  path(0);
  line(c, 5, INK);
  path(-0.3);
  line(c, 2.8, shaded(VIOLET, 0.35));
  path(-0.7);
  c.setLineDash([1, 2.6]);
  line(c, 2.1, mix(CREAM, MOON, 0.3), 0.85);
  c.setLineDash([]);
}

/** Its crown and its flag. */
function crown(c: Ctx) {
  block(
    c,
    [
      [20, 22.6],
      [40, 22.6],
      [38, 17.5],
      [22, 17.5],
    ],
    VIOLET,
    {
      round: 0.9,
      outline: 1.6,
    },
  );
  for (const x of [22.6, 27.2, 31.8, 36.4])
    block(
      c,
      [
        [x - 1.6, 17.8],
        [x - 1.6, 14.8],
        [x + 1.6, 14.8],
        [x + 1.6, 17.8],
      ],
      VIOLET,
      { round: 0.5, outline: 1.2 },
    );
  c.beginPath();
  c.moveTo(30, 16);
  c.lineTo(30, 2);
  line(c, 2.1, INK);
  solid(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(30.7, 2.2);
      p.quadraticCurveTo(35, 1.4, 38, 4);
      p.quadraticCurveTo(40, 5.6, 42.6, 5.4);
      p.quadraticCurveTo(38, 8.6, 35, 8.6);
      p.quadraticCurveTo(32.4, 8.8, 30.7, 10.4);
      p.closePath();
    },
    { x: 30.7, y: 1.4, w: 12, h: 9 },
    lit(VIOLET, 0.15),
    { round: 0.6, outline: 1.2 },
  );
}

function windows(c: Ctx, col: RGB) {
  for (const { x, foot, w, h } of spireWindows()) {
    c.beginPath();
    c.moveTo(x - w / 2, foot);
    c.lineTo(x - w / 2, foot - h + w / 2);
    c.arc(x, foot - h + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w / 2, foot);
    c.closePath();
    c.fillStyle = css(col);
    c.fill();
    line(c, 1.3, INK);
  }
}

export const spire = (c: Ctx, spot: SpireSpot) =>
  atSpire(c, spot, () => {
    rock(c);
    tower(c);
    stair(c);
    windows(c, mix(INK, DEEP, 0.5));
    crown(c);
  });

/** Its lit windows and the glow round its top: the part that dips. */
export const spireLight = (c: Ctx, spot: SpireSpot) =>
  atSpire(c, spot, () => {
    bloom(c, 30, 14, 34, 34, VIOLET, 0.6);
    for (const { x, foot, h } of spireWindows())
      bloom(c, x, foot - h / 2, 6, 6, [255, 196, 110], 0.5);
    windows(c, [255, 226, 160]);
  });
