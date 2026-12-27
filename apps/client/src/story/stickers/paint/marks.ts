/**
 * The comic's marks, drawn big enough to read at a chat bubble's size: a
 * sleeper's Zs, a sweat drop, steam, tears, dizzy stars, a sung note, a
 * startled bang. Marks, not words, so a sticker needs no translation.
 */
type Ctx = CanvasRenderingContext2D;

const INK = "#1b1420";
const LINE = 5;

/** Fill and ink the current path. */
export function inked(c: Ctx, fill: string, width = LINE) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = INK;
  c.lineWidth = width * 2;
  c.stroke();
  c.fillStyle = fill;
  c.fill();
}

/** Ink under a coloured stroke of the current path. */
export function inkedLine(c: Ctx, colour: string, width: number) {
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = INK;
  c.lineWidth = width + LINE * 2;
  c.stroke();
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}

export function at(
  c: Ctx,
  x: number,
  y: number,
  rot: number,
  draw: () => void,
) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  draw();
  c.restore();
}

/** One Z of a snore, `s` units tall. */
export const snore = (c: Ctx, x: number, y: number, s: number, rot = -0.15) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    c.moveTo(-s * 0.4, -s / 2);
    c.lineTo(s * 0.4, -s / 2);
    c.lineTo(-s * 0.4, s / 2);
    c.lineTo(s * 0.4, s / 2);
    inkedLine(c, "#ffffff", s * 0.22);
  });

/** A drop, point up: sweat, or a tear. */
export const drop = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    c.moveTo(0, -s);
    c.bezierCurveTo(
      s * 0.25,
      -s * 0.4,
      s * 0.62,
      -s * 0.05,
      s * 0.62,
      s * 0.35,
    );
    c.arc(0, s * 0.35, s * 0.62, 0, Math.PI);
    c.bezierCurveTo(-s * 0.62, -s * 0.05, -s * 0.25, -s * 0.4, 0, -s);
    inked(c, "#7fd4ff");
    c.beginPath();
    c.arc(-s * 0.22, s * 0.35, s * 0.16, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  });

/** A bubble, a hiccup's: two of them, one small, rise from a full mouth. */
export const bubble = (c: Ctx, x: number, y: number, r: number) =>
  at(c, x, y, 0, () => {
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    inked(c, "#bfeaff");
    c.beginPath();
    c.arc(-r * 0.34, -r * 0.34, r * 0.28, 0, Math.PI * 2);
    c.fillStyle = "#ffffff";
    c.fill();
  });

/** A puff of steam from an ear, blowing along `rot`. */
export const steam = (c: Ctx, x: number, y: number, s: number, rot: number) =>
  at(c, x, y, rot, () => {
    const puffs = [
      [0, 0, 0.3],
      [s * 0.5, -s * 0.1, 0.42],
      [s * 0.95, s * 0.12, 0.5],
      [s * 1.05, -s * 0.38, 0.4],
    ];
    c.beginPath();
    for (const [px, py, r] of puffs) {
      c.moveTo(px + r * s, py);
      c.arc(px, py, r * s, 0, Math.PI * 2);
    }
    inked(c, "#ffffff");
  });

/** A five-pointed star, for a dizzy head. */
export const star = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? s * 0.48 : s;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
    inked(c, "#ffd84a");
  });

/** A startled "!", as the comic draws it over a head. */
export const bang = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    c.moveTo(-s * 0.2, -s * 0.5);
    c.lineTo(s * 0.2, -s * 0.5);
    c.lineTo(s * 0.09, s * 0.18);
    c.lineTo(-s * 0.09, s * 0.18);
    c.closePath();
    c.moveTo(s * 0.14, s * 0.44);
    c.arc(0, s * 0.44, s * 0.14, 0, Math.PI * 2);
    inked(c, "#ffd84a");
  });

/** The comic's cross "vein": four hooks round a point. */
export const vein = (c: Ctx, x: number, y: number, s: number, rot = 0.2) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        cos = Math.cos(a),
        sin = Math.sin(a);
      const p = (u: number, v: number): [number, number] => [
        (u * cos - v * sin) * s,
        (u * sin + v * cos) * s,
      ];
      c.moveTo(...p(0.22, 0.9));
      c.quadraticCurveTo(...p(0.22, 0.22), ...p(0.9, 0.22));
    }
    inkedLine(c, "#ff5a52", s * 0.26);
  });

export const heart = (c: Ctx, x: number, y: number, s: number, rot = 0) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    c.moveTo(0, s * 0.85);
    c.bezierCurveTo(-s * 1.5, -s * 0.1, -s * 0.75, -s * 1.15, 0, -s * 0.4);
    c.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.5, -s * 0.1, 0, s * 0.85);
    inked(c, "#ff6f9c");
  });

