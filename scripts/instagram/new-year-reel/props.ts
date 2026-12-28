/** The New Year film's small things, drawn in the game's pen. */
import { clamp01, ellipse, glow, hash, type G } from "../christmas-reel/kit";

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

/** The rocket: a red and gold tube with a cone, on its stick. */
export function rocket(
  g: G,
  x: number,
  foot: number,
  t: number,
  stickOut = 0,
  size = 1,
) {
  const h = 62,
    w = 20;
  g.save();
  g.translate(x, foot);
  g.scale(size, size);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  // The pen stays near its usual width at any size.
  g.lineWidth = 2.6 / size;
  // The stick.
  g.fillStyle = "#b48a5a";
  g.fillRect(w / 2 - 1, -h + 20, 4, h + stickOut);
  g.strokeRect(w / 2 - 1, -h + 20, 4, h + stickOut);
  // The tube, its stripes and the cone.
  g.fillStyle = "#e8413a";
  g.fillRect(-w / 2, -h, w, h - 18);
  g.strokeRect(-w / 2, -h, w, h - 18);
  g.fillStyle = "#ffd65b";
  for (const k of [0.25, 0.6]) g.fillRect(-w / 2, -h + (h - 18) * k, w, 5);
  g.fillStyle = "#ffd65b";
  g.beginPath();
  g.moveTo(-w / 2 - 2, -h);
  g.lineTo(0, -h - 22);
  g.lineTo(w / 2 + 2, -h);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  void t;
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
  if (burnt < 1) g.stroke();
  g.restore();
  if (burnt > 0 && burnt < 1) {
    const [sx, sy] = at(burnt);
    glow(g, sx, sy, 44, "255,200,110", 0.9);
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 10; i++) {
      const a = hash(i, 9) * Math.PI * 2 + t * 7;
      const r = 5 + 9 * ((t * 6 + hash(i, 8)) % 1);
      ellipse(
        g,
        sx + Math.cos(a) * r,
        sy + Math.sin(a) * r,
        1.6,
        1.6,
        "rgba(255,236,170,.9)",
      );
    }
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
