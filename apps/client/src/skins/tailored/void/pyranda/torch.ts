import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { opening, plate } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { BASALT, blackFlame, INK } from "./basalt";

/**
 * The Last Watchfire, its mace: a brazier of charred iron on a burnt haft,
 * spiked round the rim. It has carried the same coals since the mountain went
 * out.
 */
const BOWL = "M-15 -20L15 -20L12 -8Q10 2 0 4Q-10 2 -12 -8Z",
  HOLES = "M-9 -15L-3 -15L-3 -4L-6 -5ZM3 -15L9 -15L6 -5L3 -4Z",
  RIM = "M-18 -25H18L16 -18H-16Z";
const SPIKE = "M-3.4 0L0 -11L3.4 0Z";
const SPIKES = [
  [-17, -21, -78],
  [17, -21, 78],
  [-12, -4, -118],
  [12, -4, 118],
] as const;
const head = (k: Kit, stage: number) =>
  blackFlame(k, "torch", `translate(0 -20) scale(${0.62 + stage * 0.12})`) +
  SPIKES.slice(0, stage < 2 ? 2 : 4)
    .map(([x, y, turn], i) =>
      group(
        plate(k, `sp${i}`, SPIKE, BASALT, { span: [-3, -9, 3, 0], rim: 0.8 }),
        `translate(${x} ${y}) rotate(${turn})`,
      ),
    )
    .join("") +
  plate(k, "bowl", BOWL, BASALT, { span: [-13, -18, 12, 2], rim: 1.2 }) +
  livingLight(opening(k, "coals", BASALT, HOLES, [0, -11, 11]), BASALT.rune) +
  plate(k, "rim", RIM, BASALT, { span: [-16, -25, 16, -18], rim: 1.1 }) +
  plate(k, "neck", "M-5 2H5L4 12H-4Z", BASALT, {
    span: [-5, 2, 5, 12],
    rim: 0.9,
  });
/** The haft, burnt to charcoal: cracked across, a glow left in one crack. */
const haft = (k: Kit, top: number) =>
  line(`M0 20V${top}`, INK, 8) +
  line(`M0 19V${top}`, "#4a3a34", 4.8) +
  line(`M-1.2 18V${top}`, "#a08a7e", 1.2, 0.8) +
  line("M-3 -10L3 -13M-3 -4L3 -7M-3 2L3 -1M-3 8L3 5", INK, 1.5) +
  plate(k, "butt", "M-4.4 18H4.4L3 26H-3Z", BASALT, {
    span: [-4, 18, 4, 26],
    rim: 0.8,
  });
const HELD = {
  down: { at: [86, 149], lean: -60, haft: 36, size: 1 },
  up: { at: [114, 149], lean: 60, haft: 36, size: 1 },
  // Held low before it: the flame stays off its nose.
  left: { at: [69, 149], lean: -94, haft: 26, size: 0.9 },
} as const;
/** How much of the lean the bowl keeps: coals must not fall out. */
const UPRIGHT = 0.45;
const SIZE = [0.74, 0.82, 0.9] as const;
export const torch = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, haft: long, size } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k, -long) +
            group(
              head(k, stage),
              `translate(0 ${-long}) rotate(${-lean * (1 - UPRIGHT)}) scale(${SIZE[stage - 1]! * size}) translate(0 -8)`,
            ),
          grip,
        ),
      ),
  };
};
