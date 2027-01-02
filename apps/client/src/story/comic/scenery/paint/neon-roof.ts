/**
 * Pieces of the tram depot's roof in Coilworks, for the world trail: its tube
 * signs, its brick parapet, a water tank, an air unit. Their colors are the
 * Neon Rooftop court's own (courts/neon-rooftop.ts). The signs are shapes, not
 * words. (The comic's roof is modeled: scripts/comic-blender/coil_neon.)
 */
import { FRAME } from "../vale-frame";
import {
  bloom,
  css,
  hash01,
  hex,
  ink,
  mix,
  pen,
  type Ctx,
  type RGB,
} from "./brush";
import {
  form,
  plate,
  slab,
  stormShade,
  footprint,
  underfoot,
} from "./coilworks-form";
import { COIL } from "./coilworks-palette";

const { w: W } = FRAME;
export const NEON = {
  pink: [255, 58, 168] as RGB,
  cyan: [38, 226, 255] as RGB,
  amber: [255, 190, 64] as RGB,
  violet: [168, 96, 255] as RGB,
  floor: hex("#53576f"),
  floorLit: hex("#8d91ab"),
  brick: hex("#6a3b45"),
  tower: hex("#3a2c5e"),
};
/** The parapet's cap and foot; the floor starts at its foot. */
const CAP = 474,
  FOOT = 600;

/** A bent glass tube along a path: its light in the air, then its core. */
function tube(c: Ctx, path: (p: Ctx) => void, col: RGB, w: number, on = true) {
  c.lineJoin = c.lineCap = "round";
  if (on)
    for (const [k, a, blur] of [
      [7, 0.42, 14],
      [2.6, 0.7, 4],
    ] as const) {
      c.save();
      c.filter = `blur(${blur}px)`;
      path(c);
      c.lineWidth = pen(w * k);
      c.strokeStyle = css(col, a);
      c.stroke();
      c.restore();
    }
  path(c);
  c.lineWidth = pen(w + 3);
  c.strokeStyle = css(COIL.night, 0.8);
  c.stroke();
  path(c);
  c.lineWidth = pen(w);
  c.strokeStyle = css(
    on ? mix(col, [255, 255, 255], 0.35) : mix(col, COIL.night, 0.6),
  );
  c.stroke();
  if (!on) return;
  path(c);
  c.lineWidth = pen(w * 0.36);
  c.strokeStyle = css([255, 255, 255], 0.9);
  c.stroke();
}

