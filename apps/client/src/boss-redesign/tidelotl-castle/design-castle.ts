// Tidelotl as the crab king in a sandcastle (docs/bosses-own-design/): it
// rules the tides, lives in sand, and keeps patching what the waves lick off.
import { shippedPage } from "../kit/shipped";
import type { TidelotlDesign } from "../tidelotl/design";
import { CASTLE_BUILD } from "./build";
import { BLOWN } from "./dome";
import { paintFlagTip } from "./flag-tip";
import { castlePieces } from "./pieces";

export const TIDELOTL_CASTLE: TidelotlDesign = {
  name: "castle",
  build: CASTLE_BUILD,
  pieces: castlePieces,
  tip: paintFlagTip,
  readies: BLOWN,
  pictures: {
    raid: shippedPage("tidelotl-castle-raid"),
    ascendant: shippedPage("tidelotl-castle-ascendant"),
  },
};
