import type { CharacterId } from "@arena/shared";
import { ALMA_MEXICANA_NAMES } from "../../../../packages/shared/src/shop";
import type { SkinArt } from "./skin-art";
import { modernReplaces } from "./modern-designs";
import { legendPalette } from "./fashion-art";
import { LEGEND_SECOND } from "./legend-colours";
import { ALMA_MEXICANA_TINTS } from "./collection-colours";
// Registers the Alma Mexicana designs, which modernReplaces looks up.
import "./modern-mex";

/**
 * Alma Mexicana (Legendary): each champion wears a body colour chosen for
 * its figure (collection-colours.ts) and its costume (modern-mex.ts), whose
 * embroidery, papel picado and props light up in play (lume layers). The
 * signature effects (epic-signature-fx.ts, the `mex` table and its
 * HERITAGE moments) add a marigold landing, a papel-picado victory, a
 * motif per champion and a trail of marigold petals.
 */
export const MEX_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(ALMA_MEXICANA_NAMES) as CharacterId[]).map((id) => [
    `${id}-alma-mexicana`,
    {
      palette: legendPalette(
        id,
        ALMA_MEXICANA_TINTS[id],
        LEGEND_SECOND["alma-mexicana"][id],
      ),
      accessories: ["modern-mex"],
      replaces: modernReplaces("mex", id),
      trail: { kind: "dust", colors: [0xff9a1a, 0xff3a8a] },
      skill: 0xff9a1a,
      signature: `${id}-alma-mexicana`,
      // The Catrina's lantern becomes a basket of marigolds, and the
      // Elotero's chestnut an elote on a stick (modern-mex.ts).
      ...(id === "duskveil" || id === "pyranda" ? { heldOff: true } : {}),
      // The Piñata's mallet is a striped piñata stick.
      ...(id === "astrabun"
        ? { weapon: { handle: "#ff3a8a", head: "#ffd84a" } }
        : {}),
    } satisfies SkinArt,
  ]),
);
