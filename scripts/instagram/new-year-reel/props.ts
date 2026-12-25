/** The New Year film's small things, drawn in the game's pen. */
import { clamp01, ellipse, glow, hash, type G } from "../christmas-reel/kit";

const INK = "#3a2a24";

/** A sparkler held at (x, y): its wire, the bright burning tip, its sparks. */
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
  // The coated part still to burn, grey, down from the tip.
  g.strokeStyle = "#5b5f6b";
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(x + Math.sin(angle) * len * 0.45, y - Math.cos(angle) * len * 0.45);
  g.lineTo(tx, ty);
  g.stroke();
  g.restore();
  // Its light breathes a little, never blinks.
  glow(g, tx, ty, 90, "255,214,140", 0.55 + 0.08 * Math.sin(t * 5));
  glow(g, tx, ty, 26, "255,248,220", 0.9);
  g.save();
  g.globalCompositeOperation = "lighter";
  g.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    // Each spark lives a quarter of a second, flung out and fading.
    const life = 0.28;
    const age = ((t + hash(i, 3) * life) % life) / life;
    const a = hash(i, 4) * Math.PI * 2 + Math.floor((t + hash(i, 3) * life) / life) * 1.7;
    const r = 8 + age * (26 + 22 * hash(i, 5));
    const sx = tx + Math.cos(a) * r,
      sy = ty + Math.sin(a) * r + age * age * 10;
    g.strokeStyle = `rgba(255,236,170,${0.9 * (1 - age)})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(tx + Math.cos(a) * (r - 9), ty + Math.sin(a) * (r - 9));
    g.lineTo(sx, sy);
    g.stroke();
  }
  g.restore();
  return { x: tx, y: ty };
}

/** The rocket: a red and gold tube with a cone, on its stick. */
export function rocket(g: G, x: number, foot: number, t: number, flying: boolean) {
  const h = 62,
    w = 20;
  g.save();
  g.translate(x, foot);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 2;
  // The stick.
  g.fillStyle = "#b48a5a";
  g.fillRect(w / 2 - 1, -h + 20, 4, h + (flying ? 30 : 0));
  g.strokeRect(w / 2 - 1, -h + 20, 4, h + (flying ? 30 : 0));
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
  const at = (k: number) => [
    ax + (bx - ax) * k,
    ay + (by - ay) * k - 14 * Math.sin(Math.PI * k),
  ];
  g.save();
  g.lineCap = "round";
  g.strokeStyle = "#5a4636";
  g.lineWidth = 3;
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
    glow(g, sx, sy, 34, "255,200,110", 0.85);
    g.save();
    g.globalCompositeOperation = "lighter";
    for (let i = 0; i < 10; i++) {
      const a = hash(i, 9) * Math.PI * 2 + t * 7;
      const r = 5 + 9 * ((t * 6 + hash(i, 8)) % 1);
      ellipse(g, sx + Math.cos(a) * r, sy + Math.sin(a) * r, 1.6, 1.6, "rgba(255,236,170,.9)");
    }
    g.restore();
  }
}

/** A party horn at a beak, unrolled `k` (0 rolled, 1 out), pointing `dir`. */
export function partyHorn(g: G, x: number, y: number, k: number, dir = 1) {
  g.save();
  g.translate(x, y);
  g.scale(dir, 1);
  g.lineJoin = "round";
  g.strokeStyle = INK;
  g.lineWidth = 2;
  // The mouthpiece.
  g.fillStyle = "#ffd65b";
  g.fillRect(0, -5, 14, 10);
  g.strokeRect(0, -5, 14, 10);
  const len = 16 + 70 * clamp01(k);
  if (k < 0.98) {
    // Still curled: a spiral at the end.
    const r = 14 * (1 - k) + 4;
    g.fillStyle = "#ff7fb3";
    g.beginPath();
    g.moveTo(14, -5);
    g.lineTo(14 + len - r, -5);
    g.arc(14 + len - r, -5 + r, r, -Math.PI / 2, Math.PI * 1.2, false);
    g.lineTo(14, 5);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    g.fillStyle = "#ff7fb3";
    g.beginPath();
    g.moveTo(14, -5);
    g.lineTo(14 + len, -8);
    g.lineTo(14 + len, 8);
    g.lineTo(14, 5);
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.strokeStyle = "#ffffff";
  g.lineWidth = 2;
  g.beginPath();
  for (let i = 1; i < 4; i++) {
    g.moveTo(14 + (len * i) / 4, -4);
    g.lineTo(14 + (len * i) / 4, 4);
  }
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
    ellipse(g, px - r * 0.3, py - r * 0.4, r * 0.35, r * 0.35, `rgba(255,255,255,${0.9 * (1 - k)})`);
  }
}
