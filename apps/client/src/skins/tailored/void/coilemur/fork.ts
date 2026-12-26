import { group, line, mirrored } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate, rivets } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { arcing, GUNMETAL, INK, insulator } from "./iron";

/**
 * Last Volt, its fork: two steel horns apart on one haft, and between them the
 * lightning, climbing from the bottom to the top as on a spark gap.
 */
const HORN =
  "M3 -2Q12 -6 13 -18Q13.6 -31 20 -43L23 -41Q20.6 -29 19.6 -17Q18 1 5 6Z";
/** Where the lightning jumps, the widest last: one more at each stage. */
const LEAPS = [
  "M-11 -15L-4 -12L1 -18L11 -14",
  "M-13.4 -26L-6 -23L0 -29.6L5 -24.6L13 -27",
  "M-17.6 -38L-9 -34L-3 -41L4 -35.4L10 -40L17.6 -36.6",
] as const;
const head = (k: Kit, stage: number) =>
  livingLight(
    arcing(LEAPS.slice(0, stage).join(""), 2 + stage * 0.2),
    GUNMETAL.rune,
  ) +
  plate(k, "hr", HORN, GUNMETAL, { span: [6, -34, 22, -8], rim: 1.2 }) +
  turnedOver(
    plate(k, "hl", HORN, GUNMETAL, { span: [22, -34, 6, -8], rim: 1.2 }),
  ) +
  plate(k, "yoke", "M-8 -5H8L6 9H-6Z", GUNMETAL, {
    span: [-7, -5, 7, 8],
    rim: 1.1,
  }) +
  rivets(GUNMETAL, [[0, 1.6]], 1.7);
/** Turned over about its own haft. */
const turnedOver = (art: string) => group(mirrored(art), "translate(-200 0)");
const haft = (k: Kit, top: number) =>
  line(`M0 14V${top}`, INK, 7.6) +
  line(`M0 13V${top}`, "#2e4354", 4.4) +
  line(`M-1 12V${top}`, "#8fb8cc", 1.2, 0.8) +
  line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", INK, 1.5) +
  insulator(k, "grip", `translate(0 ${top + 14}) scale(.8 .7)`, 1) +
  plate(k, "butt", "M-4 12H4L0 20Z", GUNMETAL, {
    span: [-4, 12, 4, 20],
    rim: 0.8,
  });
const HELD = {
  down: { at: [64, 155], lean: -34, haft: 40, size: 1 },
  up: { at: [136, 155], lean: 34, haft: 40, size: 1 },
  left: { at: [71, 156], lean: -82, haft: 30, size: 0.93 },
} as const;
const SIZE = [0.8, 0.9, 1] as const;
export const fork = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, haft: long, size: far } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`,
    size = SIZE[stage - 1]! * far;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k, -long) +
            group(head(k, stage), `translate(0 ${-long}) scale(${size})`),
          grip,
        ),
      ),
  };
};
