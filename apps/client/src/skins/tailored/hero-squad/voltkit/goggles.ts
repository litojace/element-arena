import { flat, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import type { Kit } from "../../types";
import { NAVY, SPARK } from "./cloth";

const STRAP: TiltedRing = {
  head: "voltkit",
  brow: 67,
  nape: 73,
  tall: 6,
  thick: 0.6,
};
/** One pane right across, notched for the nose: from the front, and turned. */
const PANE = {
  down: {
    rim: "M-28 -5Q-27 -10.6 -20 -11Q0 -13.4 20 -11Q27 -10.6 28 -5Q28.6 5 20 7.6Q10 9.6 5.4 4.4Q0 0.4 -5.4 4.4Q-10 9.6 -20 7.6Q-28.6 5 -28 -5Z",
    glass:
      "M-24.4 -4.4Q-23.6 -7.6 -19 -7.8Q0 -10 19 -7.8Q23.6 -7.6 24.4 -4.4Q24.6 2.6 18.4 4.4Q11 5.8 7.6 2Q0 -4 -7.6 2Q-11 5.8 -18.4 4.4Q-24.6 2.6 -24.4 -4.4Z",
    shine: "M-19 1.4L-13 -6.6M-14 2.6L-8 -6.4",
    at: "translate(100 63)",
  },
  left: {
    rim: "M-14 -8Q-2 -12.4 14 -9.6Q19 -8 19 -2Q18.6 6 11 7.6Q2 9 -3 4.6Q-7 1.4 -13 2.4Q-16 -3 -14 -8Z",
    glass:
      "M-11.4 -5.6Q0 -9 12.8 -6.6Q15.8 -5.4 15.6 -1.6Q15.2 3.4 9.8 4.4Q3 5.4 -1 1.8Q-5.6 -1.6 -11.6 -1Q-12.4 -3.4 -11.4 -5.6Z",
    shine: "M2 1.6L8 -6",
    at: "translate(76 65) rotate(-20) scale(.94)",
  },
} as const;
/** Ski-cut goggles pushed up on the brow. */
export const goggles = (k: Kit, dir: RedesignView) => {
  const band = headband(k, dir, STRAP, NAVY, (run) =>
    line(run(0.55), SPARK.base, 1.8),
  );
  if (dir === "up") return band;
  const { rim, glass, shine, at } = PANE[dir];
  return (
    band +
    group(
      k.form(
        rim,
        k.linear(
          "rim",
          [0, -12, 0, 9],
          [
            [0, "#ffffff"],
            [0.6, "#dfe5f5"],
            [1, "#8f9ac4"],
          ],
        ),
        flat(
          glass,
          k.linear(
            "pane",
            [0, -9, 0, 6],
            [
              [0, "#ff7a2e"],
              [0.55, SPARK.base],
              [1, "#fff0a0"],
            ],
          ),
        ) + line(shine, "#ffffff", 2, 0.85),
      ),
      at,
    )
  );
};
