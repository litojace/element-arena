import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { lit } from "../../glow";
import type { Kit } from "../../types";
import { CLOUD, DROP, INK, SUN } from "./cloth";

export const CLOUDLET =
  "M-9 5.4Q-13.4 4.8 -12.6 .6Q-11.8 -3 -7.8 -2.8Q-6.8 -8.4 -1.4 -8.2Q3.4 -8 4.8 -4Q10 -4.8 11 -.4Q12 4.6 7.6 5.4Z";
/** A plump little cloud about (0, 0), 22 wide; its shaded side is below. */
export const cloudlet = (k: Kit, name: string) =>
  k.form(
    CLOUDLET,
    k.linear(
      name,
      [0, -8, 0, 6],
      [
        [0, "#ffffff"],
        [0.55, "#f2f8ff"],
        [1, CLOUD.deep],
      ],
    ),
    line("M-6.8 -.6Q-6 -5 -2 -5.4", "#ffffff", 1.6),
    { extra: ' stroke-width="1.8"' },
  );
/** The smallest cloud it keeps, raining in a glass jar that stands on (0, 0). */
export const jar = (k: Kit) => {
  const glass =
    "M-10 -29Q-13.4 -25 -13.4 -19V-4Q-13.4 1 -8.6 1H8.6Q13.4 1 13.4 -4V-19Q13.4 -25 10 -29Z";
  const rain = "M-6 -11.6V-8M0 -11V-6.4M6 -11.6V-8M-3 -6.4V-3.4M3.4 -6V-3";
  return (
    path(glass, "#e4f7ff", ' stroke-width="2.1" fill-opacity=".72"') +
    path(
      "M-12.2 -4.4Q0 -1.8 12.2 -4.4V-4Q12 -.2 8.6 0H-8.6Q-12 -.2 -12.2 -4Z",
      DROP,
      ' stroke="none"',
    ) +
    lit(line(rain, "#4aa8e0", 1.9), DROP) +
    group(cloudlet(k, "jarred"), "translate(.4 -17.6) scale(.94)") +
    dot(-3.4, -17.6, 0.9, 1.1, INK) +
    dot(3, -17.6, 0.9, 1.1, INK) +
    line("M-1.2 -15.8Q-.2 -14.8 .8 -15.8", INK, 1) +
    line("M-10.4 -21V-9", "#ffffff", 2.2, 0.95) +
    path("M-11 -34H11V-28Q0 -26 -11 -28Z", SUN, ' stroke-width="1.9"') +
    line("M-8.6 -31.6H5", "#fff8d8", 1.5)
  );
};
