import type { CreaturePart } from "../../creature-design";
import { tailoredFor } from "./preview";

/**
 * The parts a skin takes off its champion. An older drawing puts its hat in
 * the crest's own place; a tailored one that keeps the crest
 * (TailoredCostume.ownCrest) is worn round it.
 */
export const takenOffBy = (
  skin: string | undefined,
  parts: readonly CreaturePart[] = [],
): readonly CreaturePart[] =>
  tailoredFor(skin)?.ownCrest
    ? parts.filter((part) => part !== "flame")
    : parts;
