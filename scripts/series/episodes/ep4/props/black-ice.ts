/** Glacelle's Black Ice: a sheet as smooth as glass, laid over the ice. Dark in
 *  its middle, long gleams along it, and young frost all round its rim. */
import { fbm, rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { painted } from "../../ep2/kitchen/surfaces";
import { lying } from "../../ep2/kitchen/surfaces";
import type { Spot } from "../../ep2/kitchen-map";
import type { Thing } from "../../ep3/roof/placed-art";
import { nearOf } from "../../ep3/roof/pieces";

interface Sheet extends Spot {
  /** Units. */
  wide: number;
  deep: number;
}
const DENSE = 4;
const paintSheet = (W: number, H: number) =>
  painted(W, H, DENSE, (c) => {
    c.translate(W / 2, H / 2);
    const rim = (share: number) => {
      const path = new Path2D();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2,
          far =
            share +
            (fbm(Math.cos(a) * 3 + 5, Math.sin(a) * 3 + 5, 8, 3) - 0.5) * 0.16;
        // Long, with full ends.
        const x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7,
          y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8;
        path.lineTo((x * far * W) / 2, (y * far * H) / 2);
      }
      path.closePath();
      return path;
    };
    c.fillStyle = "rgba(206,234,250,.5)";
    c.fill(rim(0.9));
    const sheet = rim(0.83),
      g = c.createLinearGradient(0, -H / 2, 0, H / 2);
    g.addColorStop(0, "#5f9cc4");
    g.addColorStop(0.35, "#173a5e");
    g.addColorStop(1, "#0a1c38");
    c.fillStyle = g;
    c.fill(sheet);
    c.save();
    c.clip(sheet);
    for (const [x, y, w, h] of [
      [-0.3, -0.24, 0.46, 0.05],
      [0.16, -0.14, 0.5, 0.035],
      [-0.1, 0.12, 0.34, 0.03],
    ] as const) {
      const gleam = c.createLinearGradient(
        (x - w / 2) * W,
        0,
        (x + w / 2) * W,
        0,
      );
      gleam.addColorStop(0, "rgba(214,240,255,0)");
      gleam.addColorStop(0.5, "rgba(226,246,255,.8)");
      gleam.addColorStop(1, "rgba(214,240,255,0)");
      c.fillStyle = gleam;
      c.fillRect((x - w / 2) * W, y * H, w * W, h * H);
    }
    c.restore();
    c.strokeStyle = "rgba(238,250,255,.95)";
    c.lineWidth = 1.6;
    c.stroke(sheet);
    // Small needles of frost, outward.
    const r = rng(12);
    c.lineWidth = 0.9;
    for (let i = 0; i < 150; i++) {
      const a = r() * Math.PI * 2,
        x = (Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * W) / 2,
        y = (Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8 * H) / 2,
        out = 0.88 + r() * 0.1;
      c.beginPath();
      c.moveTo(x * 0.83, y * 0.83);
      c.lineTo(x * out, y * out);
      c.stroke();
    }
  });
/** Under everybody who stands on it. */
export const blackIce =
  ({ x, y, wide, deep }: Sheet): Thing =>
  (lens) => [
    {
      art: paintSheet(wide * 100, deep * 100),
      corners: lying(
        [x - wide / 2, x + wide / 2],
        [y - deep / 2, y + deep / 2],
        0.003,
      ),
      near: nearOf(lens, x, y - deep / 2) - 0.6,
    },
  ];
