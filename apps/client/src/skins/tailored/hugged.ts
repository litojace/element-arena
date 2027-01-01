import { huggedPiece } from "../../art/hugged-piece";
import { onPalm } from "../../champion-redesign/plush/raised-arm";
import type { Kit, Piece, TailoredLayers, TailorView } from "./types";

/**
 * What a costume gives a champion to hug before its body, in the paw that has
 * it (champion-redesign/hugged.ts says which): under both paws at rest, up on
 * the open palm as that arm goes up. From behind the body hides it. Goes on the
 * sleeves with `holding`. It has an up: in motion it stays upright on that paw
 * (animation/hugged-thing.ts), whatever the arm does.
 */
export function hugged(
  { dir, arms }: TailorView,
  drawn: Record<"down" | "left", Piece>,
  /** How far up a thing larger than the paw lies on the palm (`onPalm`). */
  lift = 0,
): TailoredLayers {
  if (dir === "up") return {};
  const thing = (k: Kit) => huggedPiece(drawn[dir](k), lift);
  if (arms === "rest")
    return { [dir === "down" ? "armL" : "armR"]: { under: thing } };
  const up = (k: Kit) => onPalm(dir, thing(k), lift);
  // The palm faces us from the front; the near paw shows its back.
  return dir === "down" ? { armL: { over: up } } : { armR: { under: up } };
}
