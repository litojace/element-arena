import { raisedWingSleeves, UNDERSIDE } from "../../raised-wing-sleeves";
import { line, mirrored } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Kit, TailoredCostume, TailoredLayers } from "../../types";
import { wingSleeve, type WingSleeve } from "../../wing-sleeves";
import { tied } from "../bow";
import { BLEACHED, INDIGO } from "../cloth";
import { ANKLE } from "../fits";
import { hairpin } from "../hairpin";
import { hemPrint } from "../hem-print";
import { arrow } from "../knots";
import { yukata } from "../yukata";
import { blossom, INK, PRINT } from "./blossom";

const dye = INDIGO.mid;
const sleeve = (k: Kit, name: string, view: WingSleeve) =>
  wingSleeve(k, name, view, {
    cloth: dye,
    seam: dye.deep,
    edged: (hem) => line(hem, dye.deep, 6.4, 0.6) + line(hem, BLEACHED, 4.4),
  });
const bow = tied(arrow, { up: [100, 138], left: [129, 139] });
const wings = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return { armR: { over: (k) => sleeve(k, "near", "side") } };
  if (dir === "down")
    return {
      armR: { over: (k) => sleeve(k, "r", "open") },
      armL: { over: (k) => mirrored(sleeve(k, "l", "open")) },
    };
  return {
    wings: {
      over: (k) =>
        sleeve(k, "r", "behind") + mirrored(sleeve(k, "l", "behind")),
    },
    // Over the wings, as it is tied last.
    scarf: { over: bow(dir) },
  };
};
const robe = yukata({ dye, ink: INK, fit: ANKLE, printed: hemPrint(PRINT) }),
  pin = hairpin(blossom, 0.94);
/** Halcyra "Lotus Tea": short sleeves that leave the wings free, a lotus by the crest. */
export const HALCYRA: TailoredCostume = {
  ownRight: true,
  heldOff: true,
  takesOff: ["flame"],
  dress: (view) => {
    const { dir } = view;
    return {
      ...raisedWingSleeves(view, wings(dir), UNDERSIDE.short),
      body: { ...(dir === "left" && { under: bow(dir) }), over: robe(view) },
      head: { over: pin(dir) },
    };
  },
};
