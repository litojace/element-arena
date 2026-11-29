import type { CharacterId } from "@arena/shared";

/** One cheerful costume hue with a shaded panel, not a competing third hue. */
export const CARNIVAL_TEXTILES = {
  voltkit: ["#d85b98", "#963969"],
  cindrake: ["#d95970", "#953d51"],
  tidefin: ["#c3679b", "#88436e"],
  auralynx: ["#497bcc", "#34558d"],
  lumoth: ["#9761cc", "#69428f"],
  mystowl: ["#d65d83", "#953d60"],
  terradon: ["#ee9b42", "#ab692e"],
  duskveil: ["#df718c", "#9a4b67"],
  coilemur: ["#538fcd", "#39618f"],
  pyranda: ["#bf6bb3", "#84497e"],
  glacelle: ["#bd6889", "#83465f"],
  halcyra: ["#b265af", "#7b467e"],
  sunbara: ["#eb9970", "#ac6551"],
  astrabun: ["#dc779f", "#984f76"],
  wombolder: ["#8c72c9", "#624e8e"],
  shadopus: ["#df9951", "#9b6839"],
  pangrove: ["#d16587", "#91445f"],
  mossloth: ["#a263c3", "#704489"],
} as const satisfies Record<CharacterId, readonly [string, string]>;

/** Single-source replacement policy: remove old props before drawing a new
 * equipment set. Organic ears, beaks and plants remain their own anatomy. */
export const EPIC_REPLACED_PROPS: readonly CharacterId[] = [
  "voltkit",
  "cindrake",
  "tidefin",
  "auralynx",
  "mystowl",
  "coilemur",
  "sunbara",
  "astrabun",
  "wombolder",
  "mossloth",
];
