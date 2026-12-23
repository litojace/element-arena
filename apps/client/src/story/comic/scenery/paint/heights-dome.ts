/**
 * The Observatory from outside (chapter 4): a round tower of the Cloud
 * Deck's marble with gold courses, under a plum dome that stands open to
 * the stars, its great telescope turned on the moon.
 */
import { css, hash01, ink, mix, pen, type Ctx } from "./brush";
import { form, groundShade, lampLight, solid } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

export function observatoryShade(
  s: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
) {
  groundShade(s, x, y, w * 1.1, w * 0.7, light);
}

/** Its front foot at (x, y), `w` across the tower. It looks up to the left. */
export function observatory(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
) {
  const h = w * 0.78,
    top = y - h,
    R = w * 0.56;
  // Behind the wall: the dome, a slit through it from the ring to its edge,
  // and the telescope standing in the dark of the slit.
  const dcy = top - w * 0.04;
  const angle = Math.PI * 1.28;
  const domePath = (p: Ctx) => {
    p.beginPath();
    p.arc(x, dcy, R, Math.PI, Math.PI * 2);
    p.closePath();
  };
  form(
    c,
    domePath,
    { x: x - R, y: dcy - R, w: R * 2, h: R },
    HEIGHTS.plum,
    light,
    {
      seed: 5,
      grain: 0.35,
      line: 2.4,
      pattern: (p) => ribsAndStars(p, x, dcy, R),
    },
  );
  slit(c, x, dcy, R, w * 0.105, angle, domePath);
  for (const { from, to, r0, r1, gold } of OUTSIDE)
    telescopeTube(
      c,
      x,
      dcy,
      angle,
      { from: from * w, to: to * w, r0: r0 * w, r1: r1 * w, gold },
      light,
    );
  // The tower.
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(x - w / 2, top);
      p.lineTo(x - w * 0.52, y);
      p.quadraticCurveTo(x, y + w * 0.09, x + w * 0.52, y);
      p.lineTo(x + w / 2, top);
      p.closePath();
    },
    { x: x - w * 0.53, y: top, w: w * 1.06, h: h + w * 0.1 },
    HEIGHTS.marble,
    light,
    {
      seed: 14,
      grain: 0.45,
      pattern: (p) => {
        // Courses of stone that curve round it, broken joints between.
        const rows = 9;
        for (let i = 1; i <= rows; i++) {
          const ry = top + (h * i) / rows;
          p.beginPath();
          p.moveTo(x - w * 0.53, ry);
          p.quadraticCurveTo(x, ry + (w * 0.09 * i) / rows, x + w * 0.53, ry);
          ink(p, 1.3, 0.28);
          for (let k = -5; k <= 5; k++) {
            const u = (k + (i % 2) * 0.5) / 5.5;
            const jx = x + Math.sin((u * Math.PI) / 2) * w * 0.51;
            const jy = ry + ((w * 0.09 * i) / rows) * 0.5 * (1 - u * u);
            p.beginPath();
            p.moveTo(jx, jy);
            p.lineTo(jx, jy - h / rows);
            ink(p, 1.1, 0.22);
          }
        }
        const g = p.createLinearGradient(0, top, 0, top + h * 0.28);
        g.addColorStop(0, css(HEIGHTS.plumDeep, 0.5));
        g.addColorStop(1, css(HEIGHTS.plumDeep, 0));
        p.fillStyle = g;
        p.fillRect(x - w, top, w * 2, h);
      },
    },
  );
  // The gold ring the dome turns on.
  form(
    c,
    (p) => {
      p.beginPath();
      p.roundRect(x - R * 1.03, dcy - w * 0.015, R * 2.06, w * 0.075, 5);
    },
    { x: x - R * 1.03, y: dcy - w * 0.02, w: R * 2.06, h: w * 0.08 },
    HEIGHTS.gold,
    light,
    { line: 2, grain: 0.3 },
  );
  door(c, x + w * 0.1, y + w * 0.04, w * 0.2, light);
  for (const u of [-0.3, 0.34])
    lancet(c, x + u * w, top + h * 0.42, w * 0.075, light);
}

/** Gold ribs from the crown down to the ring, and small gold stars. */
function ribsAndStars(c: Ctx, x: number, y: number, R: number) {
  for (let k = -4; k <= 4; k++) {
    c.beginPath();
    const left = k < 0;
    c.ellipse(
      x,
      y,
      Math.abs(k) * R * 0.245 + 0.5,
      R,
      0,
      left ? Math.PI : -Math.PI / 2,
      left ? Math.PI * 1.5 : 0,
    );
    c.lineWidth = pen(3);
    c.strokeStyle = css(HEIGHTS.gold, 0.75);
    c.stroke();
  }
  for (let k = 0; k < 26; k++) {
    const a = Math.PI * (1 + hash01(k, 5)),
      d = R * (0.35 + 0.55 * hash01(k, 6));
    c.beginPath();
    c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.3, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.goldLit, 0.7);
    c.fill();
  }
}

