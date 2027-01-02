/**
 * What stands and lies about the Magnet Yard, for the world trail: horseshoe
 * magnets, carts, buckets and hammers stuck to them. (The comic's yard is
 * modeled: scripts/comic-blender/coil_magnets.)
 */

import { css, ink, mix, pen, type Ctx, type RGB } from "./brush";
import { form, plate, slab, thickness } from "./coilworks-form";
import { COIL } from "./coilworks-palette";

/** The sheen down a horseshoe's round bar: bright by one edge, dark by the other. */
function barLight(
  c: Ctx,
  {
    x,
    foot,
    h,
    w,
    t,
  }: { x: number; foot: number; h: number; w: number; t: number },
) {
  const sheen = (g: CanvasGradient) => {
    g.addColorStop(0, css(COIL.night, 0.35));
    g.addColorStop(0.26, css(COIL.cream, 0.42));
    g.addColorStop(0.44, css(COIL.cream, 0));
    g.addColorStop(1, css(COIL.night, 0.5));
    return g;
  };
  const bend = foot - w * 0.5;
  for (const [from, to] of [
    [x - w / 2, x - w / 2 + t],
    [x + w / 2, x + w / 2 - t],
  ]) {
    c.fillStyle = sheen(c.createLinearGradient(from, 0, to, 0));
    c.fillRect(Math.min(from, to), foot - h, t, bend - (foot - h));
  }
  c.fillStyle = sheen(
    c.createRadialGradient(x, bend, w / 2, x, bend, w / 2 - t),
  );
  c.fillRect(x - w / 2, bend, w, w / 2);
}

/**
 * A horseshoe magnet on its cradle, `h` high: a gatepost. Its side shows
 * toward the gate (`inward`, 1 right or -1 left), away from the lamps.
 */
export function horseshoe(
  c: Ctx,
  x: number,
  foot: number,
  h: number,
  col: RGB,
  inward: 1 | -1,
) {
  const w = h * 0.56,
    t = w * 0.29,
    deep = [inward * t * 0.42, -t * 0.26] as const;
  const path = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - w / 2, foot - h);
    p.lineTo(x - w / 2 + t, foot - h);
    p.lineTo(x - w / 2 + t, foot - w * 0.5);
    p.arc(x, foot - w * 0.5, w / 2 - t, Math.PI, 0, true);
    p.lineTo(x + w / 2 - t, foot - h);
    p.lineTo(x + w / 2, foot - h);
    p.lineTo(x + w / 2, foot - w * 0.5);
    p.arc(x, foot - w * 0.5, w / 2, 0, Math.PI);
    p.closePath();
  };
  thickness(c, path, mix(col, COIL.night, 0.55), deep, 3);
  // The ends of its two poles, bare steel, lit from the sky.
  for (const px of [x - w / 2, x + w / 2 - t])
    plate(
      c,
      [
        [px, foot - h],
        [px + deep[0], foot - h + deep[1]],
        [px + t + deep[0], foot - h + deep[1]],
        [px + t, foot - h],
      ],
      COIL.steelLit,
      { line: 3, foot: 0, round: 0.4 },
    );
  form(c, path, { x: x - w / 2, y: foot - h, w, h }, col, {
    line: 3,
    grain: 0.7,
    foot: 0.4,
    pattern: (p) => {
      p.fillStyle = css(COIL.steelLit);
      p.fillRect(x - w / 2, foot - h, w, h * 0.17);
      p.fillStyle = css(COIL.night, 0.5);
      p.fillRect(x - w / 2, foot - h * 0.83, w, 4);
      barLight(p, { x, foot, h, w, t });
    },
  });
  // The concrete cradle its bend stands in, bolted down.
  plate(
    c,
    [
      [x - w * 0.5, foot - w * 0.2],
      [x + w * 0.5, foot - w * 0.2],
      [x + w * 0.62, foot + 10],
      [x - w * 0.62, foot + 10],
    ],
    COIL.slate,
    { line: 2.6, grain: 0.8, foot: 0.4 },
  );
  for (const d of [-0.42, 0.42])
    slab(c, x + d * w - 9, foot - 14, 18, 12, COIL.steelLit, { line: 2, r: 4 });
}

