/**
 * Pillow Port (chapter 4): round plaster houses, each under a plump pillow of
 * a roof, corner tassels and all; street lamps, washing on a line, round
 * trees, and the dock the airship comes in to.
 */
import {
  blob,
  css,
  fbm,
  ink,
  mix,
  pen,
  rng,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { form, groundShade, lampLight } from "./heights-form";
import { HEIGHTS, lit, type Cloth, type HeightsLight } from "./heights-light";

export interface House {
  x: number;
  /** The ground its front stands on. */
  y: number;
  /** Its walls' width. */
  s: number;
  roof: Cloth;
  pattern: "stripes" | "dots" | "quilt";
  /** A chimney, and a nightcap pulled over it. */
  chimney?: "bare" | "nightcap";
  seed: number;
  far?: number;
}

const wallH = (s: number) => s * 0.62;
/** A house's top (its roof's crown), for what flies or sits over it. */
export const roofTop = (h: House) => h.y - h.s * 1.24;

export function houseShade(s: Ctx, h: House, light: HeightsLight) {
  groundShade(s, h.x, h.y + h.s * 0.03, h.s * 1.1, h.s * 0.9, light);
}

export function house(c: Ctx, h: House, light: HeightsLight) {
  const { x, y, s, seed, far = 0 } = h;
  const wh = wallH(s);
  if (h.chimney) chimney(c, h, light);
  // Walls: a round drum, a little wider at its foot.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - s * 0.44, y - wh);
      p.quadraticCurveTo(x - s * 0.52, y - wh * 0.4, x - s * 0.5, y);
      p.quadraticCurveTo(x, y + s * 0.09, x + s * 0.5, y);
      p.quadraticCurveTo(x + s * 0.52, y - wh * 0.4, x + s * 0.44, y - wh);
      p.closePath();
    },
    { x: x - s * 0.53, y: y - wh, w: s * 1.06, h: wh + s * 0.1 },
    HEIGHTS.plaster,
    light,
    {
      far,
      seed,
      grain: 0.35,
      pattern: (p) => {
        // The roof's shade on the wall, and a stone footing.
        const g = p.createLinearGradient(0, y - wh, 0, y - wh * 0.45);
        g.addColorStop(0, css(HEIGHTS.plumDeep, 0.6));
        g.addColorStop(1, css(HEIGHTS.plumDeep, 0));
        p.fillStyle = g;
        p.fillRect(x - s, y - wh, s * 2, wh);
        footing(p, x, y, s, seed);
      },
    },
  );
  // On the sunward third the window, on the other the round door.
  const d = light.side < 0 ? 1 : 1;
  doorway(c, x + d * s * 0.17, y + s * 0.03, s * 0.24, light, far);
  roundWindow(c, x - d * s * 0.22, y - wh * 0.44, s * 0.115, light, far);
  pillowRoof(c, h, light);
}

