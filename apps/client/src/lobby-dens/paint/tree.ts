/**
 * Treehouse, painted (docs/lobby-dens.md, "Painted layers"): the view
 * through its round window (owner, 8 Dec: paint every den's scenery like
 * the Clubhouse's), a bright morning over rolling hills: a soft sky, the
 * sun's bloom, blue far hills, a wood on the middle hill, a meadow, and a
 * cotton cloud that drifts. The branch, its leaves and the bluebird stay
 * drawn over it (painted with the rest of the den).
 */
import { TREE_BIRD, TREE_BIRD_AT, TREE_CLOUD, TREE_VIEW } from "../dens/tree";
import type { DenPaint } from "../paint-kit";
import {
  cumulus,
  inCircle,
  leafy,
  ridge,
  ridgeAt,
  rng,
  sky,
  speckled,
  sun,
  type Ctx,
  perched,
} from "../scenery";

import { boardRoof } from "../tree-roof/boards";
import { COLLAR_RECT, ROOF_RECT } from "../tree-roof/geometry";
import { collar } from "../tree-roof/opening";

const CX = 430,
  CY = 300,
  R = 106;

function view(c: Ctx) {
  const { x, y, w, h } = TREE_VIEW;
  inCircle(c, CX, CY, R, () => {
    sky(c, x, y, w, h, [
      [0, "#4d93d4"],
      [0.5, "#8ec6ec"],
      [0.72, "#dcefF6"],
    ]);
    sun(c, 378, 236, 11, "#fff2c8", "#fffdf0");
    cumulus(c, 360, 268, 9, 21);
    // Far hills, blue with distance, then haze.
    ridge(c, x, x + w, y + h, 312, 40, 60, 31, "#9fbfd6");
    ridge(c, x, x + w, y + h, 322, 26, 44, 32, "#8bb2bf");
    // The middle hill, with a wood along its top.
    ridge(c, x, x + w, y + h, 336, 22, 80, 33, "#79b064");
    const r = rng(7);
    for (let i = 0; i < 16; i++) {
      const tx = x + 8 + r() * (w - 16);
      const ty = ridgeAt(tx, 336, 22, 80, 33) + 3;
      leafy(c, tx, ty, 4 + r() * 3, 40 + i, [
        "#2e6631",
        "#3b7a38",
        "#4c8f43",
        "#5fa34d",
      ]);
    }
    // The near meadow, grassy.
    const g = c.createLinearGradient(0, 350, 0, y + h);
    g.addColorStop(0, "#6cb455");
    g.addColorStop(1, "#3d8a3a");
    ridge(c, x, x + w, y + h, 362, 20, 70, 34, g);
    c.save();
    c.beginPath();
    c.rect(x, 352, w, y + h - 352);
    c.clip();
    speckled(c, x, 352, w, y + h - 352, 41, [190, 230, 120], [20, 60, 20], 70);
    for (let i = 0; i < 30; i++) {
      c.fillStyle = ["#fff6f0", "#ffd65b", "#ff9db5"][i % 3];
      c.fillRect(x + r() * w, 372 + r() * 30, 1.4, 1.4);
    }
    c.restore();
  });
}

const TREE: DenPaint = {
  roof: { ...ROOF_RECT, dense: 1.25, paint: boardRoof },
  collar: { ...COLLAR_RECT, dense: 1.25, paint: collar },
  view: { ...TREE_VIEW, dense: 2, paint: view },
  cloud: {
    ...TREE_CLOUD,
    dense: 2,
    paint: (c) => cumulus(c, 452, 226, 13, 17),
  },
  bird: {
    ...TREE_BIRD,
    dense: 3,
    // Its feet on the branch: placed from the branch (dens/tree.ts).
    paint: (c) =>
      perched(
        c,
        TREE_BIRD_AT.x,
        TREE_BIRD_AT.y,
        TREE_BIRD_AT.s,
        "#3f86cf",
        "#f3e8d4",
        "#f0b640",
      ),
  },
};
export default TREE;
