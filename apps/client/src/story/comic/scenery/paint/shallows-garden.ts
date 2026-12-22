/**
 * Inkwell Gardens from across the water at night (chapter 2, panel 16): a
 * low dark shore of round trees, clipped hedges and one roof, a string of
 * paper lanterns along it. The lanterns' light is not here: a panel lays
 * `lanternGlow` over each and puts them out one by one.
 */
import { FRAME, HORIZON } from "../vale-frame";
import { bloom, css, fbm, hash01, ink, pen, type Ctx } from "./brush";
import { SHALLOWS } from "./shallows-palette";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/**
 * Where the lanterns hang, left to right: [across the frame, up from the
 * horizon in px, size]. The panel's data places a glow at each
 * (chapters/chapter-2-*.ts), and chapter 3 opens on the same shore.
 */
export const LANTERNS: readonly (readonly [number, number, number])[] = [
  [0.352, 26, 0.86],
  [0.388, 38, 1],
  [0.423, 30, 0.92],
  [0.466, 52, 1.12],
  [0.503, 40, 0.96],
  [0.547, 58, 1.16],
  [0.586, 36, 0.9],
  [0.628, 28, 0.82],
];

/** The shore's trees and hedges: [across, wide, tall, clipped square]. */
const GROWTH: readonly (readonly [number, number, number, boolean])[] = [
  [0.318, 90, 34, false],
  [0.338, 74, 58, false],
  [0.366, 120, 30, true],
  [0.402, 96, 78, false],
  [0.418, 60, 52, false],
  [0.446, 150, 36, true],
  [0.487, 110, 96, false],
  [0.52, 90, 44, true],
  [0.566, 130, 88, false],
  [0.602, 120, 32, true],
  [0.617, 66, 62, false],
  [0.648, 100, 46, false],
  [0.672, 80, 24, false],
];

export function gardenShore(c: Ctx) {
  c.fillStyle = css(SHALLOWS.hedge);
  // The bank.
  c.beginPath();
  c.moveTo(W * 0.29, HY + 5);
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    c.lineTo(
      W * (0.29 + t * 0.41),
      HY +
        3 -
        Math.sin(t * Math.PI) ** 0.5 * (10 + fbm(t * 8, 0.3, 531, 2) * 9),
    );
  }
  c.lineTo(W * 0.7, HY + 5);
  c.closePath();
  c.fill();
  GROWTH.forEach(([k, w, h, clipped], i) => {
    const x = k * W,
      y = HY - 4;
    if (clipped) {
      c.beginPath();
      c.roundRect(x - w / 2, y - h, w, h + 4, 7);
      c.fill();
      return;
    }
    c.fillRect(x - 4, y - h * 0.6, 8, h * 0.6 + 3);
    for (let p = 0; p < 7; p++) {
      const a = (p / 7) * Math.PI * 2 + hash01(i, 5) * 3;
      c.beginPath();
      c.arc(
        x + Math.cos(a) * w * 0.27,
        y - h * 0.68 + Math.sin(a) * h * 0.2,
        Math.min(w, h) * (0.24 + hash01(p, i) * 0.1),
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.beginPath();
    c.ellipse(x, y - h * 0.68, w * 0.36, h * 0.28, 0, 0, Math.PI * 2);
    c.fill();
  });
  // One pavilion's roof, its eaves turned up.
  const rx = W * 0.466,
    ry = HY - 40;
  c.beginPath();
  c.moveTo(rx - 74, ry - 6);
  c.quadraticCurveTo(rx - 40, ry - 6, rx, ry - 48);
  c.quadraticCurveTo(rx + 40, ry - 6, rx + 74, ry - 6);
  c.quadraticCurveTo(rx + 40, ry + 5, rx, ry + 5);
  c.quadraticCurveTo(rx - 40, ry + 5, rx - 74, ry - 6);
  c.fill();
  for (const dx of [-44, 44]) c.fillRect(rx + dx - 3, ry, 6, 40);
  // The string, sagging from lantern to lantern, and each unlit lantern.
  c.beginPath();
  LANTERNS.forEach(([k, up, s], i) => {
    const x = k * W,
      y = HY - up - 12 * s;
    if (!i) c.moveTo(x - 60, y - 6);
    const from = i ? LANTERNS[i - 1] : [k - 0.017, up, s];
    c.quadraticCurveTo(((from[0] + k) / 2) * W, y + 12, x, y);
  });
  c.lineWidth = pen(1.8);
  c.strokeStyle = css(SHALLOWS.nightShade, 0.8);
  c.stroke();
  for (const [k, up, s] of LANTERNS) {
    c.beginPath();
    c.ellipse(k * W, HY - up, 7.5 * s, 9.5 * s, 0, 0, Math.PI * 2);
    c.fillStyle = css(SHALLOWS.nightShade);
    c.fill();
    ink(c, 1.4, 0.8);
  }
}

export const LANTERN_SIZE = { w: 130, h: 190 } as const;
/** Where in its picture the lantern itself hangs, from the top. */
export const LANTERN_HEART = 65;

/** One lantern lit: paper, its warmth, and its light on the water below. */
export function lanternGlow(c: Ctx) {
  const x = LANTERN_SIZE.w / 2;
  bloom(c, x, LANTERN_HEART, 62, 62, SHALLOWS.lampLight, 0.5);
  bloom(c, x, LANTERN_HEART, 26, 28, SHALLOWS.lampLight, 0.85);
  c.beginPath();
  c.ellipse(x, LANTERN_HEART, 8, 10, 0, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.duskSun);
  c.fill();
  // Broken up on the black water, longer and fainter as it nears.
  for (let i = 0; i < 9; i++) {
    const y = 112 + i * 8;
    c.beginPath();
    c.ellipse(
      x + (hash01(i, 541) - 0.5) * 7,
      y,
      4 + hash01(i, 542) * 7,
      1.6,
      0,
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(SHALLOWS.lampLight, 0.7 * (1 - i / 10));
    c.fill();
  }
}
