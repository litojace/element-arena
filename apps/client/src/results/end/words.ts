/** Small helpers for the results' words. */
import { t, type MessageKey } from "../../i18n";

/** A line with a count in it: its "one" or "other" form. */
export const count = (
  key: string,
  n: number,
  more: Record<string, string | number> = {},
) => t(`${key}.${n === 1 ? "one" : "other"}` as MessageKey, { n, ...more });

/** m:ss. */
export function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
