import type { Looks } from "../look";
import { festival } from "./festival";
import { honeybee } from "./honeybee";
import { roseWaltz } from "./rose";
import { sakura } from "./sakura";

/** Sproutling's looks designed for its 2.0 body, by skin id. */
export const SPROUTLING_LOOKS: Looks = {
  "pet-sproutling-sakura": sakura,
  "pet-sproutling-rose": roseWaltz,
  "pet-sproutling-honeybee": honeybee,
  "pet-sproutling-festival": festival,
};
