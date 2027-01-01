/**
 * What a villager has about it in a comic beyond its look: a cup in a
 * flipper, a bubble it floats in. Each is a painted picture
 * (scenery/painted/) that goes where the part it is on goes, as a part of
 * the pet itself does (pet-guest-rig.ts).
 */
import type { PetLayerName, PetView } from "../../../pets/pet-art";

export interface Carried {
  /** scenery/painted/<picture>.webp */
  picture: string;
  /** The part it is on; none: the whole figure (a bubble round it). */
  on?: PetLayerName;
  /**
   * How far that part is held up for it: moved by (x, y) in the art's units
   * and turned, in radians.
   */
  held?: { x: number; y: number; r: number };
  /** The paw that holds it closes over it: it is behind that part. */
  gripped?: true;
  /** Turned about its own middle, radians: level, on a part held at a slant. */
  turn?: number;
  /**
   * Its left, top and width in the art's 100 units, in each view it shows
   * in, over all the pet's parts (a view left out: it is hidden there).
   */
  at: Partial<Record<PetView, { x: number; y: number; w: number }>>;
}
