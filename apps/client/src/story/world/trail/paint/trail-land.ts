/**
 * A chapter's trail as two painted layers (docs/story-trail.md):
 *
 * - far: the Vale's sky with its low western sun, the far range and the
 *   red mesas, from the comic's own painters (story/comic/scenery/paint/),
 *   lifted so the horizon sits where the trail's land begins. It drifts
 *   behind the ground as the player pans (parallax).
 * - ground: rolling hills, the plain, every stop's scene behind the road,
 *   the road along the layout's bends, every scene's near half, then
 *   grass and flowers in front. Transparent above the hills.
 *
 * The comic's wide painters span its frame (FRAME.w); a trail wider than
 * that is painted with them stretched a little, never repeated, so there
 * is no seam.
 */
import {
  clamp01,
  css,
  grain,
  type Ctx,
} from "../../../comic/scenery/paint/brush";
import { VALE } from "../../../comic/scenery/paint/palette";
import {
  grassAt,
  hillRow,
  hillsOf,
  tufts,
  verge,
} from "../../../comic/scenery/paint/vale-ground";
import {
  farPlain,
  farRange,
  mesa,
} from "../../../comic/scenery/paint/vale-land";
import { bush, pineTree } from "../../../comic/scenery/paint/vale-props";
import {
  horizonBank,
  skyDome,
  wisps,
} from "../../../comic/scenery/paint/vale-sky";
import { FRAME, HORIZON } from "../../../comic/scenery/vale-frame";
import { roadYAt } from "../trail-layout";
import { sceneOf } from "../trail-scenes";
import { SCENE_PAINTERS } from "./scenes";
import {
  TRAIL_H,
  TRAIL_HORIZON,
  toUnits,
  type TrailFrame,
} from "./trail-frame";
import { road } from "./trail-road";

const HY = TRAIL_H * TRAIL_HORIZON;

/** Run a frame-wide comic painter across `width`, stretched to fit. */
function spanning(c: Ctx, width: number, draw: () => void) {
  c.save();
  c.scale(Math.max(1, width / FRAME.w), 1);
  draw();
  c.restore();
}

/** The far layer's width in painting units: the comic's frame. */
export const FAR_W = FRAME.w;

export function paintFar(c: Ctx) {
  // The comic's horizon is lower than the trail's: lift the whole view.
  const lift = (HORIZON - TRAIL_HORIZON) * FRAME.h;
  c.fillStyle = css(VALE.hillMid);
  c.fillRect(0, 0, FAR_W, TRAIL_H);
  c.save();
  c.translate(0, -lift);
  skyDome(c);
  wisps(c);
  horizonBank(c);
  farRange(c);
  const comicHorizon = FRAME.h * HORIZON;
  mesa(c, -60, FAR_W * 0.3, comicHorizon - 190, 3);
  mesa(c, FAR_W * 0.6, FAR_W + 80, comicHorizon - 215, 8);
  farPlain(c);
  c.restore();
}

/**
 * The plain from `from` down, across the trail's own width (the comic's
 * woolly grass, grassAt, never stretched): clumps bigger and colour deeper
 * nearer the eye, paler toward the hills.
 */
function plainAcross(c: Ctx, from: number, width: number) {
  c.fillStyle = css(VALE.grass);
  c.fillRect(0, from, width, TRAIL_H - from);
  c.beginPath();
  c.rect(0, from, width, TRAIL_H - from);
  grain(c, { x: 0, y: from, w: width, h: TRAIL_H - from }, 2, (x, y) => {
    const near = clamp01((y - from) / (TRAIL_H - from));
    const col = grassAt(x, y, 23, 5 + near * 18, clamp01(0.22 - near * 0.4));
    return [...col, 255] as [number, number, number, number];
  });
}

export function paintGround(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
  const roadY = (x: number) => roadYAt(layout.bends, x / TRAIL_H) * TRAIL_H;
  // Hills under the horizon, farthest first, pines on the far rises.
  spanning(c, w, () => {
    const top = hillRow(c, HY + 36, hillsOf(8, 4, 64), TRAIL_H, 4, 0.36, 6);
    for (let i = 0; i < 18; i++) {
      const x = FRAME.w * ((i + 0.5) / 18) + (i % 3) * 20;
      if (i % 4 === 1) bush(c, x, top(x) + 14, 9, 500 + i, 0.36);
      else pineTree(c, x, top(x) + 10, 40 + (i % 3) * 14, 520 + i, 0.36);
    }
    hillRow(c, HY + 86, hillsOf(6, 6, 58), TRAIL_H, 6, 0.2, 8);
  });
  plainAcross(c, HY + 120, w);
  spanning(c, w, () => tufts(c, HY + 120, TRAIL_H, 700, 3, 14, 0.06));
  const scenes = frame.ids.map((id, i) => {
    const [x, y] = toUnits(layout.spots[i]);
    return {
      painter: SCENE_PAINTERS[sceneOf(id)],
      at: { x, y, roadY, seed: 600 + i * 13 },
    };
  });
  // The land darkens toward the last stop, the Keeper's lair: a warm,
  // deep shade over the plain from a stop before it to the trail's end.
  const lair = scenes[scenes.length - 1]?.at.x ?? w;
  const dusk = c.createLinearGradient(lair - 700, 0, lair + 200, 0);
  dusk.addColorStop(0, css(VALE.rockDeep, 0));
  dusk.addColorStop(1, css(VALE.rockDeep, 0.28));
  c.fillStyle = dusk;
  c.fillRect(lair - 700, HY, w - (lair - 700), TRAIL_H - HY);
  for (const s of scenes) s.painter.back?.(c, s.at);
  // The road ends at the last stop: the Keeper's door, not the edge.
  road(c, layout.bends.slice(0, -1), w);
  for (const s of scenes) s.painter.front?.(c, s.at);
  // Grass and flowers in front, along the foot.
  spanning(c, w, () => {
    tufts(c, TRAIL_H - 70, TRAIL_H + 12, 700, 11, 30);
    verge(c);
  });
}
