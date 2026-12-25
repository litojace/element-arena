import type { CharacterId } from "@arena/shared";
import { HUA_YUN_NAMES } from "../../../../packages/shared/src/shop";
import type { SkinArt } from "./skin-art";
import { modernReplaces } from "./modern-designs";
import { legendPalette } from "./fashion-art";
import { LEGEND_SECOND } from "./legend-colours";
import { HUA_YUN_TINTS } from "./collection-colours";
// Registers the Hua Yun designs, which modernReplaces looks up.
import "./modern-hua";

/**
 * Hua Yun (Legendary): each champion wears a body colour chosen for its
 * figure (collection-colours.ts) and its costume (modern-hua.ts), whose
 * knots, lanterns and props light up in play (lume layers). The signature
 * effects (epic-signature-fx.ts, the `hua` table and its HERITAGE moments)
 * add a paper-cut landing, a silk-dragon victory, a motif per champion and
 * a trail of red and gold.
 */
export const HUA_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(HUA_YUN_NAMES) as CharacterId[]).map((id) => [
    `${id}-hua-yun`,
    {
      palette: legendPalette(
        id,
        HUA_YUN_TINTS[id],
        LEGEND_SECOND["hua-yun"][id],
      ),
      accessories: ["modern-hua"],
      replaces: modernReplaces("hua", id),
      trail: { kind: "dust", colors: [0xd8323a, 0xf2c14e] },
      skill: 0xf2c14e,
      signature: `${id}-hua-yun`,
      // The Piying puppeteer's lantern becomes the oil lamp that lights the
      // screen, and the Tanghulu seller's chestnut a candied-hawthorn
      // skewer (modern-hua.ts).
      // The Longzhou paddler's fin-blade becomes its dragon-boat paddle.
      ...(id === "duskveil" || id === "pyranda" || id === "tidefin"
        ? { heldOff: true }
        : {}),
      ...(id === "tidefin" ? { onPole: true } : {}),
      // The Tuer Ye's mallet is a clay-red pestle with a gold head.
      ...(id === "astrabun"
        ? { weapon: { handle: "#c8402e", head: "#f2c14e" } }
        : {}),
    } satisfies SkinArt,
  ]),
);
