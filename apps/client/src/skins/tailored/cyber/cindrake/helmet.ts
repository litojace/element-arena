import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { plate } from "../../armor/steel";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { BRASS, RED } from "./cloth";

const TIN: Helmet = {
  head: "cindrake",
  paint: RED,
  brow: 65,
  nape: 90,
  top: 43,
  pods: BRASS,
};
/** The chrome fin along the top, that sheds the heat: three ribs in it. */
const fin = (k: Kit, dir: RedesignView) =>
  dir === "left"
    ? plate(
        k,
        "fin",
        "M80 50Q84 34 104 26Q113 23.6 122 27Q116 33 118 41Q120 50 126 58Q112 48 98 47.6Q88 47.6 80 50Z",
        CHROME,
        {
          span: [84, 28, 118, 54],
          rim: 1.4,
          inner: line(
            "M92 40Q104 34 116 34M98 46Q108 40 118 42",
            CHROME.deep,
            1.8,
          ),
        },
      )
    : plate(
        k,
        "fin",
        "M93 61Q91.4 42 95.4 32Q100 26 104.6 32Q108.6 42 107 61Q100 64 93 61Z",
        CHROME,
        {
          span: [94, 40, 107, 42],
          rim: 1.2,
          inner: line("M94.4 40H105.6M93.4 48H106.6", CHROME.deep, 1.7),
        },
      ) + line("M93.4 60.6Q100 63.4 106.6 60.6", INK, 1.6);
export const boilerHelmet = (k: Kit, dir: RedesignView) =>
  (dir === "left" ? fin(k, dir) : "") +
  helmet(k, dir, TIN) +
  (dir === "left" ? "" : fin(k, dir));
