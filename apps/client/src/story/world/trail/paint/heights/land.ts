/**
 * Dozy Heights' trail (land.ts says what the two layers are): the comic's
 * evening sky with its crescent moon over the sea of cloud, and across it a
 * chain of floating stones. The road is the dock's planks, then flagstones
 * over each stone, rope bridges from one to the next and marble steps to
 * the last, where the Nest stands.
 */
import {
  mix,
  shadowLayer,
  UNIT,
  type castShade,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import {
  topRim,
  type Stone,
} from "../../../../comic/scenery/paint/heights-stones";
import { DUSK, HEIGHTS } from "../../../../comic/scenery/paint/heights-light";
import { cloudSea, cotton } from "../../../../comic/scenery/paint/heights-sky";
import { openSky } from "../../../../comic/scenery/paint/heights-wide";
import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import { roadYAt } from "../../trail-layout";
import { FAR_W, type TrailLand } from "../land";
import { contactShadows, paintProps } from "../prop-paint";
import {
  SHOWN_H,
  TRAIL_H,
  TRAIL_HORIZON,
  toUnits,
  type TrailFrame,
} from "../trail-frame";
import { placeScenes, roadHalf } from "../trail-placement";
import { road } from "../trail-road";
import { terrace } from "../terrace";
import { townAfar } from "./afar";
import { DOCK_WAY, FLAG_WAY } from "./road-look";
import { HEIGHTS_SHAPES } from "./shapes";
import { paintStone, spanOf, stonesOf } from "./stones";
import { bridge, dockPosts, marbleSteps } from "./ways";

const HY = TRAIL_H * TRAIL_HORIZON;
/** How far the comic's horizon is lifted to the trail's. */
const LIFT = FRAME.h * HORIZON - HY;

function far(c: Ctx) {
  c.save();
  c.translate(0, -LIFT);
  openSky(c, DUSK, { x: FAR_W * 0.3, y: LIFT + HY * 0.42, r: 34 });
  c.restore();
}

/** The sea of cloud across the trail's width, never stretched. */
function sea(c: Ctx, w: number) {
  for (let x = 0, i = 0; x < w; x += FAR_W, i++) {
    c.save();
    c.beginPath();
    c.rect(x, 0, FAR_W, TRAIL_H);
    c.clip();
    c.translate(x, -LIFT);
    cloudSea(c, DUSK, { bottom: TRAIL_H + LIFT, seed: 500 + i * 31 });
    c.restore();
  }
  // Cloud over each join, so no two rows end in one line.
  for (let x = FAR_W; x < w; x += FAR_W)
    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const y = HY + 26 + (SHOWN_H - HY) * t ** 1.5;
      cotton(
        c,
        x + (i % 2 ? 14 : -14) * (1 + t),
        y,
        20 + 74 * t,
        900 + i,
        DUSK,
        0.2 + t * 0.7,
      );
    }
}

/** How much of the lair's front the paving before it is as wide as. */
const APPROACH = 0.62;

/** Shade cast here: the evening's violet, not the Vale's warm brown. */
const duskShade: typeof castShade = (c, draw, blur = 6 * UNIT) =>
  shadowLayer(c, draw, 0.4, blur, "56,42,98");

/** Paint `draw` only on the stones' turf: no road and no shade on the cloud. */
function onTurf(c: Ctx, stones: readonly Stone[], draw: () => void) {
  c.save();
  c.beginPath();
  for (const s of stones)
    topRim(s).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.clip();
  draw();
  c.restore();
}

/** Paint `draw` only between `x0` and `x1`. */
function between(c: Ctx, x0: number, x1: number, draw: () => void) {
  c.save();
  c.beginPath();
  c.rect(x0, 0, x1 - x0, TRAIL_H);
  c.clip();
  draw();
  c.restore();
}

function ground(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
  const { placements } = placeScenes(frame);
  const stones = stonesOf(frame);
  const spans = stones.map(spanOf);
  const bends = layout.bends.slice(0, -1);
  sea(c, w);
  townAfar(c, frame);
  // The dock comes in over the first stone's edge.
  const quay = spans[0][0] + 46;
  dockPosts(c, frame, quay - 40);
  const offRoad = (x: number, y: number) => {
    const ry = roadYAt(layout.bends, x / TRAIL_H) * TRAIL_H;
    return Math.abs(y - ry) > roadHalf(ry) + 8;
  };
  stones.forEach((s) => paintStone(c, s, offRoad));
  // Each stone's road runs to its own turf's edge, never out over the cloud.
  onTurf(c, stones, () =>
    between(c, quay - 6, w, () => road(c, bends, w, FLAG_WAY)),
  );
  between(c, 0, quay, () => road(c, bends, w, DOCK_WAY));
  // The road runs onto the Nest's own marble.
  const lair = placements.find((p) => p.kind === "nest");
  if (lair)
    terrace(
      c,
      toUnits(layout.spots[layout.spots.length - 1]),
      {
        x: lair.x,
        y: lair.y,
        wide: HEIGHTS_SHAPES.nest.w * lair.k * APPROACH,
      },
      {
        stone: HEIGHTS.marble,
        lit: HEIGHTS.cream,
        joint: mix(HEIGHTS.marbleShade, HEIGHTS.plum, 0.35),
        growth: HEIGHTS.turf,
        seed: 772,
        steps: { colour: HEIGHTS.marbleShade, lights: [-0.1], rise: 9 },
      },
    );
  onTurf(c, stones, () => contactShadows(c, placements, duskShade));
  // From stone to stone: over both edges' turf.
  for (let i = 1; i < stones.length; i++) {
    const [x0, x1] = [spans[i - 1][1] - 26, spans[i][0] + 26];
    if (i < stones.length - 1) bridge(c, frame, x0, x1);
    else marbleSteps(c, frame, x0 + 14, x1 - 14);
  }
  paintProps(c, placements);
  // Cloud drawn up round the stones' hanging rock, along the cut.
  for (let i = 0; i <= stones.length; i++) {
    const x = i
      ? i < stones.length
        ? (spans[i - 1][1] + spans[i][0]) / 2
        : spans[i - 1][1] + 60
      : spans[0][0] - 40;
    for (const [dx, dy, s] of [
      [-96, 20, 42],
      [88, 24, 46],
      [-10, 34, 50],
    ])
      cotton(c, x + dx, SHOWN_H + dy, s, 800 + i * 7 + dx, DUSK, 0.6);
  }
}

export const HEIGHTS_LAND: TrailLand = { far, ground };
