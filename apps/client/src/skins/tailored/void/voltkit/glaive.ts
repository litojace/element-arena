import { lit } from "../../glow";
import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { opening, plate, rivets } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { STORM } from "./steel";

/**
 * Stormfang, its glaive: a bolt of black steel with the lightning still in
 * it, on a bound haft.
 */
const BLADE =
  "M-6 -58L-13.6 -76L-6.4 -76.6L-15 -98L-5 -96L2.6 -128L8.4 -98.6L15.4 -99L9.6 -80L15 -79.4L5.6 -58Z";
const EDGE_LIGHT =
  "M-1 -62L-5.4 -73L-.4 -73.4L-5.6 -90L-.6 -89L2.4 -109L4.4 -90L7.6 -90L3.4 -74L6.6 -73.4L2.4 -62Z";
const GUARD =
  "M-13 -60Q-9 -52 0 -53Q9 -52 13 -60L15.6 -52Q9 -45 0 -46Q-9 -45 -15.6 -52Z";
const haft = (k: Kit, top: number) =>
  line(`M0 14V${top}`, "#0b0914", 7.4) +
  line(`M0 13V${top}`, "#4a3f6c", 4.2) +
  line(`M-1 12V${top}`, "#9d8fd0", 1.2, 0.8) +
  line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3M-3 11L3 8", "#0b0914", 1.5) +
  plate(k, "spike", "M-3.6 13H3.6L0 23Z", STORM, {
    span: [-4, 13, 4, 22],
    rim: 0.8,
  });
/** The blade and its guard, standing on (0, 0). */
const head = (k: Kit) =>
  plate(k, "blade", BLADE, STORM, { span: [-13, -110, 13, -66], rim: 1.5 }) +
  lit(opening(k, "bolt", STORM, EDGE_LIGHT, [1, -80, 24]), STORM.rune) +
  plate(k, "guard", GUARD, STORM, { span: [-14, -58, 14, -48], rim: 1.1 }) +
  rivets(STORM, [[0, -49.6]], 1.6);

/**
 * How it leans out of the paw, past the cheek and clear of the nose, how much
 * haft shows above the paw, and how large its blade is at each stage. All of
 * it stays inside the picture (`CREATURE_VIEWBOX`).
 */
const HELD = {
  down: {
    at: "translate(65 150) rotate(-33)",
    haft: 44,
    blade: [0.84, 1, 1.1],
  },
  up: { at: "translate(135 150) rotate(33)", haft: 44, blade: [0.84, 1, 1.1] },
  left: {
    at: "translate(71 151) rotate(-54)",
    haft: 32,
    blade: [0.7, 0.8, 0.9],
  },
} as const;
export const glaive =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    const { at, haft: above, blade } = HELD[dir];
    return heldUp(
      group(
        haft(k, -above) +
          group(
            head(k),
            `translate(0 ${-above}) scale(${blade[stage - 1]}) translate(0 47)`,
          ),
        at,
      ),
    );
  };