type Mark = "bolt" | "cup" | "star" | "tram" | "gear";
const MARKS: Record<Mark, (p: Ctx, s: number) => void> = {
  bolt: (p, s) => {
    p.moveTo(s * 0.16, -s * 0.5);
    p.lineTo(-s * 0.26, s * 0.06);
    p.lineTo(-s * 0.02, s * 0.06);
    p.lineTo(-s * 0.16, s * 0.5);
    p.lineTo(s * 0.28, -s * 0.1);
    p.lineTo(s * 0.03, -s * 0.1);
    p.closePath();
  },
  // A cup of boba: the Volt Boba truck's.
  cup: (p, s) => {
    p.moveTo(-s * 0.27, -s * 0.22);
    p.lineTo(-s * 0.18, s * 0.46);
    p.lineTo(s * 0.18, s * 0.46);
    p.lineTo(s * 0.27, -s * 0.22);
    p.closePath();
    p.moveTo(-s * 0.32, -s * 0.22);
    p.lineTo(s * 0.32, -s * 0.22);
    p.moveTo(s * 0.02, -s * 0.22);
    p.lineTo(s * 0.12, -s * 0.52);
    for (const [x, y] of [
      [-0.08, 0.34],
      [0.08, 0.34],
      [0, 0.2],
    ]) {
      p.moveTo(s * (x + 0.05), s * y);
      p.arc(s * x, s * y, s * 0.05, 0, Math.PI * 2);
    }
  },
  star: (p, s) => {
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI / 2 + (k * Math.PI) / 5,
        r = s * (k % 2 ? 0.21 : 0.5);
      if (k) p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else p.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    p.closePath();
  },
  tram: (p, s) => {
    p.roundRect(-s * 0.48, -s * 0.2, s * 0.96, s * 0.46, s * 0.1);
    for (const x of [-0.36, -0.1, 0.16])
      p.roundRect(s * x, -s * 0.1, s * 0.19, s * 0.16, s * 0.03);
    for (const x of [-0.24, 0.24]) {
      p.moveTo(s * (x + 0.08), s * 0.34);
      p.arc(s * x, s * 0.34, s * 0.08, 0, Math.PI * 2);
    }
    p.moveTo(0, -s * 0.2);
    p.lineTo(s * 0.22, -s * 0.46);
  },
  gear: (p, s) => {
    for (let k = 0; k < 32; k++) {
      const a = (k / 32) * Math.PI * 2,
        r = s * (k % 4 < 2 ? 0.46 : 0.35);
      if (k) p.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      else p.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    p.closePath();
    p.moveTo(s * 0.15, 0);
    p.arc(0, 0, s * 0.15, 0, Math.PI * 2);
  },
};

/** A sign on its frame, standing on the parapet: a dark board and its marks. */
export function sign(
  c: Ctx,
  x: number,
  foot: number,
  w: number,
  h: number,
  marks: readonly (readonly [Mark, RGB])[],
  edge: RGB,
) {
  const top = foot - h - 46;
  for (const d of [-0.36, 0.36]) {
    slab(c, x + d * w - 6, top + h * 0.5, 12, foot - top - h * 0.5, COIL.iron, {
      line: 2,
      brushed: "upright",
    });
    c.beginPath();
    c.moveTo(x + d * w, foot - 6);
    c.lineTo(x + d * w * 0.4, top + h);
    ink(c, 3.4, 0.9);
  }
  slab(c, x - w / 2, top, w, h, COIL.night, {
    line: 3,
    r: 16,
    grain: 0.3,
    round: 0.5,
    foot: 0,
  });
  tube(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2 + 14, top + 14, w - 28, h - 28, 10);
    },
    edge,
    5,
  );
  const s = Math.min(h * 0.66, (w * 0.86) / marks.length);
  marks.forEach(([mark, col], i) => {
    const mx = x + (i - (marks.length - 1) / 2) * s * 1.22,
      my = top + h / 2;
    c.save();
    c.translate(mx, my);
    tube(
      c,
      (p) => {
        p.beginPath();
        MARKS[mark](p, s);
      },
      col,
      7,
    );
    c.restore();
  });
}

export function parapet(c: Ctx) {
  slab(c, -10, CAP, W + 20, FOOT - CAP, mix(NEON.brick, COIL.night, 0.25), {
    line: 0,
    grain: 0.6,
    foot: 0.55,
    round: 0.4,
    pattern: (p) => {
      for (let row = 0; row * 17 < FOOT - CAP; row++) {
        p.fillStyle = css(COIL.night, 0.5);
        p.fillRect(-10, CAP + row * 17, W + 20, 2.4);
        for (let x = (row % 2) * 23 - 20; x < W; x += 46) {
          p.fillStyle = css(COIL.night, 0.45);
          p.fillRect(x, CAP + row * 17, 2.4, 17);
          const n = hash01(x, row);
          if (n > 0.78) {
            p.fillStyle = css(n > 0.9 ? COIL.steelLit : COIL.night, 0.16);
            p.fillRect(x + 2, CAP + row * 17 + 2, 44, 15);
          }
        }
      }
    },
  });
  slab(c, -10, CAP - 16, W + 20, 24, COIL.steelLit, {
    line: 2.6,
    brushed: "along",
    foot: 0.4,
    round: 0.6,
    pattern: (p) => {
      for (const [x, col] of [
        [650, NEON.pink],
        [1500, NEON.amber],
        [2380, NEON.cyan],
        [3150, NEON.violet],
      ] as const)
        bloom(p, x, CAP - 6, 320, 26, col, 0.75);
      for (let x = 100; x < W; x += 240) {
        p.beginPath();
        p.moveTo(x, CAP - 16);
        p.lineTo(x, CAP + 8);
        ink(p, 1.8, 0.7);
      }
    },
  });
  // Caged lamps along the brick, as on the court.
  for (let x = 330; x < W; x += 740) {
    slab(c, x - 13, CAP + 24, 26, 12, COIL.iron, { line: 1.8, r: 4 });
    c.beginPath();
    c.arc(x, CAP + 40, 8, 0, Math.PI * 2);
    c.fillStyle = css(COIL.glassCore);
    c.fill();
    ink(c, 1.6);
    bloom(c, x, CAP + 62, 120, 74, COIL.glassLit, 0.42);
  }
}