function footing(c: Ctx, x: number, y: number, s: number, seed: number) {
  const r = rng(seed + 2);
  for (let k = -5; k <= 5; k++) {
    const px = x + k * s * 0.098;
    c.beginPath();
    c.ellipse(
      px,
      y + s * 0.045 * (1 - (k / 5.5) ** 2) - s * 0.02,
      s * (0.045 + r() * 0.012),
      s * (0.03 + r() * 0.008),
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(mix(HEIGHTS.rockLit, HEIGHTS.rockBand, r()));
    c.fill();
    ink(c, 1.2, 0.4);
  }
}

function doorway(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
  far: number,
) {
  const h = w * 1.5;
  const arch = (p: Ctx, k: number) => {
    p.beginPath();
    p.moveTo(x - (w / 2) * k, y);
    p.lineTo(x - (w / 2) * k, y - h + w / 2);
    p.arc(x, y - h + w / 2, (w / 2) * k, Math.PI, 0);
    p.lineTo(x + (w / 2) * k, y);
    p.closePath();
  };
  const box = {
    x: x - w * 0.65,
    y: y - h - w * 0.2,
    w: w * 1.3,
    h: h + w * 0.2,
  };
  form(c, (p) => arch(p, 1.26), box, HEIGHTS.cream, light, {
    far,
    line: 1.6,
    round: 0.5,
  });
  form(c, (p) => arch(p, 1), box, HEIGHTS.door, light, {
    far,
    line: 1.5,
    round: 0.6,
    pattern: (p) => {
      for (const k of [-0.18, 0.16]) {
        p.beginPath();
        p.moveTo(x + k * w, y);
        p.lineTo(x + k * w, y - h);
        ink(p, 1.2, 0.4);
      }
    },
  });
  c.beginPath();
  c.arc(x + w * 0.28, y - h * 0.45, Math.max(1.4, w * 0.06), 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.gold);
  c.fill();
}

function roundWindow(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  light: HeightsLight,
  far: number,
) {
  const disc = (p: Ctx, k: number) => {
    p.beginPath();
    p.arc(x, y, r * k, 0, Math.PI * 2);
  };
  const box = { x: x - r * 1.3, y: y - r * 1.3, w: r * 2.6, h: r * 2.6 };
  form(c, (p) => disc(p, 1.24), box, HEIGHTS.cream, light, { far, line: 1.6 });
  // Lit from within at dusk; the sky's own blue by day.
  const g = c.createRadialGradient(x, y + r * 0.3, 0, x, y, r);
  const on = light.lamps;
  g.addColorStop(0, css(mix(light.sky[0][1], HEIGHTS.lampCore, on)));
  g.addColorStop(1, css(mix(HEIGHTS.plum, [246, 186, 104], on)));
  disc(c, 1);
  c.fillStyle = g;
  c.fill();
  c.beginPath();
  c.moveTo(x - r, y);
  c.lineTo(x + r, y);
  c.moveTo(x, y - r);
  c.lineTo(x, y + r);
  ink(c, 1.5, 0.65);
  disc(c, 1);
  ink(c, 1.4, 0.6);
}

/** A tassel: a small knot and its threads, hanging plumb. */
function tassel(c: Ctx, x: number, y: number, h: number, light: HeightsLight) {
  trace(c, [
    [x - h * 0.12, y + h * 0.3],
    [x + h * 0.12, y + h * 0.3],
    [x + h * 0.26, y + h],
    [x - h * 0.26, y + h],
  ]);
  c.fillStyle = css(lit(HEIGHTS.gold, 0.1, light));
  c.fill();
  ink(c, 1.3, 0.6);
  c.beginPath();
  c.arc(x, y + h * 0.18, h * 0.18, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.goldLit);
  c.fill();
  ink(c, 1.3, 0.6);
}

/** The seam's height at a roof's tips, and how far out they reach. */
const seamY = (y: number, s: number) => y - wallH(s) - s * 0.06;
const roofHalf = (s: number) => s * 0.76;

/** A pillow roof's outline, for its body and what lies on it. */
export function roofLine(p: Ctx, { x, y, s }: House) {
  const cy = seamY(y, s),
    half = roofHalf(s);
  p.beginPath();
  p.moveTo(x - half, cy - s * 0.05);
  p.bezierCurveTo(
    x - half * 0.72,
    cy - s * 0.2,
    x - half * 0.66,
    y - s * 1.26,
    x,
    y - s * 1.25,
  );
  p.bezierCurveTo(
    x + half * 0.66,
    y - s * 1.26,
    x + half * 0.72,
    cy - s * 0.2,
    x + half,
    cy - s * 0.05,
  );
  p.bezierCurveTo(
    x + half * 0.86,
    cy + s * 0.12,
    x + half * 0.6,
    cy + s * 0.25,
    x,
    cy + s * 0.24,
  );
  p.bezierCurveTo(
    x - half * 0.6,
    cy + s * 0.25,
    x - half * 0.86,
    cy + s * 0.12,
    x - half,
    cy - s * 0.05,
  );
  p.closePath();
}

/**
 * A pillow for a roof: two tips drawn out past the walls, a full crown, its
 * underside sagging round them, a piped seam from tip to tip, a button that
 * dimples it.
 */
export function pillowRoof(c: Ctx, h: House, light: HeightsLight) {
  const { x, y, s, far = 0 } = h;
  const cy = seamY(y, s),
    half = roofHalf(s);
  const col = HEIGHTS.cloth[h.roof];
  const path = (p: Ctx) => roofLine(p, h);
  const top = y - s * 1.27;
  const box = { x: x - half, y: top, w: half * 2, h: cy + s * 0.26 - top };
  const seam = (p: Ctx, dy = 0) => {
    p.beginPath();
    p.moveTo(x - half, cy - s * 0.05 + dy);
    p.quadraticCurveTo(x, cy + s * 0.24 + dy, x + half, cy - s * 0.05 + dy);
  };
  form(c, path, box, col, light, {
    far,
    seed: h.seed,
    grain: 0.32,
    cell: 1.5,
    round: 1,
    line: 2.4,
    pattern: (p) => {
      clothPattern(p, h, box, cy);
      // The underside, below the seam, in its own shade.
      p.save();
      p.beginPath();
      p.moveTo(x - half, cy - s * 0.05);
      p.quadraticCurveTo(x, cy + s * 0.24, x + half, cy - s * 0.05);
      p.lineTo(x + half, cy + s);
      p.lineTo(x - half, cy + s);
      p.closePath();
      p.fillStyle = css(HEIGHTS.plumDeep, 0.42);
      p.fill();
      p.restore();
      // Light over the crown, soft creases round the button.
      const g = p.createRadialGradient(
        x + light.side * s * 0.25,
        top + s * 0.14,
        0,
        x,
        top + s * 0.3,
        s * 0.7,
      );
      g.addColorStop(0, css(light.key, 0.5));
      g.addColorStop(1, css(light.key, 0));
      p.fillStyle = g;
      p.fillRect(box.x, box.y, box.w, box.h);
    },
  });
  // Piping along the seam.
  c.save();
  path(c);
  c.clip();
  seam(c);
  ink(c, 5, 0.45);
  seam(c);
  c.lineWidth = pen(3.4);
  c.strokeStyle = css(mix(HEIGHTS.cream, light.haze, far));
  c.stroke();
  c.restore();
  // The button, and the creases it pulls.
  const by = top + s * 0.3;
  for (const [dx, dy] of [
    [-0.17, -0.08],
    [0.17, -0.08],
    [-0.14, 0.1],
    [0.14, 0.1],
    [0, 0.14],
  ]) {
    c.beginPath();
    c.moveTo(x + dx * s * 0.28, by + dy * s * 0.28);
    c.quadraticCurveTo(
      x + dx * s * 0.6,
      by + dy * s * 0.75,
      x + dx * s,
      by + dy * s,
    );
    ink(c, 1.5, 0.34);
  }
  c.beginPath();
  c.ellipse(x, by, s * 0.04, s * 0.032, 0, 0, Math.PI * 2);
  c.fillStyle = css(HEIGHTS.gold);
  c.fill();
  ink(c, 1.5, 0.7);
  tassel(c, x - half, cy - s * 0.05, s * 0.17, light);
  tassel(c, x + half, cy - s * 0.05, s * 0.17, light);
}

function clothPattern(
  c: Ctx,
  h: House,
  box: { x: number; y: number; w: number; h: number },
  cy: number,
) {
  const { x, s } = h;
  const pale = css(HEIGHTS.cream, 0.5);
  if (h.pattern === "stripes") {
    // Stripes run over the crown and fan out to the seam.
    for (let k = -3; k <= 3; k++) {
      const a = k * 0.2;
      c.beginPath();
      c.moveTo(x + a * s * 0.45, box.y);
      c.quadraticCurveTo(
        x + a * s * 1.15,
        box.y + box.h * 0.4,
        x + a * s * 1.25,
        cy + s * 0.3,
      );
      c.lineWidth = pen(s * 0.075);
      c.strokeStyle = pale;
      c.stroke();
    }
  } else if (h.pattern === "dots") {
    for (let row = 0; row < 5; row++)
      for (let k = -4; k <= 4; k++) {
        const px = x + (k + (row % 2) * 0.5) * s * 0.18,
          py = box.y + s * (0.09 + row * 0.145) + Math.abs(px - x) * 0.16;
        c.beginPath();
        c.ellipse(px, py, s * 0.034, s * 0.03, 0, 0, Math.PI * 2);
        c.fillStyle = css(HEIGHTS.cream, 0.7);
        c.fill();
      }
  } else {
    for (let k = -6; k <= 6; k++)
      for (const dir of [-1, 1]) {
        c.beginPath();
        c.moveTo(x + k * s * 0.2 - dir * s * 0.3, box.y);
        c.quadraticCurveTo(
          x + k * s * 0.2,
          box.y + box.h * 0.4,
          x + k * s * 0.2 + dir * s * 0.42,
          box.y + box.h,
        );
        ink(c, 1.4, 0.22);
      }
  }
}

function chimney(c: Ctx, h: House, light: HeightsLight) {
  const { x, y, s, far = 0 } = h;
  const cx = x + s * 0.36,
    w = s * 0.17,
    top = y - s * 1.3,
    foot = y - s * 0.9;
  form(
    c,
    (p) => {
      p.beginPath();
      p.rect(cx - w / 2, top, w, foot - top);
    },
    { x: cx - w / 2, y: top, w, h: foot - top },
    HEIGHTS.plaster,
    light,
    { far, line: 1.8, seed: h.seed + 4 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(cx - w * 0.66, top - s * 0.035, w * 1.32, s * 0.055, 3);
    },
    { x: cx - w * 0.66, y: top - s * 0.035, w: w * 1.32, h: s * 0.055 },
    HEIGHTS.rockLit,
    light,
    { far, line: 1.8 },
  );
  if (h.chimney === "nightcap") nightcap(c, cx, top - s * 0.02, w * 1.5, light);
}

/** A nightcap pulled over something: its band, its flop, its pom. */
export function nightcap(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
) {
  const d = -light.side; // it flops away from the sun
  const tip: [number, number] = [x + d * w * 1.05, y - w * 0.28];
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - d * w * 0.5, y);
      p.bezierCurveTo(
        x - d * w * 0.5,
        y - w * 0.9,
        x + d * w * 0.2,
        y - w * 1.35,
        tip[0],
        tip[1],
      );
      p.bezierCurveTo(
        x + d * w * 0.6,
        y - w * 0.72,
        x + d * w * 0.5,
        y - w * 0.4,
        x + d * w * 0.5,
        y,
      );
      p.closePath();
    },
    { x: x - w * 1.1, y: y - w * 1.3, w: w * 2.2, h: w * 1.4 },
    HEIGHTS.plum,
    light,
    { line: 1.8, round: 0.8 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w * 0.6, y - w * 0.14, w * 1.2, w * 0.28, w * 0.14);
    },
    { x: x - w * 0.6, y: y - w * 0.14, w: w * 1.2, h: w * 0.28 },
    HEIGHTS.cream,
    light,
    { line: 1.6 },
  );
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(tip[0], tip[1] + w * 0.08, w * 0.19, 0, Math.PI * 2);
    },
    { x: tip[0] - w * 0.2, y: tip[1] - w * 0.1, w: w * 0.4, h: w * 0.4 },
    HEIGHTS.cream,
    light,
    { line: 1.6 },
  );
}

