/**
 * The Gardens' road: the jetty's boards out over the lake, up to `quayX`,
 * then round cobbles set close, worn down the middle, moss at their sides.
 */
import {
  clamp01,
  fbm,
  hash01,
  mix,
  tone,
  valueNoise,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { cobbleAt } from "../../../../comic/scenery/paint/gardens-hill";
import { GARDEN } from "../../../../comic/scenery/paint/gardens-palette";
import { petals } from "../../../../comic/scenery/paint/gardens-plants";
import type { RoadLook } from "../trail-road";

const BOARD = 16;

function boardsAt(x: number, y: number): RGB {
  const n = Math.floor(x / BOARD),
    into = x - n * BOARD;
  if (into < 1.6) return GARDEN.timberDeep;
  const streak = fbm(into / 2.6 + n * 7, y / 24, 92, 3) - 0.5;
  return tone(
    GARDEN.barkLit,
    (hash01(n, 4) - 0.5) * 0.24 + streak * 0.4 + (into < 3.4 ? 0.16 : 0),
  );
}

function cobblesAt(s: number, x: number, y: number): RGB {
  // The ground recedes: stones are wider than they are deep.
  const { edge, id } = cobbleAt(x, y * 1.7, 15);
  let col = tone(
    GARDEN.cobble,
    (id - 0.5) * 0.36 + clamp01(0.7 - Math.abs(s)) * 0.2,
  );
  if (edge < 0.18)
    col = mix(GARDEN.cobbleJoint, col, clamp01(edge / 0.18) * 0.8);
  const moss = clamp01((Math.abs(s) - 0.5) * 2) * fbm(x / 15, y / 8, 613, 3);
  return mix(col, GARDEN.moss, clamp01(moss * 2.4 - 0.4));
}

export const gardensRoad = (quayX: number): RoadLook => ({
  base: GARDEN.cobble,
  shade: GARDEN.grassDeep,
  wear: 5,
  side: {
    deep: 6,
    colours: [
      { from: 0, colour: GARDEN.timberDeep },
      { from: quayX, colour: tone(GARDEN.stoneDeep, 0.1) },
    ],
  },
  at: (s, x, y) =>
    tone(
      x < quayX ? boardsAt(x, y) : cobblesAt(s, x, y),
      (valueNoise(x / 1.6, y / 1.6, 614) - 0.5) * 0.12,
    ),
  litter: (c, x, y, size, seed) => petals(c, x, y, 9, 4, 3, seed, size * 0.6),
});
