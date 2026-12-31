import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { openShoulders } from "../../bodice";
import { hem } from "../../folds";
import { waves } from "../../wa-no-kokoro/patterns";
import type { Kit } from "../../types";
import { HIP, middleJacket, sideOf } from "../middle-jacket";
import { sash } from "../sash";
import { FOAM, INK, RED, RIVER, WAVE, WHITE } from "./cloth";

/** A paddler's sleeveless vest, waves round the hem, girt with a red sash. */
const cloth = middleJacket({
  cloth: RIVER,
  under: WHITE,
  ink: INK,
  cord: WHITE.base,
  buttonsAt: [127, 135],
  worn: (_, on) =>
    waves(
      on,
      { from: 149, rows: 3, tall: 6.4, count: 8 },
      { ground: WAVE, foam: FOAM },
    ) + hem(on.level(158.4), RIVER, WHITE.base, "#ffffff", 1.6),
  over: (k, on, dir) =>
    sash(k, on, dir, { cloth: RED, from: 139, to: 146, tip: "#ffd860" }),
});
/** Its armholes, bound in white. */
const bound = (dir: RedesignView) => {
  const { armholes } = openShoulders(HIP.cut[sideOf(dir)], INK);
  return line(armholes, INK, 6) + line(armholes, WHITE.base, 3.2);
};
export const vest = (k: Kit, dir: RedesignView) =>
  cloth(k, dir) + k.cut(bound(dir), HIP.cut[sideOf(dir)]);
