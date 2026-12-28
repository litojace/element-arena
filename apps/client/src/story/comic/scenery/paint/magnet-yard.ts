/**
 * The Magnet Yard's far gate (chapter 7, panel 8): two horseshoe magnets for
 * gateposts, with everything metal stuck to them, in the storm. The same yard
 * on a fine evening is magnet-yard-evening.ts.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { css, hex, ink, mix, pen, type Ctx, type RGB } from "./brush";
import {
  footprint,
  form,
  plate,
  puddle,
  slab,
  stormShade,
  thickness,
  underfoot,
} from "./coilworks-form";
import { cinders } from "./coilworks-ground";
import { streetLamp } from "./coilworks-houses";
import { COIL } from "./coilworks-palette";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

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

const RUST = hex("#7c4a35");
/** Where the gate's magnets stand, and the line everything stands on. */
export const GATE = { left: 1290, right: 2310, foot: HY + 158 } as const;

/** One cart: its middle, its foot, its size, how it is tipped, its colour. */
export type CartAt = readonly [
  x: number,
  y: number,
  s: number,
  turn: number,
  col: RGB,
];

/** Carts on carts, by the heap, against each side of the fence. */
const HEAPS: readonly CartAt[] = [
  [250, GATE.foot + 8, 230, 0.04, COIL.wood],
  [520, GATE.foot + 14, 240, -0.05, RUST],
  [770, GATE.foot + 10, 220, 0.1, COIL.steel],
  [380, GATE.foot - 112, 220, 0.24, COIL.verdigris],
  [640, GATE.foot - 108, 220, -0.3, COIL.wood],
  [510, GATE.foot - 214, 200, 0.6, COIL.copperDeep],
  [2870, GATE.foot + 10, 220, -0.08, COIL.copperDeep],
  [3110, GATE.foot + 14, 240, 0.05, COIL.steel],
  [3370, GATE.foot + 8, 230, -0.04, COIL.wood],
  [2990, GATE.foot - 110, 220, 0.28, RUST],
  [3250, GATE.foot - 112, 220, -0.2, COIL.verdigris],
  [3120, GATE.foot - 216, 200, -0.55, COIL.wood],
];

/** A fence of rail ends to each side of the gate. */
export function yardFence(c: Ctx) {
  for (let x = 20; x < W; x += 74) {
    if (x > 1210 && x < 2400) continue;
    slab(c, x, HY - 40, 17, 168, COIL.steelDeep, {
      line: 2,
      brushed: "upright",
      foot: 0.5,
      far: 0.1,
    });
  }
  for (const [x, w] of [
    [-10, 1250],
    [2380, W - 2370],
  ] as const)
    for (const dy of [-14, 74])
      slab(c, x, HY + dy, w, 15, COIL.steel, { line: 2, brushed: "along" });
}

/** The gate's two magnets, red and blue. */
export function gateMagnets(c: Ctx) {
  horseshoe(c, GATE.left, GATE.foot, 420, COIL.tram, 1);
  horseshoe(
    c,
    GATE.right,
    GATE.foot,
    420,
    mix(COIL.west, COIL.night, 0.35),
    -1,
  );
}

/**
 * Small iron on the magnets: buckets, hammers. Each bucket's flat bottom
 * sits on a limb's straight side.
 */
export function stuckIron(c: Ctx) {
  const { foot } = GATE;
  bucket(c, 1175, HY - 40, 84, -1.52);
  bucket(c, 2425, HY - 6, 84, 1.52);
  bucket(c, 1336, foot - 6, 74, 0.5);
  hammer(c, 1373, HY - 96, 0.32);
  hammer(c, 2228, HY - 62, -0.28);
  hammer(c, 2394, HY - 158, 0.42);
}

export function magnetYard(c: Ctx) {
  const { left, right, foot } = GATE;
  cinders(c);
  yardFence(c);
  stormShade(c, (s) => {
    for (const x of [left, right]) underfoot(s, x, foot, 330);
    footprint(s, 480, foot + 36, 760, 50);
    footprint(s, 3110, foot + 36, 760, 50);
  });
  gateMagnets(c);
  for (const at of HEAPS) cart(c, ...at);
  stuckIron(c);
  stormShade(c, (s) => underfoot(s, 2620, foot + 26, 90));
  streetLamp(c, 2620, foot + 24, 430, "east", true, -1);
  puddle(c, 1010, 800, 160, COIL.west);
  puddle(c, 2640, 812, 190, COIL.east);
}

/** A bucket stuck to a magnet's foot, close to the eye, bottom left. */
export function nearBucket(c: Ctx) {
  // The top of the bar, then its face: the paint, and the bare pole.
  const [top, up, back] = [250, 34, 30];
  for (const [from, to, col] of [
    [-60, 190, mix(COIL.tram, COIL.cream, 0.32)],
    [190, 256, mix(COIL.steelLit, COIL.cream, 0.35)],
  ] as const)
    plate(
      c,
      [
        [from, top],
        [from - back, top - up],
        [to - back, top - up],
        [to, top],
      ],
      col,
      { line: 4, grain: 0.4, foot: 0, round: 0.4 },
    );
  const sheen = (p: Ctx) => {
    const g = p.createLinearGradient(0, top, 0, 510);
    g.addColorStop(0, css(COIL.cream, 0.1));
    g.addColorStop(0.14, css(COIL.cream, 0.34));
    g.addColorStop(0.32, css(COIL.cream, 0));
    p.fillStyle = g;
    p.fillRect(-60, top, 330, 260);
  };
  slab(c, -60, top, 250, 260, COIL.tram, {
    line: 4,
    grain: 0.7,
    foot: 0.55,
    pattern: sheen,
  });
  slab(c, 190, top, 66, 260, COIL.steelLit, {
    line: 4,
    brushed: "upright",
    foot: 0.55,
    pattern: sheen,
  });
  bucket(c, 257, 370, 230, 1.57);
}