/** A street lamp, a globe on a crook, its foot at (x, y). */
export function streetLamp(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  light: HeightsLight,
  dir: -1 | 1 = 1,
) {
  // Its light on the ground under it.
  blob(
    c,
    x + dir * h * 0.24,
    y + h * 0.02,
    h * 0.62,
    h * 0.12,
    HEIGHTS.lamp,
    0.34 * light.lamps,
  );
  // The post, solid (what is behind it must not show in its edge), from
  // inside its foot.
  c.beginPath();
  c.moveTo(x, y - h * 0.04);
  c.lineTo(x, y - h * 0.8);
  c.bezierCurveTo(
    x,
    y - h * 1.08,
    x + dir * h * 0.24,
    y - h * 1.06,
    x + dir * h * 0.24,
    y - h * 0.84,
  );
  ink(c, h * 0.05 + 1.6, 1);
  c.lineWidth = pen(h * 0.05);
  c.strokeStyle = css(lit(HEIGHTS.goldDeep, 0.2, light));
  c.stroke();
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - h * 0.05, y - h * 0.06, h * 0.1, h * 0.06, 2);
    },
    { x: x - h * 0.05, y: y - h * 0.06, w: h * 0.1, h: h * 0.06 },
    HEIGHTS.goldDeep,
    light,
    { line: 1.4, lineAlpha: 1 },
  );
  const lx = x + dir * h * 0.24,
    ly = y - h * 0.74,
    r = h * 0.088;
  c.beginPath();
  c.arc(lx, ly, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(lx, ly, 0, lx, ly, r);
  g.addColorStop(0, css(mix(HEIGHTS.cream, HEIGHTS.lampCore, light.lamps)));
  g.addColorStop(1, css(mix(HEIGHTS.marbleShade, HEIGHTS.lamp, light.lamps)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.5, 1);
  lampLight(c, lx, ly, r, light);
}

/** A round tree: puffs dark inside, lit toward the sun. */
export function puffTree(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  seed: number,
  light: HeightsLight,
  far = 0,
) {
  const r = rng(seed);
  const base = HEIGHTS.leaf[seed % HEIGHTS.leaf.length];
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - h * 0.05, y - h * 0.5);
      p.quadraticCurveTo(x - h * 0.03, y - h * 0.15, x - h * 0.075, y);
      p.lineTo(x + h * 0.075, y);
      p.quadraticCurveTo(x + h * 0.03, y - h * 0.15, x + h * 0.05, y - h * 0.5);
      p.closePath();
    },
    { x: x - h * 0.08, y: y - h * 0.5, w: h * 0.16, h: h * 0.5 },
    HEIGHTS.bark,
    light,
    { far, line: 1.8, seed },
  );
  const cy = y - h * 0.66,
    R = h * 0.34;
  const ball = (px: number, py: number, pr: number, col: RGB) => {
    c.beginPath();
    c.arc(px, py, pr, 0, Math.PI * 2);
    c.fillStyle = css(mix(col, light.haze, far));
    c.fill();
  };
  const rim = Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2 + r() * 0.3;
    return [
      x + Math.cos(a) * R * 0.74,
      cy + Math.sin(a) * R * 0.66,
      R * (0.34 + r() * 0.12),
    ] as const;
  });
  // The outline: the canopy a hair larger in ink, under it.
  for (const [px, py, pr] of rim) ball(px, py, pr + pen(2.2) / 2, [52, 32, 40]);
  for (const [px, py, pr] of rim) ball(px, py, pr, lit(base, -0.9, light));
  ball(x, cy, R * 0.86, lit(base, -0.7, light));
  // Clumps of leaves, lighter toward the sun and the top.
  for (let i = 0; i < 90; i++) {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * 0.92;
    const u = Math.cos(a) * d,
      v = Math.sin(a) * d;
    const t = light.side * u * 0.75 - v * 0.7 + (r() - 0.5) * 0.5;
    ball(
      x + u * R * 0.95,
      cy + v * R * 0.88,
      R * (0.08 + r() * 0.08),
      lit(mix(base, HEIGHTS.cream, Math.max(0, t) * 0.18), t, light),
    );
  }
}

