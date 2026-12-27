import {
  dot,
  group,
  line,
  path,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { BEAM, FOAM, NAVY, PINK } from "./cloth";

const CAP: Helmet = {
  head: "tidefin",
  paint: NAVY,
  brow: 66,
  nape: 84,
  top: 43,
  pods: PINK,
  seams: [
    [-0.42, 0.42],
    [-0.3, 0.4],
  ],
  studs: FOAM,
};
/** The dorsal fin along the top, pink at its edge. */
const fin = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? plate(
        k,
        "fin",
        "M88 50Q98 32 118 23Q124 22 123 28Q119 38 124 54Q106 44 88 50Z",
        PINK,
        {
          span: [92, 28, 124, 50],
          rim: 1.3,
          inner: line(
            "M104 45Q109 36 117 30M113 46Q115 39 119 34",
            PINK.deep,
            1.7,
          ),
        },
      )
    : plate(
        k,
        "fin",
        "M92 56Q93 38 97.4 30Q100 27 102.6 30Q107 38 108 56Q100 59 92 56Z",
        PINK,
        { span: [94, 36, 106, 40], rim: 1.2 },
      );
/** Its headlamp, seen `wide`, in a chrome cup. */
const lamp = (k: Kit, [x, y]: Pt, wide: number) =>
  group(
    softLight(k, [0, 0, 19], BEAM) +
      dot(0, 0, 9.4, 9.4, INK) +
      dot(0, 0, 7.8, 7.8, CHROME.base) +
      dot(0, 0, 5.8, 5.8, INK) +
      dot(0, 0, 4.8, 4.8, BEAM) +
      dot(-1.2, -1.4, 2.2, 2, "#ffffff"),
    `translate(${x} ${y}) scale(${wide} 1)`,
  );
export const divingCap = (k: Kit, dir: RedesignView) =>
  (dir === "left" ? fin(k, dir) : "") +
  helmet(k, dir, CAP) +
  (dir === "left" ? "" : fin(k, dir)) +
  (dir === "up"
    ? ""
    : dir === "left"
      ? path("M70 60L82 54L85 64L72 68Z", CHROME.deep, ' stroke-width="1.7"') +
        lamp(k, [71, 63], 0.62)
      : lamp(k, [100, 62], 1));
