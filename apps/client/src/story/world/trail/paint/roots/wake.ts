/**
 * The finale's hall once First Tussle is won (docs/story/finale.md, "T5"):
 * the seven Keepers' colors run down its roots and pool on the paved floor,
 * the eighth's green in the middle of them, and there, in that light, the
 * nest: nobody has to hide any more.
 */
import {
  bloom,
  css,
  hex,
  mix,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { nest } from "../../../../comic/scenery/paint/roots-nest";
import { footShade } from "../../../../comic/scenery/paint/roots-shadows";
import { EIGHTH_TONE, NOTE_TONES } from "../../../../octave/note-colours";
import { NIGHT_AT } from "./old-stair";
import { COURT, inUnits, standingAt } from "./place";

/** The nest: on the paved floor, behind the way across it. */
const NEST = { x: COURT.x, y: COURT.y - 66, w: 118 } as const;
export function nestAt(c: Ctx) {
  standingAt(c, NEST.x, NEST.y, (own, x, y) => {
    footShade(own, x, y + inUnits(5), inUnits(NEST.w * 0.66), 0.75);
    nest(own, x, y, inUnits(NEST.w));
  });
}

/** Over the old stair the bands have met (far.ts): their light comes down. */
export function bandsOverStair(c: Ctx) {
  const { x, y, r } = NIGHT_AT;
  c.save();
  c.globalCompositeOperation = "screen";
  NOTE_TONES.forEach((tone, i) => {
    const at = x + ((i + 0.5) / NOTE_TONES.length - 0.5) * r * 1.7;
    const fall = c.createLinearGradient(0, y - 46, 0, y + 26);
    fall.addColorStop(0, css(hex(tone), 0));
    fall.addColorStop(0.4, css(hex(tone), 0.5));
    fall.addColorStop(1, css(hex(tone), 0));
    c.filter = `blur(${2.5 * c.getTransform().a}px)`;
    c.fillStyle = fall;
    c.fillRect(at - 8, y - 46, 16, 72);
  });
  c.filter = "none";
  const green = hex(EIGHTH_TONE);
  bloom(c, x, y, r * 1.5, r, green, 0.36);
  bloom(c, x, y - 4, r * 0.6, r * 0.34, mix(green, [255, 252, 240], 0.6), 0.4);
  c.restore();
}
