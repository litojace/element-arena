/**
 * The evening off Pearlwater Shallows (chapter 2, panels 7 to 14): the sun
 * going down behind Tidelotl's idol, long clouds lit from under, its road
 * of light on the water.
 */
import { cumulus } from "../../../../lobby-dens/scenery";
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  mix,
  texture,
  tone,
  type Ctx,
} from "./brush";
import { onLayer } from "./shallows-light";
import { SHALLOWS } from "./shallows-palette";
import { flood } from "./shallows-tide";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;
/** Where the sun stands, low, a little left of the idol. */
const SUN = [W * 0.468, HY - 44] as const;

export function duskSky(c: Ctx) {
  const g = c.createLinearGradient(0, 0, 0, HY);
  g.addColorStop(0, css(SHALLOWS.duskZenith));
  g.addColorStop(0.42, css(SHALLOWS.duskHigh));
  g.addColorStop(0.76, css(SHALLOWS.duskMid));
  g.addColorStop(1, css(SHALLOWS.duskLow));
  c.fillStyle = g;
  c.fillRect(0, 0, W, HY + 4);
  bloom(c, SUN[0], SUN[1], W * 0.24, H * 0.42, SHALLOWS.duskLow, 0.75);
  // Cirrus: long combed streaks, lit along their feet.
  texture(c, 0, 0, W, HY - 40, 2, (x, y) => {
    const n = fbm(x / 420 + y / 160, y / 26, 401, 4);
    const lit = fbm(x / 420 + (y + 6) / 160, (y + 6) / 26, 401, 4) - n;
    const a = clamp01((n - 0.54) * 5) * clamp01((HY - 40 - y) / 120);
    const col = mix(
      SHALLOWS.duskCloudShade,
      SHALLOWS.duskCloud,
      clamp01(0.55 - lit * 14),
    );
    return [...col, a * 190] as [number, number, number, number];
  });
  bankClouds(c);
  bloom(c, SUN[0], SUN[1], 170, 170, SHALLOWS.duskSun, 0.8);
  c.beginPath();
  c.arc(SUN[0], SUN[1], 46, 0, Math.PI * 2);
  c.fillStyle = css(SHALLOWS.duskSun);
  c.fill();
  const mist = c.createLinearGradient(0, HY - 70, 0, HY);
  mist.addColorStop(0, css(SHALLOWS.duskLow, 0));
  mist.addColorStop(1, css(SHALLOWS.duskLow, 0.7));
  c.fillStyle = mist;
  c.fillRect(0, HY - 70, W, 72);
}

/** Banks of cloud, by hand: [across, up, size, wide, tall]. */
const BANKS: readonly (readonly [number, number, number, number, number])[] = [
  [0.08, 96, 58, 2.1, 0.8],
  [0.13, 140, 40, -1.4, 1],
  [0.27, 262, 44, 2.6, 0.55],
  [0.385, 74, 30, 2.4, 0.6],
  [0.585, 330, 52, -2.2, 0.6],
  [0.63, 296, 34, 1.5, 0.7],
  [0.705, 88, 46, 2.3, 0.75],
  [0.84, 210, 60, -1.9, 0.75],
  [0.94, 70, 36, 2.2, 0.8],
];
function bankClouds(c: Ctx) {
  BANKS.forEach(([x, up, size, wide, tall], i) => {
    // Nearer the sun a cloud is all fire; far from it, more of the dusk.
    const warm = clamp01(1 - Math.abs(x * W - SUN[0]) / (W * 0.42));
    c.save();
    c.translate(x * W, HY - up);
    c.scale(wide, tall);
    cumulus(c, 0, 0, size, 700 + i * 31, {
      lit: mix(SHALLOWS.duskCloudShade, SHALLOWS.duskCloud, 0.5 + warm * 0.5),
      shade: mix(SHALLOWS.duskCloudShade, SHALLOWS.duskCloud, 0.3 + warm * 0.4),
      belly: mix(SHALLOWS.duskCloud, SHALLOWS.duskSun, warm * 0.6),
    });
    c.restore();
  });
}

/** The sun's road over the sea and, `to` below, over what water lies near. */
export function sunRoad(c: Ctx, to: number, strength = 1) {
  texture(c, W * 0.2, HY, W * 0.54, to - HY, 1.2, (x, y) => {
    const d = (y - HY) / (to - HY);
    const half = 60 + d * 260;
    const off = Math.abs(x - SUN[0]) / half;
    const glint = fbm(x / (9 + d * 40), y / (1.6 + d * 5), 402, 3);
    const a =
      clamp01(1.15 - off) * clamp01((glint - 0.46 + (1 - off) * 0.08) * 7);
    return [...tone(SHALLOWS.duskSun, 0.1), a * 220 * strength] as [
      number,
      number,
      number,
      number,
    ];
  });
}

/** The flooded Flats at this hour: more of the sky in them than the sea. */
export const duskFlood = (c: Ctx) =>
  onLayer(c, (s) => {
    flood(s);
    s.globalCompositeOperation = "source-atop";
    const g = s.createLinearGradient(0, HY, 0, H);
    g.addColorStop(0, css(mix(SHALLOWS.duskLow, SHALLOWS.duskMid, 0.5), 0.8));
    g.addColorStop(0.5, css(SHALLOWS.duskHigh, 0.62));
    g.addColorStop(1, css(SHALLOWS.duskZenith, 0.5));
    s.fillStyle = g;
    s.fillRect(0, HY, W, H - HY);
    s.globalCompositeOperation = "source-over";
  });
