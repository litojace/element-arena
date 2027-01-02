import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { seal } from "./badge-bodies";
import type { IconBox } from "./pen";
import {
  BURNING_FEATHER,
  LEAPING_FISH,
  LONE_PEAK,
  MOON_AND_STAR,
  STORM_TOWER,
  WINGED_CROWN,
} from "./design-icons";

/**
 * Titles with a design of their own: data only, one row each, by English
 * name. Every other title has its tier's letters and icon. Its tier still
 * shows in the letters' font (themes/poster/titles.css).
 */
export interface TitleDesign {
  /** The letters, top to bottom: one hue, light to deep (owner, 2 Jan: no
   *  mix of colors). */
  paint: readonly [light: string, middle: string, deep: string];
  /** What stands at both ends, in a 40 x 40 box. */
  icon: string;
  /** Where the drawing starts and how wide it is, its edge included. */
  box: IconBox;
}

/** The Founder pack's heart, white in its blue wax. */
const HEART =
  "M20 27.500C14.500 23.500 12 21 12 17.700c0-4.500 6-5.500 8-1.700 2-3.800 8-2.800 8 1.700 0 3.300-2.500 5.800-8 9.800Z";

const DESIGNS: Readonly<Record<string, TitleDesign>> = {
  [FOUNDER_PACK.title]: {
    paint: ["#f4f6ff", "#bcc6ff", "#8c9bff"],
    icon: seal({ wax: "#5b74f0", light: "#cdd8ff", field: "#3b4fc0" }, HEART),
    box: [0.5, 39],
  },
  "Stormbreaker of the Spire": {
    paint: ["#f2ffff", "#9becff", "#45c4f2"],
    icon: STORM_TOWER,
    box: [3.5, 33],
  },
  "Legendary Grandmaster": {
    paint: ["#fff4fb", "#ffb9e7", "#f27fce"],
    icon: WINGED_CROWN,
    box: [3, 34],
  },
  Cinderplume: {
    paint: ["#fff4d9", "#ffbf66", "#ff8a3d"],
    icon: BURNING_FEATHER,
    box: [2, 37.5],
  },
  "Master Angler": {
    paint: ["#f0fff9", "#93f0d7", "#3fd0b1"],
    icon: LEAPING_FISH,
    box: [-1, 41],
  },
  "Moonlit Wanderer": {
    paint: ["#ffffff", "#d3e1ff", "#9dbaf5"],
    icon: MOON_AND_STAR,
    box: [-3.5, 39],
  },
  "Lone Mountain": {
    paint: ["#fffaf0", "#efd3a6", "#d2a266"],
    icon: LONE_PEAK,
    box: [-1, 42],
  },
};
export const titleDesign = (name: string): TitleDesign | undefined =>
  Object.hasOwn(DESIGNS, name) ? DESIGNS[name] : undefined;
/** Whether a title has a design of its own, not its tier's alone. */
export const hasOwnTitleDesign = (name: string) => !!titleDesign(name);
