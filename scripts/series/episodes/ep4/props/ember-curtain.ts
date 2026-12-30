/** Pyranda's Ember Curtain, low and wide: tongues of fire along the ice, a
 *  bright foot under them, and embers that go up. Upright, in cm. */
import { rng } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import type { Picture } from "../../../engine/paint";
import type { Lit } from "../../ep2/kitchen/surfaces";
import type { Place } from "../../ep2/kitchen/lens";
import { upright, type Thing } from "../../ep3/roof/placed-art";
import { drawnAt } from "../lake/shore-things";

type Pen = CanvasRenderingContext2D;
/** From its middle to each end. */
const HALF = 62,
  AREA = { x: -80, y: -92, w: 160, h: 104 } as const;
/** One tongue, from its foot at (x, 0) to a tip that leans. */
function tongue(x: number, wide: number, tall: number, leans: number) {
  const path = new Path2D();
  path.moveTo(x - wide, 0);
  path.bezierCurveTo(
    ...([x - wide * 1.25, -tall * 0.42] as const),
    ...([x + leans * 0.2 - wide * 0.1, -tall * 0.5] as const),
    ...([x + leans, -tall] as const),
  );
  path.bezierCurveTo(
    ...([x + leans * 0.7 + wide * 0.5, -tall * 0.6] as const),
    ...([x + wide * 1.35, -tall * 0.4] as const),
    ...([x + wide, 0] as const),
  );
  path.quadraticCurveTo(x, wide * 0.5, x - wide, 0);
  return path;
}
/** All its tongues of one color: `share` of their size, the hot ones inside. */
const TONGUES = 21;
const LAYERS = [
  { share: 1, foot: "#f0701c", tip: "rgba(214,58,18,.85)" },
  { share: 0.68, foot: "#ffab38", tip: "rgba(246,120,30,.9)" },
  { share: 0.38, foot: "#fff0b0", tip: "rgba(255,196,80,.9)" },
] as const;
function drawTongues(c: Pen, high: number, seed: number) {
  for (const { share, foot, tip } of LAYERS) {
    const r = rng(seed);
    for (let i = 0; i < TONGUES; i++) {
      const x = -HALF + (i * HALF * 2) / (TONGUES - 1) + (r() - 0.5) * 8,
        edge = 1 - (x / (HALF * 1.2)) ** 2,
        // (A few high ones among many low.)
        tall = (9 + r() ** 2.2 * 34) * edge * high * share,
        wide = (4 + r() * 5.5) * (0.6 + 0.4 * edge) * share,
        g = c.createLinearGradient(0, 0, 0, -tall);
      g.addColorStop(0, foot);
      g.addColorStop(1, tip);
      c.fillStyle = g;
      c.fill(tongue(x, wide, tall, (r() - 0.4) * 16 * share));
    }
  }
}
function drawEmbers(c: Pen, high: number, seed: number) {
  const r = rng(seed + 9);
  for (let i = 0; i < 64; i++) {
    const x = (r() - 0.5) * HALF * 2.3,
      up = 8 + r() ** 1.4 * 78 * high,
      size = (0.6 + r() * 1.5) * (1 - up / 130);
    c.globalAlpha = 0.95 - up / 110;
    c.fillStyle = r() < 0.35 ? "#ffe39a" : "#ff8f2e";
    c.beginPath();
    c.ellipse(x, -up, size, size * 1.25, r() * 3, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
}
/** `high`: 1 at its height, 0.3 as it sinks. */
const paintCurtain = (high: number, seed: number): Picture =>
  drawnAt(AREA, 8, (c) => {
    c.save();
    c.scale(1, 0.24);
    const glow = c.createRadialGradient(0, 0, 0, 0, 0, HALF * 1.2);
    glow.addColorStop(0, "rgba(255,150,60,.75)");
    glow.addColorStop(1, "rgba(255,110,30,0)");
    c.fillStyle = glow;
    c.fillRect(-80, -80, 160, 160);
    c.restore();
    drawTongues(c, high, seed);
    drawEmbers(c, high, seed);
  });
export const emberCurtain =
  (at: Place, { high = 1, seed = 4, layer = 6 } = {}): Thing =>
  (lens) => [upright(lens, paintCurtain(high, seed), { at, layer, own: 1.15 })];
/** What it throws on everybody round it. */
export const curtainLight = (at: Place, power = 1): Lit => ({
  at: { ...at, y: at.y + 0.2, up: at.up + 0.2 },
  ...{ color: [1.35, 0.72, 0.3], reach: 2.4, power },
});
