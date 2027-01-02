import { flat, path } from "../../../champion-redesign/kit";

export const CRESCENT =
  "M-11 -5Q-9 9 2.4 9.4Q10 9 11.4 -5Q7 2.6 0.4 2.8Q-6.6 2.8 -11 -5Z";
/** The young moon lying on its back, its horns up, round (0, 0). */
export const crescent = (
  ink: string,
  { lit, base }: { lit: string; base: string },
) =>
  path(CRESCENT, lit, ` stroke="${ink}" stroke-width="1.8"`) +
  flat("M-8.4 -0.6Q-5 6.6 2 7Q7 6.8 9 1Q5 5 0.4 5Q-5 4.6 -8.4 -0.6Z", base);
