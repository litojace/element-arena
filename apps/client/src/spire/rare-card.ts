/**
 * What a blessing's card shows beyond its words: a rare's own thing and
 * ribbon, and the blessing it makes a pair with (spire-rares.ts).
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
import { spireBlessingIcon } from "../spire-art";
import {
  spireBlessingName,
  spirePairName,
  spirePairText,
} from "../spire-words";
import { esc } from "../ui/components";
import { rareThing } from "./rare-art";

export const isRareBlessing = (id: SpireBlessingId): id is SpireRareId =>
  !!SPIRE_BLESSINGS[id].rare;

/** The picture on a blessing's card: a rare's thing, or the line icon. */
export const blessingPicture = (id: SpireBlessingId) =>
  isRareBlessing(id) ? rareThing(id) : spireBlessingIcon(id);

export const rareRibbon = (id: SpireBlessingId) =>
  isRareBlessing(id)
    ? `<i class="spire-rare-ribbon">${esc(t("spire.pick.rare"))}</i>`
    : "";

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
  if (!pair) return "";
  const words = pair.name
    ? `<b>${esc(pair.name)}</b> · ${esc(pair.text)}`
    : esc(pair.text);
  return `<small class="spire-pair${pair.completes ? " is-on" : ""}">${blessingPicture(pair.with)}${words}</small>`;
}
