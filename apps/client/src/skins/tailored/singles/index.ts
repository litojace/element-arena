import type { TailoredCostume } from "../types";
import { STAINED_GLASS } from "./auralynx";
import { TESLA_COIL } from "./coilemur";
import { CLOCKWORK } from "./mystowl";
import { GEODE } from "./terradon";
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
  "glacelle-deep-glow": TODO,
  "astrabun-space-cadet": TODO,
  "wombolder-gold-rush": TODO,
  "cindrake-volcano-forge": TODO,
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
