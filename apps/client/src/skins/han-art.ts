import type { CharacterId } from "@arena/shared";
import { ARIRANG_NAMES } from "../../../../packages/shared/src/shop";
import type { SkinArt } from "./skin-art";
import { modernReplaces } from "./modern-designs";
import { legendPalette } from "./fashion-art";
import { LEGEND_SECOND } from "./legend-colours";
import { ARIRANG_TINTS } from "./collection-colours";
// Registers the Arirang designs, which modernReplaces looks up.
import "./modern-han";

/**
 * Arirang (Legendary): each champion wears a body colour chosen for its
 * figure (collection-colours.ts) and its hanbok (modern-han.ts), whose
 * norigae, lanterns and props light up in play (lume layers). The
 * signature effects (epic-signature-fx.ts, the `han` table and its
 * HERITAGE moments) add a bojagi landing, a victory of sangmo ribbons, a
 * motif per champion and a trail in the five colours (obangsaek).
 */
export const HAN_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(ARIRANG_NAMES) as CharacterId[]).map((id) => [
    `${id}-arirang`,
    {
      palette: legendPalette(
        id,
        ARIRANG_TINTS[id],
        LEGEND_SECOND["arirang"][id],
      ),
      accessories: ["modern-han"],
      replaces: modernReplaces("han", id),
      trail: { kind: "dust", colors: [0xd8323a, 0x2f5fb8, 0xffd23a] },
      skill: 0x5fb8a0,
      signature: `${id}-arirang`,
      // Tidefin holds its float where the fin-blade was (poleInHand).
      // The Dokkaebi's lantern becomes blue dokkaebi fire (modern-han.ts);
      // the Gunbam seller keeps its chestnut, roasting.
      ...(id === "duskveil" || id === "tidefin" ? { heldOff: true } : {}),
      ...(id === "tidefin" ? { onPole: true } : {}),
      // The Buchaechum dancer's mallet is the handle of a great peony fan.
      ...(id === "astrabun"
        ? { weapon: { handle: "#c8a060", head: "#ffd0e0", covered: "all" } }
        : {}),
    } satisfies SkinArt,
  ]),
);
