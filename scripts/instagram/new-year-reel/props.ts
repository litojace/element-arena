/** The New Year film's small things, drawn in the game's pen. */
import { clamp01, ellipse, hash, type G } from "../christmas-reel/kit";
import { firelight } from "./fire";

const INK = "#3a2a24";

/** How far round a loop of `life` seconds is at `t`, 0 to 1, before 0 too (the
 * opening shows the moments before the film's first). */
const turnOf = (t: number, life: number) => {
  const k = (t % life) / life;
  return k < 0 ? k + 1 : k;
};

/** A sparkler held at (x, y): its wire, a small bright core where it burns,
 *  thin golden sparks that shoot out and fade, and embers falling. Its light
 *  is warm, never a white disc. */
export function sparkler(g: G, x: number, y: number, t: number, angle = -0.5) {
  const len = 90;
  const tx = x + Math.sin(angle) * len,
    ty = y - Math.cos(angle) * len;
  g.save();
  g.lineCap = "round";
  g.strokeStyle = "#7d8496";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x, y + 10);
  g.lineTo(tx, ty);
  g.stroke();
  // The coated part still to burn, down from the tip.
  g.strokeStyle = "#5b5f6b";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(x + Math.sin(angle) * len * 0.5, y - Math.cos(angle) * len * 0.5);
  g.lineTo(tx, ty);
  g.stroke();
  g.restore();
  // A warm glow, breathing a little.
  // A warm glow, breathing a little: painted over (not added), so on pale
  // snow it stays golden instead of burning to white.
  g.save();
  const halo = g.createRadialGradient(tx, ty, 0, tx, ty, 74);
  const breath = 0.3 + 0.05 * Math.sin(t * 5);
  halo.addColorStop(0, `rgba(255,186,64,${breath})`);
  halo.addColorStop(1, "rgba(255,150,40,0)");
  g.fillStyle = halo;
  g.fillRect(tx - 74, ty - 74, 148, 148);
  g.restore();
  g.save();
  g.lineCap = "round";
  // Sparks: each lives about a fifth of a second, flung out straight, with a
  // little fork at its end, golden going to orange as it fades.
  for (let i = 0; i < 34; i++) {
    const life = 0.18 + 0.1 * hash(i, 6);
    const n = Math.floor((t + hash(i, 3) * life) / life);
    const age = turnOf(t + hash(i, 3) * life, life);
    const a = (hash(i * 31 + n, 4) - 0.5) * Math.PI * 2;
    const r0 = 4 + 10 * age,
      r1 = 10 + age * (24 + 30 * hash(i * 7 + n, 5));
    const fade = 1 - age;
    g.strokeStyle = `rgba(255,${Math.round(196 - 70 * age)},${Math.round(52 - 30 * age)},${0.95 * fade})`;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(tx + Math.cos(a) * r0, ty + Math.sin(a) * r0);
    const ex = tx + Math.cos(a) * r1,
      ey = ty + Math.sin(a) * r1;
    g.lineTo(ex, ey);
    g.lineTo(ex + Math.cos(a + 0.6) * 5, ey + Math.sin(a + 0.6) * 5);
    g.moveTo(ex, ey);
    g.lineTo(ex + Math.cos(a - 0.6) * 5, ey + Math.sin(a - 0.6) * 5);
    g.stroke();
  }
  // Embers dropping from it.
  for (let i = 0; i < 6; i++) {
    const life = 0.7;
    const age = turnOf(t + hash(i, 12) * life, life);
    const ex = tx + (hash(i, 13) - 0.5) * 20 + 6 * age,
      ey = ty + 8 + 90 * age * age;
    ellipse(g, ex, ey, 1.6, 1.6, `rgba(255,150,60,${0.85 * (1 - age)})`);
  }
  // The small bright core.
  ellipse(g, tx, ty, 6, 6, "rgba(255,214,96,.95)");
  ellipse(g, tx, ty, 3, 3, "rgba(255,246,206,.95)");
  g.restore();
  return { x: tx, y: ty };
}

/** The papers the rockets are wrapped in: light, body, shade, and their
 *  second color. */
const WRAPS = {
  red: ["#ff7a62", "#e23a34", "#8f1a2c", "#ffd65b"],
  blue: ["#7cb8ff", "#3a78e0", "#1f3f94", "#fff0b8"],
  green: ["#8ff0b4", "#2fae78", "#176250", "#ffe07a"],
  violet: ["#d6a2ff", "#9150e0", "#4f2796", "#ffd65b"],
} as const;
type Wrap = keyof typeof WRAPS;

