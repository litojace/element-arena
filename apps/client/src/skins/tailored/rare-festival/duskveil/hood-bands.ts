import { line, mirroredPath } from "../../../../champion-redesign/kit";
import {
  DUSKVEIL_HOOD,
  DUSKVEIL_PATCH_ROOM,
} from "../../../../champion-redesign/plush/duskveil";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit } from "../../types";
import { roundFace } from "../../wraith";
import { PUMPKIN } from "./cloth";

/** The hem turned back round the face, which no band crosses. */
const HEM = 4.4;
/** The cloth of the hood, with a hole for its face or the patch on its back. */
const CLOTH: Record<RedesignView, string> = {
  down: DUSKVEIL_HOOD.front + roundFace("front", HEM),
  left: DUSKVEIL_HOOD.side + roundFace("side", HEM),
  up: mirroredPath(DUSKVEIL_HOOD.front) + DUSKVEIL_PATCH_ROOM,
};
/** Each band's height at the hood's middle, from the tip to the hem. */
const BANDS = [18, 30, 43, 56, 69, 82, 95, 108, 121];
/** Bands woven round the hood: they sag more the wider it is. */
export const hoodBands = (k: Kit, dir: RedesignView) =>
  k.within(
    line(
      BANDS.map((y) => {
        const sag = (y - 12) * 0.12;
        return `M44 ${(y - sag).toFixed(1)}Q100 ${(y + sag).toFixed(1)} 156 ${(y - sag).toFixed(1)}`;
      }).join(""),
      PUMPKIN.rind.base,
      4.6,
      0.5,
    ),
    `<path clip-rule="evenodd" d="${CLOTH[dir]}"/>`,
  );
