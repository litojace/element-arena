/**
 * The Plaza's coloured bulbs as a frame draws them: on the string lights, the
 * arches, the stage's front and the runway's sides. Lit at night, each with a
 * halo painted once (one image draw a bulb; Low graphics drops the halos).
 */
import {
  bulbCover,
  coversOf,
  type Cover,
  type HiddenBulb,
} from "./plaza-bulb-cover";
import { canvas2d } from "../app/canvas2d";

const COLORS = [
  "#ffd65b",
  "#ff8fb8",
  "#7fe7ff",
  "#b6f36b",
  "#c9a3ff",
  "#fff3c4",
];

/** A bulb this frame. */
export interface LitBulb {
  x: number;
  y: number;
  /** Which of the colours. */
  c: number;
  /** Its halo's radius (Plaza px). */
  r: number;
  /** How bright it is in its twinkle or chase, to 1. */
  k: number;
  /** Set into the ground (its place in the chase): whoever stands in front
   *  of it covers it. */
  chase?: number;
}

const paintHalo = (color: string) => {
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  const g = canvas2d(s, "a string-light halo"),
    gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color + "ff");
  gr.addColorStop(0.22, color + "8c");
  gr.addColorStop(1, color + "00");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return s;
};
function dot(
  g: CanvasRenderingContext2D,
  { x, y }: LitBulb,
  r: number,
  color: string,
  alpha: number,
) {
  g.fillStyle = color;
  g.globalAlpha = alpha;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
}

/** The bulbs' painter; `drawnBy` as for a scratch picture. */
export function bulbPainter(drawnBy: (q: CanvasRenderingContext2D) => void) {
  const HALO = COLORS.map(paintHalo),
    drawHidden = bulbCover(drawnBy);
  /** Draw `bulbs` at night `n` (0 by day: unlit). `covers`: who may stand in
   *  front of those set into the ground. */
  return function drawBulbs(
    g: CanvasRenderingContext2D,
    bulbs: readonly LitBulb[],
    n: number,
    halos: boolean,
    covers: readonly Cover[],
  ) {
    const halo = (to: CanvasRenderingContext2D, b: LitBulb) => {
        to.globalAlpha = Math.min(1, 0.62 * n * b.k);
        to.drawImage(HALO[b.c], b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
      },
      glass = (to: CanvasRenderingContext2D, b: LitBulb) =>
        dot(
          to,
          b,
          b.chase != null ? 2.8 : 3.2,
          COLORS[b.c],
          n > 0 ? (0.4 + 0.6 * n) * (0.75 + 0.25 * b.k) : 0.45,
        ),
      // A white-hot centre makes them read as lit LEDs.
      heart = (to: CanvasRenderingContext2D, b: LitBulb) =>
        dot(to, b, 1.3, "#fff", 0.85 * n * b.k);
    const hidden: HiddenBulb<LitBulb>[] = [],
      free = bulbs.filter((bulb) => {
        const by = bulb.chase != null ? coversOf(bulb, covers) : [];
        if (by.length) hidden.push({ bulb, covers: by });
        return !by.length;
      });
    const lit = n > 0,
      glowing = lit && halos;
    if (glowing) {
      g.globalCompositeOperation = "lighter";
      for (const b of free) halo(g, b);
      g.globalCompositeOperation = "source-over";
    }
    for (const b of free) glass(g, b);
    if (lit) for (const b of free) heart(g, b);
    drawHidden(g, hidden, [
      ...(glowing ? [{ blend: "lighter" as const, paint: halo }] : []),
      {
        blend: "source-over",
        paint: (to, b) => {
          glass(to, b);
          if (lit) heart(to, b);
        },
      },
    ]);
  };
}
