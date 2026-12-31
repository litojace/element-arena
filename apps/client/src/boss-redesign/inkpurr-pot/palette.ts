// His materials for what is painted the way today's Inkpurr is (the drops, the
// boiling ink, the pool): the same ink as his solids (wet-ink.ts).
import { MOLTEN, NIGHT, type Materials } from "../inkpurr/palette";

export const LINE = "#0a0419";
export const WET: Materials = {
  ...NIGHT,
  ink: ["#0f0728", "#1a0d42", "#2a1668", "#3a1f8a", "#4c2da8", "#6846cc"],
  flow: "#4a2ba4",
  deepGlow: "#6a2a4a",
  bright: "#a48cf5",
  warm: "#8f7be0",
  cool: "#b9b4ff",
  gloss: "#f7f3ff",
  dark: "#080314",
  line: LINE,
};
export const WET_GOLD: Materials = { ...MOLTEN, within: WET };
