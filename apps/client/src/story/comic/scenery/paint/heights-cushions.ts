/**
 * What Snoozaku's bed is made of (chapter 4), far off or up close: the gilded
 * crescent it sleeps under and its plump pillows, as world-art/cloud-deck.ts
 * has them on the Cloud Deck.
 */
import { starPath } from "../../../../world-art/cloud-deck-parts";
import { css, ink, type Ctx, type RGB } from "./brush";
import { form } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";

/** Two arcs that meet in points round (x, y), with star charms on threads. */
export function crescentHeadboard(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  light: HeightsLight,
  far = 0,
) {
  // Two arcs that meet in points: open to the upper right, as on the Deck.
  const from = 0.36 * Math.PI,
    to = 1.72 * Math.PI; // the outer edge, the long way round by the left
  const tipA: [number, number] = [
      x + Math.cos(from) * r,
      y + Math.sin(from) * r,
    ],
    tipB: [number, number] = [x + Math.cos(to) * r, y + Math.sin(to) * r];
  // The inner edge: a circle through both tips, its middle toward the gap.
  const gap = (from + to) / 2 + Math.PI;
  const ox = x + Math.cos(gap) * r * 0.34,
    oy = y + Math.sin(gap) * r * 0.34;
  const ri = Math.hypot(tipA[0] - ox, tipA[1] - oy);
  form(
    c,
    (p) => {
      p.beginPath();
      p.arc(x, y, r, from, to);
      p.arc(
        ox,
        oy,
        ri,
        Math.atan2(tipB[1] - oy, tipB[0] - ox),
        Math.atan2(tipA[1] - oy, tipA[0] - ox),
        true,
      );
      p.closePath();
    },
    { x: x - r, y: y - r, w: r * 2, h: r * 2 },
    HEIGHTS.gold,
    light,
    { far: far * 0.5, line: 2.2, grain: 0.3, round: 0.7 },
  );
  // Star charms on threads from its upper horn.
  for (const [k, drop] of [
    [0.18, 0.5],
    [0.44, 0.34],
  ]) {
    const hx = x + r * k,
      hy = y - Math.sqrt(1 - k * k) * r * 0.94;
    c.beginPath();
    c.moveTo(hx, hy);
    c.lineTo(hx, hy + r * drop);
    ink(c, 1.2, 0.5);
    starPath(c, hx, hy + r * (drop + 0.1), r * 0.11, 0.48);
    c.fillStyle = css(HEIGHTS.goldLit);
    c.fill();
    ink(c, 1.4, 0.55);
  }
}

/** A plump pillow round (0, 0): full sides, drawn-out corners, a button. */
export function pillow(
  c: Ctx,
  w: number,
  h: number,
  col: RGB,
  light: HeightsLight,
  far = 0,
) {
  const a = w / 2,
    b = h / 2;
  form(
    c,
    (p) => {
      p.beginPath();
      p.moveTo(-a, -b * 0.86);
      p.bezierCurveTo(-a * 0.6, -b * 0.92, -a * 0.4, -b * 1.12, 0, -b * 1.12);
      p.bezierCurveTo(a * 0.4, -b * 1.12, a * 0.6, -b * 0.92, a, -b * 0.86);
      p.bezierCurveTo(a * 0.9, -b * 0.3, a * 0.9, b * 0.3, a, b * 0.86);
      p.bezierCurveTo(a * 0.6, b * 0.92, a * 0.4, b * 1.12, 0, b * 1.12);
      p.bezierCurveTo(-a * 0.4, b * 1.12, -a * 0.6, b * 0.92, -a, b * 0.86);
      p.bezierCurveTo(-a * 0.9, b * 0.3, -a * 0.9, -b * 0.3, -a, -b * 0.86);
      p.closePath();
    },
    { x: -a, y: -b * 1.15, w, h: h * 1.15 },
    col,
    light,
    {
      far,
      line: 2,
      grain: 0.2,
      pattern: (p) => {
        // Full in the middle, falling to shade round the edge.
        const g = p.createRadialGradient(
          light.side * a * 0.25,
          -b * 0.4,
          0,
          0,
          0,
          a * 1.05,
        );
        g.addColorStop(0, css(light.key, 0.5));
        g.addColorStop(0.45, css(light.key, 0.08));
        g.addColorStop(1, css(light.fill, 0.42));
        p.fillStyle = g;
        p.fillRect(-a, -b * 1.2, w, h * 1.2);
      },
    },
  );
  for (const [px, py] of [
    [-a, -b * 0.86],
    [a, -b * 0.86],
    [a, b * 0.86],
    [-a, b * 0.86],
  ]) {
    c.beginPath();
    c.arc(px, py, h * 0.055, 0, Math.PI * 2);
    c.fillStyle = css(HEIGHTS.gold);
    c.fill();
  }
}