/** Washing on a line between two points: small cloths, hanging plumb. */
export function washing(
  c: Ctx,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  light: HeightsLight,
  seed: number,
) {
  const r = rng(seed);
  const sag = 12;
  const at = (t: number) =>
    [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + sag * 4 * t * (1 - t)] as const;
  c.beginPath();
  for (let i = 0; i <= 16; i++) {
    const [x, y] = at(i / 16);
    if (i) c.lineTo(x, y);
    else c.moveTo(x, y);
  }
  ink(c, 1.6, 0.7);
  const cloths = Object.values(HEIGHTS.cloth);
  const n = Math.max(2, Math.round((x1 - x0) / 34));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.7) / (n + 0.4);
    const [x, y] = at(t);
    const w = 15 + r() * 8,
      h = 17 + r() * 10;
    form(
      c,
      (p) => {
        p.beginPath();
        p.moveTo(x - w / 2, y);
        p.lineTo(x + w / 2, y);
        p.quadraticCurveTo(x + w * 0.42, y + h * 0.5, x + w * 0.54, y + h);
        p.quadraticCurveTo(x, y + h * 0.9, x - w * 0.46, y + h);
        p.closePath();
      },
      { x: x - w * 0.6, y, w: w * 1.2, h },
      r() < 0.4 ? HEIGHTS.cream : cloths[(r() * cloths.length) | 0],
      light,
      { line: 1.5, grain: 0.3, round: 0.6 },
    );
  }
}

