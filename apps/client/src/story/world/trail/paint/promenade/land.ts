/**
 * Prism Promenade's trail (land.ts says what the two layers are): the
 * boulevard from the West Arch to the Sun Atrium, a runway of rose marble
 * down its middle, the town's glass roofs across the lawn behind it, and
 * at its end the Keeper's doors, ajar, with the Glare pouring out.
 */
import {
  blob,
  css,
  grain,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { SHOWN_H, toUnits, type TrailFrame } from "../trail-frame";
import { type TrailLand } from "../land";
import { placeScenes, roadHalf } from "../trail-placement";
import { paintProps } from "../prop-paint";
import { terrace } from "../terrace";
import { road } from "../trail-road";
import { GATE } from "./gate";
import { PROMENADE_HOUR } from "./hour";
import { doorLight, lampGlows, lampsOf, windowsOf } from "./light";
import { pavingAt, runwayTo } from "./road-look";
import { promenadeShades } from "./shades";
import { PROMENADE_SHAPES } from "./shapes";
import { canal, hedge, kerb, lawn, townRow } from "./town";
import { edgesAt, LEAN, middleAt, runOn } from "./way";

/** How far past the picture's end its stone is laid: none of it stops, or
 *  is cut to a corner, where a wide view can see. */
const PAST_END = 60;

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

export const PROMENADE_LAND: TrailLand = {
  far: (c) => PROMENADE_HOUR.sky(c),
  ground(c, frame) {
    const hour = PROMENADE_HOUR;
    const { layout, w } = frame;
    const { bends } = layout;
    const { placements } = placeScenes(frame);
    const last = toUnits(layout.spots[layout.spots.length - 1]);
    const lair = placements.find((p) => p.kind === "sunAtrium");
    const gate = placements.find((p) => p.kind === "westGate");
    const from = gate ? gate.x - (GATE.w / 2) * gate.k : 0;
    lawn(c, w, hour.haze);
    townRow(c, w, hour.haze);
    // The Glare stands over the hall, and whitens what is near it.
    if (lair) blob(c, lair.x, lair.y - 120, 900, 330, PROM.white, 0.4);
    canal(c, {
      from: from + 210,
      to: (lair?.x ?? w) - 330,
      above: hour.above,
      below: hour.below,
    });
    paving(c, frame, from);
    hedge(c, frame, from + 150, w);
    kerb(c, frame, from, w + PAST_END);
    road(c, runOn(bends, PAST_END), w, runwayTo(w));
    if (lair)
      terrace(
        c,
        last,
        {
          x: lair.x,
          y: lair.y + 2,
          wide: PROMENADE_SHAPES.sunAtrium.w * lair.k * 0.66,
        },
        {
          stone: PROM.marble,
          lit: PROM.white,
          joint: mix(PROM.gold, PROM.marbleShade, 0.3),
          growth: PROM.marbleMid,
          seed: 872,
        },
      );
    promenadeShades(c, placements, last[0], hour.shade);
    paintProps(c, placements);
    const lamps = lampsOf(placements);
    hour.relight(c, w, [...lamps, ...windowsOf(placements)]);
    lampGlows(c, lamps);
    if (lair) doorLight(c, lair, last);
    // The cut's edge at the picture's foot stays clean.
    c.clearRect(0, SHOWN_H + 8, w, 20);
  },
};
