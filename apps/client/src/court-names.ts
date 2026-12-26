import { arenaInfo } from "@arena/shared";
import { translated } from "./i18n";

/** An arena's name in the player's language (the PvP courts are translated; others keep their own). */
export function arenaName(id: string | undefined): string {
  const arena = arenaInfo(id);
  return translated(`match.arena.${arena.id}.name`, arena.name);
}
/** An arena's tip in the player's language. */
export function arenaTip(id: string | undefined): string {
  const arena = arenaInfo(id);
  return translated(`match.arena.${arena.id}.tip`, arena.tip);
}