/**
 * The dock: planks on posts, running out from a stone's edge over the cloud
 * from (x0, y0) to (x1, y1) at its near side, `deep` across.
 */
export function dock(
  c: Ctx,
  [x0, y0]: readonly [number, number],
  [x1, y1]: readonly [number, number],
  deep: number,
  light: HeightsLight,
) {
  const r = rng(91);
  const at = (t: number, k: number): [number, number] => [
    x0 + (x1 - x0) * t + k * deep * 0.5,
    y0 + (y1 - y0) * t - k * deep,
  ];
  // Braces and posts under it, down into the cloud.
  for (const t of [0.3, 0.62, 0.95]) {
    const [px, py] = at(t, 0.06);
    post(c, px, py + 96, 100, 13, light);
    c.beginPath();
    c.moveTo(px, py + 58);
    c.lineTo(px + (x0 < x1 ? -40 : 40), py + 8);
    ink(c, 7, 0.75);
    c.lineWidth = pen(5);
    c.strokeStyle = css(lit(HEIGHTS.wood, -0.3, light));
    c.stroke();
  }
  const n = Math.round(Math.abs(x1 - x0) / 17);
  for (let i = 0; i < n; i++) {
    const a = at(i / n, 0),
      b = at((i + 1) / n, 0),
      d = at((i + 1) / n, 1),
      e = at(i / n, 1);
    const col = mix(HEIGHTS.wood, HEIGHTS.woodLit, 0.25 + r() * 0.5);
    form(
      c,
      (p) => trace(p, [a, b, d, e]),
      {
        x: Math.min(a[0], b[0]),
        y: d[1],
        w: Math.abs(d[0] - a[0]) + 20,
        h: a[1] - d[1] + 6,
      },
      col,
      light,
      { line: 1.4, round: 0.3, grain: 0.7, seed: i, wood: "upright" },
    );
  }
  // Its edge: a stout beam.
  const beam: [number, number][] = [
    at(0, 0),
    at(1, 0),
    [at(1, 0)[0], at(1, 0)[1] + 11],
    [at(0, 0)[0], at(0, 0)[1] + 11],
  ];
  form(
    c,
    (p) => trace(p, beam),
    {
      x: Math.min(x0, x1),
      y: Math.min(y0, y1),
      w: Math.abs(x1 - x0),
      h: Math.abs(y1 - y0) + 12,
    },
    HEIGHTS.woodDeep,
    light,
    { line: 1.8, round: 0.4 },
  );
  // Mooring posts with a turn of rope; a lamp by the
  // town, clear of a ship that comes alongside.
  for (const t of [0.42, 0.72]) {
    const [px, py] = at(t, 0.12);
    post(c, px, py, 40, 13, light);
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.ellipse(px, py - 20 - k * 5, 9, 3, 0, 0, Math.PI);
      ink(c, 4.6, 0.6);
      c.lineWidth = pen(3);
      c.strokeStyle = css(lit(HEIGHTS.rope, 0.2, light));
      c.stroke();
    }
  }
  const [lx, ly] = at(0.2, 0.1);
  streetLamp(c, lx, ly, 108, light, x1 < x0 ? -1 : 1);
}

