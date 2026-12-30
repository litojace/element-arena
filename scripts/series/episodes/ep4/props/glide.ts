/** Off a glider's feet: ice shavings thrown up behind it, and the small bolts
 *  of Voltkit's Static Glide that stay behind. In cm, on its way to the right. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { bolt } from "../../../props/skills";
import type { Place } from "../../ep2/kitchen/lens";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

const AREA = { x: -92, y: -34, w: 100, h: 40 } as const;
const paintGlide = (seed: number, sparks: boolean) =>
  drawnAt(AREA, 8, (c) => {
    const r = rng(seed);
    // Long scratches on the ice, then the spray: higher the nearer to it.
    for (let i = 0; i < 4; i++) {
      const long = 38 + r() * 42,
        y = -1 + i * 1.5,
        g = c.createLinearGradient(-long, 0, 0, 0);
      g.addColorStop(0, "rgba(226,242,255,0)");
      g.addColorStop(0.7, "rgba(236,247,255,.6)");
      g.addColorStop(1, "rgba(236,247,255,0)");
      c.strokeStyle = g;
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(-long, y);
      c.lineTo(-2, y);
      c.stroke();
    }
    for (let i = 0; i < 46; i++) {
      const back = r() ** 1.5 * 52,
        up = r() * 22 * (1 - back / 60),
        size = 0.7 + r() * 1.7;
      c.save();
      c.translate(-back, -up);
      c.rotate(r() * 6);
      c.globalAlpha = 0.95 - back / 70;
      c.fillStyle = r() < 0.3 ? "#bfe2f8" : "#f6fbff";
      c.beginPath();
      c.moveTo(-size, 0);
      c.lineTo(0, -size * 0.8);
      c.lineTo(size * 1.1, 0);
      c.lineTo(0, size * 0.6);
      c.fill();
      c.restore();
    }
    if (!sparks) return;
    for (const [x, y, size, turn] of [
      [-22, -14, 0.62, 0.5],
      [-44, -8, 0.48, -0.4],
      [-66, -13, 0.36, 0.9],
    ] as const)
      bolt(c, x, y, size, turn, 1 + x / 110);
  });
export const glides =
  (at: Place, way: "left" | "right", { sparks = true, seed = 5 } = {}): Thing =>
  (lens) => {
    const it = upright(lens, paintGlide(seed, sparks), {
      ...{ at, layer: -4, spared: { share: 0.75, by: [0.95, 1, 1.05] } },
    });
    if (way === "right") return [it];
    const [a, b, c, d] = it.corners,
      over = (p: Place): Place => ({ ...p, x: 2 * at.x - p.x });
    return [{ ...it, corners: [over(a), over(b), over(c), over(d)] }];
  };
