/** How far down a box in the air reaches, however it is turned. */
import { BOX } from "../kitchen-map";

/** Its lowest corner under its middle, in the kitchen's units. `tilt`: its lid
 *  toward us; `roll`: in the picture; `stands`: about its upright; degrees. */
export function boxReachesDown({
  stands,
  tilt,
  roll,
}: Record<"stands" | "tilt" | "roll", number>) {
  const [a, b, d] = [stands, tilt, roll].map((deg) => (deg * Math.PI) / 180),
    // How much of each of its sides goes down.
    wide = Math.sin(a) * Math.sin(b) * Math.cos(d) - Math.cos(a) * Math.sin(d),
    tall = Math.cos(b) * Math.cos(d),
    deep = -Math.cos(a) * Math.sin(b) * Math.cos(d) - Math.sin(a) * Math.sin(d);
  return (
    (Math.abs(wide) * BOX.wide +
      Math.abs(tall) * BOX.tall +
      Math.abs(deep) * BOX.deep) /
    2
  );
}
