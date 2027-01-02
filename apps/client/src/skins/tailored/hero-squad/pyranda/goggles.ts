import { dot, group, line } from "../../../../champion-redesign/kit";
import {
  goggle,
  type Cup,
} from "../../../../champion-redesign/plush/voltkit-goggles";
import type { RedesignView } from "../../../../champion-redesign/registry";
import type { TiltedRing } from "../../props/tilted-ring";
import { headband } from "../../starlight-idol/props/headband";
import { softGlow } from "../../starlight-idol/props/soft-glow";
import type { Kit } from "../../types";
import { BRASS, INK, LEATHER } from "./cloth";

const STRAP: TiltedRing = {
  head: "pyranda",
  brow: 66,
  nape: 73,
  tall: 5.4,
  thick: 0.6,
};
const GLOW = "#ffc85a";
/** One round lens in a brass cup, on (0, 0), its light close round it. */
const lens = (k: Kit, name: string) =>
  softGlow(
    k,
    { name: `${name}-glow`, r: 20, color: GLOW },
    dot(0, 0, 12.4, 12.4, INK) +
      dot(0, 0, 10.6, 10.6, BRASS.base) +
      line("M-8.4 -4Q-6 -9 0 -9.2", BRASS.light, 1.6) +
      dot(0, 0, 8.4, 8.4, INK) +
      dot(
        0,
        0,
        7.2,
        7.2,
        k.radial(
          name,
          [-1, -2, 10],
          [
            [0, "#fff8c8"],
            [0.45, "#ffc23c"],
            [1, "#f07a1e"],
          ],
        ),
      ) +
      line("M-4.4 0L0.4 -5M-1.6 2.6L3 -2.4", "#ffffff", 1.7, 0.9),
  );
/** From the side: two brass cups that stand off the brow, as brightly lit. */
const CUPS = {
  far: { at: [67, 64], size: [6, 10.8], out: [-5, -2.3], lean: 24 },
  near: { at: [82, 62.4], size: [8.6, 11.9], out: [-5.8, -2.5], lean: 21 },
} satisfies Record<string, Cup>;
const cup = (k: Kit, name: keyof typeof CUPS) =>
  goggle(
    k,
    { dark: INK, glow: "#ffc23c", accent: "#f07a1e" },
    name,
    CUPS[name],
    BRASS.base,
  );
/** The light of one cup's glass, close round whatever is drawn in it. */
const cupGlow = (k: Kit, name: keyof typeof CUPS, art: string) => {
  const { at, out } = CUPS[name];
  return softGlow(
    k,
    {
      name: `${name}-glow`,
      at: [at[0] + out[0], at[1] + out[1]],
      r: 20,
      color: GLOW,
    },
    art,
  );
};
const BRIDGE = "M91 61.4H109";
/** Two round lenses pushed up on the brow, on a leather strap. */
export const aviatorGoggles = (k: Kit, dir: RedesignView) => {
  const strap = headband(k, dir, STRAP, LEATHER);
  if (dir === "up") return strap;
  if (dir === "left") {
    // Both lights behind both cups: neither dulls the other's glass.
    const cups = cup(k, "far") + strap + cup(k, "near");
    return cupGlow(k, "far", cupGlow(k, "near", cups));
  }
  return (
    strap +
    line(BRIDGE, INK, 6) +
    line(BRIDGE, BRASS.deep, 3) +
    [85, 115]
      .map((x, i) => group(lens(k, `lens${i}`), `translate(${x} 61)`))
      .join("")
  );
};
