import type { BodyLayer, BodyView } from "../../pets/pet-bodies";

/**
 * The parts a 2.0 pet keeps for its moves: closed eyes, the opening a
 * Shellkin draws into, the quills a Quillpup draws over its face. They are
 * painted with the rest, but a pet at rest doesn't show them (and a still
 * picture doesn't have them): the move that needs one shows it (`Joint.shown`,
 * pets/pet-rig.ts).
 */
export const KEPT_LAYERS = [
  /** Its eyes shut in a smile, and shut softly (a blink, a stretch). */
  "eyesJoy",
  "eyesShut",
  /** Shellkin: the opening under its rim, the dark its head goes into, and its eyes in the dark. */
  "hollow",
  "shade",
  "peep",
  /** Quillpup curled up: the quills round its belly, and those of its crown drawn down over its face. */
  "coatLow",
  "coatTop",
] as const;
export type KeptLayer = (typeof KEPT_LAYERS)[number];
export const isKept = (layer: string): layer is KeptLayer =>
  (KEPT_LAYERS as readonly string[]).includes(layer);

export interface KeptPart {
  layer: KeptLayer;
  svg: string;
  /** Its place in the drawing order: just over this part. */
  over: BodyLayer | "accFront" | KeptLayer;
}
/** Where a kept part turns and grows from, and what carries it. */
export interface KeptJoint {
  pivot: [number, number];
  parent: "body" | "head";
}
export type KeptJoints = Partial<
  Record<BodyView, Partial<Record<KeptLayer, KeptJoint>>>
>;

/** A pet's parts with those it keeps for its moves put among them. */
export function withKept<Name extends string>(
  layers: readonly [Name, string][],
  kept: readonly KeptPart[],
): [Name | KeptLayer, string][] {
  const all: [Name | KeptLayer, string][] = [...layers];
  for (const { layer, svg, over } of kept) {
    const at = all.map(([name]): string => name).lastIndexOf(over);
    if (at < 0)
      throw new Error(`kept part "${layer}" goes over "${over}", not here`);
    all.splice(at + 1, 0, [layer, svg]);
  }
  return all;
}