export function post(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  w: number,
  light: HeightsLight,
) {
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - w / 2, y - h, w, h, [w * 0.35, w * 0.35, 1, 1]);
    },
    { x: x - w / 2, y: y - h, w, h },
    HEIGHTS.wood,
    light,
    {
      line: 1.8,
      grain: 0.7,
      wood: "upright",
      seed: Math.round(x),
      pattern: (p) => {
        for (let k = -1; k <= 1; k++) {
          p.beginPath();
          p.moveTo(x + k * w * 0.24, y - h);
          p.lineTo(x + k * w * 0.24 + fbm(k, h, 3) * 2, y);
          ink(p, 1, 0.25);
        }
      },
    },
  );
}

/**
 * A broom stood on its bristles at (x, y), `h` tall, its handle leaning
 * `lean` across: whoever sweeps with it stands in front of it.
 */
export function broom(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  lean: number,
  light: HeightsLight,
) {
  const neck = 0.3 * h;
  const nx = x + lean * 0.3,
    ny = y - neck;
  c.beginPath();
  c.moveTo(nx, ny);
  c.lineTo(x + lean, y - h);
  ink(c, 6.4, 0.75);
  c.lineWidth = pen(4.4);
  c.strokeStyle = css(lit(HEIGHTS.woodLit, 0.2, light));
  c.stroke();
  const w = h * 0.15;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(nx - w * 0.3, ny);
      p.quadraticCurveTo(x - w * 0.9, y - neck * 0.5, x - w, y);
      p.quadraticCurveTo(x, y + 3, x + w * 1.1, y - 1);
      p.quadraticCurveTo(x + w * 0.9, y - neck * 0.5, nx + w * 0.3, ny);
      p.closePath();
    },
    { x: x - w, y: ny, w: w * 2.1, h: neck + 3 },
    HEIGHTS.rope,
    light,
    { line: 1.8, wood: "upright", grain: 1, seed: 51 },
  );
  // Its binding.
  c.beginPath();
  c.moveTo(nx - w * 0.42, ny + neck * 0.2);
  c.lineTo(nx + w * 0.44, ny + neck * 0.2);
  c.lineWidth = pen(3.4);
  c.strokeStyle = css(lit(HEIGHTS.cloth.rose, -0.2, light));
  c.stroke();
}
