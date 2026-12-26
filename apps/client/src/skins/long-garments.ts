import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { ModernTheme } from "./modern-fashion";
import type { RareCollection } from "./rare-fashion";

/**
 * The costumes that are robes or gowns (áo dài, kimono, durumagi, a dancer's
 * skirt): on a redesigned body they reach the feet, where a tunic or a vest
 * ends at the hips. Belts and sashes stay at the waist (`Kit.B`); what trims
 * the hem hangs `Kit.hem` lower.
 */
const LONG: ReadonlySet<string> = new Set<`${ModernTheme}:${CharacterId}`>([
  "pirates:voltkit",
  "pirates:auralynx",
  "pirates:tidefin",
  "pirates:terradon",
  "vietlegend:lumoth",
  "vietlegend:coilemur",
  "vietlegend:duskveil",
  "vietlegend:astrabun",
  "vietlegend:mossloth",
  "vietlegend:tidefin",
  "vietlegend:sunbara",
  "wa:voltkit",
  "wa:lumoth",
  "wa:mystowl",
  "wa:coilemur",
  "wa:pyranda",
  "wa:halcyra",
  "han:cindrake",
  "han:lumoth",
  "han:mystowl",
  "han:terradon",
  "han:halcyra",
  "hua:mystowl",
  "sun:cindrake",
  "sun:lumoth",
  "sun:mystowl",
  "sun:coilemur",
  "sun:pyranda",
  "mex:halcyra",
]);

/** The Rare collections that are a robe on every champion. */
const RARE_ROBES: ReadonlySet<string> = new Set<RareCollection>([
  "moonlit-tea",
  "astral-court",
]);

/** Whether this costume reaches the feet: never on today's bodies. */
export const isLong = (theme: ModernTheme | RareCollection, id: CharacterId) =>
  (RARE_ROBES.has(theme) || LONG.has(`${theme}:${id}`)) &&
  !!redesignOf(id)?.longCut;
