import type {
  PetColors,
  PetLegendPiece,
  PetMythicForm,
  PetSpecies,
} from "../../../../packages/shared/src/pets";
import type { BodyLayers, BodyPaint, BodyView } from "../pets/pet-bodies";
import type { FormPieces } from "../pets/mythic/kit";
import type { LeafRow } from "../pets/first-note";
import type { ClimberFit } from "../pets/tiny-climber";
import type { EyeAt } from "./lids";
import type { KeptJoints, KeptPart } from "./moves/kept";
import type { PetMotion } from "./moves/motion";
import { designInUse } from "./in-use";
import type { Looks } from "./looks/look";
import type { WornPieces } from "./worn/worn";

/**
 * What a pet's 2.0 design is, and which one is drawn: the one in-use.ts
 * names, unless a page asks for another with `usePetDesign` (the review
 * sheets, scripts/pets/redesign/, and the visual harness).
 *
 * A design draws the same named parts as version 1 (pets/pet-bodies.ts), in
 * the same 100-unit box, so the rig's moves play and what a skin wears finds
 * its place through `shape`.
 */
export interface PetAnchor {
  x: number;
  y: number;
  w: number;
  /** Turned (degrees): a neck that runs forward, not up. */
  r?: number;
  /** Where a strap round the head ends (left, right), if not even about `x`. */
  span?: [number, number];
}
export interface PetShape {
  head: PetAnchor;
  neck: PetAnchor;
  back: PetAnchor;
  eyes: PetAnchor;
  crown?: PetAnchor;
}
type Pivot = [number, number];
/** A Legendary's or a Mythical's own pieces, as this body wears them. */
export type Refit = (
  p: BodyPaint,
  view: BodyView,
  own: FormPieces,
) => FormPieces;
export type Refits = Partial<Record<PetLegendPiece | PetMythicForm, Refit>>;

/** A Shellkin's shell of another make: paints, and what is on the dome and the rim. */
export interface ShellMake {
  /** The dome's own paint, and what lies on it, cut to its outline. */
  dome?: string;
  on?: string;
  /** Its plates left out. */
  smooth?: boolean;
  rim?: string;
  onRim?: string;
}

/** Its eyes in each view that shows its face. */
export type SeenEyes = Record<"front" | "front3q" | "side", readonly EyeAt[]>;

export interface PetDesign {
  eyes: SeenEyes;
  /** What it keeps for its moves besides its closed eyes; `behind`: what its look asks of the body seen from behind. */
  kept?: (
    p: BodyPaint,
    view: BodyView,
    worn: Partial<PetWorn>,
    behind: Partial<PetWorn>,
  ) => KeptPart[];
  keptJoints?: KeptJoints;
  /** Skins designed whole for this body, by id. */
  looks?: Looks;
  /** The line round every part. */
  line: (c: PetColors) => string;
  /** The gradients its parts paint with, on top of version 1's. */
  defs: (c: PetColors, id: (name: string) => string) => string;
  draw: (p: BodyPaint, view: BodyView, worn: PetWorn) => BodyLayers;
  /** What it wears, drawn for this body. */
  worn?: WornPieces;
  /** What a Legendary or a Mythical grows of its own, refitted. */
  refits?: Refits;
  /** Anchors that moved. */
  shape?: Partial<Record<BodyView, Partial<PetShape>>>;
  /** Joints that moved (art units, before PET_STAND_DROP). */
  pivots?: Partial<Record<BodyView, Partial<Record<string, Pivot>>>>;
  /** How this body moves, in place of the rig's own fidgets and tricks. */
  motion?: PetMotion;
  /** A Shellkin's shadow, where its shell is another size. */
  shadow?: Record<BodyView, { cx: number; rx: number }>;
  /** Nebula Shell's ring round its shell, where this body asks for another (mythic/nebula-rings.ts). */
  ring?: Partial<
    Record<BodyView, { cx: number; cy: number; rx: number; ry: number }>
  >;
  /** First Note's coat of leaves, cut to this body. */
  leafCoat?: Record<BodyView, readonly LeafRow[]>;
  /** Tiny Climber's kit, where it hangs elsewhere on this body. */
  climber?: ClimberFit;
  /** Where Mossy's moss grows, the biggest clump (with its sprout) first. */
  moss?: Record<BodyView, readonly MossClump[]>;
}
/** A clump of moss on Mossy: its middle and its radius. */
export type MossClump = readonly [x: number, y: number, r: number];
/** What the skin's hat asks of the body under it. */
export interface PetWorn {
  /** A hat over the crown: a sprout makes room, a hairline is hidden. */
  hat: boolean;
  /** Painted on its coat under its face: a pattern (Shellkin: on its shell's plates). */
  marks?: string;
  /** Sproutling: in place of the root curled behind it. */
  tail?: string;
  /** Quillpup: in place of its quiff, and of all its quills. */
  quiff?: string;
  quills?: string;
  /** Quillpup, asked from behind: its coat curled up, if not those quills. */
  ball?: string;
  /** Shellkin: what its shell is made of, in place of its plates and its rim. */
  shell?: ShellMake;
}

const asked = new Map<PetSpecies, PetDesign | null>();
/** Draw a species in this design from now on (null: version 1's). */
export function usePetDesign(species: PetSpecies, design: PetDesign | null) {
  asked.set(species, design);
}
/** The design a species is drawn in; undefined draws version 1's. */
export const petDesign = (species: PetSpecies): PetDesign | undefined =>
  (asked.has(species) ? asked.get(species) : designInUse(species)) ?? undefined;
