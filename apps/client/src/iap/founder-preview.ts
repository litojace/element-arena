/**
 * The Founder pack's pieces previewed before buying (owner, 15 Dec: "nhớ
 * cho preview items của founder pack"), in the game's one item preview
 * window (item-preview.ts): the aura plays live on your fighter, the frame
 * is worn round your fighter's portrait, the title sits under your name in
 * its tier's lettering. Nothing is drawn here: the shared renderers draw
 * each piece from its id (FOUNDER_PACK), so the Founder design's art shows
 * as soon as it is registered under those ids.
 */
import type { CharacterId } from "@arena/shared";
import { FOUNDER_PACK } from "../../../../packages/shared/src/founder-pack";
import { JOURNEY_ITEM_BY_ID } from "../../../../packages/shared/src/journey";
import { LOOK_ITEM_BY_ID } from "../../../../packages/shared/src/shop";
import { titleName } from "../cosmetic-names";
import { t } from "../i18n";
import { itemFacts, type ItemPreview } from "../item-preview";

export type FounderPiece = "frame" | "aura" | "title";
export const FOUNDER_PIECES: readonly FounderPiece[] = [
  "frame",
  "aura",
  "title",
];

const idOf = (piece: "frame" | "aura") =>
  piece === "frame" ? FOUNDER_PACK.frameId : FOUNDER_PACK.auraId;

/**
 * Whether the game can draw this piece yet: the title always; the frame and
 * aura once their art is in the shared catalogue.
 */
export function founderPieceDrawn(piece: FounderPiece) {
  if (piece === "title") return true;
  const id = idOf(piece);
  return !!(JOURNEY_ITEM_BY_ID[id] ?? LOOK_ITEM_BY_ID[id]);
}

export function founderPreview(
  piece: FounderPiece,
  champion: CharacterId,
  owned: boolean,
): ItemPreview {
  const base = {
    kicker: t("shop.founder.title"),
    state: owned
      ? { key: "owned" as const, text: t("shop.founder.owned") }
      : undefined,
  };
  if (piece === "title")
    return {
      ...base,
      art: { title: FOUNDER_PACK.title, champion },
      name: titleName(FOUNDER_PACK.title),
      kind: t("shop.preview.kind.title"),
      rarity: "legendary",
      facts: [{ label: t("shop.founder.inside"), text: t("shop.founder.tag") }],
    };
  const id = idOf(piece);
  const facts = itemFacts(id);
  return {
    ...base,
    art: { cosmetic: id, champion },
    name: facts.name,
    kind: facts.kind,
    rarity: facts.rarity,
    facts: [
      {
        label: t("shop.founder.inside"),
        text: facts.description || t("shop.founder.tag"),
      },
    ],
  };
}
