import type { TailoredCostume } from "../types";
import { SPACE_CADET } from "./astrabun";
import { STAINED_GLASS } from "./auralynx";
import { VOLCANO_FORGE } from "./cindrake";
import { TESLA_COIL } from "./coilemur";
import { CANDLELIGHT } from "./duskveil";
import { DEEP_GLOW } from "./glacelle";
import { PAPER_CRANE } from "./halcyra";
import { AURORA } from "./lumoth";
import { BONSAI_KEEPER } from "./mossloth";
import { CLOCKWORK } from "./mystowl";
import { GOLDEN_SAP } from "./pangrove";
import { FIRESIDE_KNIT } from "./pyranda";
import { ANGLERLIGHT } from "./shadopus";
import { SUNFLOWER } from "./sunbara";
import { GEODE } from "./terradon";
import { GLACIER } from "./tidefin";
import { NEON_ARCADE } from "./voltkit";
import { GOLD_RUSH } from "./wombolder";

/**
 * The eighteen Epics that belong to no collection, one a champion, each a
 * trade or a place of its own.
 */
export const SINGLES: Readonly<Record<string, TailoredCostume>> = {
  "voltkit-neon-arcade": NEON_ARCADE,
  "auralynx-stained-glass": STAINED_GLASS,
  "mystowl-clockwork": CLOCKWORK,
  "terradon-geode": GEODE,
  "coilemur-tesla-coil": TESLA_COIL,
  "glacelle-deep-glow": DEEP_GLOW,
  "astrabun-space-cadet": SPACE_CADET,
  "wombolder-gold-rush": GOLD_RUSH,
  "cindrake-volcano-forge": VOLCANO_FORGE,
  "halcyra-paper-crane": PAPER_CRANE,
  "tidefin-glacier": GLACIER,
  "lumoth-aurora": AURORA,
  "pyranda-fireside-knit": FIRESIDE_KNIT,
  "duskveil-candlelight": CANDLELIGHT,
  "sunbara-sunflower": SUNFLOWER,
  "shadopus-anglerlight": ANGLERLIGHT,
  "pangrove-golden-sap": GOLDEN_SAP,
  "mossloth-bonsai-keeper": BONSAI_KEEPER,
};
