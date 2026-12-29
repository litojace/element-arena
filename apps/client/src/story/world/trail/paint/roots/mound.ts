/**
 * The low mound Pangrove dug into, on the finale's night road: the meadow
 * swells up to it from the west, pines stand on its back, and its east side
 * is cut open (rim.ts). Painted by day, as the meadow is; the night falls on
 * both (night-road.ts).
 */
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  mix,
  pen,
  rng,
  tone,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import { bush, pineTree } from "../../../../comic/scenery/paint/vale-props";
import { depthScale } from "../trail-camera";
import { crestAt, edgeAt, heightOn, type P } from "./rim";

/** The mound's back against the sky, from the meadow up to where its turf
 *  becomes the cut's own edge. */
const BACK: readonly P[] = [
  [900, 448],
  [990, 414],
  [1070, 366],
  [1150, 304],
  [1230, 246],
  [1310, 204],
  [1400, 178],
  [1500, 148],
  [1610, 108],
  [1700, 64],
  [1780, 14],
  [1850, -40],
];
/** How high the mound is over x. */
const backAt = (x: number) =>
  Math.min(heightOn(BACK, x) ?? 460, x > 1330 ? crestAt(x) : 460);
/** Where it has run out into the meadow. */
const RUNS_OUT = { from: 418, to: 492 } as const;

/** What grows on it: across, how tall. */
const PINES: readonly (readonly [x: number, tall: number])[] = [
  [1294, 104],
  [1372, 138],
  [1548, 116],
  [1642, 150],
];

/** The mound's grass, lit from the west and dark where it turns from it. */
function grass(c: Ctx) {
  const from = BACK[0][0],
    to = 1850;
  c.beginPath();
  c.moveTo(from, RUNS_OUT.to);
  for (let x = from; x <= to; x += 4) c.lineTo(x, backAt(x));
  c.lineTo(to, RUNS_OUT.to);
  c.closePath();
  grain(
    c,
    { x: from, y: -40, w: to - from, h: RUNS_OUT.to + 40 },
    1.5,
    (x, y) => {
      const deep = y - backAt(x);
      const clump = 7;
      const v =
        fbm(x / clump, y / (clump * 0.8), 1351, 4) * 0.65 +
        fbm(x / 2.4, y / 2.4, 1353, 2) * 0.35;
      const patch = fbm(x / 130, y / 60, 1355, 3);
      const col = mix(
        VALE.grass,
        VALE.grassGreen,
        clamp01((patch - 0.4) * 1.8),
      );
      // Its brow catches the light, its side toward the hole turns away.
      const brow = Math.exp(-deep / 16) * 0.34;
      const turns = clamp01(1 - (edgeAt(y) - x) / 90) * 0.34;
      const shows =
        clamp01((RUNS_OUT.to - y) / (RUNS_OUT.to - RUNS_OUT.from)) *
        clamp01((x - from) / 160);
      return [
        ...tone(col, (v - 0.5) * 0.75 + brow - turns - 0.05),
        shows * 255,
      ];
    },
  );
}

/** Blades along its back and down its side. */
function blades(c: Ctx) {
  const r = rng(1361);
  c.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = 1010 + r() * 800;
    const onBack = r() < 0.5;
    const back = backAt(x);
    const y = onBack ? back + r() * 3 : back + r() ** 1.4 * (470 - back);
    if (y > 470 || x > edgeAt(y) - 6) continue;
    const tall = (6 + r() * 7) * depthScale(Math.max(320, y));
    c.strokeStyle = css(tone(VALE.grassGreen, (r() - 0.55) * 0.7), 0.85);
    c.lineWidth = pen(1.6);
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(
      x + 1,
      y - tall * 0.6,
      x + (r() - 0.4) * tall * 0.8,
      y - tall,
    );
    c.stroke();
  }
}

export function mound(c: Ctx) {
  PINES.forEach(([x, tall], i) => {
    if (i % 2) pineTree(c, x, backAt(x) + 7, tall, 1371 + i, 0.08);
  });
  grass(c);
  blades(c);
  PINES.forEach(([x, tall], i) => {
    if (i % 2) return;
    bloom(c, x + 8, backAt(x) + 12, tall * 0.24, 6, [30, 40, 30], 0.4);
    pineTree(c, x, backAt(x) + 12, tall, 1371 + i, 0.03);
  });
  bush(c, 1196, backAt(1196) + 16, 15, 1381);
  bush(c, 1452, backAt(1452) + 5, 11, 1383);
}