/** Light round a tube from its left edge to its right: a soft edge, the
 *  bright side, the body, the shade, a little light back from the snow. */
function round(
  g: G,
  x: number,
  w: number,
  [lit, body, shade]: readonly string[],
) {
  const f = g.createLinearGradient(x, 0, x + w, 0);
  f.addColorStop(0, body);
  f.addColorStop(0.22, lit);
  f.addColorStop(0.42, body);
  f.addColorStop(0.84, shade);
  f.addColorStop(1, body);
  return f;
}
const GOLD = ["#fff2b4", "#f0b43a", "#9a5f1c"];

/** A band's outline round a tube standing up: its sides straight, its top and
 *  foot bowed as a ring seen from a little above. */
function band(x: number, y: number, w: number, h: number, bow: number) {
  const p = new Path2D();
  p.moveTo(x, y);
  p.quadraticCurveTo(x + w / 2, y + bow * 2, x + w, y);
  p.lineTo(x + w, y + h);
  p.quadraticCurveTo(x + w / 2, y + h + bow * 2, x, y + h);
  p.closePath();
  return p;
}
function star(g: G, x: number, y: number, r: number, fill: string, turn = 0) {
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = turn - Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r * 0.45 : r;
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

/** A firework's paper case with its cone, its foot at (0, 0): `w` wide, `h`
 *  tall without the cone, `tip` the cone's height. */
function tube(
  g: G,
  w: number,
  h: number,
  tip: number,
  wrap: Wrap,
  pen: number,
) {
  const c = WRAPS[wrap];
  const l = -w / 2,
    bow = w * 0.07;
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = pen;
  // The clay nozzle it burns from.
  const clay = band(l + w * 0.2, -h * 0.02, w * 0.6, h * 0.05, bow * 0.7);
  g.fillStyle = round(g, l + w * 0.2, w * 0.6, [
    "#c9a58c",
    "#8a6656",
    "#4c3436",
  ]);
  g.fill(clay);
  g.stroke(clay);
  // The case.
  const body = band(l, -h, w, h, bow);
  g.fillStyle = round(g, l, w, c);
  g.fill(body);
  g.save();
  g.clip(body);
  // A ribbon wound up it, each turn over its own soft shade.
  for (let i = -1; i < 4; i++) {
    const y = -h + (i * h) / 3.1;
    const wind = (dy: number, fill: string | CanvasGradient) => {
      g.beginPath();
      g.moveTo(l - 2, y + h * 0.3 + dy);
      g.quadraticCurveTo(0, y + h * 0.24 + dy, w / 2 + 2, y + dy);
      g.lineTo(w / 2 + 2, y + h * 0.11 + dy);
      g.quadraticCurveTo(0, y + h * 0.35 + dy, l - 2, y + h * 0.41 + dy);
      g.closePath();
      g.fillStyle = fill;
      g.fill();
    };
    wind(h * 0.02, "rgba(60,10,30,.28)");
    wind(0, round(g, l, w, wrap === "red" ? GOLD : ["#ffffff", c[3], c[2]]));
  }
  // Paper stars between the ribbon's turns, smaller where the tube turns away.
  for (let i = 0; i < 9; i++) {
    const u = (hash(i, 41) - 0.5) * 0.8;
    const row = (Math.floor(i / 3) + 0.2) / 3.1;
    const y = -h + h * (row + 0.02 + 0.1 * (0.5 - u)) + h * 0.02 * hash(i, 42);
    // Whole or not at all: none half under a band.
    if (y < -h * 0.82 || y > -h * 0.2) continue;
    star(g, u * w, y, w * 0.075 * (1 - Math.abs(u)), "#fff6d4", i);
  }
  // Its long highlight, and shade under the bands.
  g.fillStyle = "rgba(255,255,255,.34)";
  g.beginPath();
  g.roundRect(l + w * 0.15, -h * 0.93, w * 0.07, h * 0.82, w * 0.035);
  g.fill();
  g.restore();
  g.stroke(body);
  // Foil bands crimped round its top and foot.
  for (const [y, deep] of [
    [-h - h * 0.02, h * 0.12],
    [-h * 0.12, h * 0.12],
  ]) {
    const b = band(l - w * 0.05, y, w * 1.1, deep, bow);
    g.fillStyle = round(g, l - w * 0.05, w * 1.1, GOLD);
    g.fill(b);
    g.save();
    g.clip(b);
    g.lineWidth = pen * 0.4;
    g.strokeStyle = "rgba(110,60,10,.5)";
    for (let i = 1; i < 9; i++) {
      const u = -Math.cos((i / 9) * Math.PI) * w * 0.55;
      g.beginPath();
      g.moveTo(u, y);
      g.lineTo(u, y + deep + bow * 2);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = INK;
    g.lineWidth = pen;
    g.stroke(b);
  }
  // The cone: paper wound to a point, its brim over the case, a gold bead.
  const brim = w * 0.64,
    y0 = -h - h * 0.02;
  const cone = new Path2D();
  cone.moveTo(-brim, y0);
  cone.quadraticCurveTo(-brim * 0.42, y0 - tip * 0.52, 0, y0 - tip);
  cone.quadraticCurveTo(brim * 0.42, y0 - tip * 0.52, brim, y0);
  cone.quadraticCurveTo(0, y0 + bow * 3, -brim, y0);
  cone.closePath();
  g.fillStyle = round(
    g,
    -brim,
    brim * 2,
    wrap === "red" ? ["#8fc4ff", "#3a6fd8", "#1f367f"] : c,
  );
  g.fill(cone);
  g.save();
  g.clip(cone);
  for (let i = 0; i < 4; i++) {
    const y = y0 - tip * (0.02 + i * 0.27);
    g.strokeStyle = i % 2 ? "#ffffff" : "#ffd65b";
    g.lineWidth = tip * 0.085;
    g.beginPath();
    g.moveTo(-brim, y + tip * 0.06);
    g.quadraticCurveTo(0, y + tip * 0.08, brim, y - tip * 0.12);
    g.stroke();
  }
  const dim = g.createLinearGradient(-brim, 0, brim, 0);
  dim.addColorStop(0.45, "rgba(20,16,60,0)");
  dim.addColorStop(0.9, "rgba(20,16,60,.42)");
  g.fillStyle = dim;
  g.fillRect(-brim, y0 - tip, brim * 2, tip * 1.2);
  g.restore();
  g.strokeStyle = INK;
  g.lineWidth = pen;
  g.stroke(cone);
  const bead = g.createRadialGradient(
    -w * 0.04,
    y0 - tip - w * 0.05,
    0,
    0,
    y0 - tip,
    w * 0.13,
  );
  bead.addColorStop(0, "#fffbe0");
  bead.addColorStop(0.5, "#ffcf4a");
  bead.addColorStop(1, "#b8741c");
  ellipse(g, 0, y0 - tip, w * 0.12, w * 0.12, bead);
  g.lineWidth = pen * 0.8;
  g.stroke();
}

/** A stick of split bamboo from y0 to y1 at x, its joints marked. */
function stick(
  g: G,
  x: number,
  y0: number,
  y1: number,
  w: number,
  pen: number,
) {
  g.fillStyle = round(g, x - w / 2, w, ["#f0cf98", "#c39358", "#7d5532"]);
  g.strokeStyle = INK;
  g.lineWidth = pen;
  g.fillRect(x - w / 2, y0, w, y1 - y0);
  g.strokeRect(x - w / 2, y0, w, y1 - y0);
  g.lineWidth = pen * 0.6;
  g.strokeStyle = "rgba(90,54,28,.8)";
  for (let y = y0 + w * 3; y < y1 - w; y += w * 6.5) {
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.quadraticCurveTo(x, y + w * 0.4, x + w / 2, y);
    g.stroke();
  }
}

/** A spare rocket for the crate, leaning, its foot at (x, y). */
export function miniRocket(
  g: G,
  x: number,
  y: number,
  size: number,
  lean: number,
  wrap: Wrap,
) {
  g.save();
  g.translate(x, y);
  g.rotate(lean);
  g.scale(size, size);
  tube(g, 32, 82, 34, wrap, 1.9);
  g.restore();
}

/**
 * The rocket for midnight: a big paper case between two small ones, tied with
 * twine to a bamboo stick, two paper ribbons at the knot. It stands on (or
 * flies with) its foot at `foot`; `air` is how fast the ribbons stream down
 * (0 standing, 1 flying).
 */
export function rocket(
  g: G,
  x: number,
  foot: number,
  t: number,
  stickOut = 0,
  size = 1,
  air = 0,
) {
  const h = 62;
  g.save();
  g.translate(x, foot);
  g.scale(size, size);
  const pen = 2.3 / size;
  stick(g, 11, -h + 14, 20 + stickOut, 3.6, pen);
  // The two small ones behind its shoulders.
  for (const [dx, wrap] of [
    [-14.5, "green"],
    [14.5, "violet"],
  ] as [number, Wrap][]) {
    g.save();
    g.translate(dx, -17);
    tube(g, 11, 26, 13, wrap, pen);
    g.restore();
  }
  g.save();
  g.translate(0, -18);
  tube(g, 23, 44, 25, "red", pen);
  g.restore();
  // Twine round all three, and its bow with two ribbons.
  for (const y of [-30, -27.4]) {
    for (const [c, w] of [
      [INK, 3],
      ["#e9cf9c", 1.7],
    ] as [string, number][]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-20, y - 0.6);
      g.quadraticCurveTo(0, y + 4.4, 20, y - 0.6);
      g.stroke();
    }
  }
  const sway = Math.sin(t * 2.3) * 2 * (1 - air) + Math.sin(t * 26) * 1.4 * air;
  for (const [side, color, dark] of [
    [-1, "#ff9ac0", "#c74f86"],
    [1, "#ffd65b", "#c98a22"],
  ] as [number, string, string][]) {
    const long = 17 + 13 * air,
      out = side * (8 - 4 * air);
    g.fillStyle = color;
    g.strokeStyle = INK;
    g.lineWidth = pen * 0.8;
    g.beginPath();
    g.moveTo(-3, -26);
    g.bezierCurveTo(
      -3 + out * 0.4,
      -20,
      -3 + out * 1.5 + sway,
      -26 + long * 0.55,
      -3 + out + sway,
      -26 + long,
    );
    g.lineTo(-3 + out + sway + side * 2, -26 + long - 3);
    g.lineTo(-3 + out + sway + side * 4, -26 + long);
    g.bezierCurveTo(
      -3 + out * 2 + sway,
      -26 + long * 0.5,
      -3 + out * 0.9,
      -22,
      -1.5,
      -27,
    );
    g.closePath();
    g.fill();
    g.stroke();
    // The bow's loop on this side.
    const loop = new Path2D();
    loop.moveTo(-3, -27);
    loop.bezierCurveTo(
      -3 + side * 4,
      -35,
      -3 + side * 12,
      -32,
      -3 + side * 10,
      -27,
    );
    loop.bezierCurveTo(-3 + side * 9, -23, -3 + side * 4, -24, -3, -27);
    g.fill(loop);
    g.stroke(loop);
    ellipse(g, -3 + side * 6.4, -28, 2, 1.4, dark);
  }
  ellipse(g, -3, -27, 2.2, 2.4, "#ff6f9f");
  g.strokeStyle = INK;
  g.lineWidth = pen * 0.8;
  g.stroke();
  g.restore();
}
/** Where the fuse's end lies, from the rocket's foot. */
export const FUSE_END = { dx: -62, dy: 4 };
/** The fuse, from its end on the snow to the rocket; `burnt` 0 to 1. */
export function fuse(
  g: G,
  x: number,
  foot: number,
  burnt: number,
  t: number,
  end = { x: x + FUSE_END.dx, y: foot + FUSE_END.dy },
) {
  const ax = end.x,
    ay = end.y;
  const bx = x - 6,
    by = foot - 18;
  // It lies on the snow in a long lazy curl, nearer us in the middle.
  const at = (k: number) => [
    ax + (bx - ax) * k + 10 * Math.sin(Math.PI * 2 * k),
    ay + (by - ay) * k + 30 * Math.sin(Math.PI * k),
  ];
  g.save();
  g.lineCap = "round";
  g.strokeStyle = "#5a4636";
  g.lineWidth = 4;
  g.beginPath();
  for (let i = 0; i <= 20; i++) {
    const k = burnt + ((1 - burnt) * i) / 20;
    const [px, py] = at(k);
    if (i) g.lineTo(px, py);
    else g.moveTo(px, py);
  }
  if (burnt < 1) {
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke();
    g.strokeStyle = "#e2c48e";
    g.lineWidth = 4.2;
    g.stroke();
    // Its twist.
    g.strokeStyle = "rgba(120,70,40,.8)";
    g.lineWidth = 1.5;
    for (let i = 1; i < 26; i++) {
      const k = i / 26;
      if (k < burnt + 0.02) continue;
      const [px, py] = at(k);
      g.beginPath();
      g.moveTo(px - 2, py - 1.8);
      g.lineTo(px + 2, py + 1.8);
      g.stroke();
    }
  }
  g.restore();
  const [sx, sy] = at(burnt);
  return { x: sx, y: sy };
}
/** The spark eating along the fuse, at (sx, sy): drawn over the night's shade,
 *  as every light is. */
export function fuseSpark(g: G, sx: number, sy: number, t: number) {
  {
    // The spark: gold laid on the stones round it, thin sparks thrown out,
    // a bright heart.
    firelight(g, sx, sy, 74, 0.6);
    g.save();
    g.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const life = 0.14 + 0.1 * hash(i, 9);
      const n = Math.floor((t + hash(i, 8) * life) / life);
      const age = turnOf(t + hash(i, 8) * life, life);
      const a = hash(i * 17 + n, 10) * Math.PI * 2;
      const r0 = 4 + 12 * age,
        r1 = 9 + 32 * age * (0.5 + 0.5 * hash(i + n, 11));
      g.strokeStyle = `rgba(255,${Math.round(212 - 90 * age)},${Math.round(80 - 50 * age)},${1 - age})`;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0);
      g.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1 + 6 * age);
      g.stroke();
    }
    ellipse(g, sx, sy, 7.5, 7.5, "rgba(255,176,58,.95)");
    ellipse(g, sx, sy, 4, 4, "#fff6cc");
    g.restore();
  }
}

