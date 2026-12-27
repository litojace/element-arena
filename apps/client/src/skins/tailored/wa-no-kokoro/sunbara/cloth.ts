import { fabric } from "../../fabric";

/** Sunbara's outline in this skin. */
export const INK = "#12312c";
/** The bathing robe an inn lends its guests: thin white cotton. */
export const WHITE = fabric("cotton", "#f3f4f0", {
    light: "#ffffff",
    deep: "#8fa6b8",
  }),
  /** The soft narrow sash. */
  VERMILION = fabric("cotton", "#e2562f", {
    light: "#ffb184",
    deep: "#8a2417",
  }),
  /** Towelling. */
  TOWEL = fabric("cotton", "#fbf7ec", { light: "#ffffff", deep: "#a9b6bd" });
export const BLUE = "#3f79c4";
export const SHADE = [114, 134] as const;
