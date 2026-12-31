/**
 * The night's light in the finale's hall: where the roof has cracked and the
 * moon falls through, down to the pool it makes on the floor. The gallery's
 * air, the light on the floor and the beams themselves all read it here.
 */
import {
  clamp01,
  css,
  fbm,
  mix,
  pen,
  trace,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { ROOTS } from "../../../../comic/scenery/paint/roots-palette";
import { stopX } from "./place";

export const MOONLIGHT: RGB = [176, 194, 250];

export interface Moonbeam {
  /** The crack: where, how wide. */
  from: number;
  wide: number;
  /** Its pool: where, how far across. */
  lands: number;
  y: number;
  across: number;
  /** How strong, 0 to 1. */
  power: number;
}
/** All fall the same way: there is one moon, low in the west. */
export const MOONBEAMS: readonly Moonbeam[] = [
  { from: 2076, wide: 30, lands: 2214, y: 566, across: 210, power: 1 },
  { from: 2150, wide: 12, lands: 2300, y: 640, across: 110, power: 0.7 },
  { from: 2560, wide: 18, lands: 2690, y: 560, across: 130, power: 0.72 },
  {
    from: stopX(5) - 214,
    wide: 26,
    lands: 2936,
    y: 520,
    across: 170,
    power: 0.85,
  },
  {
    from: stopX(5) + 172,
    wide: 14,
    lands: 3306,
    y: 560,
    across: 110,
    power: 0.6,
  },
  { from: 3830, wide: 16, lands: 3968, y: 580, across: 130, power: 0.55 },
];

/** The roof's cracks, bright with the night over them. */
export function cracks(c: Ctx) {
  for (const { from, wide, power } of MOONBEAMS) {
    // A corner of a slab gone: wider than it is deep, its far edge ragged.
    const half = wide * 0.9 + 9,
      deep = 20 + wide * 0.5;
    const ragged = Array.from({ length: 11 }, (_, i) => {
      const t = i / 10;
      const n = fbm(i / 1.4, from / 50, 1871, 3) - 0.5;
      return [
        from - half * 0.86 + half * 1.6 * t,
        deep * (1 - Math.abs(t - 0.4) * 0.5) + n * 16,
      ] as const;
    });
    const hole = [[from - half, -30], ...ragged, [from + half, -30]] as const;
    trace(c, hole);
    const night = c.createLinearGradient(0, -20, 0, deep + 6);
    night.addColorStop(0, css(mix(MOONLIGHT, [90, 112, 190], 0.2)));
    night.addColorStop(1, css(mix(MOONLIGHT, [70, 88, 160], 1 - power * 0.5)));
    c.fillStyle = night;
    c.fill();
    // The broken stone's own thickness, and its line.
    c.save();
    trace(c, hole);
    c.clip();
    c.strokeStyle = css(ROOTS.sandDeep, 0.95);
    c.lineWidth = pen(14.5);
    c.stroke();
    c.restore();
    trace(c, hole);
    c.strokeStyle = css(ROOTS.earthDeep, 0.9);
    c.lineWidth = pen(2.4);
    c.stroke();
  }
}

/** The beams, laid over what they pass: soft, with dust turning in them. */
export function beams(c: Ctx) {
  const k = c.getTransform().a;
  c.save();
  c.globalCompositeOperation = "screen";
  for (const { from, wide, lands, y, across, power } of MOONBEAMS) {
    for (const [part, a, soft] of [
      [1, 0.2, 9],
      [0.52, 0.2, 4],
    ] as const) {
      const fade = c.createLinearGradient(0, -10, 0, y);
      fade.addColorStop(0, css(MOONLIGHT, a * power * 1.5));
      fade.addColorStop(0.55, css(MOONLIGHT, a * power));
      fade.addColorStop(1, css(MOONLIGHT, a * power * 0.34));
      c.filter = `blur(${soft * k}px)`;
      trace(c, [
        [from - (wide / 2) * part, -26],
        [from + (wide / 2) * part, -26],
        [lands + across * 0.46 * part, y],
        [lands - across * 0.46 * part, y],
      ]);
      c.fillStyle = fade;
      c.fill();
    }
    c.filter = "none";
    motes(c, { from, lands, y, across, power, wide });
  }
  c.restore();
}

function motes(c: Ctx, { from, lands, y, across, power }: Moonbeam) {
  for (let i = 0; i < 26; i++) {
    const t = 0.12 + ((i * 0.618) % 1) * 0.84;
    const side = (fbm(i * 3.1, from, 1873, 2) - 0.5) * across * 0.9 * t;
    const x = from + (lands - from) * t + side;
    const s = 0.8 + ((i * 0.37) % 1) * 1.1;
    c.fillStyle = css([226, 234, 255], clamp01(0.55 * power * (0.4 + t * 0.5)));
    c.beginPath();
    c.arc(x, t * y, s, 0, Math.PI * 2);
    c.fill();
  }
}
