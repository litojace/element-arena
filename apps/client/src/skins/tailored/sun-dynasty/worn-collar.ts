import type { RedesignView } from "../../../champion-redesign/registry";
import type { Piece, TailoredLayers } from "../types";
import { broadCollar, type BroadCollar } from "./broad-collar";

/**
 * Which layer the collar lies on: with the garment from in front and behind,
 * where the arms come out from under it; over the near arm in profile (such a
 * costume says `onShoulders`). `overArms`: from the front too, over sleeves
 * that lie across the chest.
 */
export const collared = (
  dir: RedesignView,
  garment: Piece,
  collar: BroadCollar,
  overArms = false,
): TailoredLayers => {
  const worn: Piece = (k) => broadCollar(k, dir, collar);
  return dir === "left" || (overArms && dir === "down")
    ? { body: { over: garment }, shoulder: { over: worn } }
    : { body: { over: (k) => garment(k) + worn(k) } };
};
