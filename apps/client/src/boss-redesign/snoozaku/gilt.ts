// A gilded Snoozaku keeps its own violet fur: it wears a nightcap of cloth of
// gold with violet stars, a gold pompom, and gold on its claws.
import { DREAM, type Materials } from "./palette";

const GOLD_WOOL = ["#8a4a0c", "#c9831a", "#f3b52e", "#ffdc74", "#fff6cc"],
  VIOLET = ["#2a1668", "#4a2c9c", "#6b46c8", "#9a7cec", "#d8caff"];
/** The cap: gold where it was violet, violet where it was gold. */
export const CAP: Materials = {
  ...DREAM,
  knit: ["#7a3f08", "#b06a10", "#dd9a1e", "#f7c03a", "#ffdc72", "#fff2bc"],
  gold: VIOLET,
  dark: "#5a2c06",
};
export const POMPOM: Materials = { ...CAP, wool: GOLD_WOOL };
export const CLAWS: Materials = {
  ...DREAM,
  nail: ["#8a4a08", "#d08a14", "#f8bf34", "#fff0b0"],
};

/** What it wears another of. */
const WORN = /^(cap_|pom$|leg_|paws_)/;
/** The piece a gilded one wears in this one's place. */
export const inGold = (piece: string) =>
  WORN.test(piece) ? `${piece}_gilt` : piece;
