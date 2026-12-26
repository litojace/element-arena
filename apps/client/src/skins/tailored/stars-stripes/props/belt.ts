import { line } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { sewn, type Drape } from "../../drape";
import { flat } from "../../../../champion-redesign/kit";
import type { Fabric } from "../../fabric";
import { frontOf } from "./open-vest";

/**
 * A belt round the garment at height `v`; with `below`, the trousers begin
 * under it and the shirt is tucked in. `buckle` is drawn round (0, 0).
 */
export const belt = (
  on: Drape,
  dir: RedesignView,
  {
    v,
    wide,
    leather,
    ink,
    below,
    buckle,
  }: {
    v: number;
    wide: number;
    leather: Fabric;
    ink: string;
    below?: { fill: string; to: number };
    buckle?: string;
  },
) =>
  (below ? flat(on.band(v, below.to), below.fill) : "") +
  line(on.level(v), ink, wide + 3.4) +
  line(on.level(v), leather.base, wide) +
  line(on.level(v - wide * 0.28), leather.light, 1, 0.7) +
  (buckle && dir !== "up" ? sewn(buckle, on.spot(frontOf(dir), v)) : "");
