import { slungProp } from "../../../modern-designs";
import { arrowQuiver } from "../../props/arrow-quiver";
import type { Kit, TailoredCostume } from "../../types";
import { BLACK, CORD, INK } from "./cloth";
import { practiceClothes } from "./practice-clothes";
import { wings } from "./wings";

const quiver = (at: readonly [number, number], turn: number) => (k: Kit) =>
  slungProp(
    "quiver",
    arrowQuiver(k, { at, turn, long: 30, ink: INK, tube: BLACK, cord: CORD }),
  );
/**
 * Halcyra "Kyudoka": an archer of the Way of the Bow, in a white jacket and an
 * indigo hakama, the tall bow in its left wing and a quiver on its back.
 */
export const HALCYRA: TailoredCostume = {
  ownRight: true,
  dress: (view) => ({
    ...wings(view.dir),
    body: { over: practiceClothes(view) },
    ...(view.dir === "up" && { scarf: { over: quiver([125, 113], 52) } }),
    ...(view.dir === "left" && { wings: { over: quiver([128, 118], 16) } }),
  }),
};
