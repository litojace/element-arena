import { line, smooth, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import type { Kit, TailoredCostume } from "../types";
import { CUT } from "../alma-mexicana/sunbara/jacket";
import { bagSleeves } from "../bag-sleeves";
import { SHORT_BAGS } from "../wa-no-kokoro/sunbara/sleeves";
import { button } from "./props/closures";
import { coatSleeve } from "./props/coat-sleeves";
import { frogHood } from "./props/frog-hood";
import { loafCoat } from "./props/loaf-coat";
import { rubber } from "./props/rubber";

const INK = "#5a3410";
const YELLOW = rubber("#ffd23f", "#c07a14"),
  GREEN = rubber("#3f9a4a", "#1f5c34"),
  FROG = rubber("#5fbf5a", "#2c7a3c");
const SHADE = [114, 134] as const;
const openEnd = (mouth: readonly Pt[]) => {
  const d = smooth(mouth, false);
  return (
    line(d, YELLOW.deep, 8, 0.5) +
    line(d, GREEN.base, 5) +
    line(d, GREEN.light, 1, 0.7)
  );
};
const sleeves = bagSleeves({
  bags: SHORT_BAGS,
  raised: coatSleeve({ cloth: YELLOW, ink: INK, turned: GREEN }),
  raisedWrist: 0.6,
  shade: SHADE,
  openEnd,
});
const poncho = (k: Kit, dir: RedesignView) =>
  loafCoat(k, dir, {
    cloth: YELLOW,
    edge: GREEN,
    ink: INK,
    shade: SHADE,
    closed: { drawn: button(GREEN), at: [130] },
  });

/**
 * Sunbara "Froggy Day": a wide yellow raincoat with green edges, and a hood
 * that is a frog, wide awake for both of them.
 */
export const SUNBARA: TailoredCostume = {
  heldOff: true,
  headdress: true,
  dress: (view) => {
    const { dir } = view;
    return {
      ...sleeves(view),
      body: {
        // The tufts of fur at its hips stay under the coat.
        keep: CUT[dir === "left" ? "side" : "front"],
        over: (k) => poncho(k, dir),
      },
      flame: {
        keep: "",
        over: (k) =>
          frogHood(k, dir, { head: "sunbara", cloth: FROG, ink: INK }),
      },
    };
  },
};
