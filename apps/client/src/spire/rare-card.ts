/**
 * Which blessings are golden, and the line on a card about the blessing it
 * makes a pair with (spire-rares.ts).
 */
import {
  SPIRE_BLESSINGS,
  type SpireBlessingId,
  type SpireBlessings,
} from "../../../../packages/shared/src/spire";
import {
  SPIRE_PAIRS,
  pairCompletedBy,
  type SpirePair,
  type SpireRareId,
} from "../../../../packages/shared/src/spire-rares";
import { t } from "../i18n";
import { blessingTile } from "../skill-tiles";
import {
  spireBlessingName,
  spirePairName,
  spirePairText,
} from "../spire-words";
import { esc } from "../ui/components";

export const isRareBlessing = (id: SpireBlessingId): id is SpireRareId =>
  !!SPIRE_BLESSINGS[id].rare;

const partner = (pair: SpirePair, id: SpireBlessingId) =>
  pair.rare === id ? pair.common : pair.rare;

/**
 * The pair this card is half of, in words: what the two do together when it
 * would complete the pair, else (on a rare) which blessing it goes with.
 */
export function pairWords(id: SpireBlessingId, hand: SpireBlessings) {
  const done = pairCompletedBy(id, hand);
  if (done)
    return {
      completes: true,
      with: partner(done, id),
      name: spirePairName(done.id),
      text: spirePairText(done.id),
    };
  const pair = isRareBlessing(id) && SPIRE_PAIRS.find((p) => p.rare === id);
  if (!pair || hand[id]) return undefined;
  return {
    completes: false,
    with: pair.common,
    name: "",
    text: t("spire.pick.goesWith", { name: spireBlessingName(pair.common) }),
  };
}
export function pairLine(id: SpireBlessingId, hand: SpireBlessings) {
  const pair = pairWords(id, hand);
  if (!pair) return undefined;
  const words = pair.name
    ? `<b>${esc(pair.name)}</b> · ${esc(pair.text)}`
    : esc(pair.text);
  return {
    text: `${blessingTile(pair.with)}<span>${words}</span>`,
    long: pair.completes,
  };
}