/** A quaver in a colour, its head at (x, y), `s` units tall. */
export const note = (
  c: Ctx,
  x: number,
  y: number,
  s: number,
  colour: string,
  rot = 0,
) =>
  at(c, x, y, rot, () => {
    c.beginPath();
    c.ellipse(0, 0, s * 0.27, s * 0.2, -0.35, 0, Math.PI * 2);
    c.moveTo(s * 0.17, 0);
    c.lineTo(s * 0.17, -s * 0.86);
    c.lineTo(s * 0.28, -s * 0.86);
    c.quadraticCurveTo(s * 0.36, -s * 0.58, s * 0.62, -s * 0.46);
    c.quadraticCurveTo(s * 0.62, -s * 0.24, s * 0.5, -s * 0.14);
    c.quadraticCurveTo(s * 0.5, -s * 0.36, s * 0.27, -s * 0.44);
    c.lineTo(s * 0.27, 0);
    c.closePath();
    inked(c, colour);
  });

/** A pink rice cake in its leaf. */
export const mochi = (c: Ctx, x: number, y: number, s: number) =>
  at(c, x, y, 0, () => {
    c.beginPath();
    c.ellipse(0, 0, s * 1.15, s * 0.88, 0, 0, Math.PI * 2);
    inked(c, "#ffb7cd");
    c.fillStyle = "#ffe3ec";
    c.beginPath();
    c.ellipse(-s * 0.4, -s * 0.42, s * 0.34, s * 0.16, -0.35, 0, Math.PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(-s * 1.1, s * 0.28);
    c.quadraticCurveTo(0, -s * 0.3, s * 1.1, s * 0.28);
    c.quadraticCurveTo(s * 0.75, s * 0.98, 0, s * 0.98);
    c.quadraticCurveTo(-s * 0.75, s * 0.98, -s * 1.1, s * 0.28);
    c.closePath();
    inked(c, "#7cc46a", 4);
  });

/** A heap of dug earth with a few clods thrown up. */
export const dugEarth = (c: Ctx, x: number, y: number, w: number) => {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(-w / 2, 0);
  c.bezierCurveTo(
    -w * 0.52,
    -w * 0.2,
    -w * 0.3,
    -w * 0.24,
    -w * 0.24,
    -w * 0.15,
  );
  c.bezierCurveTo(-w * 0.16, -w * 0.29, 0, -w * 0.25, w * 0.04, -w * 0.15);
  c.bezierCurveTo(
    w * 0.12,
    -w * 0.28,
    w * 0.27,
    -w * 0.27,
    w * 0.28,
    -w * 0.13,
  );
  c.bezierCurveTo(w * 0.4, -w * 0.22, w * 0.53, -w * 0.14, w / 2, 0);
  c.quadraticCurveTo(0, w * 0.13, -w / 2, 0);
  c.closePath();
  inked(c, "#9a6a3c");
  c.fillStyle = "#b98650";
  for (const [px, py, r] of [
    [-0.33, -0.09, 0.05],
    [-0.08, -0.13, 0.06],
    [0.17, -0.12, 0.055],
    [0.39, -0.06, 0.04],
  ]) {
    c.beginPath();
    c.arc(px * w, py * w, r * w, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
};

export const clod = (c: Ctx, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  inked(c, "#9a6a3c", 4);
};

/** A stone to hide behind. */
export const rock = (c: Ctx, x: number, y: number, w: number, h: number) => {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(-w / 2, 0);
  c.quadraticCurveTo(-w * 0.52, -h * 0.62, -w * 0.24, -h * 0.9);
  c.quadraticCurveTo(0, -h * 1.12, w * 0.24, -h * 0.84);
  c.quadraticCurveTo(w * 0.53, -h * 0.55, w / 2, 0);
  c.quadraticCurveTo(0, h * 0.2, -w / 2, 0);
  c.closePath();
  inked(c, "#8b8798");
  c.fillStyle = "#b3afbf";
  c.beginPath();
  c.ellipse(-w * 0.14, -h * 0.66, w * 0.2, h * 0.14, -0.35, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = "#5e5a6b";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(w * 0.16, -h * 0.42);
  c.lineTo(w * 0.27, -h * 0.26);
  c.lineTo(w * 0.22, -h * 0.1);
  c.stroke();
  c.restore();
};

/** Two shake lines beside something that trembles or bursts out. */
export const shakes = (
  c: Ctx,
  x: number,
  y: number,
  s: number,
  side: -1 | 1,
) => {
  c.beginPath();
  for (const [dx, h] of [
    [0, 0.5],
    [side * s * 0.42, 0.32],
  ]) {
    c.moveTo(x + dx, y - h * s);
    c.quadraticCurveTo(x + dx + side * s * 0.2, y, x + dx, y + h * s);
  }
  inkedLine(c, "#ffffff", s * 0.12);
};
