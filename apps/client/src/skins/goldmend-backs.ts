import type { CharacterId } from "@arena/shared";
import type { CreaturePart } from "../creature-design";

/**
 * What a Goldmend does with a champion's own back (owner, 14 Dec: "Có vài
 * tướng có mai phía sau lưng hoặc cánh ... gắn thêm cánh thiên thần thì ko
 * hợp"; then: "Có thay bộ phận nào của tướng được thì thay"): angel wings
 * are for a bare back. A champion whose back or wings are its own (a shell, a
 * plate, leaf scales, a moss garden, moth wings, a wing-cloak, drake wings,
 * wing-arms) has those parts replaced by Goldmend pieces in their own
 * silhouette (goldmend-remake.ts), and at Stage III a small pair of angel
 * wings high behind its shoulders: one set, then two. The audit behind each
 * entry: docs/goldmend/PROPOSAL.md, "Each champion's own parts".
 *
 *  - "angel": the angel wings (goldmend-wings.ts), one pair at Stage II, two
 *    at Stage III;
 *  - "remade": its own back or wings remade (`GOLDMEND_REMADE` lists the
 *    parts), the small high pair at Stage III.
 */
export type GoldmendBack = "angel" | "remade";

/** The parts each champion with a back or wings of its own has remade. */
export const GOLDMEND_REMADE: Partial<Record<CharacterId, CreaturePart[]>> = {
  // A shell, a boulder plate, a moss garden (BACK_TRAIT).
  terradon: ["wings"],
  wombolder: ["wings"],
  mossloth: ["wings"],
  // Leaf scales: the back mantle and the curling tail.
  pangrove: ["wings", "tail"],
  // Wings of their own.
  lumoth: ["wings"],
  mystowl: ["wings"],
  cindrake: ["wings"],
  // A bird: its arms are its wings, folded on its back from behind.
  halcyra: ["armL", "armR", "wings"],
};

/** A champion's back kind (a bare back takes the angel wings). */
export const backKind = (id: CharacterId): GoldmendBack =>
  GOLDMEND_REMADE[id] ? "remade" : "angel";
