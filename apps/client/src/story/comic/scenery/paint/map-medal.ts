/**
 * The night map's medals: thick struck metal in each Keeper's color, a
 * beaded rim round a sunk enamel face, and the place's sign raised on it.
 */
import { bloom, css, mix, type Ctx, type RGB } from "./brush";
import {
  bar,
  block,
  CREAM,
  DISC,
  INK,
  line,
  lit,
  MOON,
  shaded,
  solid,
} from "./map-ink";

const circle = (c: Ctx, r: number, y = 0) => {
  c.beginPath();
  c.arc(0, y, r, 0, Math.PI * 2);
};
/** Where the rim meets the face, of the radius; how thick the medal is. */
const FACE = 0.76;
const THICK = 0.17;
const BEADS = 28;

/** A place's sign, raised, about (0, 0): 1 unit is the medal's radius. */
type Sign = (c: Ctx, col: RGB) => void;

const SIGNS: Record<number, Sign> = {
  // Stonewool Vale: three pillars under a lintel.
  1: (c, col) => {
    for (const x of [-0.3, 0, 0.3]) {
      bar(c, x - 0.09, -0.3, 0.18, 0.66, col, { round: 0.8, outline: 0.05 });
      bar(c, x - 0.13, -0.32, 0.26, 0.09, col, { foot: 0.3, outline: 0.05 });
    }
    bar(c, -0.5, -0.48, 1, 0.17, lit(col, 0.12), { outline: 0.06 });
    bar(c, -0.54, 0.34, 1.08, 0.15, col, { outline: 0.06 });
  },
  // The Shallows: a wave curling over.
  2: (c, col) => {
    solid(
      c,
      (p) => {
        p.beginPath();
        p.moveTo(-0.6, 0.44);
        p.bezierCurveTo(-0.56, -0.06, -0.24, -0.56, 0.16, -0.5);
        p.bezierCurveTo(0.5, -0.44, 0.54, -0.1, 0.3, -0.02);
        p.bezierCurveTo(0.36, -0.2, 0.18, -0.26, 0.08, -0.16);
        p.bezierCurveTo(-0.06, 0, 0.12, 0.26, 0.6, 0.28);
        p.lineTo(0.56, 0.44);
        p.closePath();
      },
      { x: -0.6, y: -0.5, w: 1.2, h: 0.94 },
      col,
      { outline: 0.06 },
    );
    // Its foam along the crest, and the water drawn up its back.
    c.beginPath();
    c.moveTo(-0.38, -0.12);
    c.bezierCurveTo(-0.22, -0.38, 0, -0.46, 0.18, -0.42);
    line(c, 0.1, CREAM, 0.85);
    for (const [x, y] of [
      [-0.42, 0.34],
      [-0.24, 0.36],
    ]) {
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + 0.04, 0, x + 0.26, -0.24);
      line(c, 0.05, shaded(col, 0.6), 0.8);
    }
  },
  // The Lantern Gardens: a paper lantern, lit from within.
  3: (c, col) => {
    c.beginPath();
    c.moveTo(0, -0.66);
    c.lineTo(0, -0.46);
    c.moveTo(0, 0.42);
    c.lineTo(0, 0.64);
    line(c, 0.09, lit(col, 0.3));
    const body = (p: Ctx) => {
      p.beginPath();
      p.ellipse(0, -0.02, 0.45, 0.36, 0, 0, Math.PI * 2);
    };
    solid(c, body, { x: -0.45, y: -0.38, w: 0.9, h: 0.72 }, col, {
      outline: 0,
    });
    const glow = c.createRadialGradient(0, 0.02, 0.02, 0, 0, 0.4);
    glow.addColorStop(0, css(CREAM, 0.95));
    glow.addColorStop(1, css(CREAM, 0));
    body(c);
    c.fillStyle = glow;
    c.fill();
    for (const k of [0.36, 0.78])
      for (const side of [-1, 1]) {
        c.beginPath();
        c.ellipse(
          0,
          -0.02,
          0.45 * k,
          0.36,
          0,
          -Math.PI / 2,
          Math.PI / 2,
          side < 0,
        );
        line(c, 0.035, shaded(col, 0.5), 0.75);
      }
    body(c);
    line(c, 0.06, INK);
    bar(c, -0.2, -0.46, 0.4, 0.12, lit(col, 0.2), { outline: 0.05 });
    bar(c, -0.2, 0.32, 0.4, 0.12, col, { outline: 0.05 });
  },
  // Dozy Heights: a moon and its star.
  4: (c, col) => {
    solid(
      c,
      (p) => {
        p.beginPath();
        p.arc(-0.02, 0, 0.54, Math.PI * 0.3, Math.PI * 1.7);
        p.arc(0.2, 0, 0.44, Math.PI * 1.62, Math.PI * 0.38, true);
        p.closePath();
      },
      { x: -0.56, y: -0.54, w: 0.9, h: 1.08 },
      col,
      { round: 0.6, outline: 0.06 },
    );
    const star = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 0.075 : 0.18;
      return [0.3 + Math.cos(a) * r, -0.06 + Math.sin(a) * r] as const;
    });
    block(c, star, mix(col, CREAM, 0.6), { outline: 0.045 });
  },
  // The Prism's garden: a cut stone, each facet its own light.
  5: (c, col) => {
    const [l, ml, mr, r] = [-0.56, -0.22, 0.22, 0.56];
    const girdle = -0.12,
      crown = -0.46,
      tip = 0.56;
    for (const [pts, tone] of [
      [
        [
          [l, girdle],
          [-0.32, crown],
          [ml, girdle],
        ],
        lit(col, 0.45),
      ],
      [
        [
          [ml, girdle],
          [-0.32, crown],
          [0.32, crown],
          [mr, girdle],
        ],
        lit(col, 0.7),
      ],
      [
        [
          [mr, girdle],
          [0.32, crown],
          [r, girdle],
        ],
        shaded(col, 0.12),
      ],
      [
        [
          [l, girdle],
          [ml, girdle],
          [0, tip],
        ],
        lit(col, 0.12),
      ],
      [
        [
          [ml, girdle],
          [mr, girdle],
          [0, tip],
        ],
        shaded(col, 0.22),
      ],
      [
        [
          [mr, girdle],
          [r, girdle],
          [0, tip],
        ],
        shaded(col, 0.5),
      ],
    ] as const)
      block(c, pts, tone, { top: 0, foot: 0.12, outline: 0.045 });
  },
  // The canyon: a flame, its heart pale.
  6: (c, col) => {
    const flame = (p: Ctx) => {
      p.beginPath();
      p.moveTo(0.06, -0.64);
      p.bezierCurveTo(0.1, -0.28, 0.5, -0.12, 0.44, 0.24);
      p.bezierCurveTo(0.36, 0.64, -0.36, 0.64, -0.44, 0.22);
      p.bezierCurveTo(-0.47, 0.02, -0.38, -0.14, -0.3, -0.28);
      p.bezierCurveTo(-0.26, -0.12, -0.22, -0.06, -0.13, -0.04);
      p.bezierCurveTo(-0.14, -0.28, -0.06, -0.5, 0.06, -0.64);
      p.closePath();
    };
    solid(c, flame, { x: -0.46, y: -0.64, w: 0.92, h: 1.2 }, col, {
      top: 0.1,
      foot: 0.35,
      round: 0.3,
      outline: 0.06,
    });
    c.save();
    c.translate(0, 0.24);
    c.scale(0.52, 0.52);
    flame(c);
    c.fillStyle = css(mix(col, CREAM, 0.75));
    c.fill();
    c.restore();
  },
  // Coilworks: a bolt.
  7: (c, col) =>
    block(
      c,
      [
        [0.2, -0.64],
        [-0.4, 0.1],
        [-0.06, 0.1],
        [-0.2, 0.64],
        [0.4, -0.12],
        [0.06, -0.12],
        [0.2, -0.64],
      ],
      col,
      { round: 0.45, outline: 0.06 },
    ),
};

