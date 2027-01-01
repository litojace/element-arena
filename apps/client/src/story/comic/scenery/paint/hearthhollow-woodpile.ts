/**
 * Props of two places near Hearthhollow (chapter 6; the places are modeled in
 * scripts/comic-blender/hearthhollow): the front row of the woodpile Pyranda
 * hides in (panel 4), and the chestnuts counted in the grove (panel 8a).
 */
import { css, hash01, ink, pen, type Ctx } from "./brush";
import { woodpile } from "./hearthhollow-parts";
import { fadeAcross } from "./peaks-houses";
import { DUSK, PEAKS, aired, peaksShade, type PeaksLight } from "./peaks-light";
import { type ScenerySet } from "./scene-picture";

/** What lies under a small thing on the ground: its shade, to the right. */
const under = (c: Ctx, x: number, y: number, r: number) =>
  peaksShade(
    c,
    (g) => {
      g.beginPath();
      g.ellipse(x + r * 0.3, y, r * 1.2, r * 0.3, 0, 0, Math.PI * 2);
      g.fill();
    },
    0.5,
    3,
  );

/** A chestnut: a brown drop with a pale foot, lying on its side. */
function chestnut(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  turn: number,
  light: PeaksLight,
) {
  under(c, x, y + r * 0.6, r);
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  const nut = () => {
    c.beginPath();
    c.moveTo(0, -r * 1.12);
    c.bezierCurveTo(r * 0.5, -r * 0.8, r * 1.1, -r * 0.3, r * 0.86, r * 0.4);
    c.quadraticCurveTo(0, r * 0.92, -r * 0.86, r * 0.4);
    c.bezierCurveTo(-r * 1.1, -r * 0.3, -r * 0.5, -r * 0.8, 0, -r * 1.12);
    c.closePath();
  };
  nut();
  c.fillStyle = fadeAcross(c, -r, r, [136, 66, 38], light);
  c.fill();
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(0, r * 0.66, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.wax, -0.16));
  c.fill();
  c.restore();
  nut();
  ink(c, Math.min(2.2, 1 + r / 16), 0.85);
  c.beginPath();
  c.moveTo(-r * 0.5, -r * 0.1);
  c.quadraticCurveTo(-r * 0.46, -r * 0.5, -r * 0.16, -r * 0.72);
  c.lineCap = "round";
  c.lineWidth = pen(Math.max(1.6, r * 0.16));
  c.strokeStyle = css(PEAKS.waxLit, 0.6);
  c.stroke();
  c.restore();
}

/** A fallen leaf, long and toothless at this size, lying flat. */
export function fallen(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  light: PeaksLight,
) {
  c.save();
  c.translate(x, y);
  c.scale(1, 0.45);
  c.rotate(hash01(seed, 1) * Math.PI * 2);
  c.beginPath();
  c.moveTo(-s, 0);
  c.quadraticCurveTo(-s * 0.1, -s * 0.62, s, 0);
  c.quadraticCurveTo(-s * 0.1, s * 0.62, -s, 0);
  c.closePath();
  const col = [PEAKS.leaf, PEAKS.leafLit, PEAKS.leafDeep][
    Math.floor(hash01(seed, 2) * 3)
  ];
  c.fillStyle = css(aired(light, col, (hash01(seed, 3) - 0.5) * 0.3));
  c.fill();
  ink(c, 1.5, 0.6);
  c.beginPath();
  c.moveTo(-s * 1.2, 0);
  c.lineTo(s * 0.7, 0);
  ink(c, 1.1, 0.45);
  c.restore();
}

const LOGS = { w: 570, h: 200 } as const;
export const COUNTED = { w: 700, h: 220 } as const;
/** Pyranda's chestnuts, laid in rows to be counted: forty-six of them. */
export function counted(c: Ctx, light: PeaksLight) {
  let id = 0;
  [11, 12, 11, 12].forEach((n, row) => {
    const near = 0.8 + row * 0.12,
      y = 40 + row * 42 + row * row * 3,
      gap = 50 * near;
    for (let i = 0; i < n; i++, id++)
      chestnut(
        c,
        COUNTED.w / 2 + (i - (n - 1) / 2) * gap + (hash01(id, 661) - 0.5) * 9,
        y + (hash01(id, 662) - 0.5) * 8,
        23 * near,
        (hash01(id, 663) - 0.5) * 0.9,
        light,
      );
  });
}

export const HEARTHHOLLOW_WOODPILE_SET = {
  id: "hearthhollow-woodpile",
  pictures: {
    "hearthhollow-chestnuts": { ...COUNTED, paint: (c) => counted(c, DUSK) },
    // The pile's front row, a prop: whoever hides in the pile is behind it.
    "hearthhollow-logs": {
      ...LOGS,
      paint: (c) =>
        woodpile(
          c,
          { x: 270, y: 166, w: 500, rows: 2, r: 45, seed: 655 },
          DUSK,
        ),
    },
  },
} satisfies ScenerySet;
