/**
 * The first evening on the Promenade since the Glare went out: its sky,
 * the last light in the west behind the arch, and how that light falls.
 * The mountains and the clouds are those of the Glare's sky (hour.ts), so
 * the one can fade into the other.
 */
import {
  blob,
  clamp01,
  css,
  mix,
  shadowLayer,
  UNIT,
  type castShade,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import {
  clouds,
  eveningSky,
  stars,
} from "../../../../comic/scenery/paint/promenade-ends";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import { peaks } from "../../../../comic/scenery/paint/promenade-terrace";
import { FAR_W } from "../land";
import { CLOUDS, FOOT, HY, RANGE, STARS } from "./hour";

/** How far from the sunset: 0 at the arch, 1 past the Atrium. */
const eastward = (x: number, w: number) => clamp01(x / w) ** 0.8;

/** Where the sun went down, on the far picture. */
const SUNSET = { x: 330, y: HY + 10 } as const;

/** The mountains: dark against the west, rosy in the last light. */
function rangeAir(col: RGB, height: number, x: number): RGB {
  const low = clamp01(1 - height * 1.15);
  const east = eastward(x, FAR_W);
  const haze = mix(
    mix(PROM.duskMid, PROM.duskLow, 0.62),
    mix(PROM.duskMid, PROM.duskHigh, 0.3),
    east,
  );
  return mix(mix(col, PROM.duskMid, 0.26), haze, 0.16 + 0.78 * low ** 1.3);
}

/** The stars of the Glare's sky, in their own places: the first of them,
 *  high up, none yet where the west still glows. */
function duskStars(c: Ctx) {
  const sheet = c.canvas.ownerDocument.createElement("canvas");
  sheet.width = c.canvas.width;
  sheet.height = c.canvas.height;
  const own = sheet.getContext("2d");
  if (!own) throw new Error("trail: no 2D context for the dusk's stars");
  own.setTransform(c.getTransform());
  stars(own, STARS);
  own.globalCompositeOperation = "destination-in";
  const fade = own.createLinearGradient(0, HY * 0.3, 0, HY * 0.62);
  fade.addColorStop(0, "rgba(0,0,0,0.9)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  own.fillStyle = fade;
  own.fillRect(0, 0, FAR_W, FOOT);
  c.drawImage(sheet, 0, 0, FAR_W, (FAR_W * sheet.height) / sheet.width);
  sheet.width = sheet.height = 0;
}

export function duskSky(c: Ctx) {
  eveningSky(
    c,
    FOOT,
    [
      [0, mix(PROM.nightHigh, PROM.duskHigh, 0.55)],
      [0.2, PROM.duskHigh],
      [0.46, PROM.duskMid],
      [0.68, mix(PROM.duskMid, PROM.duskLow, 0.72)],
      [0.86, PROM.duskLow],
      [1, mix(PROM.duskLow, PROM.duskSun, 0.5)],
    ],
    { col: PROM.duskLow, much: 0.3, seed: 53 },
  );
  // The east is the darker for it.
  const east = c.createLinearGradient(FAR_W * 0.25, 0, FAR_W, 0);
  east.addColorStop(0, css(PROM.duskHigh, 0));
  east.addColorStop(1, css(PROM.duskHigh, 0.5));
  c.fillStyle = east;
  c.fillRect(0, 0, FAR_W, FOOT);
  blob(c, SUNSET.x, SUNSET.y, 900, 190, PROM.duskSun, 0.55);
  blob(c, SUNSET.x, SUNSET.y, 420, 110, [255, 236, 190], 0.6);
  duskStars(c);
  clouds(c, CLOUDS, {
    lit: [248, 172, 150],
    shade: [150, 94, 146],
    belly: [104, 74, 140],
  });
  peaks(c, {
    base: HY + 40,
    range: RANGE,
    seed: 31,
    col: PROM.peak,
    air: rangeAir,
    joins: 34,
    snow: "gullies",
  });
}

/** The canal, holding that sky, in its own colors (it isn't lit again). */
export const DUSK_WATER = {
  above: [158, 112, 190],
  below: [255, 164, 156],
} satisfies Record<string, RGB>;

/** The air over the lawn, by plain day. */
export const DUSK_AIR: RGB = [204, 160, 156];

/** Shade on the ground: long and soft, away from the west. */
export const duskShade: typeof castShade = (c, draw, blur = 5 * UNIT) =>
  shadowLayer(c, draw, 0.4, blur, "50,36,66");

/** How bright the sky still is on the ground (night.ts), the west most. */
export const skyLight = (w: number) => (x: number) =>
  1.16 + 0.34 * (1 - eastward(x, w));

/** What the west's light leaves of a color: all of it, far to the east. */
const LAST_LIGHT = [
  [0, [255, 200, 166]],
  [0.35, [255, 220, 200]],
  [0.75, [255, 240, 232]],
] as const satisfies readonly (readonly [number, RGB])[];

/**
 * The last gold and rose on what is painted, going out toward the east: the
 * painting by day seen through it, before the dusk comes over it.
 */
export function lastLight(c: Ctx, w: number, h: number) {
  const own = c.canvas.ownerDocument.createElement("canvas");
  own.width = c.canvas.width;
  own.height = c.canvas.height;
  const kept = own.getContext("2d");
  if (!kept) throw new Error("trail: no 2D context for the last light");
  kept.drawImage(c.canvas, 0, 0);
  const gold = c.createLinearGradient(0, 0, w, 0);
  for (const [at, col] of LAST_LIGHT) gold.addColorStop(at, css([...col]));
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = gold;
  c.fillRect(0, 0, w, h);
  // Only on what is painted: the sky behind is another picture.
  c.globalCompositeOperation = "destination-in";
  c.drawImage(own, 0, 0, w, (w * own.height) / own.width);
  c.restore();
  own.width = own.height = 0;
}
