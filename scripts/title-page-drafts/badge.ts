import { badge, type BadgeKind } from "../ranking-drafts/badges";
import type { PageTitle } from "./titles-data";
import type { Kind } from "./words";

/**
 * A title's badge. STAND-INS: the real ones are drawn by the Achievements
 * session (one a tier for Common to Epic, one of its own for each Legendary
 * and Mythical). Until then a tier's badge is the Rankings drafts' shield in
 * that tier's material, and a Legendary's or Mythical's own is the thing of
 * the place it comes from. Only this file changes when the real ones come.
 */
const THING: Partial<Record<Kind, BadgeKind>> = {
  raid: "raids",
  spire: "spire",
  plaza: "fishing",
  friends: "friends",
  collection: "collector",
  story: "kindness",
  events: "week",
};
const drawn = new Map<string, string>();
export function titleBadge(x: PageTitle): string {
  if (x.secret) return SECRET;
  const own = x.tier === "legendary" || x.tier === "mythic";
  const thing = (own && THING[x.kind]) || "pvp";
  const key = `${thing} ${x.tier}`;
  // One picture a look, not one drawing a row (list-cost.spec.ts).
  if (!drawn.has(key))
    drawn.set(
      key,
      `<img class="tl-badge-art" alt="" decoding="async" src="data:image/svg+xml,${encodeURIComponent(
        badge(thing, x.tier).replace(
          "<svg ",
          '<svg xmlns="http://www.w3.org/2000/svg" width="172" height="202" ',
        ),
      )}">`,
    );
  return drawn.get(key)!;
}
/** A secret's: a closed wooden box with a question mark cut into its lid. */
const SECRET = `<svg class="tl-badge-art" viewBox="0 0 40 44" aria-hidden="true"><path d="M5 15h30v24H5Z" fill="#5f6a7c" stroke="#0d0d0f" stroke-width="2.400" stroke-linejoin="round"/><path d="M28 16h6v22h-6Z" fill="#434c5a"/><path d="M6 36h28v2.500H6Z" fill="#343b46"/><path d="M3 8h34v8H3Z" fill="#8d99ad" stroke="#0d0d0f" stroke-width="2.400" stroke-linejoin="round"/><path d="M4.500 9.500h31v2h-31Z" fill="#c2ccda"/><path d="M15.500 24.500c0-6 9.500-6 9.500-.7 0 3.700-4.700 3.500-4.700 6.700" fill="none" stroke="#0d0d0f" stroke-width="5" stroke-linecap="round"/><path d="M15.500 24.500c0-6 9.500-6 9.500-.7 0 3.700-4.700 3.500-4.700 6.700" fill="none" stroke="#f4ead5" stroke-width="2.600" stroke-linecap="round"/><circle cx="20.300" cy="34.400" r="1.900" fill="#f4ead5" stroke="#0d0d0f" stroke-width="1.200"/></svg>`;
