/**
 * Tidelotl's bubbles as they are drawn each frame: the soap film (the
 * volleys', a Bubble Prison's, and chapter 2's king's own bubble,
 * story/keepers/tidelotl-fx.ts), and how one bursts.
 */
import type Phaser from "phaser";
import { fxFor } from "../fx-engine";
import { lowGraphics } from "../graphics-quality";

type G = Phaser.GameObjects.Graphics;

/**
 * An iridescent soap bubble (Tidelotl's): a clear, faintly tinted skin, a
 * rim that shifts pink, aqua and lavender round the edge, a bright window
 * of shine and a glint. `wob` squashes it a little (0 holds it still).
 */
export function soapBubble(
  g: G,
  x: number,
  y: number,
  r: number,
  wob: number,
  big = false,
) {
  const w = r * 2 * (1 + wob),
    h = r * 2 * (1 - wob);
  g.fillStyle(0xaaf0ff, big ? 0.14 : 0.18).fillEllipse(x, y, w, h);
  g.lineStyle(r * 0.22, 0xd2f8ff, 0.16).strokeEllipse(x, y, w * 0.86, h * 0.86);
  const arc = (
    a0: number,
    a1: number,
    color: number,
    lw: number,
    alpha: number,
  ) => {
    g.lineStyle(lw, color, alpha).beginPath();
    for (let i = 0; i <= 10; i++) {
      const a = a0 + ((a1 - a0) * i) / 10,
        px = x + (Math.cos(a) * w) / 2,
        py = y + (Math.sin(a) * h) / 2;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.strokePath();
  };
  const lw = big ? 3.5 : 2.6;
  arc(Math.PI * 0.55, Math.PI * 1.25, 0xffa6d6, lw, 0.9);
  arc(Math.PI * 1.25, Math.PI * 1.85, 0xb9c4ff, lw, 0.85);
  arc(-Math.PI * 0.15, Math.PI * 0.55, 0x8ff3e6, lw, 0.9);
  g.lineStyle(1.2, 0xffffff, 0.55).strokeEllipse(x, y, w, h);
  g.fillStyle(0xffffff, 0.9).fillEllipse(
    x - r * 0.36,
    y - r * 0.4,
    r * 0.55,
    r * 0.32,
  );
  g.fillStyle(0xffffff, 0.8).fillCircle(
    x + r * 0.38,
    y + r * 0.36,
    Math.max(1.4, r * 0.09),
  );
  g.lineStyle(Math.max(1, r * 0.07), 0xffffff, 0.45)
    .beginPath()
    .arc(x, y, r * 0.78, Math.PI * 0.15, Math.PI * 0.55, false)
    .strokePath();
}
export interface Pop {
  x: number;
  y: number;
  r: number;
  at: number;
}
/** A bubble breaks: a ring of film, spray and a few shiny drops. */
export function popBubble(
  g: G,
  mem: { pops: Pop[] },
  x: number,
  y: number,
  r: number,
  at: number,
  reduced: boolean,
) {
  if (reduced) return;
  mem.pops.push({ x, y, r, at });
  if (mem.pops.length > 24) mem.pops.shift();
  const low = lowGraphics();
  fxFor(g.scene).burst({
    x,
    y,
    z: 10,
    count: (low ? 4 : 8) + Math.round(r / 10),
    kind: "drop",
    color: [0xe6fbff, 0x9fe8f4, 0xffd6ea],
    speed: [60, 60 + r * 4],
    up: [60, 160],
    life: [0.35, 0.6],
    size: [1.5, 3],
    grav: 600,
  });
}
export function drawPops(g: G, mem: { pops: Pop[] }, t: number) {
  mem.pops = mem.pops.filter((p) => t - p.at < 0.32 && t >= p.at);
  for (const p of mem.pops) {
    const u = (t - p.at) / 0.32,
      rr = p.r * (1 + u * 0.8);
    g.lineStyle(3 * (1 - u) + 1, 0xffffff, 0.85 * (1 - u)).strokeCircle(
      p.x,
      p.y,
      rr,
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + p.r,
        r0 = rr * 1.05,
        r1 = rr * (1.2 + 0.25 * (1 - u));
      g.lineStyle(2, 0xd8fbff, 0.8 * (1 - u)).lineBetween(
        p.x + Math.cos(a) * r0,
        p.y + Math.sin(a) * r0,
        p.x + Math.cos(a) * r1,
        p.y + Math.sin(a) * r1,
      );
    }
  }
}