/** A handcart, tipped `turn`, stuck by its iron. */
export function cart(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  turn: number,
  col: RGB,
) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  slab(c, -s * 0.86, -s * 0.36, s * 0.44, s * 0.05, COIL.iron, {
    line: 1.8,
    r: 3,
  });
  plate(
    c,
    [
      [-s * 0.5, -s * 0.42],
      [s * 0.5, -s * 0.42],
      [s * 0.4, 0],
      [-s * 0.4, 0],
    ],
    col,
    {
      line: 2.3,
      grain: 0.7,
      foot: 0.3,
      pattern: (p) => {
        for (const yy of [-0.28, -0.14]) {
          p.beginPath();
          p.moveTo(-s * 0.5, s * yy);
          p.lineTo(s * 0.5, s * yy);
          ink(p, 1.6, 0.5);
        }
      },
    },
  );
  slab(c, -s * 0.54, -s * 0.46, s * 1.08, s * 0.07, COIL.steelLit, {
    line: 2,
    r: 3,
  });
  for (const d of [-0.25, 0.25]) {
    const box = { x: s * d - s * 0.16, y: -s * 0.1, w: s * 0.32, h: s * 0.32 };
    form(
      c,
      (p) => {
        p.beginPath();
        p.arc(s * d, s * 0.06, s * 0.16, 0, Math.PI * 2);
      },
      box,
      COIL.iron,
      { line: 2.2, grain: 0.2 },
    );
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI) / 3 + turn;
      c.beginPath();
      c.moveTo(
        s * d - Math.cos(a) * s * 0.13,
        s * 0.06 - Math.sin(a) * s * 0.13,
      );
      c.lineTo(
        s * d + Math.cos(a) * s * 0.13,
        s * 0.06 + Math.sin(a) * s * 0.13,
      );
      c.lineWidth = pen(4);
      c.strokeStyle = css(COIL.steelLit, 0.8);
      c.stroke();
    }
  }
  c.restore();
}

/** A tin bucket, `s` high, tipped `turn`. */
export function bucket(c: Ctx, x: number, y: number, s: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.beginPath();
  c.arc(0, -s * 0.94, s * 0.44, Math.PI * 1.06, Math.PI * 1.94);
  ink(c, s * 0.03 + 2, 0.95);
  plate(
    c,
    [
      [-s * 0.46, -s],
      [s * 0.46, -s],
      [s * 0.33, 0],
      [-s * 0.33, 0],
    ],
    COIL.steelLit,
    {
      line: 2.6,
      brushed: "upright",
      foot: 0.4,
      pattern: (p) => {
        for (const yy of [-0.72, -0.22]) {
          p.beginPath();
          p.moveTo(-s * 0.5, s * yy);
          p.quadraticCurveTo(0, s * (yy + 0.07), s * 0.5, s * yy);
          ink(p, 2, 0.5);
        }
      },
    },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(0, -s, s * 0.47, s * 0.12, 0, 0, Math.PI * 2);
    },
    { x: -s * 0.47, y: -s * 1.12, w: s * 0.94, h: s * 0.24 },
    COIL.steelDeep,
    { line: 2.6, grain: 0.3 },
  );
  c.restore();
}

/** A claw hammer held to the magnet by its head at (x, y), its wood hanging. */
export function hammer(c: Ctx, x: number, y: number, turn: number) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  slab(c, -7, 0, 14, 112, COIL.woodLit, {
    line: 2.2,
    r: 6,
    brushed: "upright",
  });
  slab(c, -8.5, 66, 17, 48, COIL.tram, { line: 2, r: 7 });
  // Its head: the claw curling down to the left, the face to the right.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(-10, -13);
      p.quadraticCurveTo(-34, -14, -44, 12);
      p.quadraticCurveTo(-28, 0, -10, 10);
      p.lineTo(16, 10);
      p.lineTo(18, 6);
      p.lineTo(28, 6);
      p.lineTo(28, 13);
      p.lineTo(40, 13);
      p.lineTo(40, -16);
      p.lineTo(28, -16);
      p.lineTo(28, -9);
      p.lineTo(18, -9);
      p.lineTo(16, -13);
      p.closePath();
    },
    { x: -44, y: -16, w: 84, h: 29 },
    COIL.steelLit,
    {
      line: 2.4,
      foot: 0.6,
      pattern: (p) => {
        p.fillStyle = css(COIL.cream, 0.6);
        p.fillRect(-26, -10, 42, 4);
        p.fillRect(29.5, -13, 9, 4);
      },
    },
  );
  c.restore();
}