/** A party horn blown from a beak's tip at (x, y), out `k` (0 rolled up and
 *  hidden, 1 out straight), toward `dir`. The paper is striped; it curls at
 *  its end until it is fully out, and curls back as it rolls in. */
export function partyHorn(
  g: G,
  x: number,
  y: number,
  k: number,
  dir = 1,
  tilt = 0,
) {
  if (k <= 0.03) return;
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.rotate(tilt);
  g.lineJoin = "round";
  g.lineCap = "round";
  const len = 82 * clamp01(k);
  const curl = 1 - clamp01((k - 0.55) / 0.45);
  // The tube: from the mouthpiece at the beak, widening a little.
  const tube = (fill: string, w: number) => {
    g.strokeStyle = fill;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(0, 0);
    const straight = len * (1 - 0.35 * curl);
    g.lineTo(straight, 0);
    if (curl > 0.02) {
      const r = 6 + 9 * curl;
      g.arc(straight, r, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.6 * curl);
    }
    g.stroke();
  };
  tube(INK, 13);
  tube("#ff7fb3", 9);
  // Its stripes.
  g.strokeStyle = "#fff3c4";
  g.lineWidth = 2.4;
  for (let i = 1; i <= 4; i++) {
    const sx = (len * (1 - 0.35 * curl) * i) / 5;
    g.beginPath();
    g.moveTo(sx, -4);
    g.lineTo(sx, 4);
    g.stroke();
  }
  // The mouthpiece at the beak.
  g.fillStyle = "#ffd65b";
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.beginPath();
  g.roundRect(-4, -4.5, 12, 9, 3);
  g.fill();
  g.stroke();
  g.restore();
}

/** Water flung up from the fountain, `k` 0 to 1 over its life. */
export function splash(g: G, x: number, y: number, k: number) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 16; i++) {
    const a = -Math.PI / 2 + (hash(i, 21) - 0.5) * 2.2;
    const v = 70 + 70 * hash(i, 22);
    const px = x + Math.cos(a) * v * k,
      py = y + Math.sin(a) * v * k + 260 * k * k;
    const r = 3 + 3 * hash(i, 23);
    ellipse(g, px, py, r, r * 1.25, `rgba(190,230,255,${0.85 * (1 - k)})`);
    ellipse(
      g,
      px - r * 0.3,
      py - r * 0.4,
      r * 0.35,
      r * 0.35,
      `rgba(255,255,255,${0.9 * (1 - k)})`,
    );
  }
}
