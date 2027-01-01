/**
 * Duskveil's lantern set down in Teahouse Row (chapter 3): the lantern alone;
 * what it lights is modeled (scripts/comic-blender/teahouse_row).
 */
import { ROW_LAMP } from "../gardens-lights";
import { type Ctx } from "./brush";
import { duskveilLantern, OWN_FLAME } from "./duskveil-lantern";
import { GARDEN } from "./gardens-palette";

/**
 * Duskveil's lantern set down on the cobbles (panel 4), the only light in
 * the street: the lantern is a picture over its light, as in the Yard.
 */
const SET_DOWN = { x: ROW_LAMP.lantern.x + 60, y: 742, s: 3 };
export const setDownLantern = (c: Ctx) =>
  duskveilLantern(c, SET_DOWN, { ...OWN_FLAME, throws: GARDEN.amber, air: 1 });
