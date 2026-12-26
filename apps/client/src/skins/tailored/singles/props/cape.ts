import type { RedesignView } from "../../../../champion-redesign/registry";
import { drape, type Drape } from "../../drape";
import { sideOf, type Side } from "../../alma-mexicana/garment";
import type { TailoredLayers, Piece } from "../../types";

/** Round the shoulders and over both arms: what a shawl or a short cape hangs on. */
const CAPE: Record<Side, Drape> = {
  front: drape([
    [106, 80, 120, 4],
    [118, 65, 135, 6],
    [134, 55, 145, 8],
    [152, 51, 149, 9],
  ]),
  side: drape([
    [106, 82, 117, 4],
    [118, 73, 127, 6],
    [134, 66, 134, 8],
    [152, 63, 138, 9],
  ]),
};
export const capeOn = (dir: RedesignView) => CAPE[sideOf(dir)];
/**
 * The layers a cape goes on (the costume says `onShoulders`): over the arms
 * from the front and the side; from behind there is no such layer, and it lies
 * with the garment.
 */
export const caped = (
  dir: RedesignView,
  garment: Piece,
  cape: Piece,
): TailoredLayers =>
  dir === "up"
    ? { body: { over: (k) => garment(k) + cape(k) } }
    : { body: { over: garment }, shoulder: { over: cape } };
