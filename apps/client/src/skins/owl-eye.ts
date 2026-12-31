import { commonMarks } from "./common-marks";
import { irisColour } from "./eye-depth";

/**
 * The rings in Mystowl's iris, a hypnotic owl stare: a wide one and a small
 * one inside it, each drawn by `ringAt` at a share of the eye's size. They are
 * edged in dark lines, except on a skin that fills the eye with its own color.
 */
export function owlRings(
  skin: string | null,
  colors: { dark: string; iris: string },
  ringAt: (share: number, color: string) => string,
) {
  const filled = commonMarks(skin).iris?.ring;
  const rings =
    ringAt(0.6, filled ?? colors.dark) + ringAt(0.44, irisColour(colors.iris));
  return filled ? `<g stroke="none">${rings}</g>` : rings;
}
