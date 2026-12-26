import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Accessory, SkinArt } from "./skin-art";
import { tailoredFor } from "./tailored/preview";

/**
 * Side on, a hat covered the ear nearer to the player on the champions whose
 * two ears stand behind the head (Redesign.earsBehind). What each hat does:
 * - "front": the ear comes out in front of it. So it goes for a hat smaller
 *   than the ear, or one that sits between the ears, and for a helmet;
 * - "crown": a full crown the ears grow out of at the top. It stays whole, and
 *   the ear behind it.
 * Not named here is what an ear must not cover: a halo, a flower, an antenna,
 * a band low on the brow.
 */
type EarAndHat = Partial<Record<CharacterId, "front" | "crown">>;
const EAR_AND_HAT: Partial<Record<Accessory, EarAndHat>> = {
  "modern-pirates": {
    astrabun: "front",
    pyranda: "front",
    voltkit: "crown",
    glacelle: "crown",
  },
  "modern-stars": {
    astrabun: "front",
    auralynx: "front",
    glacelle: "front",
    coilemur: "front",
    pyranda: "front",
  },
  "modern-racing": {
    astrabun: "front",
    voltkit: "front",
    auralynx: "front",
    glacelle: "front",
    coilemur: "front",
    pyranda: "front",
  },
  "modern-mex": {
    voltkit: "front",
    glacelle: "front",
    coilemur: "front",
    pyranda: "front",
    auralynx: "crown",
  },
  "modern-rain": {
    voltkit: "front",
    coilemur: "front",
    pyranda: "front",
    auralynx: "crown",
    glacelle: "crown",
  },
  "modern-han": { voltkit: "front" },
  "modern-hua": { voltkit: "front", coilemur: "front", pyranda: "front" },
  "modern-vietlegend": { coilemur: "front", pyranda: "front" },
  "modern-sun": { coilemur: "front", pyranda: "front" },
  "modern-wa": { coilemur: "front", pyranda: "front" },
  "modern-campus": { pyranda: "front" },
  "modern-idol": { pyranda: "front" },
  "modern-kit": { pyranda: "front" },
  "acorn-cap": { pyranda: "front" },
  "paper-hat": { pyranda: "front" },
};

/** Whether that ear comes out in front of what this skin wears on the head: a
 * tailored costume says so itself (TailoredCostume.earThrough). */
export const nearEarInFront = (
  id: CharacterId,
  art: SkinArt | null | undefined,
  skin?: string,
) =>
  tailoredFor(skin)?.earThrough ??
  (!!redesignOf(id)?.earsBehind &&
    !!art?.accessories?.some((worn) => EAR_AND_HAT[worn]?.[id] === "front"));
