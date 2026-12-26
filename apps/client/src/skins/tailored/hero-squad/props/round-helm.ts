import type { CharacterId } from "@arena/shared";
import { line, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill, type Fabric } from "../../fabric";
import { dome } from "../../starlight-idol/props/dome";
import type { Kit } from "../../types";

/** A round helm close on the skull, bound along its edge. */
export interface RoundHelm {
  head: CharacterId;
  shell: Fabric;
  rim: Fabric;
  brow: number;
  nape: number;
  top: number;
  /** Seams from the edge to the top, by `u` round it (-1 to 1). */
  seams?: readonly number[];
  /** A raised ridge over the middle of the skull. */
  ridge?: boolean;
}
export const roundHelm = (
  k: Kit,
  dir: RedesignView,
  { head, shell, rim, brow, nape, top, seams = [], ridge = false }: RoundHelm,
) => {
  const { spot, edge, shape } = dome({ head, brow, nape, top, past: 0.4 }, dir);
  const rib = (u: number) =>
    smooth(
      [0, 0.25, 0.5, 0.75, 1].map((up) => spot(u, up)),
      false,
    );
  /** Seen from the side the ridge is the outline itself. */
  const crest = ridge && dir !== "left" ? rib(0) : "";
  return `<g data-hat="worn">${k.form(
    shape,
    clothFill(k, "helm", shell, [58, 46, 136, 74]),
    seams.map((u) => line(rib(u), shell.deep, 1.6, 0.75)).join("") +
      (crest &&
        line(crest, shell.deep, 7.4, 0.6) + line(crest, shell.light, 4.4)) +
      line(edge, rim.deep, 13) +
      line(edge, rim.base, 10.4) +
      `<g transform="translate(0 -3.4)">${line(edge, rim.light, 1.3, 0.9)}</g>`,
    { extra: ' stroke-linejoin="round"' },
  )}</g>`;
};
