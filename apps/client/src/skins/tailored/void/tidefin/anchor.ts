import { group, line } from "../../../../champion-redesign/kit";
import type { Weapon } from "../../armor/gauntlet";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import { heldUp } from "../../../free-paw";
import type { Kit, TailorView } from "../../types";
import { barnacles } from "./growth";
import { INK, IRON, KELP } from "./iron";

/**
 * The Drowned Anchor, torn off a ship and ground to a reaper's edge: one arm
 * is a scythe as long as the shank, the other still an anchor's fluke.
 */
const SCYTHE = "M3 -8Q-12 -9 -22 1Q-31 11 -31 27Q-22 14 -12 9Q-4 5.6 4 7Z",
  EDGE = "M-31 27Q-22 14 -12 9Q-4 5.6 4 7",
  ARM =
    "M-2 -7Q10 -8 18 -1Q22 3 23 9L29 8L23 20L12.6 13L18 11Q16 6 11 5Q4 4 -2 6Z";
const head = (k: Kit, stage: number) =>
  plate(k, "arm", ARM, IRON, { span: [0, -6, 26, 14], rim: 1.2 }) +
  plate(k, "scythe", SCYTHE, IRON, {
    span: [-26, -6, 0, 18],
    rim: 1.5,
    inner: nicks(IRON, "M-20 6l3 3M-24 11l3 2"),
  }) +
  line(EDGE, IRON.hot, 1.8, 0.95) +
  rune(IRON, "M-6 -2Q-15 -1 -21 7M-4 2Q-10 2 -14 4.6", 1.2) +
  (stage < 3
    ? ""
    : plate(k, "beak", "M-4 -6L-7 -24L0 -31L7 -24L5 -6Z", IRON, {
        span: [-6, -26, 6, -8],
        rim: 1.2,
      }) + rune(IRON, "M0 -26V-12", 1.4)) +
  plate(k, "crown", "M-7 -8.6H7.6L6.4 8H-6Z", IRON, {
    span: [-7, -8, 7, 8],
    rim: 1.2,
  }) +
  rivets(IRON, [[0.4, 0]], 2.4) +
  barnacles(k, "ab", [[12, 0, 0.72]]);
const shank = (top: number) =>
  line(`M0 20V${top}`, INK, 8) +
  line(`M0 20V${top}`, IRON.base, 4.8) +
  line(`M-1.2 19V${top}`, IRON.light, 1.3, 0.8) +
  line(
    "M-3.4 -9L3.4 -12M-3.4 -4L3.4 -7M-3.4 1L3.4 -2M-3.4 6L3.4 3",
    KELP.light,
    2,
  ) +
  // The ring a chain once ran through.
  line("M-6 25.4A6 6 0 1 1 6 25.4A6 6 0 1 1 -6 25.4Z", INK, 5.4) +
  line("M-6 25.4A6 6 0 1 1 6 25.4A6 6 0 1 1 -6 25.4Z", IRON.edge, 2.4);

const HELD = {
  down: { at: "translate(62 153) rotate(-40)", shank: 52 },
  up: { at: "translate(138 153) rotate(40)", shank: 52 },
  left: { at: "translate(70 153) rotate(-64)", shank: 46 },
} as const;
const SIZE = [0.84, 0.92, 1] as const;
export const anchor = ({ dir, stage }: TailorView): Weapon => {
  const { at, shank: long } = HELD[dir],
    size = SIZE[stage - 1],
    way = dir === "up" ? -1 : 1;
  return {
    grip: at,
    held: (k) =>
      heldUp(
        group(
          shank(-long) +
            group(
              head(k, stage),
              `translate(0 ${-long}) scale(${way * size} ${size})`,
            ),
          at,
        ),
      ),
  };
};
