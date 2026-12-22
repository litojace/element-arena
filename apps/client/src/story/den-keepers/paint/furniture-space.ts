/** What the Space deck gives its small Keepers (spots/space.ts). */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { HANG } from "../spots/hang";
import { inked, lit, PEN, handle, strokes, sunlit } from "./furniture-kit";

const STEEL = "#8f93b4",
  DARK = "#3a3c55",
  RED = "#e0143a",
  GOLD = "#ffd65b",
  MINT = "#57d977";

/** A red lead clipped to the ceiling's cable, plugged into the lantern. */
export function lampTether(c: Ctx) {
  const top = -HANG["space-lamp-tether"];
  const lead = `M0 ${top + 4}C9 ${top + 12} -8 -110 0 -104`;
  strokes(c, null, lead, PEN, 4.8);
  strokes(c, null, lead, RED, 3);
  strokes(c, null, lead, "rgba(255,255,255,.35)", 0.9);
  const clip = new Path2D(`M-7 ${top - 5}H7V${top + 6}H-7Z`);
  inked(c, clip, sunlit(c, STEEL, [-6, top - 6, 8, top + 8]), 1.2);
  handle(c, GOLD);
}

/** The blob's edge: round, never quite. */
const BLOB =
  "M0 -103C38 -104 62 -80 61 -48C60 -14 36 8 -2 7C-38 8 -62 -16 -60 -50C-59 -82 -36 -103 0 -103Z";
/** The bath with no tub: a blob of water round it, and drops. */
export function water(c: Ctx) {
  const blob = new Path2D(BLOB);
  const g = c.createRadialGradient(-16, -66, 8, 0, -46, 66);
  g.addColorStop(0, "rgba(150,226,244,.5)");
  g.addColorStop(0.7, "rgba(84,178,222,.55)");
  g.addColorStop(1, "rgba(50,128,196,.75)");
  c.fillStyle = g;
  c.fill(blob);
}
export function waterFront(c: Ctx) {
  const blob = new Path2D(BLOB);
  c.save();
  c.clip(blob);
  // deeper towards its foot, over the swimmer's belly
  const g = c.createLinearGradient(0, -50, 0, 8);
  g.addColorStop(0, "rgba(120,212,240,0)");
  g.addColorStop(0.5, "rgba(96,192,232,.42)");
  g.addColorStop(1, "rgba(58,146,210,.72)");
  c.fillStyle = g;
  c.fillRect(-70, -110, 140, 120);
  c.restore();
  strokes(c, null, BLOB, "rgba(18,40,84,.85)", 2);
  strokes(c, blob, BLOB, "rgba(214,246,255,.75)", 5);
  strokes(c, null, BLOB, "rgba(18,40,84,.85)", 1.4);
  strokes(c, null, "M-45 -72Q-36 -90 -17 -95M-50 -58l-1 5", "#fff", 4.4);
  strokes(c, null, "M44 -14Q36 -3 24 0", "rgba(255,255,255,.6)", 2.8);
  for (const [x, y, r] of [
    [66, -92, 6],
    [77, -76, 3.2],
    [-68, -8, 4.6],
  ] as const) {
    const drop = new Path2D();
    drop.arc(x, y, r, 0, 7);
    c.fillStyle = "rgba(120,206,238,.85)";
    c.fill(drop);
    strokes(
      c,
      null,
      `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
      "rgba(18,40,84,.85)",
      1.5,
    );
    c.fillStyle = "#fff";
    c.beginPath();
    c.arc(x - r * 0.35, y - r * 0.4, r * 0.3, 0, 7);
    c.fill();
  }
}

/** A charging dock on the floor: a pad for each twin. */
export function dock(c: Ctx) {
  const glow = c.createRadialGradient(0, 16, 4, 0, 16, 80);
  glow.addColorStop(0, "rgba(255,214,91,.4)");
  glow.addColorStop(1, "rgba(255,214,91,0)");
  c.save();
  c.scale(1, 0.32);
  c.translate(0, 38);
  c.fillStyle = glow;
  c.beginPath();
  c.arc(0, 16, 80, 0, 7);
  c.fill();
  c.restore();
  const base = new Path2D(
    "M-60 12Q-60 8 -54 8H54Q60 8 60 12L64 25Q64 31 57 31H-57Q-64 31 -64 25Z",
  );
  inked(c, base, sunlit(c, DARK, [-50, 0, 50, 40]));
  strokes(c, base, "M-57 11H57", "rgba(255,255,255,.3)", 2);
  for (const [x, col] of [
    [-27, GOLD],
    [29, "#7fc8ff"],
  ] as const) {
    const pad = new Path2D();
    pad.ellipse(x, 10, 24, 6.4, 0, 0, 7);
    inked(c, pad, sunlit(c, STEEL, [x - 20, 2, x + 20, 20]), 1.2);
    const lamp = new Path2D();
    lamp.ellipse(x, 9.4, 15, 3.6, 0, 0, 7);
    inked(c, lamp, col, 1.3);
    c.fillStyle = "rgba(255,255,255,.75)";
    c.beginPath();
    c.ellipse(x - 4, 8.6, 6, 1.2, 0, 0, 7);
    c.fill();
  }
  const bolt = new Path2D("M3 15l-9 7h6l-3 7 9 -8h-6Z");
  inked(c, bolt, GOLD, 1.2);
  for (const [x, col] of [
    [-48, MINT],
    [-40, MINT],
    [46, RED],
  ] as const) {
    const dot = new Path2D();
    dot.arc(x, 23, 2.4, 0, 7);
    inked(c, dot, lit(col, 0.15), 1);
  }
}
