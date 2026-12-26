import { group, line } from "../../../../champion-redesign/kit";
import { opening, plate } from "../../armor/steel";
import { livingLight } from "../../glow";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { wraithCrook } from "../../wraith";
import { INK, STEEL, thorn } from "./crimson";

/**
 * Its lantern is its scepter now: a staff of black briar, and from the crook
 * of it a cage that holds one drop of light, the size of a heart.
 */
const cage = (k: Kit) =>
  livingLight(
    opening(k, "blood", STEEL, "M0 7Q13 23 0 36Q-13 23 0 7Z", [0, 24, 16]),
    STEEL.rune,
  ) +
  line("M-9 10Q-15 24 -7 37M9 10Q15 24 7 37M0 8V38", INK, 4.6) +
  line("M-9 10Q-15 24 -7 37M9 10Q15 24 7 37", STEEL.light, 2) +
  plate(k, "roof", "M-12 12Q-4 8 0 -3Q4 8 12 12Q0 16 -12 12Z", STEEL, {
    span: [-10, 0, 10, 14],
    rim: 1.1,
  }) +
  plate(k, "floor", "M-10 35H10L6 41L0 50L-6 41Z", STEEL, {
    span: [-8, 35, 8, 46],
    rim: 1.1,
  });
const SIZE = [0.84, 0.94, 1.04] as const;
export const crook = (k: Kit, { dir, stage }: TailorView) => {
  const d = wraithCrook(dir);
  return (
    [
      [156, 136, 60],
      [157, 118, -64],
      [163, 100, -20],
    ]
      .slice(0, stage)
      .map(([x, y, turn], i) => thorn(k, `ct${i}`, x!, y!, 12, turn!, 3.2))
      .join("") +
    line(d, INK, 9) +
    line(d, STEEL.base, 5.6) +
    line(d, STEEL.light, 2, 0.8) +
    group(cage(k), `translate(179 99) scale(${SIZE[stage - 1]})`)
  );
};
/** Beside its robe; at Stage III on its throne instead (throne.ts). */
export const lantern = (view: TailorView): TailoredLayer => ({
  keep: "",
  ...((view.stage < 3 || view.dir === "up") && {
    over: (k) => crook(k, view),
  }),
});