/** The roof's water tank on its stand, as the court's. */
export function waterTank(c: Ctx, x: number, y: number, s: number) {
  stormShade(c, (h) => underfoot(h, x, y, s * 1.1));
  for (const d of [-0.4, -0.14, 0.14, 0.4])
    slab(c, x + d * s - 6, y - s * 0.56, 12, s * 0.56, COIL.iron, {
      line: 2,
      brushed: "upright",
    });
  c.beginPath();
  c.moveTo(x - s * 0.4, y - s * 0.5);
  c.lineTo(x + s * 0.4, y - s * 0.06);
  c.moveTo(x + s * 0.4, y - s * 0.5);
  c.lineTo(x - s * 0.4, y - s * 0.06);
  ink(c, 3, 0.85);
  slab(c, x - s * 0.5, y - s * 1.32, s, s * 0.78, COIL.wood, {
    line: 2.6,
    brushed: "upright",
    foot: 0.3,
    pattern: (p) => {
      for (let k = -6; k <= 6; k++) {
        p.beginPath();
        p.moveTo(x + (k / 13) * s, y - s * 1.32);
        p.lineTo(x + (k / 13) * s, y - s * 0.54);
        ink(p, 1.7, 0.45);
      }
      for (const t of [0.16, 0.5, 0.84]) {
        p.fillStyle = css(COIL.steelDeep, 0.9);
        p.fillRect(x - s * 0.5, y - s * (1.32 - 0.78 * t), s, 7);
      }
    },
  });
  plate(
    c,
    [
      [x - s * 0.57, y - s * 1.3],
      [x, y - s * 1.68],
      [x + s * 0.57, y - s * 1.3],
    ],
    COIL.steel,
    { line: 2.6 },
  );
}

export function acUnit(c: Ctx, x: number, y: number, s: number) {
  stormShade(c, (h) => footprint(h, x, y + 8, s * 1.05, 26));
  slab(c, x - s / 2, y - s * 0.72, s, s * 0.72, COIL.steel, {
    line: 2.5,
    r: 5,
    foot: 0.4,
  });
  for (const d of [-0.24, 0.24]) {
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(x + d * s, y - s * 0.38, s * 0.19, 0, Math.PI * 2);
      },
      { x: x + d * s - s * 0.19, y: y - s * 0.57, w: s * 0.38, h: s * 0.38 },
      COIL.night,
      { line: 2.2, grain: 0.2 },
    );
    for (let k = 0; k < 5; k++) {
      const a = k * 1.257 + 0.3;
      c.beginPath();
      c.moveTo(x + d * s, y - s * 0.38);
      c.quadraticCurveTo(
        x + d * s + Math.cos(a) * s * 0.1,
        y - s * 0.38 + Math.sin(a) * s * 0.1,
        x + d * s + Math.cos(a + 0.5) * s * 0.16,
        y - s * 0.38 + Math.sin(a + 0.5) * s * 0.16,
      );
      c.lineCap = "round";
      c.lineWidth = pen(s * 0.055);
      c.strokeStyle = css(COIL.steelLit, 0.85);
      c.stroke();
    }
  }
}
