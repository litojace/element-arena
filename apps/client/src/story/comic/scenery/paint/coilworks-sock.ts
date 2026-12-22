/** The Coilworks' washed socks: on the line, and in the laundry basket. */
import { css, ink, type Ctx, type RGB } from "./brush";
import { form } from "./coilworks-form";
import { COIL } from "./coilworks-palette";

/** A sock, its cuff at (x, y), hanging plumb; `s` its length. */
export function sock(c: Ctx, x: number, y: number, s: number, col: RGB) {
  const path = (p: Ctx) => {
    p.beginPath();
    p.moveTo(x - s * 0.17, y);
    p.lineTo(x + s * 0.17, y);
    p.quadraticCurveTo(x + s * 0.13, y + s * 0.42, x + s * 0.2, y + s * 0.62);
    p.bezierCurveTo(
      x + s * 0.4,
      y + s * 0.74,
      x + s * 0.58,
      y + s * 0.74,
      x + s * 0.56,
      y + s * 0.9,
    );
    p.bezierCurveTo(
      x + s * 0.54,
      y + s * 1.04,
      x + s * 0.16,
      y + s * 1.02,
      x,
      y + s * 0.95,
    );
    p.bezierCurveTo(
      x - s * 0.24,
      y + s * 0.86,
      x - s * 0.14,
      y + s * 0.4,
      x - s * 0.17,
      y,
    );
    p.closePath();
  };
  const box = { x: x - s * 0.24, y, w: s * 0.84, h: s * 1.04 };
  form(c, path, box, col, {
    grain: 0.4,
    round: 0.7,
    foot: 0.2,
    pattern: (p) => {
      p.fillStyle = css(COIL.cream, 0.92);
      p.fillRect(x - s * 0.3, y, s * 0.7, s * 0.15);
      p.beginPath();
      p.arc(x + s * 0.54, y + s * 0.9, s * 0.17, 0, Math.PI * 2);
      p.fill();
      p.beginPath();
      p.ellipse(
        x - s * 0.08,
        y + s * 0.88,
        s * 0.17,
        s * 0.15,
        0.5,
        0,
        Math.PI * 2,
      );
      p.fill();
      knit(p, x, y, s);
    },
  });
}

/** A sock's knit: a ribbed cuff and its shade, the creases at the ankle. */
function knit(c: Ctx, x: number, y: number, s: number) {
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.moveTo(x + i * s * 0.05, y + s * 0.01);
    c.lineTo(x + i * s * 0.05, y + s * 0.14);
    ink(c, s * 0.022, 0.28);
  }
  c.fillStyle = css(COIL.night, 0.3);
  c.fillRect(x - s * 0.3, y + s * 0.15, s * 0.7, s * 0.05);
  for (const [dy, a] of [
    [0.56, 0.4],
    [0.66, 0.28],
  ]) {
    c.beginPath();
    c.moveTo(x - s * 0.02, y + s * (dy + 0.08));
    c.quadraticCurveTo(
      x + s * 0.1,
      y + s * (dy + 0.05),
      x + s * 0.22,
      y + s * (dy - 0.03),
    );
    ink(c, s * 0.028, a);
  }
  // Light down its shin.
  const g = c.createLinearGradient(x - s * 0.17, 0, x + s * 0.17, 0);
  g.addColorStop(0.1, css(COIL.cream, 0));
  g.addColorStop(0.35, css(COIL.cream, 0.28));
  g.addColorStop(0.65, css(COIL.night, 0));
  g.addColorStop(1, css(COIL.night, 0.3));
  c.fillStyle = g;
  c.fillRect(x - s * 0.17, y + s * 0.2, s * 0.36, s * 0.42);
}
