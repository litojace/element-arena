/**
 * The things a trail scene is made of, as data: each kind's footprint at
 * size 1 (its width and height in painting units, standing on its foot at
 * the picture's foot), whether it is a landmark that must stay in view, and
 * whether it may stand behind a stop (the Keeper's building). Pure: the
 * placement and its test read these. Each place keeps its own kinds
 * (vale/shapes.ts) and draws them at the same size (vale/draw.ts).
 */
import { GARDENS_SHAPES, type GardensKind } from "./gardens/shapes";
import { HEIGHTS_SHAPES, type HeightsKind } from "./heights/shapes";
import { PROMENADE_SHAPES, type PromenadeKind } from "./promenade/shapes";
import { COILWORKS_SHAPES, type CoilworksKind } from "./coilworks/shapes";
import { PEAKS_SHAPES, type PeaksKind } from "./peaks/shapes";
import { ROOTS_SHAPES, type RootsKind } from "./roots/shapes";
import { SHALLOWS_SHAPES, type ShallowsKind } from "./shallows/shapes";
import { VALE_SHAPES, type ValeKind } from "./vale/shapes";

export type PropKind =
  | ValeKind
  | ShallowsKind
  | GardensKind
  | HeightsKind
  | PromenadeKind
  | PeaksKind
  | CoilworksKind
  | RootsKind;

export interface PropShape {
  /** Width and height at size 1, in painting units. */
  w: number;
  h: number;
  /** A landmark: no unrelated prop may hide more than 15% of it. */
  landmark?: boolean;
  /** May stand behind a stop, farther off (the Keeper's lair). */
  backdrop?: boolean;
  /**
   * Stands between two stops, on both scenes' ground: it may cross out of
   * its own scene's span, never into anything of the neighbour's.
   */
  between?: boolean;
  /** Lies in the ground (a pool): it casts no shadow. */
  flat?: boolean;
  /** How much of its width meets the ground (a house's walls under its
   *  eaves, a tree's trunk), 0..1; nearly all of it by default. */
  foot?: number;
  /** How far east of its middle that is at size 1 (a lamp's post, to one
   *  side of its arm); west once it is turned round. */
  footAt?: number;
  /** A run of wall: its shadow is a strip along its foot. */
  long?: boolean;
  /** Its painter lays its own shade: it takes no contact shadow here. */
  shaded?: boolean;
  /**
   * How deep its footprint is on the ground at size 1 (half its depth,
   * seen from the camera), for a building whose foot is its front edge:
   * its contact shadow lies round the whole footprint.
   */
  footDepth?: number;
}

/** Every place's kinds. A name belongs to one place only: they are merged. */
export const PLACE_SHAPES = [
  VALE_SHAPES,
  SHALLOWS_SHAPES,
  GARDENS_SHAPES,
  HEIGHTS_SHAPES,
  PROMENADE_SHAPES,
  PEAKS_SHAPES,
  COILWORKS_SHAPES,
  ROOTS_SHAPES,
] as const;

export const PROP_SHAPES: Readonly<Record<PropKind, PropShape>> = Object.assign(
  {},
  ...PLACE_SHAPES,
);
