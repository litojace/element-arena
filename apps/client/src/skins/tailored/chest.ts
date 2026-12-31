import { group } from "../../champion-redesign/kit";
import type {
  Kit,
  Piece,
  TailoredLayer,
  TailoredLayers,
  TailorView,
} from "./types";

interface Chest {
  garment: Piece;
  /** On its shoulders: a mantle, pauldrons. */
  shoulders: Piece;
  /** Closed round the neck. */
  neck: Piece;
  /** Hung on the back of one without wings: a cape, a wheel. */
  back?: Piece;
  /** Its layer. Not every rig draws a back piece (partsFor,
   * animation/assets.ts), and Tidefin's paw takes what is there to strike
   * (Redesign.backWeapon): on these it lies under what is on the wings'. */
  backOn?: "backpiece" | "wings";
  /** It has no wings of its own: from behind, nothing comes between what is
   * on its back and the collar, so they are one picture on the wings' layer. */
  wingless?: boolean;
  /** The front's drawing turned round from behind (pair.ts): one texture for
   * both, so the collar is not drawn on it. */
  backTurned?: boolean;
  /** Its arms lie over the torso (folded-arms.ts), so from the front what is on
   * its shoulders needs a layer over them (TailoredCostume.onShoulders). */
  armsOver?: boolean;
  /** Its wings are its arms (Halcyra): from behind the wings' layer is theirs,
   * so what is slung on the back lies over it, on one picture with the collar
   * and over that too. Its cloak goes on the garment. */
  ownWings?: boolean;
  /** What is on its back lies over the collar: strapped on (Wombolder's
   * boiler), grown there (Mossloth's garden), sweeping past (Astrabun's comet).
   * From behind, the collar and what is on its shoulders go on the garment, and
   * the front's drawing turned round serves both views, as with backTurned. */
  strapped?: boolean;
  /** How far under the kit's place its collar and what is on its shoulders sit
   * in profile, for a jaw that hangs low there. */
  lower?: number;
}
/**
 * What the torso wears, in as few pictures as the view allows: each is one
 * texture more that a fighter draws. The rigs have no layer for the shoulders
 * (all but Terradon's). From the front they lie on the garment with the
 * neckpiece, under the chin; from behind both lie on what is on the back; in
 * profile that is behind the body, and they are over the near arm.
 */
export const dressedChest = (
  { dir }: TailorView,
  {
    garment,
    shoulders,
    neck,
    back,
    backOn = "backpiece",
    wingless,
    backTurned,
    armsOver,
    ownWings,
    strapped,
    lower = 0,
  }: Chest,
): TailoredLayers => {
  const hung: TailoredLayers = !back
    ? {}
    : backOn === "wings"
      ? { wings: { under: back } }
      : { backpiece: { over: back } };
  const collared: Piece = (k) => {
    const art = shoulders(k) + neck(k);
    return dir === "left" && lower ? group(art, `translate(0 ${lower})`) : art;
  };
  if (dir === "down")
    return {
      ...(armsOver
        ? { body: { over: garment }, shoulder: { over: collared } }
        : { body: { over: (k: Kit) => garment(k) + collared(k) } }),
      ...hung,
    };
  if (dir === "up" && strapped)
    return {
      body: { over: (k: Kit) => garment(k) + collared(k) },
      ...hung,
    };
  if (dir === "up" && back && ownWings)
    return {
      body: { over: garment },
      scarf: { over: (k: Kit) => collared(k) + back(k) },
    };
  const alone = backOn === "backpiece" || wingless;
  if (dir === "up" && back && alone && !backTurned)
    return {
      body: { over: garment },
      [backOn]: { over: (k: Kit) => back(k) + collared(k) },
    };
  return {
    body: { over: garment },
    scarf: { over: collared },
    ...hung,
  };
};

/**
 * Wings and the cape between them. In profile the cape lies right over the
 * wing, so they are one picture; from the front and from behind the wings are
 * the same drawing turned round, one texture for both (mirrored-art.ts), and
 * the cape stays its own.
 */
export const cloakedWings = (
  { dir }: TailorView,
  wings: TailoredLayer,
  cape: Piece,
): TailoredLayers =>
  dir === "left"
    ? { wings: { ...wings, over: (k) => (wings.over?.(k) ?? "") + cape(k) } }
    : { wings, backpiece: { over: cape } };
