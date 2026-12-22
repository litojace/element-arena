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
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { SHOWN_H, toUnits, type TrailFrame } from "../trail-frame";
import { type TrailLand } from "../land";
import { placeScenes, roadHalf, type Placement } from "../trail-placement";
import { contactShadows, footShades, paintProps } from "../prop-paint";
import { terrace } from "../terrace";
import { road } from "../trail-road";
import { GATE } from "./gate";
import { GLARE, INTO_THE_GLARE, type Hour, type Lit } from "./hour";
import { pavingAt, RUNWAY } from "./road-look";
import { footprintShades } from "./shades";
import { ART_BOXES, PROMENADE_SHAPES } from "./shapes";
import { canal, hedge, kerb, lawn, townRow } from "./town";
import { edgesAt, LEAN, middleAt } from "./way";

/** The boulevard's pale paving, from the gate on. */
function paving(c: Ctx, frame: TrailFrame, from: number) {
  const { bends } = frame.layout;
  const { w } = frame;
  c.beginPath();
  // It starts on the gate's own line, which leans as all that goes back.
  const y0 = edgesAt(bends, from);
  c.moveTo(from, y0.near);
  c.lineTo(from + (y0.near - y0.far) * LEAN, y0.far);
  for (let x = from + 150; x <= w; x += 20) c.lineTo(x, edgesAt(bends, x).far);
  for (let x = w; x >= from; x -= 20) c.lineTo(x, edgesAt(bends, x).near);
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

/** Shade falls west here: the light stands in the east. */
const mirrored = (placements: readonly Placement[]) =>
  placements.map((p) => ({ ...p, x: p.x - (p.box.x1 - p.box.x0) * 0.32 }));

/** The light between the doors: down the steps, to the Keeper's stop. */
function doorLight(c: Ctx, lair: Placement, stop: readonly [number, number]) {
  const k = (PROMENADE_SHAPES.sunAtrium.w * lair.k) / 1200;
  const y = lair.y - 66 * k,
    top = y - 172 * k;
  c.save();
  c.globalCompositeOperation = "lighter";
  // A blade that widens and fades toward us, its edges soft.
  const layers = 9;
  for (let i = 1; i <= layers; i++) {
    const wide = i / layers;
    const g = c.createLinearGradient(0, y, 0, stop[1] + 40);
    g.addColorStop(0, css(PROM.goldLit, 0.15));
    g.addColorStop(1, css(PROM.goldLit, 0));
    trace(c, [
      [lair.x - 26 * k * wide, y],
      [lair.x + 26 * k * wide, y],
      [stop[0] + 92 * wide, stop[1] + 40],
      [stop[0] - 92 * wide, stop[1] + 40],
    ]);
    c.fillStyle = g;
    c.fill();
  }
  blob(c, lair.x, top + 70 * k, 150 * k, 170 * k, PROM.goldLit, 0.5);
  blob(c, lair.x, top + 80 * k, 40 * k, 150 * k, PROM.white, 0.9);
  c.restore();
}

const lampsOf = (placements: readonly Placement[]): Lit[] =>
  placements
    .filter((p) => p.kind === "giltLamp")
    .map((p) => {
      const { h } = PROMENADE_SHAPES.giltLamp;
      return {
        x: p.x,
        y: p.y - (506 / ART_BOXES.giltLamp.h) * h * p.k,
        reach: 330,
        power: 0.72,
      };
    });

/** Somebody is home behind every shut curtain. */
const windowsOf = (placements: readonly Placement[]): Lit[] =>
  placements
    .filter((p) => p.kind.endsWith("Glasshouse"))
    .map((p) => ({
      x: p.x + 16,
      y: p.y - 34 * p.k,
      reach: 118,
      power: 0.8,
    }));

/** Each lamp's glow in the air round its globe. */
function glows(c: Ctx, lamps: readonly Lit[], much: number) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const { x, y } of lamps) {
    blob(c, x, y, 62, 62, PROM.duskSun, 0.34 * much);
    blob(c, x, y, 20, 20, PROM.goldLit, 0.6 * much);
  }
  c.restore();
}

const promenade = (hour: Hour): TrailLand => ({
  far: (c) => hour.sky(c),
  ground(c, frame) {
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
    kerb(c, frame, from, w);
    road(c, bends, w, RUNWAY);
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
    footprintShades(c, placements, hour.shade);
    contactShadows(c, mirrored(placements), hour.shade);
    footShades(c, placements, hour.shade);
    paintProps(c, placements);
    const lamps = lampsOf(placements);
    hour.relight?.(c, w, last[0], [...lamps, ...windowsOf(placements)]);
    glows(c, lamps, hour.relight ? 1 : 0.5);
    if (lair) doorLight(c, lair, last);
    // The cut's edge at the picture's foot stays clean.
    c.clearRect(0, SHOWN_H + 8, w, 20);
  },
});

export const PROMENADE_BY_HOUR = {
  glare: promenade(GLARE),
  into: promenade(INTO_THE_GLARE),
};
export const PROMENADE_LAND = PROMENADE_BY_HOUR.glare;
