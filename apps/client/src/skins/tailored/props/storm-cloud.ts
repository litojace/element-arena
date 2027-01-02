import { path } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import type { Kit } from "../types";

/** A cloud cut from cloth and stuffed, and a bolt of gold leaf to go on it. */
export interface Gilt {
  lit: string;
  base: string;
  ink: string;
}
export const CLOUD_SHAPE =
    "M-19 7Q-25.6 5.6 -24 -.6Q-22 -6 -15.6 -4.6Q-14.4 -13.4 -5 -13.4Q0 -18.6 6.4 -15.4Q11.6 -13.8 12.4 -8Q21.6 -10 23.4 -2.6Q25 5.4 17.6 7Q0 10.4 -19 7Z",
  CURLS =
    "M-15.6 -4.6Q-10.4 -5 -9 -.8Q-8.6 2.4 -11.8 2.4M12.4 -8Q6.6 -8.6 5 -4.4Q4.6 -1 8 -.8M-5 -13.4Q-8.4 -11.6 -7.6 -8.2";
export const stormCloud = (k: Kit, name: string, cloth: Fabric) =>
  k.form(
    CLOUD_SHAPE,
    clothFill(k, name, cloth, [-10, -14, 8, 9]),
    `<path d="${CURLS}" fill="none" stroke="${cloth.deep}" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>`,
  );
const BOLT = "M4.6 -11L-6.4 1.6H-.8L-4.6 11.4L7 -2.4H1.2Z";
export const bolt = (k: Kit, name: string, { lit, base, ink }: Gilt) =>
  path(
    BOLT,
    k.linear(
      name,
      [-4, -10, 4, 10],
      [
        [0, lit],
        [0.55, base],
      ],
    ),
    ` stroke="${ink}" stroke-width="1.7"`,
  );
