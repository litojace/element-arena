import type { CharacterId } from "@arena/shared";
import type { ModernTheme } from "./modern-fashion";

/**
 * How a costume's sleeve meets its garment: sewn on at the armhole, cut in one
 * with it from the neck to the wrist (raglan), or none, the arm bare.
 */
export type Armhole = "sewn" | "raglan" | "bare";

/** An áo dài is raglan: nothing shows at its shoulder. */
const RAGLAN: ReadonlySet<ModernTheme> = new Set<ModernTheme>([
  "viet",
  "vietlegend",
]);
/** A wrestler's bare arms, a basketball jersey. */
const BARE: ReadonlySet<string> = new Set<`${ModernTheme}:${CharacterId}`>([
  "mex:coilemur",
  "campus:terradon",
]);

export const armholeOf = (theme: ModernTheme, id: CharacterId): Armhole =>
  BARE.has(`${theme}:${id}`) ? "bare" : RAGLAN.has(theme) ? "raglan" : "sewn";
