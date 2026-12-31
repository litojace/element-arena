/**
 * Snow Cabin, painted (docs/lobby-dens.md, "Painted layers"): the wood
 * through its frosted window at dusk (owner, 8 Dec: paint every den's
 * scenery like the Clubhouse's). A sky from deep blue to a rose glow, the
 * moon's bloom and a scatter of stars, far peaks with snow on their
 * shoulders, a pale slope, a little cabin with a lit window and a curl of
 * smoke, ranks of snowy pines fading back, the snow's soft blue shadows.
 * The twinkle, the snowman, the near bank and the falling snow stay drawn.
 */
import { CABIN_VIEW } from "../dens/cabin";
import { ceilingRect } from "../ceilings/geometry";
import { cabinCeiling } from "../ceilings/cabin";
import type { DenPaint } from "../paint-kit";
import {
  blob,
  fbm,
  hex,
  pine,
  ridge,
  ridgeAt,
  rng,
  sky,
  sun,
  texture,
  type Ctx,
} from "../scenery";

function view(c: Ctx) {
  const { x, y, w, h } = CABIN_VIEW;
  sky(c, x, y, w, 140, [
    [0, "#1f2f5c"],
    [0.45, "#4b5f98"],
    [0.8, "#b48fb4"],
    [1, "#f0b9a8"],
  ]);
  const r = rng(5);
  for (let i = 0; i < 40; i++) {
    const sx = x + r() * w,
      sy = y + r() * 70,
      a = 0.4 + r() * 0.6;
    c.fillStyle = `rgba(255,255,255,${a.toFixed(2)})`;
    c.fillRect(sx, sy, r() < 0.15 ? 1.6 : 0.9, r() < 0.15 ? 1.6 : 0.9);
  }
  sun(c, 186, 48, 13, "#e8eeff", "#fbfcff");
  blob(c, 181, 45, 3.5, 3, hex("#c9d2ea"), 0.7);
  blob(c, 191, 53, 3, 2.5, hex("#c9d2ea"), 0.6);
  // Far peaks: jagged, blue, with snow down their upper slopes.
  const peaks = (
    base: number,
    amp: number,
    seed: number,
    body: string,
    snow = false,
  ) => {
    c.beginPath();
    c.moveTo(x, 140);
    for (let px = x; px <= x + w + 2; px += 2)
      c.lineTo(
        px,
        base - Math.abs(fbm(px / 26, 0.3, seed, 3) - 0.5) * amp * 2.4,
      );
    c.lineTo(x + w, 140);
    c.closePath();
    c.fillStyle = body;
    c.fill();
    if (!snow) return;
    // Snow down the peaks' upper slopes: inside their own outline, never
    // on the sky behind them (it lay as a white band across the dusk, and
    // over the lower half of the moon).
    c.save();
    c.clip();
    sky(c, x, base - amp * 1.25, w, amp * 1.5, [
      [0, "rgba(250,252,255,.95)"],
      [0.5, "rgba(236,242,255,.6)"],
      [1, "rgba(236,242,255,0)"],
    ]);
    c.restore();
  };
  peaks(118, 50, 11, "#8c9fcc", true);
  peaks(130, 30, 12, "#a7b6dc");
  // The pale slope, its snow in soft shade away from the moon.
  const slope = c.createLinearGradient(0, 110, 0, h);
  slope.addColorStop(0, "#dfe8f8");
  slope.addColorStop(1, "#c3d2ec");
  ridge(c, x, x + w, h, 142, 22, 70, 13, slope);
  texture(c, x, 110, w, h - 110, 1.5, (tx, ty) => {
    const top = ridgeAt(tx, 142, 22, 70, 13);
    if (ty < top) return [0, 0, 0, 0];
    const v = fbm(tx / 40, ty / 12, 14, 3) - 0.5;
    return v > 0 ? [255, 255, 255, v * 90] : [90, 110, 160, -v * 70];
  });
  // Far pines, small and blue, then the cabin, then nearer pines.
  for (let i = 0; i < 18; i++) {
    const px = x + r() * w;
    pine(
      c,
      px,
      ridgeAt(px, 142, 22, 70, 13) + 4,
      12 + r() * 6,
      "#5d7196",
      "#7d90b4",
      true,
    );
  }
  // The little cabin: logs, a snowy roof, a lit window, smoke.
  c.fillStyle = "#6e4a30";
  c.fillRect(156, 120, 24, 14);
  c.fillStyle = "#4e3322";
  c.fillRect(156, 120, 7, 14);
  blob(c, 168, 127, 16, 12, hex("#ffcf6a"), 0.45);
  c.fillStyle = "#ffd77a";
  c.fillRect(164, 124, 8, 6);
  c.beginPath();
  c.moveTo(152, 121);
  c.lineTo(168, 109);
  c.lineTo(184, 121);
  c.closePath();
  c.fillStyle = "#f4f7ff";
  c.fill();
  c.fillStyle = "#5a3a26";
  c.fillRect(174, 106, 5, 9);
  for (let i = 0; i < 5; i++)
    blob(
      c,
      177 + i * 1.1 + Math.sin(i * 1.3) * 1.6,
      102 - i * 5,
      3 + i,
      2.5 + i * 0.8,
      hex("#e6ebf6"),
      0.35 - i * 0.04,
    );
  blob(c, 168, 136, 22, 4, hex("#7e8fb8"), 0.4);
  // Nearer pines, bigger, snow on every tier.
  for (const [px, ph] of [
    [30, 70],
    [52, 52],
    [96, 40],
    [212, 58],
    [228, 44],
    [120, 30],
  ] as const) {
    blob(c, px + ph * 0.25, 168, ph * 0.45, 5, hex("#8394c0"), 0.45);
    pine(c, px, 170, ph, "#244a3c", "#3d6b55", true);
  }
}

const CABIN: DenPaint = {
  ceiling: { ...ceilingRect("cabin"), dense: 1.25, paint: cabinCeiling },
  view: { ...CABIN_VIEW, dense: 2, paint: view },
};
export default CABIN;
