/**
 * Beach Hut, painted (docs/lobby-dens.md, "Painted layers"): the sea
 * through its window (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). A warm late sky over a low sun, its gold track on the
 * water, a far island in the haze, the sea deepening toward you with soft
 * swells, and cotton clouds that cross. The boat, the waves' crests, the
 * palm islet, the crab, the gulls and the shore stay drawn over it.
 */
import { BEACH_CLOUD, BEACH_VIEW } from "../dens/beach";
import type { DenPaint } from "../paint-kit";
import {
  blob,
  cumulus,
  fbm,
  hex,
  ridge,
  sky,
  sun,
  texture,
  type Ctx,
} from "../scenery";

const HORIZON = 110;

function view(c: Ctx) {
  const { x, y, w, h } = BEACH_VIEW;
  sky(c, x, y, w, HORIZON + 2, [
    [0, "#3f8fd0"],
    [0.55, "#86c4ea"],
    [0.85, "#f4e3c0"],
    [1, "#ffd9a8"],
  ]);
  sun(c, 262, 70, 20, "#ffe9b0", "#fff8de");
  cumulus(c, 92, 64, 10, 3, { belly: hex("#e6c6b4") });
  // The far island, blue in the haze, a lighter beach at its foot.
  ridge(c, 186, 312, HORIZON + 1, 104, 22, 30, 9, "#7fa9b8");
  blob(c, 249, 108, 80, 6, hex("#f4e3c0"), 0.5);
  // The sea: pale at the horizon, deep toward you, swells on noise.
  const sea = c.createLinearGradient(0, HORIZON, 0, h);
  sea.addColorStop(0, "#7fc8dc");
  sea.addColorStop(0.4, "#2f9ec4");
  sea.addColorStop(1, "#1a6f9e");
  c.fillStyle = sea;
  c.fillRect(x, HORIZON, w, h - HORIZON);
  texture(c, x, HORIZON, w, h - HORIZON, 1, (tx, ty) => {
    const d = (ty - HORIZON) / (h - HORIZON);
    const v = fbm(tx / (14 + d * 30), ty / (2 + d * 5), 61, 3) - 0.5;
    return v > 0
      ? [235, 250, 255, v * (60 + d * 60)]
      : [10, 50, 80, -v * (50 + d * 40)];
  });
  // The sun's track on the water, broken by the swells.
  texture(c, 200, HORIZON, 124, 80, 1, (tx, ty) => {
    const spread = 14 + (ty - HORIZON) * 0.55;
    const across = Math.max(0, 1 - Math.abs(tx - 262) / spread);
    const glint = fbm(tx / 3, ty / 1.2, 62, 2);
    const a =
      across * Math.max(0, glint - 0.48) * 900 * (1 - (ty - HORIZON) / 90);
    return [255, 236, 170, Math.min(230, a)];
  });
  // A thin bright line where sea meets sky.
  c.fillStyle = "rgba(255,246,220,.6)";
  c.fillRect(x, HORIZON - 0.6, w, 1.2);
}

const BEACH: DenPaint = {
  view: { ...BEACH_VIEW, dense: 2, paint: view },
  cloud: {
    ...BEACH_CLOUD,
    dense: 1.5,
    paint: (c) => cumulus(c, 50, 18, 24, 11),
  },
};
export default BEACH;
