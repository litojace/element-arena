/**
 * The Shade on the first real evening (chapter 5's `ch5.dusk`), painted at
 * the Vale's frame: the old pergola (shade-pergola.ts) farther along, one
 * hammock in the middle of the picture and nobody asleep in it. There is no
 * lamp here: the only light is Lumoth's, low by the hammock.
 *
 * - `shade-dusk-far`: the garden with the day going out of it, opaque;
 * - `shade-dusk`: the pergola by Lumoth's glow;
 * - `shade-dusk-hammock`: the hammock's near side, over whoever lies in it.
 */
import { ALONG, HAMMOCK_BOX, NIGHT_LIGHT } from "../shade-dusk-places";
import { FRAME } from "../vale-frame";
import { mix, tone, type Ctx } from "./brush";
import { paintMoonlit, type Lamps, type NightScene } from "./night";
import { stars } from "./promenade-ends";
import { PROM } from "./promenade-palette";
import { DEN_SCALE, type ScenerySet } from "./scene-picture";
import {
  HAMMOCKS,
  gardenOutside,
  hammockBack,
  hammockFront,
  pergola,
} from "./shade-pergola";

/** The day's last color stands behind the hedge; over it, night. */
function far(c: Ctx) {
  const air = mix(PROM.duskHigh, PROM.duskMid, 0.35);
  gardenOutside(c, {
    sky: [
      [0, PROM.nightHigh],
      [0.3, PROM.duskHigh],
      [0.52, PROM.duskMid],
      [0.66, PROM.duskLow],
      [1, PROM.duskLow],
    ],
    cloud: { col: PROM.duskMid, much: 0.35, seed: 53 },
    haze: (col) => mix(tone(col, -0.3), air, 0.56),
    atrium: 1468,
    tan: false,
  });
  stars(c, { n: 150, to: 300, seed: 57, a: 0.8 });
}

/** `paint` as seen from farther along; past the pergola's end, its mirror. */
function along(c: Ctx, paint: (c: Ctx) => void) {
  c.save();
  c.translate(-ALONG, 0);
  paint(c);
  c.beginPath();
  c.rect(FRAME.w, 0, ALONG, FRAME.h);
  c.clip();
  c.translate(2 * FRAME.w, 0);
  c.scale(-1, 1);
  paint(c);
  c.restore();
}

const [, WALTZ] = HAMMOCKS;
/** Under the leaves the evening hardly counts. */
const UNDER_LEAVES = 0.66;
const glow = (lamps: Lamps<"lumoth">, at = { x: 0, y: 0 }) =>
  lamps.add("lumoth", {
    x: NIGHT_LIGHT.x - at.x,
    y: NIGHT_LIGHT.y - at.y,
    reach: 640,
    pool: {
      x: NIGHT_LIGHT.x - at.x,
      y: NIGHT_LIGHT.foot - at.y,
      rx: 560,
      ry: 96,
    },
    power: 0.72,
    halo: 0,
    // Lumoth stands there itself.
    shine: () => {},
  });

const UNDER: NightScene<"lumoth"> = {
  w: FRAME.w,
  h: FRAME.h,
  always: ["lumoth"],
  moon: () => UNDER_LEAVES,
  daylight(c, lamps) {
    along(c, (g) => pergola(g, [(h) => hammockBack(h, WALTZ)]));
    glow(lamps);
  },
};
const NEAR_SIDE: NightScene<"lumoth"> = {
  w: HAMMOCK_BOX.w,
  h: HAMMOCK_BOX.h,
  always: ["lumoth"],
  moon: () => UNDER_LEAVES,
  daylight(c, lamps) {
    c.save();
    c.translate(-HAMMOCK_BOX.x - ALONG, -HAMMOCK_BOX.y);
    hammockFront(c, WALTZ);
    c.restore();
    glow(lamps, HAMMOCK_BOX);
  },
};

const whole = { w: FRAME.w, h: FRAME.h, scale: DEN_SCALE };
export const SHADE_DUSK_SET = {
  id: "shade-dusk",
  pictures: {
    "shade-dusk-far": { ...whole, opaque: true, paint: far },
    "shade-dusk": { ...whole, paint: (c) => paintMoonlit(c, UNDER) },
    "shade-dusk-hammock": {
      w: HAMMOCK_BOX.w,
      h: HAMMOCK_BOX.h,
      scale: DEN_SCALE,
      paint: (c) => paintMoonlit(c, NEAR_SIDE),
    },
  },
} satisfies ScenerySet;
