import {
  FAR_REACH,
  MANTLE,
  NEAR_REACH,
  REACH,
} from "../../../../champion-redesign/plush/shadopus";
import { line, type Pt } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { heldUp } from "../../../free-paw";
import { slungProp } from "../../../modern-designs";
import type { Drape } from "../../drape";
import { sash } from "../../hua-yun/sash";
import { endingAt, type SleevedArm } from "../../pair-of-sleeves";
import { otherArm, sleeved, type SleeveCut } from "../../sleeve";
import type { Kit, Piece, TailoredCostume, TailoredLayers } from "../../types";
import { CUT, ROUND } from "../../wa-no-kokoro/shadopus/jacket";
import { linenCap } from "../linen-cap";
import { CARNELIAN, GILT, GOLD, LAPIS, LINEN, TURQUOISE } from "../metal";
import { papyrusRoll } from "../props/papyrus-roll";
import { palette, scrollCase } from "../props/scribe-kit";
import { tunic } from "../tunic";
import { collared } from "../worn-collar";
import { BLUE, INK } from "./cloth";

/** Short linen sleeves: past them its arms are bare, suckers and all. */
const SLEEVE: SleeveCut = {
  fabric: LINEN,
  ink: INK,
  ease: [2.6, 3.4, 3.6],
  cuff: { fabric: GILT, share: 0.24, line: LAPIS },
  crush: 0.6,
};
const LENGTH = 0.36;
const onArm = (spine: SleevedArm["spine"]) =>
  endingAt({ spine, wrist: LENGTH }, LENGTH);
/** The papyrus in the curl of one arm. */
const roll =
  (at: Pt, turn: number): Piece =>
  (k) =>
    heldUp(slungProp("papyrus-roll", papyrusRoll(k, { at, turn })));
const arms = (dir: RedesignView): TailoredLayers => {
  if (dir === "left")
    return {
      armR: sleeved("near", onArm(NEAR_REACH), SLEEVE, "across"),
      armL: {
        ...sleeved("far", onArm(FAR_REACH), SLEEVE, "under"),
        under: roll([54, 132], -4),
      },
    };
  const reach = onArm(REACH),
    r = sleeved("r", reach, SLEEVE, "under"),
    l = sleeved("l", otherArm(reach), SLEEVE, "under");
  return dir === "up"
    ? { armR: { ...r, under: roll([157, 130], 4) }, armL: l }
    : { armR: r, armL: { ...l, under: roll([43, 130], -4) } };
};
const robe = (dir: RedesignView) => (k: Kit) => {
  let cloth: Drape | undefined;
  const worn = tunic(k, dir, {
    cloth: LINEN,
    ink: INK,
    cut: { cut: CUT, on: ROUND },
    foot: 159,
    worn: (_, on) => {
      cloth = on;
      return (
        line(on.level(157), GOLD.base, 2.4) + line(on.level(153), LAPIS, 1.6)
      );
    },
  });
  return (
    worn +
    sash(k, cloth!, dir, {
      cloth: BLUE,
      from: 136,
      to: 144,
      tip: GOLD.base,
      behind: 0.45,
    })
  );
};
/** Palette and scroll case, crossed on its back; from the front they peek out. */
const KIT: Record<
  RedesignView,
  Record<"palette" | "case", { at: Pt; turn: number }>
> = {
  up: {
    palette: { at: [109, 133], turn: 24 },
    case: { at: [92, 134], turn: -26 },
  },
  down: {
    palette: { at: [62, 122], turn: -34 },
    case: { at: [138, 122], turn: 34 },
  },
  left: {
    palette: { at: [135, 128], turn: 20 },
    case: { at: [129, 126], turn: 6 },
  },
};
const scribesKit =
  (dir: RedesignView): Piece =>
  (k) =>
    slungProp(
      "scribe-kit",
      scrollCase(k, KIT[dir].case) + palette(k, KIT[dir].palette),
    );
const CAP: Record<RedesignView, { foot: readonly Pt[]; seams: string }> = {
  down: {
    foot: [
      [48, 73],
      [76, 64],
      [100, 62],
      [124, 64],
      [152, 73],
    ],
    seams: "M100 30V64M86 34Q78 46 78 66M114 34Q122 46 122 66",
  },
  left: {
    foot: [
      [50, 70],
      [78, 63],
      [102, 63.6],
      [126, 68],
      [152, 79],
    ],
    seams: "M98 32Q90 46 90 64M112 32Q118 46 118 66",
  },
  up: {
    foot: [
      [48, 70],
      [76, 78],
      [100, 80],
      [124, 78],
      [152, 70],
    ],
    seams: "M100 30V80M84 34Q76 50 77 78M116 34Q124 50 123 78",
  },
};
/** The mantle, a little larger: what a cap drawn over it follows. */
const overMantle = (dir: RedesignView) =>
  (dir === "left" ? MANTLE.side : MANTLE.front).replace(
    /(-?[\d.]+) (-?[\d.]+)/g,
    (_, x: string, y: string) =>
      `${+(100 + (+x - 100) * 1.045).toFixed(1)} ${+(90 + (+y - 90) * 1.045).toFixed(1)}`,
  );
/** A reed pen, its cut end inked, tucked under the band. */
const PEN: Record<RedesignView, readonly [foot: Pt, tip: Pt]> = {
  down: [
    [134, 65],
    [148, 42],
  ],
  left: [
    [125, 66],
    [139, 44],
  ],
  up: [
    [69, 78],
    [52, 45],
  ],
};
const pen = (dir: RedesignView) => {
  const [foot, tip] = PEN[dir],
    d = `M${foot.join(" ")}L${tip.join(" ")}`,
    nib = `M${(tip[0] + (foot[0] - tip[0]) * 0.18).toFixed(1)} ${(tip[1] + (foot[1] - tip[1]) * 0.18).toFixed(1)}L${tip.join(" ")}`;
  return (
    line(d, INK, 5.6) +
    line(d, "#e8b85e", 3.2) +
    line(d, "#fff0b8", 1, 0.9) +
    line(nib, CARNELIAN, 3.2)
  );
};
/**
 * Shadopus "Royal Scribe": the one who writes down the harvests in white linen
 * and a blue sash, a reed pen in the cap, a papyrus in one arm and its palette
 * and scroll case on the back.
 */
export const SHADOPUS: TailoredCostume = {
  overTail: { hem: [159, 165] },
  headdress: true,
  onShoulders: true,
  dress: ({ dir }) => {
    const { body, ...collar } = collared(dir, robe(dir), {
      rows: [LAPIS, "#fff3d6", TURQUOISE],
      drops: CARNELIAN,
      ink: INK,
    });
    return {
      ...arms(dir),
      ...collar,
      body: { ...body, keep: CUT[dir === "left" ? "side" : "front"] },
      wings:
        dir === "up" ? { over: scribesKit(dir) } : { under: scribesKit(dir) },
      head: {
        over: (k) =>
          pen(dir) +
          linenCap(k, {
            over: overMantle(dir),
            ...CAP[dir],
            cloth: LINEN,
            band: GILT,
            ink: INK,
          }),
      },
    };
  },
};
