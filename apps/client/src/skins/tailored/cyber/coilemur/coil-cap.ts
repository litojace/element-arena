import { dot, group, line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { helmet, type Helmet } from "../props/helmet";
import { CHROME, INK } from "../props/paint";
import { softLight } from "../../neon-campus/props/soft-light";
import { ARC, STEEL, YELLOW } from "./cloth";

/** A coil wound three times round its post, a ball on top. */
const TURNS = [
  { y: -3, r: 9.4 },
  { y: -9.4, r: 7.8 },
  { y: -15.6, r: 6.2 },
];
const coil = (k: Kit) =>
  softLight(k, [0, -23, 16], ARC) +
  line("M0 2V-22", INK, 7.6) +
  line("M0 2V-22", CHROME.base, 4.4) +
  TURNS.map(({ y, r }) => {
    const d = `M${-r} ${y - 1.4}Q0 ${y + 4.4} ${r} ${y - 1.4}`;
    return line(d, INK, 7) + line(d, "#e8893a", 4.2) + line(d, "#ffd2a0", 1.2);
  }).join("") +
  dot(0, -25, 6.8, 6.8, INK) +
  dot(0, -25, 5.2, 5.2, ARC) +
  dot(-1.4, -26.6, 2.1, 1.8, "#ffffff");
const CAP: Helmet = {
  head: "coilemur",
  paint: YELLOW,
  pods: STEEL,
  brow: 65,
  nape: 86,
  top: 44,
  seams: [
    [-0.3, 0.3],
    [-0.26, 0.26],
  ],
};
export const coilCap = (k: Kit, dir: RedesignView) =>
  group(coil(k), `translate(${dir === "left" ? 103 : 100} 46)`) +
  helmet(k, dir, CAP);
