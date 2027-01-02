/**
 * "Forty... floors...": the tower from across the street in the rain. We stand
 * before its roof, and go slowly back, and there is more and more of it.
 */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { ease, mix } from "../../../engine/time";
import { TOWER_LASTS } from "../plan/moments";
import {
  paintRow,
  paintSky,
  drawSky,
  ROW_FOOT,
  ROW_TOP,
  ROWS,
} from "../roof/city";
import { drawThreads } from "../roof/rain";
import type { Scenery } from "./scenery";
import { paintNeighbors } from "./neighbors-art";
import { paintWholeTower, WHOLE } from "./whole-tower-art";

/** Pixels a cm, from near to far; and where its roof's edge is meanwhile: what
 *  stands on it stays under the words all the way. */
const SIZE = { near: 0.3, far: 0.15 } as const,
  ROOF_AT = { near: 940, far: 700 } as const;
/** It goes on going back over the cut. */
const GOES_BACK = [-0.25, TOWER_LASTS + 0.15] as const;
/** The houses round it, the nearest first: where their ground is, in pixels,
 *  and how large they are, against the picture's width. */
const HOUSES = [
  { row: 1, ground: 1830, across: 2.1 },
  { row: 3, ground: 1640, across: 1.7 },
] as const;
/** The houses close behind it, against its own size: further away, they are
 *  smaller, and shrink less. */
const CLOSE_BEHIND = { near: 0.8, far: 0.92 } as const;
/** And the city, still less. */
const SHRINKS = 0.14;

function paintHouses() {
  const plans = HOUSES.map((it, i) => ({
    ...it,
    art: paintRow(ROWS[it.row], 611 + i),
  }));
  return (c: CanvasRenderingContext2D, k: number) => {
    for (const { art, ground, across } of [...plans].reverse()) {
      const wide = FRAME.width * across * (1 + SHRINKS * (1 - k)),
        high = (wide * art.houses.height) / art.houses.width,
        top = ground - (ROW_TOP / (ROW_TOP - ROW_FOOT)) * high;
      for (const it of [art.houses, art.windows])
        c.drawImage(it, (FRAME.width - wide) / 2, top, wide, high);
    }
  };
}
/** The street's lights in the wet air, where its foot is lost. */
function drawStreet(c: CanvasRenderingContext2D) {
  const { width, height } = FRAME,
    g = c.createLinearGradient(0, height - 620, 0, height);
  g.addColorStop(0, "rgba(120,62,130,0)");
  g.addColorStop(0.6, "rgba(108,58,118,.4)");
  g.addColorStop(1, "rgba(150,78,132,.86)");
  c.fillStyle = g;
  c.fillRect(0, height - 620, width, 620);
}
function paintBehind() {
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
  drawSky(c, paintSky(), { x: FRAME.width / 2, y: 1500 }, { dawn: 0, lit: 1 });
  return canvas;
}

export const THE_WHOLE_TOWER: Scenery = {
  key: "the-whole-tower",
  seconds: TOWER_LASTS,
  async opens() {
    const sky = paintBehind(),
      houses = paintHouses(),
      neighbors = paintNeighbors(),
      tower = paintWholeTower();
    return (c, t) => {
      const k = ease(t, ...GOES_BACK),
        // (Evenly in size, not in pixels, or it would rush at first.)
        size = SIZE.near * (SIZE.far / SIZE.near) ** k,
        left = FRAME.width / 2 - (WHOLE.wide / 2 + WHOLE.beside) * size,
        roof = mix(ROOF_AT.near, ROOF_AT.far, k),
        top = roof - WHOLE.over * size;
      c.imageSmoothingQuality = "high";
      c.drawImage(sky, 0, 0);
      houses(c, k);
      neighbors(
        c,
        FRAME.width / 2,
        roof,
        size * mix(CLOSE_BEHIND.near, CLOSE_BEHIND.far, k),
      );
      c.drawImage(
        tower,
        ...([left, top] as const),
        ...([
          (WHOLE.wide + 2 * WHOLE.beside) * size,
          (WHOLE.high + WHOLE.over) * size,
        ] as const),
      );
      drawStreet(c);
      drawThreads(c, t, 1);
    };
  },
};
