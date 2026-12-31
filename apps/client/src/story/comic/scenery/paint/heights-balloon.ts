/**
 * The dream airship's balloon from its own deck (chapter 4, panel 2): the
 * patchwork belly that fills the top of the picture, the gold ring its
 * gores meet in, and the ropes that hold the ship to it.
 */
import { css, ink, mix, pen, type Ctx } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, lit, type HeightsLight } from "./heights-light";

export interface Balloon {
  /** Its middle and radii, in the frame's units: most of it is over the top. */
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** A point on its belly: `u` -1..1 across, `v` 0 the widest part, 1 below. */
export const onBalloon = (b: Balloon, u: number, v: number) =>
  [b.x + b.rx * u * Math.sqrt(1 - v * v), b.y + b.ry * v] as const;

/** `from`: how high up (`v`) its stripes show; under that, none is in view. */
export function balloon(c: Ctx, b: Balloon, light: HeightsLight, from = 0.6) {
  const cloth = [HEIGHTS.cloth.rose, HEIGHTS.cream];
  const gores = 10;
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(b.x, b.y, b.rx, b.ry, 0, 0, Math.PI * 2);
    },
    { x: b.x - b.rx, y: 0, w: b.rx * 2, h: b.y + b.ry },
    HEIGHTS.cloth.rose,
    light,
    {
      line: 3.4,
      grain: 0.55,
      cell: 3,
      seed: 51,
      round: 0.9,
      pattern: (p) => {
        // Gores, each a stripe between two seams that meet underneath.
        const seam = (k: number) => {
          const u = Math.sin(((k / gores) * 2 - 1) * (Math.PI / 2));
          return Array.from({ length: 25 }, (_, i) =>
            onBalloon(b, u, from + (i / 24) * (1 - from)),
          );
        };
        for (let k = 0; k < gores; k++) {
          const a = seam(k),
            z = seam(k + 1).reverse();
          p.beginPath();
          [...a, ...z].forEach(([x, y], i) =>
            i ? p.lineTo(x, y) : p.moveTo(x, y),
          );
          p.closePath();
          p.fillStyle = css(cloth[k % 2], 0.9);
          p.fill();
        }
        for (let k = 1; k < gores; k++) {
          p.beginPath();
          seam(k).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
          ink(p, 2, 0.45);
        }
        // Underneath, the belly turns from the light.
        const g = p.createLinearGradient(0, b.y + b.ry * 0.7, 0, b.y + b.ry);
        g.addColorStop(0, css(light.fill, 0));
        g.addColorStop(1, css(light.fill, 0.42));
        p.fillStyle = g;
        p.fillRect(b.x - b.rx, 0, b.rx * 2, b.y + b.ry);
      },
    },
  );
  const [x, y] = [b.x, b.y + b.ry];
  form(
    c,
    (p) => {
      p.beginPath();
      p.ellipse(x, y - 2, 74, 15, 0, 0, Math.PI * 2);
    },
    { x: x - 74, y: y - 18, w: 148, h: 32 },
    HEIGHTS.gold,
    light,
    { line: 2.4, grain: 0.2 },
  );
}

/** A taut rope from `a` to `b`, `w` den units thick, its lay showing. */
export function rope(
  c: Ctx,
  a: readonly [number, number],
  b: readonly [number, number],
  w: number,
  light: HeightsLight,
) {
  const line = () => {
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
  };
  line();
  ink(c, w + 3, 0.75);
  line();
  c.lineWidth = pen(w);
  c.lineCap = "round";
  c.strokeStyle = css(lit(HEIGHTS.rope, -0.15, light));
  c.stroke();
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    long = Math.hypot(dx, dy),
    turns = Math.floor(long / (w * 1.7));
  const half = pen(w) * 0.42;
  const [ux, uy] = [dx / long, dy / long];
  for (let k = 1; k < turns; k++) {
    const t = (k / turns) * long;
    const [x, y] = [a[0] + ux * t, a[1] + uy * t];
    c.beginPath();
    c.moveTo(x - uy * half - ux * half, y + ux * half - uy * half);
    c.lineTo(x + uy * half + ux * half, y - ux * half + uy * half);
    c.lineWidth = pen(1.5);
    c.strokeStyle = css(mix(HEIGHTS.ropeDeep, light.fill, 0.2), 0.75);
    c.stroke();
  }
}
