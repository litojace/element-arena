/**
 * Hearthhollow's glazed teapots (chapter 6): the soup kitchen's, on its
 * counter and near the eye, and the one Cindrake warms in its paws.
 */
import { css, fbm, grain, ink, mix, pen, type Ctx, type RGB } from "./brush";
import { fadeAcross } from "./peaks-houses";
import { PEAKS, aired, type PeaksLight } from "./peaks-light";

/** A teapot standing at (x, y), its belly `r` in radius. */
export function teapot(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  col: RGB,
  light: PeaksLight,
  faces: 1 | -1 = 1,
) {
  const line = Math.min(3, 1.7 + r / 90);
  const cy = y - r * 0.86;
  c.save();
  c.translate(x, 0);
  c.scale(faces, 1);
  const lit = (x0: number, x1: number) => {
    // The light still comes from the same side when the pot is turned.
    const [a, b] = faces > 0 ? [x0, x1] : [x1, x0];
    return fadeAcross(c, a, b, col, light);
  };
  // The handle, behind the belly.
  c.beginPath();
  c.moveTo(-r * 0.78, cy - r * 0.42);
  c.bezierCurveTo(
    -r * 1.86,
    cy - r * 0.76,
    -r * 1.7,
    cy + r * 0.72,
    -r * 0.72,
    cy + r * 0.36,
  );
  c.lineCap = "round";
  c.lineWidth = pen((r * 0.24) / 0.75 + line * 2);
  c.strokeStyle = css(aired(light, PEAKS.basaltDeep, 0));
  c.stroke();
  c.lineWidth = pen((r * 0.24) / 0.75);
  c.strokeStyle = css(aired(light, col, -0.14));
  c.stroke();
  // The spout, tapering up and out.
  c.beginPath();
  c.moveTo(r * 0.7, cy + r * 0.46);
  c.quadraticCurveTo(r * 1.42, cy + r * 0.2, r * 1.46, cy - r * 0.6);
  c.lineTo(r * 1.72, cy - r * 0.66);
  c.lineTo(r * 1.3, cy - r * 0.86);
  c.quadraticCurveTo(r * 1.2, cy - r * 0.3, r * 0.7, cy - r * 0.2);
  c.closePath();
  c.fillStyle = lit(r * 0.6, r * 1.7);
  c.fill();
  ink(c, line, 0.85);
  // The belly.
  const belly = () => {
    c.beginPath();
    c.moveTo(-r * 0.46, y);
    c.bezierCurveTo(
      -r * 1.2,
      y - r * 0.2,
      -r * 1.16,
      cy - r * 0.74,
      -r * 0.42,
      cy - r * 0.84,
    );
    c.lineTo(r * 0.42, cy - r * 0.84);
    c.bezierCurveTo(r * 1.16, cy - r * 0.74, r * 1.2, y - r * 0.2, r * 0.46, y);
    c.closePath();
  };
  belly();
  grain(
    c,
    { x: -r * 1.2, y: cy - r, w: r * 2.4, h: r * 2 },
    Math.max(1.2, r / 90),
    (tx, ty) => {
      const u = (tx / r) * faces,
        v = (ty - cy) / r;
      const glint =
        Math.exp(-(((u + 0.44) / 0.17) ** 2) - ((v + 0.34) / 0.3) ** 2) * 0.6;
      // A band of thumb-pressed dots round its middle.
      const band =
        Math.abs(v - 0.06) < 0.12 &&
        Math.hypot(((u * 5.5) % 1) - Math.sign(u) * 0.5, (v - 0.06) * 5.5) <
          0.3;
      const base = band ? mix(col, PEAKS.paper, 0.7) : col;
      return [
        ...aired(
          light,
          base,
          0.12 -
            u * 0.36 -
            v * 0.2 +
            glint +
            (fbm(tx / (r * 0.3), ty / (r * 0.3), 461, 3) - 0.5) * 0.16,
          0,
        ),
        255,
      ];
    },
  );
  belly();
  ink(c, line * 1.1, 0.88);
  // The lid and its knob.
  c.beginPath();
  c.moveTo(-r * 0.5, cy - r * 0.82);
  c.quadraticCurveTo(0, cy - r * 1.34, r * 0.5, cy - r * 0.82);
  c.closePath();
  c.fillStyle = lit(-r * 0.5, r * 0.5);
  c.fill();
  ink(c, line, 0.85);
  c.beginPath();
  c.arc(0, cy - r * 1.16, r * 0.13, 0, Math.PI * 2);
  c.fillStyle = css(aired(light, PEAKS.leafLit, 0.1));
  c.fill();
  ink(c, line, 0.85);
  c.restore();
}
