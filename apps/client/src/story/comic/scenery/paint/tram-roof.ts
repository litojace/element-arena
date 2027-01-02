/**
 * What comes on with the power on Coilworks' tram (chapter 7, after stage 4):
 * its windows, its lamps, the spark at its wheel. It lies over the modeled
 * roof (scripts/comic-blender/coil_roof), whose places these are.
 */

import { bloom, css, ink, mix, type Ctx } from "./brush";
import { glowAt, slab } from "./coilworks-form";
import { layer } from "./coilworks-frame";
import { COIL } from "./coilworks-palette";
import { spark } from "./coilworks-spark";
import type { ScenerySet } from "./scene-picture";
type Pt = readonly [number, number];

/** The roof: its ends, its far edge, its ridge and its near eave. */
const ROOF = { x0: 560, x1: 3040, far: 640, eave: 826 } as const;
const WHEEL: Pt = [2570, 208];
/** The windows' tops under the eave, and the lamps at its two shoulders. */
const PANES = Array.from({ length: 9 }, (_, k) => ROOF.x0 + 170 + k * 246);
const PANE = { y: 868, w: 172 } as const;
const LAMPS: readonly Pt[] = [
  [ROOF.x0 + 70, 800],
  [ROOF.x1 - 70, 800],
];

function pane(c: Ctx, x: number, lit: boolean) {
  const { y, w } = PANE;
  c.beginPath();
  c.roundRect(x, y, w, 120, 18);
  const g = c.createLinearGradient(0, y, 0, y + 60);
  g.addColorStop(
    0,
    css(lit ? COIL.glassLit : mix(COIL.glassDark, COIL.west, 0.3)),
  );
  g.addColorStop(1, css(lit ? COIL.glassCore : COIL.glassDark));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.6);
}

/** A round marker lamp at the roof's shoulder. */
function marker(c: Ctx, x: number, y: number, lit: boolean) {
  const r = 17;
  slab(c, x - r * 1.2, y + r * 0.5, r * 2.4, r * 0.9, COIL.iron, {
    line: 2,
    r: 4,
  });
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  const g = c.createRadialGradient(x - 5, y - 6, 0, x, y, r);
  g.addColorStop(
    0,
    css(lit ? [255, 255, 255] : mix(COIL.glassDark, COIL.steelLit, 0.7)),
  );
  g.addColorStop(1, css(lit ? COIL.glassLit : COIL.glassDark));
  c.fillStyle = g;
  c.fill();
  ink(c, 2.2);
}

/** What comes on with the power: windows, markers, a spark at the wheel. */
function power(c: Ctx) {
  for (const x of PANES) {
    pane(c, x, true);
    bloom(c, x + PANE.w / 2, PANE.y + 20, PANE.w * 0.8, 62, COIL.glassLit, 0.4);
  }
  for (const [x, y] of LAMPS) {
    marker(c, x, y, true);
    glowAt(c, x, y, 22, COIL.glassLit, 0.9);
  }
  const [x, y] = [WHEEL[0], WHEEL[1] + 6];
  bloom(c, x, y, 170, 160, COIL.west, 0.42);
  bloom(c, x, y, 74, 74, COIL.westCore, 0.85);
  for (const [seed, dx, dy] of [
    [3, -84, 30],
    [8, 74, 48],
    [15, -34, 78],
    [21, 92, -22],
    [27, -60, -40],
  ])
    spark(c, seed, [x, y], [x + dx, y + dy], {
      col: COIL.west,
      core: COIL.westCore,
      w: 5.3,
      forks: 2,
    });
}

export const TRAM_ROOF_SET = {
  id: "tram-roof",
  pictures: {
    "tram-roof-power": layer(power),
  },
} satisfies ScenerySet;
