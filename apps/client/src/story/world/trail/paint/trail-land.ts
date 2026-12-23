/**
 * A chapter's trail as two painted layers (docs/story-trail.md):
 *
 * - far: the Vale's sky with its low western sun, the far range and the
 *   red mesas, from the comic's own painters (story/comic/scenery/paint/),
 *   lifted so the horizon sits where the trail's land begins. It drifts
 *   behind the ground as the player pans (parallax).
 * - ground: rolling hills, the plain, the road along the layout's bends
 *   (narrowing as it recedes, ending in the Keeper's paved approach), every
 *   scene's props laid along it (trail-placement.ts) farthest first with
 *   their contact shadows, then a fringe of grass along the cut. Transparent
 *   above the hills.
 *
 * The comic's wide painters span its frame (FRAME.w); a trail wider than
 * that is painted with them stretched a little, never repeated, so there
 * is no seam.
 */
import {
  clamp01,
  css,
  fbm,
  grain,
  hazed,
  mix,
  tone,
  type Ctx,
} from "../../../comic/scenery/paint/brush";
import { VALE } from "../../../comic/scenery/paint/palette";
import {
  hillRow,
  hillsOf,
  tufts,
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
import { contactShadows, paintProps } from "./prop-paint";
import { placeScenes } from "./trail-placement";
import {
  SHOWN_H,
  TRAIL_H,
  TRAIL_HORIZON,
  toUnits,
  type TrailFrame,
} from "./trail-frame";
import { keeperApron, road } from "./trail-road";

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
 * The plain from `from` down, across the trail's own width, never
 * stretched: woolly clumps bigger and colour deeper nearer the eye, paler
 * toward the hills.
 */
function plainAcross(c: Ctx, from: number, width: number) {
  c.fillStyle = css(VALE.grass);
  c.fillRect(0, from, width, TRAIL_H - from);
  c.beginPath();
  c.rect(0, from, width, TRAIL_H - from);
  grain(c, { x: 0, y: from, w: width, h: TRAIL_H - from }, 2, (x, y) => {
    const near = clamp01((y - from) / (TRAIL_H - from));
    // Woolly clumps, rounder than the comic's rows (which streak across a
    // trail this wide), bigger nearer the eye; greener in the hollows.
    const clump = 5 + near * 15;
    const v =
      fbm(x / clump, y / (clump * 0.75), 23, 4) * 0.65 +
      fbm(x / (clump * 0.3), y / (clump * 0.3), 24, 2) * 0.35;
    const patch = fbm(x / 340, y / 120, 26, 3);
    let col = mix(VALE.grass, VALE.grassGreen, clamp01((patch - 0.48) * 1.8));
    col = tone(col, (v - 0.5) * 0.7);
    col = hazed(col, clamp01(0.22 - near * 0.4), VALE.haze);
    return [...col, 255] as [number, number, number, number];
  });
}

export function paintGround(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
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
  const { placements } = placeScenes(frame);
  // The land darkens toward the last stop, the Keeper's lair: a warm,
  // deep shade over the plain from a stop before it to the trail's end.
  const [lairX, lairY] = toUnits(layout.spots[layout.spots.length - 1]);
  const dusk = c.createLinearGradient(lairX - 700, 0, lairX + 200, 0);
  dusk.addColorStop(0, css(VALE.rockDeep, 0));
  dusk.addColorStop(1, css(VALE.rockDeep, 0.24));
  c.fillStyle = dusk;
  c.fillRect(lairX - 700, HY, w - (lairX - 700), TRAIL_H - HY);
  // The road ends at the last stop, the Keeper's: there it runs onto the
  // Coliseum's paved apron, up to the steps at its gate.
  road(c, layout.bends.slice(0, -1), w, true);
  const lair = placements.find((p) => p.kind === "coliseum");
  if (lair)
    keeperApron(c, [lairX, lairY], { x: lair.x, footY: lair.y, k: lair.k });
  contactShadows(c, placements);
  paintProps(c, placements);
  // A fringe of grass along the cut, below the stops' stars.
  spanning(c, w, () => tufts(c, SHOWN_H - 40, SHOWN_H + 12, 500, 11, 24));
}
