import type { TailoredCostume } from "../types";
import { SPACE_CADET } from "./astrabun";
import { STAINED_GLASS } from "./auralynx";
import { VOLCANO_FORGE } from "./cindrake";
import { TESLA_COIL } from "./coilemur";
import { DEEP_GLOW } from "./glacelle";
import { CLOCKWORK } from "./mystowl";
import { GEODE } from "./terradon";
import { GOLD_RUSH } from "./wombolder";
import { NEON_ARCADE } from "./voltkit";

const TODO: TailoredCostume = { dress: () => ({}) };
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
  "halcyra-paper-crane": TODO,
  "tidefin-glacier": TODO,
  "lumoth-aurora": TODO,
  "pyranda-fireside-knit": TODO,
  "duskveil-candlelight": TODO,
  "sunbara-sunflower": TODO,
  "shadopus-anglerlight": TODO,
  "pangrove-golden-sap": TODO,
  "mossloth-bonsai-keeper": TODO,
};
