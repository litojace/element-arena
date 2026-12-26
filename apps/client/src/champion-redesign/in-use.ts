import type { CharacterId } from "@arena/shared";
import { POLISHED } from "./plush";
import type { Redesign } from "./registry";

/**
 * How each champion is drawn: the 2.0 design, or "classic", the drawing of
 * version 1. Change one line to bring a champion back: its crops
 * (animation/rig-bounds.ts), its joints and what the skins hang on it follow.
 */
export const CHAMPION_CAST: Readonly<Record<CharacterId, "2.0" | "classic">> = {
  voltkit: "2.0",
  cindrake: "2.0",
  tidefin: "2.0",
  sunbara: "2.0",
  auralynx: "2.0",
  lumoth: "2.0",
  mystowl: "2.0",
  terradon: "2.0",
  duskveil: "2.0",
  coilemur: "2.0",
  pyranda: "2.0",
  glacelle: "2.0",
  halcyra: "2.0",
  astrabun: "2.0",
  wombolder: "2.0",
  shadopus: "2.0",
  pangrove: "2.0",
  mossloth: "2.0",
};

/** The design the game draws a champion in, if not the classic one. */
export const designInUse = (id: CharacterId): Redesign | undefined =>
  CHAMPION_CAST[id] === "2.0" ? POLISHED[id] : undefined;
