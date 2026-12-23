/**
 * The hall once First Tussle is won (docs/story/finale.md, "T5"): the seven
 * Keepers' colors lit round the paved floor, up the wall and along the
 * roots, and the eighth note's green over the whole hall. Only light: laid
 * over the hall as it was. And the nest, where nobody has to hide any more.
 */
import {
  bloom,
  css,
  hex,
  mix,
  type Ctx,
  type RGB,
} from "../../../../comic/scenery/paint/brush";
import { nest } from "../../../../comic/scenery/paint/roots-nest";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { SHOWN_H, type TrailFrame } from "../trail-frame";
import { COURT, inUnits, standingAt, stopX, under } from "./place";

const WHITE: RGB = [255, 250, 236];

/** Each note's light on the wall, DO to TI: across, up, how far. */
const WALL: readonly (readonly [x: number, y: number, r: number])[] = [
  [1900, 250, 190],
  [2150, 220, 180],
  [2392, 236, 180],
  [2630, 210, 190],
  [3330, 214, 200],
  [3640, 230, 210],
  [3980, 214, 220],
];

/** A pool of a note's color on the floor, its light standing over it. */
function pool(c: Ctx, col: RGB, x: number, y: number, near: number) {
  const w = 74 * near;
  for (let k = 0; k < 7; k++)
    bloom(
      c,
      x,
      y - k * 22 * near,
      w * (0.8 - k * 0.07),
      34 * near,
      col,
      0.3 * (1 - k / 7),
    );
  bloom(c, x, y, w, 19 * near, col, 0.9);
  bloom(c, x, y, w * 0.55, 10 * near, mix(col, WHITE, 0.6), 0.6);
}

/** Eight places round the paved floor; the back one is the eighth's. */
function ring(c: Ctx) {
  const places = NOTE_TONES.map((tone, i) => {
    const a = -Math.PI / 2 - ((i + 1) / (NOTE_TONES.length + 1)) * Math.PI * 2;
    return {
      col: hex(tone),
      x: COURT.x + Math.cos(a) * COURT.rx * 0.93,
      y: COURT.y + Math.sin(a) * COURT.ry * 0.93,
      near: 1 + 0.2 * Math.sin(a),
    };
  }).sort((p, q) => p.y - q.y);
  for (const { col, x, y, near } of places) pool(c, col, x, y, near);
}

/** The nest: on past the last stop, across from the road. */
export function nestAt(c: Ctx) {
  standingAt(c, stopX(5) + 418, 508, (own, x, y) => {
    footShade(own, x, y + inUnits(6), inUnits(100), 0.75);
    nest(own, x, y, inUnits(150));
  });
}

/** Until then: the hall's own dark over it, least by the tunnel's lamp and
 *  under the Spire's foot. */
export function asleep(c: Ctx, frame: TrailFrame) {
  c.save();
  under(c, frame.w);
  c.clip();
  c.globalCompositeOperation = "multiply";
  const dark = c.createLinearGradient(stopX(2), 0, frame.w, 0);
  const share = (x: number) => (x - stopX(2)) / (frame.w - stopX(2));
  for (const [x, a] of [
    [stopX(2), 0.1],
    [stopX(2) + 250, 0.5],
    [stopX(4), 0.46],
    [stopX(5), 0.12],
    [stopX(5) + 420, 0.4],
    [frame.w, 0.62],
  ] as const)
    dark.addColorStop(share(x), css([92, 80, 128], a));
  c.fillStyle = dark;
  c.fillRect(0, 0, frame.w, SHOWN_H);
  c.restore();
}

export function woken(c: Ctx, frame: TrailFrame) {
  const green = hex(EIGHTH_TONE);
  c.save();
  under(c, frame.w);
  c.clip();
  c.globalCompositeOperation = "screen";
  NOTE_TONES.forEach((tone, i) => {
    const [x, y, r] = WALL[i];
    bloom(c, x, y, r, r * 0.95, hex(tone), 0.56);
  });
  // The eighth is the whole hall's, from under the Spire's foot.
  bloom(c, stopX(5), 470, 900, 340, green, 0.26);
  bloom(c, stopX(5), 300, 260, 170, green, 0.4);
  bloom(c, stopX(5), 596, 330, 88, green, 0.4);
  ring(c);
  c.restore();
}
