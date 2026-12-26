import { group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import { nicks, opening, plate, rivets, rune } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, Piece, TailorView } from "../../types";
import { INK, merlons, shard, STEEL, type Shard } from "./stone";

/**
 * The Last Gate: a tower shield as tall as its bearer, battlements along its
 * top and a stone of living glass for its boss; glass grows round it.
 */
const FACE = `${merlons([-24, -36], 48, 4, 8)}L25 16Q20 34 0 44Q-20 34 -25 16Z`;
const PANEL = "M-16 -27H16L17 14Q13 26 0 33Q-13 26 -17 14Z";
const GROWTH: readonly Shard[] = [
  { x: 23, y: -8, tall: 20, half: 5, turn: 62 },
  { x: -23, y: -8, tall: 20, half: 5, turn: -62 },
  { x: 21, y: 16, tall: 21, half: 5, turn: 104 },
  { x: -21, y: 16, tall: 21, half: 5, turn: -104 },
];
const boss = (k: Kit) =>
  plate(k, "boss", "M0 -17L12 -7V9L0 19L-12 9V-7Z", STEEL, {
    span: [-10, -14, 10, 15],
    rim: 1.5,
  }) +
  livingLight(
    opening(k, "eye", STEEL, "M0 -11L7 -4.6V6L0 13L-7 6V-4.6Z", [0, 0, 13]) +
      line("M-7 -4.6L0 -1L7 -4.6M-7 6L0 2.4L7 6", "#ffffff", 1.2, 0.8),
    STEEL.rune,
  );
const front = (k: Kit) =>
  plate(k, "face", FACE, STEEL, {
    span: [-22, -40, 24, 36],
    rim: 2.8,
    inner: nicks(STEEL, "M12 -31l6 3M-19 8l4 5M14 24l4 -5"),
  }) +
  plate(k, "panel", PANEL, STEEL, {
    span: [-14, -26, 16, 28],
    rim: 1.2,
  }) +
  rune(STEEL, "M-7 -21L0 -24L7 -21M0 21V29M-10 14L-6 20M10 14L6 20", 1.4) +
  rivets(
    STEEL,
    [
      [-20.4, -28],
      [20.4, -28],
      [-20.8, 12],
      [20.8, 12],
      [-10, 32],
      [10, 32],
    ],
    1.8,
  ) +
  boss(k);
/** From behind: its bare back, two straps, and the paw through one. */
const inside = (k: Kit) =>
  plate(k, "face", FACE, STEEL, {
    span: [-22, -40, 24, 36],
    rim: 2,
    inner: line("M0 -38V42", STEEL.deep, 3),
  }) +
  line("M-20 -14H20M-20 12H20", INK, 7.6) +
  line("M-20 -14H20M-20 12H20", "#4c5a3f", 4.6) +
  rivets(
    STEEL,
    [
      [-19, -14],
      [19, -14],
      [-19, 12],
      [19, 12],
    ],
    1.8,
  );
const HELD = {
  down: { at: "translate(50 140) rotate(5)", size: [0.8, 0.88, 0.96], wide: 1 },
  up: { at: "translate(150 140) rotate(-5)", size: [0.8, 0.88, 0.96], wide: 1 },
  left: {
    at: "translate(59 142) rotate(4)",
    size: [0.8, 0.88, 0.96],
    wide: 0.62,
  },
} as const;
export const lastGate =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const { at, size, wide } = HELD[dir],
      scale = size[stage - 1]!;
    return heldUp(
      group(
        GROWTH.slice(0, (stage - 1) * 2)
          .map((one, i) => shard(k, `sg${i}`, one))
          .join("") + (dir === "up" ? inside(k) : front(k)),
        `${at} scale(${(scale * wide).toFixed(3)} ${scale})`,
      ),
    );
  };
