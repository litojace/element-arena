/**
 * Dozy Heights' trail (land.ts says what the two layers are): the comic's
 * evening sky with its crescent moon over the sea of cloud, and across it a
 * chain of floating stones. The road is the dock's planks, then flagstones
 * over each stone, rope bridges from one to the next and marble steps to
 * the last, where the Nest stands.
 */
import {
  fbm,
  mix,
  shadowLayer,
  UNIT,
  type castShade,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { topRim } from "../../../../comic/scenery/paint/heights-outline";
import type { Stone } from "../../../../comic/scenery/paint/heights-stones";
import { DUSK, HEIGHTS } from "../../../../comic/scenery/paint/heights-light";
import { openSky } from "../../../../comic/scenery/paint/heights-wide";
import { FRAME, HORIZON } from "../../../../comic/scenery/vale-frame";
import { roadYAt } from "../../trail-layout";
import { splitAt } from "../../trail-way";
import { FAR_W, type TrailLand } from "../land";
import { contactShadows, footShades, paintProps } from "../prop-paint";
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
import { cloudBank, cloudSeaOf, frontBank } from "./cloud-sea";
import { DOCK_WAY, FLAG_WAY } from "./road-look";
import { moorings } from "./moorings";
import { HEIGHTS_SHAPES } from "./shapes";
import { paintStone, spanOf, stonesOf } from "./stones";
import { kerb, kerbLine } from "./kerb";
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

/** How much of the lair's front the paving before it is as wide as. */
const APPROACH = 0.62;

/** How far past the Nest its road runs on, in units. */
export const LOOKOUT = 640;

/** Shade cast here: the evening's violet, not the Vale's warm brown. */
const duskShade: typeof castShade = (c, draw, blur = 6 * UNIT) =>
  shadowLayer(c, draw, 0.46, blur, "56,42,98");
/** The dark right under a thing's foot: tighter, and deeper than that. */
const duskFoot: typeof castShade = (c, draw, blur = 2.5 * UNIT) =>
  shadowLayer(c, draw, 0.42, blur, "34,26,66");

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

/** Paint `draw` only up to a road's worn, rounded end at (x, y). */
function toRoadEnd(c: Ctx, x: number, y: number, draw: () => void) {
  const half = roadHalf(y) + 6;
  c.save();
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(x - half, 0);
  for (let i = 0; i <= 28; i++) {
    const a = (i / 28 - 0.5) * Math.PI;
    const worn = 1 + (fbm(i * 0.55, 3, 418, 3) - 0.5) * 0.34;
    c.lineTo(
      x - half + Math.cos(a) * half * 1.25 * worn,
      y + Math.sin(a) * half,
    );
  }
  c.lineTo(x - half, TRAIL_H);
  c.lineTo(0, TRAIL_H);
  c.closePath();
  c.clip();
  draw();
  c.restore();
}

function ground(c: Ctx, frame: TrailFrame) {
  const { layout, w } = frame;
  const { placements } = placeScenes(frame);
  const stones = stonesOf(frame);
  const spans = stones.map(spanOf);
  // Past the Nest the road runs on to a lookout: the last comics' (trail-way.ts).
  const onward = layout.bends[layout.bends.length - 1];
  const roadEnd = onward[0][0] * TRAIL_H + LOOKOUT;
  const bends = [
    ...layout.bends.slice(0, -1),
    // Longer than it shows: toRoadEnd rounds it off.
    splitAt(onward, (roadEnd + 80) / TRAIL_H)[0],
  ];
  cloudSeaOf(c, DUSK, { hy: HY, bottom: SHOWN_H + 70, w });
  townAfar(c, frame);
  // The dock comes in over the first stone's edge.
  const quay = spans[0][0] + 46;
  dockPosts(c, frame, quay - 40);
  const offRoad = (x: number, y: number) => {
    const ry = roadYAt(layout.bends, x / TRAIL_H) * TRAIL_H;
    return x > roadEnd || Math.abs(y - ry) > roadHalf(ry) + 8;
  };
  stones.forEach((s) => paintStone(c, s, offRoad));
  // Each stone's road runs to its own turf's edge, never out over the cloud.
  onTurf(c, stones, () =>
    toRoadEnd(
      c,
      roadEnd,
      roadYAt(bends, roadEnd / TRAIL_H - 0.01) * TRAIL_H,
      () => between(c, quay - 6, w, () => road(c, bends, w, FLAG_WAY)),
    ),
  );
  // The last gap is crossed on marble steps, from kerb to kerb.
  const lineY = (x: number) => roadYAt(bends, x / TRAIL_H) * TRAIL_H;
  const [here, there] = stones.slice(-2);
  const [off, on] = [
    kerbLine(here, "east", lineY),
    kerbLine(there, "west", lineY),
  ];
  kerb(c, off, "east", here.seed);
  kerb(c, on, "west", there.seed);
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
  onTurf(c, stones, () => {
    contactShadows(c, placements, duskShade);
    footShades(c, placements, duskFoot);
  });
  // From stone to stone: over both edges' turf.
  for (let i = 1; i < stones.length - 1; i++)
    bridge(c, frame, spans[i - 1][1] - 26, spans[i][0] + 26);
  marbleSteps(
    c,
    frame,
    Math.max(...off.map(([x]) => x)),
    Math.min(...on.map(([x]) => x)),
  );
  paintProps(c, placements);
  moorings(c, placements);
  // The stones' hanging rock and the dock's posts stand in the sea.
  cloudBank(c, frontBank(SHOWN_H), DUSK, 0, w);
}

export const HEIGHTS_LAND: TrailLand = { far, ground };