/** The dome's opening: a dark band `half` to each side, framed in gold. */
function slit(
  c: Ctx,
  x: number,
  y: number,
  R: number,
  half: number,
  angle: number,
  dome: (c: Ctx) => void,
) {
  c.save();
  dome(c);
  c.clip();
  c.translate(x, y);
  c.rotate(angle);
  const path = () => {
    c.beginPath();
    c.roundRect(R * 0.3, -half, R, half * 2, [half, 0, 0, half]);
  };
  path();
  c.fillStyle = css(mix(HEIGHTS.plumDeep, [24, 16, 56], 0.6));
  c.fill();
  path();
  ink(c, 6.5, 0.8);
  path();
  c.lineWidth = pen(4.2);
  c.strokeStyle = css(HEIGHTS.gold);
  c.stroke();
  c.restore();
  dome(c);
  ink(c, 2.4, 0.7);
}

/** One length of a telescope's tube: from `from` to `to` along it. */
export interface TubePart {
  from: number;
  to: number;
  /** Its radius at each end. */
  r0: number;
  r1: number;
  /** A gold band, or the marble-white tube. */
  gold?: boolean;
}

export function telescopeTube(
  c: Ctx,
  x: number,
  y: number,
  angle: number,
  { from, to, r0, r1, gold }: TubePart,
  light: HeightsLight,
) {
  const at = (d: number, side: number): [number, number] => [
    x + Math.cos(angle) * d - Math.sin(angle) * side,
    y + Math.sin(angle) * d + Math.cos(angle) * side,
  ];
  solid(
    c,
    [at(from, -r0), at(to, -r1), at(to, r1), at(from, r0)],
    gold ? HEIGHTS.gold : HEIGHTS.marble,
    light,
    { line: 2, grain: 0.2, round: 0.7 },
  );
}

/** The telescope outside, in parts of the tower's width. */
const OUTSIDE: readonly TubePart[] = [
  { from: 0.27, to: 0.5, r0: 0.055, r1: 0.065 },
  { from: 0.24, to: 0.285, r0: 0.07, r1: 0.07, gold: true },
  { from: 0.48, to: 0.86, r0: 0.075, r1: 0.085 },
  { from: 0.46, to: 0.51, r0: 0.083, r1: 0.083, gold: true },
  { from: 0.84, to: 0.9, r0: 0.1, r1: 0.1, gold: true },
];

function door(c: Ctx, x: number, y: number, w: number, light: HeightsLight) {
  const h = w * 1.6;
  const arch = (p: Ctx, k: number) => {
    p.beginPath();
    p.moveTo(x - (w / 2) * k, y);
    p.lineTo(x - (w / 2) * k, y - h + w / 2);
    p.arc(x, y - h + w / 2, (w / 2) * k, Math.PI, 0);
    p.lineTo(x + (w / 2) * k, y);
    p.closePath();
  };
  const box = {
    x: x - w * 0.7,
    y: y - h - w * 0.2,
    w: w * 1.4,
    h: h + w * 0.2,
  };
  form(c, (p) => arch(p, 1.3), box, HEIGHTS.gold, light, {
    line: 1.8,
    round: 0.5,
  });
  form(c, (p) => arch(p, 1), box, HEIGHTS.plumDeep, light, {
    line: 1.6,
    round: 0.5,
    pattern: (p) => {
      p.beginPath();
      p.moveTo(x, y);
      p.lineTo(x, y - h);
      ink(p, 1.4, 0.6);
    },
  });
}

/** A tall narrow window with a round head, lit at dusk. */
export function lancet(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  light: HeightsLight,
) {
  const shape = (p: Ctx, k: number) => {
    p.beginPath();
    p.roundRect(x - (w / 2) * k, y - w * k, w * k, w * 2.1 * k, [
      (w / 2) * k,
      (w / 2) * k,
      1,
      1,
    ]);
  };
  shape(c, 1.35);
  c.fillStyle = css(HEIGHTS.marbleShade);
  c.fill();
  ink(c, 1.4, 0.5);
  shape(c, 1);
  c.fillStyle = css(mix(HEIGHTS.plumDeep, HEIGHTS.lamp, light.lamps));
  c.fill();
  ink(c, 1.4, 0.6);
  lampLight(c, x, y, w * 0.5, light);
}
