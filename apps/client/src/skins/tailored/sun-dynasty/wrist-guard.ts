import type { RedesignView } from "../../../champion-redesign/registry";
import type { Fabric } from "../fabric";
import type { Kit, TailoredLayers, TailorView } from "../types";

/**
 * A guard bound round the wrist of the bare arm held out (arms.ts), where the
 * hand that holds something goes on from it.
 */
const ROUND: Record<RedesignView, string> = {
  down: "M54.6 140.6L66.4 145.4",
  left: "M56.6 140.8L68.6 145.6",
  up: "M145.4 140.6L133.6 145.4",
};
const guard = (dir: RedesignView, { light, base, deep }: Fabric, ink: string) =>
  `<g stroke-linecap="butt">${(
    [
      [ink, 9.6, 0],
      [base, 6, 0],
      [deep, 1.2, 1.9],
      [light, 1.1, -1.8],
    ] as const
  )
    .map(
      ([color, wide, down]) =>
        `<path d="${ROUND[dir]}" fill="none" stroke="${color}" stroke-width="${wide}" transform="translate(0 ${down})"/>`,
    )
    .join("")}</g>`;
/** The arms with a guard on the one held out. */
export const guarded = (
  { armsDir }: TailorView,
  arms: TailoredLayers,
  cloth: Fabric,
  ink: string,
): TailoredLayers => {
  const held = armsDir === "up" ? "armR" : "armL",
    arm = arms[held];
  return {
    ...arms,
    [held]: {
      ...arm,
      over: (k: Kit) => (arm?.over?.(k) ?? "") + guard(armsDir, cloth, ink),
    },
  };
};
