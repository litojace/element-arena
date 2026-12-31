import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Weapon } from "../../armor/gauntlet";
import { plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailorView } from "../../types";
import { ghostGlass } from "./ghost";
import { INK, IRON } from "./iron";

/**
 * The Night Watch, its halberd: an axe to one side, a spike on top, and on a
 * hook under the axe the lantern it walks its rounds by. The haft leans; the
 * lantern hangs straight down whatever the haft does.
 */
const AXE = "M-2 -17Q-12 -19 -20 -28Q-28 -14 -24 3Q-20 8 -14 9Q-13 1 -2 -2Z";
const lantern = (k: Kit) =>
  line("M0 -1V5", INK, 3.4) +
  line("M0 -1V5", IRON.light, 1.4) +
  livingLight(
    ghostGlass(k, "lamp", "M-6.4 11H6.4L5 25H-5Z", [0, 18, 10]),
    IRON.rune,
  ) +
  line("M0 11V25", INK, 1.6) +
  plate(k, "lcap", "M-9.6 11.6Q-6 4 0 4Q6 4 9.6 11.6Z", IRON, {
    span: [-8, 4, 8, 11],
    rim: 1,
  }) +
  plate(k, "lbase", "M-7.4 24H7.4L6 29H-6Z", IRON, {
    span: [-7, 24, 7, 29],
    rim: 1,
  });
const head = (k: Kit, lean: number, stage: number) =>
  // The hook, and the lantern on it.
  line("M0 6Q-14 8 -18 15", INK, 6) +
  line("M0 6Q-14 8 -18 15", IRON.light, 2.6) +
  group(lantern(k), `translate(-18 15) rotate(${-lean}) scale(1.06)`) +
  plate(k, "spike", "M-4.6 -14L0 -42L4.6 -14Z", IRON, {
    span: [-4, -36, 4, -14],
    rim: 1.2,
  }) +
  plate(k, "axe", AXE, IRON, { span: [-26, -22, -2, 4], rim: 1.5 }) +
  line("M-20 -28Q-28 -14 -24 3Q-20 8 -14 9", IRON.hot, 1.7, 0.95) +
  rune(IRON, "M-17 -16Q-20 -9 -18 -1", 1.3) +
  (stage < 3
    ? ""
    : plate(k, "beak", "M2 -15L19 -19L10 -9L17 -3L2 -3Z", IRON, {
        span: [2, -16, 18, -4],
        rim: 1.1,
      })) +
  plate(k, "socket", "M-5.4 -18H5.4L4.6 9H-4.6Z", IRON, {
    span: [-5, -16, 5, 8],
    rim: 1.1,
  }) +
  rivets(
    IRON,
    [
      [0, -12],
      [0, 3],
    ],
    1.5,
  );
const haft = (k: Kit, top: number) =>
  line(`M0 20V${top}`, INK, 7.4) +
  line(`M0 19V${top}`, "#3d4a78", 4.2) +
  line(`M-1 18V${top}`, "#9db4ec", 1.2, 0.8) +
  line("M-3 -9L3 -12M-3 -4L3 -7M-3 1L3 -2M-3 6L3 3", INK, 1.5) +
  plate(k, "butt", "M-3.8 18H3.8L0 27Z", IRON, {
    span: [-4, 18, 4, 27],
    rim: 0.8,
  });
const HELD = {
  down: { at: [64, 156], lean: -37, haft: 47 },
  up: { at: [136, 156], lean: 37, haft: 47 },
  left: { at: [71, 157], lean: -58, haft: 38 },
} as const;
const SIZE = [0.92, 1.02, 1.1] as const;
export const halberd = ({ dir, stage }: TailorView): Weapon => {
  const { at, lean, haft: long } = HELD[dir],
    grip = `translate(${at.join(" ")}) rotate(${lean})`,
    // Its axe is turned away from the face from every side.
    out = dir === "up" ? -1 : 1;
  return {
    grip,
    held: (k) =>
      heldUp(
        group(
          haft(k, -long) +
            group(
              head(k, lean * out, stage),
              `translate(0 ${-long}) scale(${out * SIZE[stage - 1]} ${SIZE[stage - 1]}) translate(0 -8)`,
            ),
          grip,
        ),
      ),
  };
};
