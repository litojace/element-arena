/**
 * What the gems of an Orb Rush stage are in its story. The rule stays the
 * same everywhere; only the picture is the stage's own.
 */
export type GemLook = "gem" | "pearl";

const LOOKS: Readonly<Record<string, GemLook>> = {
  // Coral's pearls, off the drying sand before the tide has them.
  "c2-t2": "pearl",
};

export const stageGems = (stageId: string | undefined): GemLook =>
  (stageId && LOOKS[stageId]) || "gem";
