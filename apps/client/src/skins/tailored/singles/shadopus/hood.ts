import { flat, line, smooth, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import type { Kit } from "../../types";

/** An oilskin hood, deep at the crown and down to the cape, open round the face. */
export interface Hood {
  cloth: Fabric;
  ink: string;
  edge: string;
}
const SHELL: Record<RedesignView, string> = {
  down: "M100 32Q131 34 142.6 58Q149.6 76 147 97Q145 112 131 120Q116 127 100 127Q84 127 69 120Q55 112 53 97Q50.4 76 57.4 58Q69 34 100 32Z",
  left: "M100 32Q135 35 146 61Q153 82 145.6 103Q138 118 124 123Q108 128 90 127L74 124Q60 100 59 72Q63 60 72 50Q84 34 100 32Z",
  up: "M100 32Q131 34 142.6 58Q149.6 76 147 97Q145 112 131 120Q116 127 100 127Q84 127 69 120Q55 112 53 97Q50.4 76 57.4 58Q69 34 100 32Z",
};
/** The rim round the face, from the wearer's right to the left; in profile down from the brow. */
const RIM: Record<"down" | "left", readonly Pt[]> = {
  down: [
    [71, 121],
    [61, 109],
    [58.6, 94],
    [64, 79],
    [80, 69.6],
    [100, 67],
    [120, 69.6],
    [136, 79],
    [141.4, 94],
    [139, 109],
    [129, 121],
  ],
  left: [
    [60, 69],
    [78, 68.6],
    [96, 73],
    [108, 83],
    [112, 97],
    [107, 110],
    [97, 119],
    [88, 126],
  ],
};
const AROUND = "M20 10H180V150H20Z";
/** All of the hood but the opening. */
const covered = (dir: "down" | "left") => {
  const back = smooth([...RIM[dir]].reverse(), false);
  return dir === "down"
    ? `${back}V150H129Z${AROUND}`
    : `${back}L20 69V140H88Z${AROUND}`;
};
export const hood = (k: Kit, dir: RedesignView, { cloth, ink, edge }: Hood) => {
  const shell = k.form(
    SHELL[dir],
    clothFill(k, "hood", cloth, [58, 44, 144, 116]),
    // One seam over the crown, and the oil's shine on its lit side.
    line(
      dir === "left" ? "M99 33Q130 44 137 72Q142 100 126 122" : "M100 33V126",
      cloth.deep,
      2,
      0.8,
    ) +
      flat(
        dir === "left"
          ? "M78 52Q90 40 101 40Q92 46 84 58Z"
          : "M66 60Q74 44 90 40Q78 50 73 66Z",
        "#ffffff",
        0.5,
      ),
  );
  if (dir === "up") return shell;
  const rim = smooth(RIM[dir], false);
  return (
    k.cut(shell, covered(dir)) +
    k.cut(
      line(rim, ink, 8.4) +
        line(rim, edge, 5.2) +
        line(rim, "#ffffff", 1.1, 0.7),
      SHELL[dir],
    )
  );
};
