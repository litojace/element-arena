import type { CreaturePart } from "../../creature-design";
import type { SkinArt } from "../skin-art";
import { tailoredFor } from "./preview";
import type { TailoredCostume } from "./types";

// What a skin's drawing from before still does under its tailored costume.

/**
 * The parts a skin takes off its champion. An older drawing puts its hat in
 * the crest's own place; a tailored one that keeps the crest
 * (TailoredCostume.ownCrest) is worn round it, and one may take off more
 * (TailoredCostume.takesOff).
 */
export const takenOffBy = (
  skin: string | undefined,
  parts: readonly CreaturePart[] = [],
): readonly CreaturePart[] => {
  const costume = tailoredFor(skin),
    off = costume?.ownCrest ? parts.filter((part) => part !== "flame") : parts;
  return [...new Set([...off, ...(costume?.takesOff ?? [])])];
};

/**
 * What the older drawing puts on. A costume that is the whole look
 * (TailoredCostume.whole) leaves out the pattern and the stage pieces.
 */
export const olderLook = (
  art: SkinArt,
  costume: TailoredCostume | undefined,
): SkinArt =>
  costume?.whole
    ? { ...art, pattern: undefined, mythic: undefined, goldmend: undefined }
    : art;

/**
 * Whether a costume takes off what the champion wears on its wrists
 * (TailoredCostume.bareWrists), which would stick out under long sleeves.
 */
export const baresWrists = (skin: string | null | undefined) =>
  !!tailoredFor(skin)?.bareWrists;