/** The metal: its edge under it, its rim lit from above, a bead at each step. */
function rim(c: Ctx, col: RGB) {
  bloom(c, 0.14, THICK + 0.34, 1.36, 1.16, INK, 0.85);
  c.beginPath();
  c.arc(0, THICK, 1, 0, Math.PI);
  c.arc(0, 0, 1, Math.PI, 0);
  c.closePath();
  c.fillStyle = css(shaded(col, 0.62));
  c.fill();
  line(c, 0.09, INK);
  solid(c, (p) => circle(p, 1), { x: -1, y: -1, w: 2, h: 2 }, col, {
    top: 0.62,
    foot: 0.55,
    round: 0.35,
    outline: 0.08,
  });
  for (let i = 0; i < BEADS; i++) {
    const a = (i / BEADS) * Math.PI * 2,
      x = Math.cos(a) * (FACE + 1) * 0.5,
      y = Math.sin(a) * (FACE + 1) * 0.5;
    c.beginPath();
    c.arc(x, y + 0.012, 0.045, 0, Math.PI * 2);
    c.fillStyle = css(shaded(col, 0.6));
    c.fill();
    c.beginPath();
    c.arc(x, y - 0.012, 0.032, 0, Math.PI * 2);
    c.fillStyle = css(lit(col, 0.5));
    c.fill();
  }
}

/** The face, sunk into the rim: the rim's shade falls across its top. */
function face(c: Ctx, col: RGB) {
  circle(c, FACE);
  const g = c.createRadialGradient(-0.1, 0.24, 0.05, 0, 0, FACE);
  g.addColorStop(0, css(mix(col, INK, 0.66)));
  g.addColorStop(1, css(mix(col, INK, 0.86)));
  c.fillStyle = g;
  c.fill();
  c.save();
  circle(c, FACE);
  c.clip();
  c.beginPath();
  c.arc(0, 0.11, FACE + 0.02, 0, Math.PI * 2);
  c.rect(1.2, -1.2, -2.4, 2.4);
  c.fillStyle = css(INK, 0.6);
  c.fill("evenodd");
  c.restore();
  circle(c, FACE);
  line(c, 0.05, INK);
  // The rim's inner edge catches light at its foot.
  c.beginPath();
  c.arc(0, 0, FACE + 0.03, Math.PI * 0.12, Math.PI * 0.88);
  line(c, 0.035, MOON, 0.6);
}

/** Region `order`'s medal at (x, y); one with no sign yet is blank. */
export function medal(
  c: Ctx,
  order: number,
  [x, y]: readonly [number, number],
  col: RGB,
) {
  c.save();
  c.translate(x, y);
  c.scale(DISC, DISC);
  rim(c, col);
  face(c, col);
  const sign = SIGNS[order];
  if (sign) {
    bloom(c, 0.06, 0.14, 0.62, 0.6, INK, 0.8);
    c.scale(0.94, 0.94);
    sign(c, col);
  }
  c.restore();
}
