/**
 * The Promenade in any light, painted by plain day: the lawn and the town's
 * roofs, the canal before them, then the boulevard itself, the paving, the
 * runway, the hedge and all that stands on it. Each hour (land.ts,
 * evening-land.ts) lights them its own way.
 */
import {
  css,
  grain,
  mix,
  type castShade,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { paintProps } from "../prop-paint";
import type { Burner } from "../stand";
import { terrace } from "../terrace";
import { toUnits, type TrailFrame } from "../trail-frame";
import { placeScenes, roadHalf, type Placement } from "../trail-placement";
import { road } from "../trail-road";
import { GATE } from "./gate";
import { underRainbow } from "./hall-rainbow";
import { pavingAt, runwayTo } from "./road-look";
import { promenadeShades } from "./shades";
import { PROMENADE_SHAPES } from "./shapes";
import { canal, hedge, kerb, lawn, townRow } from "./town";
import { edgesAt, LEAN, middleAt, runOn } from "./way";

/** How far past the picture's end its stone is laid: none of it stops, or
 *  is cut to a corner, where a wide view can see. */
const PAST_END = 60;

/** Where the trail's own things stand. */
export interface Setting {
  placements: readonly Placement[];
  /** The Sun Atrium, and the Keeper's stop before its doors. */
  hall?: Placement;
  last: readonly [number, number];
  /** Where the paving starts: the West Arch's own line. */
  from: number;
}

export function settingOf(frame: TrailFrame): Setting {
  const { placements } = placeScenes(frame);
  const { spots } = frame.layout;
  const gate = placements.find((p) => p.kind === "westGate");
  return {
    placements,
    hall: placements.find((p) => p.kind === "sunAtrium"),
    last: toUnits(spots[spots.length - 1]),
    from: gate ? gate.x - (GATE.w / 2) * gate.k : 0,
  };
}

/** The boulevard's pale paving, from the gate on. */
function paving(c: Ctx, frame: TrailFrame, from: number) {
  const { bends } = frame.layout;
  const { w } = frame;
  c.beginPath();
  // It starts on the gate's own line, which leans as all that goes back.
  const y0 = edgesAt(bends, from);
  c.moveTo(from, y0.near);
  c.lineTo(from + (y0.near - y0.far) * LEAN, y0.far);
  const to = w + PAST_END;
  for (let x = from + 150; x <= to; x += 20) c.lineTo(x, edgesAt(bends, x).far);
  for (let x = to; x >= from; x -= 20) c.lineTo(x, edgesAt(bends, x).near);
  c.closePath();
  c.fillStyle = css(PROM.marble);
  c.fill();
  grain(
    c,
    { x: from, y: y0.far - 30, w: w - from, h: y0.near - y0.far + 60 },
    1.2,
    (x, y) => {
      const mid = middleAt(bends, x),
        half = roadHalf(mid);
      const off = y - mid;
      return pavingAt(off > 0 ? off - half : off + half, x, y);
    },
  );
}

/** The land and the town across it. */
export function lawnAndTown(
  c: Ctx,
  { w }: TrailFrame,
  { hall }: Pick<Setting, "hall">,
  haze: RGB,
  burner?: Burner,
) {
  lawn(c, w, haze);
  townRow(c, w, haze, { burner, behind: hall && underRainbow(hall) });
}

/** The canal, holding the sky: `above` overhead, `below` low down. */
export const longWater = (
  c: Ctx,
  { w }: TrailFrame,
  { from, hall }: Setting,
  sky: { above: RGB; below: RGB },
) => canal(c, { from: from + 210, to: (hall?.x ?? w) - 330, ...sky });

/** The way itself; the shade on it falls away from what shines at `light`. */
export function boulevard(
  c: Ctx,
  frame: TrailFrame,
  { placements, hall, last, from }: Setting,
  sun: { light: number; shade: typeof castShade },
  burner?: Burner,
) {
  const { w } = frame;
  paving(c, frame, from);
  hedge(c, frame, from + 150, w);
  kerb(c, frame, from, w + PAST_END);
  road(c, runOn(frame.layout.bends, PAST_END), w, runwayTo(w));
  if (hall)
    terrace(
      c,
      last,
      {
        x: hall.x,
        y: hall.y + 2,
        wide: PROMENADE_SHAPES.sunAtrium.w * hall.k * 0.66,
      },
      {
        stone: PROM.marble,
        lit: PROM.white,
        joint: mix(PROM.gold, PROM.marbleShade, 0.3),
        growth: PROM.marbleMid,
        seed: 872,
      },
    );
  promenadeShades(c, placements, sun.light, sun.shade);
  paintProps(c, placements, burner);
}
