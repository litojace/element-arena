import { group, mirrored } from "../../champion-redesign/kit";
import type { Piece, TailoredLayer, TailoredLayers, TailorView } from "./types";

/**
 * Glacelle has fins for arms. Each is drawn on the viewer's right; how it is
 * set from there in profile (champion-redesign/plush/glacelle.ts).
 */
const FIN = {
  near: "translate(-15 2)",
  far: "translate(-12 -9) rotate(-12 121 134)",
};
/** What both fins wear, `piece` drawn on the one on the viewer's right. */
export const onFins = (
  { dir }: TailorView,
  piece: Piece,
  /** Hides the champion's own under it. */
  own?: Pick<TailoredLayer, "keep">,
): TailoredLayers => {
  const set =
    (transform: string): Piece =>
    (k) =>
      group(piece(k), transform);
  return dir === "left"
    ? {
        armR: { ...own, over: set(FIN.near) },
        armL: { ...own, over: set(FIN.far) },
      }
    : {
        armR: { ...own, over: piece },
        armL: { ...own, over: (k) => mirrored(piece(k)) },
      };
};
