/**
 * How well a colour reads on the root court's floor. A ring there is a
 * warning (stand here, get out): beside its ink it needs its colour to stand
 * out from the earth as well (tests/unit/inked-ring.test.ts).
 */
import { mixColour } from "../../animation/colour-cycle";

/** The floor where they fight, earth and paving, on average. */
export const COURT_FLOOR = { earth: 0x755946, paving: 0x765d4a };
/** What a line is to stand from it, at least. */
export const CLEAR = 3;

const luminance = (colour: number) =>
  [
    [16, 0.2126],
    [8, 0.7152],
    [0, 0.0722],
  ].reduce((sum, [shift, share]) => {
    const s = ((colour >> shift) & 255) / 255;
    return (
      sum + share * (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4)
    );
  }, 0);

/** Two colours' contrast, as WCAG has it: 1 to 21. */
export const contrast = (a: number, b: number) => {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** `colour`, with as much white as it needs to be clear on the floor. */
export function clearOnFloor(colour: number) {
  for (let white = 0; white < 1; white += 0.02) {
    const lifted = mixColour(colour, 0xffffff, white);
    if (contrast(lifted, COURT_FLOOR.paving) >= CLEAR) return lifted;
  }
  return 0xffffff;
}
