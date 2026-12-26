import { mixHex } from "../../../../champion-markings";
import { fire } from "../../../../champion-redesign/plush/materials";
import { flat, path } from "../../../../champion-redesign/kit";
import { fabric } from "../../fabric";
import { forgedIron } from "../../armor/steel";
import { lit } from "../../glow";
import type { Kit } from "../../types";

/** Hellforge's iron, its fire, the coat under the plate, leather and cloth. */
export const IRON = forgedIron("#ff5a2e", "#ffd08a");
export const INK = "#0c0608";
export const QUILT = fabric("cotton", "#5a2620", {
    light: "#a8553d",
    deep: "#1d0a09",
  }),
  LEATHER = fabric("cotton", "#6b3a26", { light: "#b57648", deep: "#2a120c" }),
  CAPE = fabric("cotton", "#7c1f1a", { light: "#d0532f", deep: "#2b0709" });
export const MOLTEN = "#ffb648";

/** A flame: its coat of fire and its white heart. */
export const smallFlame = (
  k: Kit,
  name: string,
  [coat, heart]: readonly [string, string],
  reach: readonly [root: number, tip: number],
) =>
  path(coat, fire(k, name, reach, MOLTEN, mixHex(IRON.rune, "#b3160f", 0.35))) +
  flat(heart, "#fff0b8", 0.95);
/** A living flame: its heart gives light (at most three such in a view). */
export const flame = (
  k: Kit,
  name: string,
  [coat, heart]: readonly [string, string],
  reach: readonly [root: number, tip: number],
) =>
  smallFlame(k, name, [coat, heart], reach) +
  lit(flat(heart, "#fff0b8", 0.95), IRON.rune);
