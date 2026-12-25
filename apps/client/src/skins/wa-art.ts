import type { CharacterId } from "@arena/shared";
import { WA_NO_KOKORO_NAMES } from "../../../../packages/shared/src/shop";
import type { SkinArt } from "./skin-art";
import { modernReplaces } from "./modern-designs";
import { legendPalette } from "./fashion-art";
import { LEGEND_SECOND } from "./legend-colours";
import { WA_TINTS } from "./collection-colours";
// Registers the Wa no Kokoro designs, which modernReplaces looks up.
import "./modern-wa";

/**
 * Wa no Kokoro (Legendary): each champion wears a body colour chosen for
 * its figure (collection-colours.ts) and its costume (modern-wa.ts), whose
 * lanterns, embroidery and props light up in play (lume layers). The
 * signature effects (epic-signature-fx.ts, the `wa` table and its moments)
 * add a ring of paper lanterns on landing, a hanabi victory, a motif per
 * champion and a trail of sakura petals.
 */
export const WA_ART: Record<string, SkinArt> = Object.fromEntries(
  (Object.keys(WA_NO_KOKORO_NAMES) as CharacterId[]).map((id) => [
    `${id}-wa-no-kokoro`,
    {
      palette: legendPalette(
        id,
        WA_TINTS[id],
        LEGEND_SECOND["wa-no-kokoro"][id],
      ),
      accessories: ["modern-wa"],
      replaces: modernReplaces("wa", id),
      trail: { kind: "dust", colors: [0xffb7c8, 0xfff0f4] },
      skill: 0xff8fae,
      signature: `${id}-wa-no-kokoro`,
      // Tidefin holds its pinwheel where the fin-blade was (poleInHand).
      // The Chochin Obake's lantern becomes a red paper chochin with a face,
      // and the Taiyaki cook's chestnut a fresh taiyaki (modern-wa.ts).
      ...(id === "duskveil" || id === "tidefin" || id === "pyranda"
        ? { heldOff: true }
        : {}),
      ...(id === "tidefin" ? { onPole: true } : {}),
      // The Tsukimi Usagi's mallet is a wooden kine for pounding mochi.
      ...(id === "astrabun"
        ? { weapon: { handle: "#c89a5a", head: "#e8c88a" } }
        : {}),
    } satisfies SkinArt,
  ]),
);
