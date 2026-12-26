import type { CharacterId } from "@arena/shared";
import { line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { dome } from "../../starlight-idol/props/dome";
import type { Kit } from "../../types";

/** A rain hood, up: smooth over the skull, one turned hem round the face. */
export interface RainHood {
  head: CharacterId;
  cloth: Fabric;
  /** The cloth of its hem, if not its own. */
  hem?: Fabric;
  brow: number;
  nape: number;
  top: number;
}
type Shaped = ReturnType<typeof dome>;
/** The hood's foot, from the viewer's left. */
const ROUND = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];

/** `sewnOn` is drawn on the cloth, `above` over its outline. */
export const rainHood = (
  k: Kit,
  dir: RedesignView,
  { head, cloth, hem = cloth, brow, nape, top }: RainHood,
  sewnOn: (hood: Shaped) => string = () => "",
  above: (hood: Shaped) => string = () => "",
) => {
  const hood = dome({ head, brow, nape, top, past: 2.6 }, dir),
    foot = ROUND.map((u) => hood.spot(u, 0)),
    edge = smooth(foot, false);
  const seam = smooth(
    [0, 0.3, 0.6, 1].map((t) => hood.spot(0, t)),
    false,
  );
  return `<g data-hat="worn">${
    k.form(
      hood.shape,
      clothFill(k, "hood", cloth, [foot[0][0], top + 2, foot[8][0], nape - 10]),
      (dir === "up" ? line(seam, cloth.deep, 1.3, 0.7) : "") +
        sewnOn(hood) +
        line(edge, cloth.deep, 8, 0.45) +
        line(edge, hem.base, 6) +
        line(edge, hem.light, 1.4, 0.8),
    ) + above(hood)
  }</g>`;
};
