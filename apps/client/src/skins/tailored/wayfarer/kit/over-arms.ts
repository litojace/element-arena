import type { RedesignView } from "../../../../champion-redesign/registry";
import type { Piece, TailoredLayers } from "../../types";

/**
 * Where a cape goes on a champion whose arms are drawn over its body: over
 * those arms and under the head, from the front and in profile. From behind
 * the body already lies over them. A costume that uses it says `onShoulders`.
 */
export const overArms = (
  dir: RedesignView,
  worn: Piece,
  under: Piece = () => "",
): TailoredLayers =>
  dir === "up"
    ? { body: { over: (k) => under(k) + worn(k) } }
    : { body: { over: under }, shoulder: { over: worn } };
