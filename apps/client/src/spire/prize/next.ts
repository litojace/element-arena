/**
 * The Spire's next prize (packages/shared/src/spire-items.ts), kept in sight:
 * on the Spire's page, on the blessing cards between floors, and at the end
 * of a climb. One set of facts, one drawing.
 */
import {
  drawnSpireItems,
  nextSpirePrize,
  type SpireItem,
} from "../../../../../packages/shared/src/spire-items";
import type { SpireState } from "../../../../../packages/shared/src/spire";
import { cosmeticName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { itemPicture } from "../../shop-ui";
import { esc } from "../../ui/components";

export interface NextPrize {
  /** The piece pictured. Floor 20 gives one look to three pets: the first. */
  id: string;
  name: string;
  floor: number;
  /** Floors still to clear, that one included. */
  toGo: number;
}
/** What `highest`, the player's highest floor, has ahead; none when all are won. */
export function nextPrize(
  highest: number,
  items: readonly SpireItem[] = drawnSpireItems(),
): NextPrize | undefined {
  const next = nextSpirePrize(highest, items);
  if (!next) return undefined;
  const [item] = next.items;
  return {
    id: item.id,
    name: cosmeticName(item.id) ?? item.name,
    floor: next.floor,
    toGo: next.floor - highest,
  };
}
/**
 * Seen from a climb: its floors count as they fall, before the account's
 * record is read again. None while that record isn't known (a guess could
 * promise a prize already won), nor in a floor set, which gives other prizes.
 */
export const nextPrizeIn = (
  s: Pick<SpireState, "best" | "set">,
  highest: number | undefined,
  items?: readonly SpireItem[],
) =>
  highest === undefined || s.set
    ? undefined
    : nextPrize(Math.max(highest, s.best), items);

const toGo = (n: number) =>
  t(n === 1 ? "spire.prize.toGo.one" : "spire.prize.toGo.other", { n });
/** `scope`: whose picture this is, so two on one page don't share an id. */
export const nextPrizeInside = (p: NextPrize, scope: string) =>
  `<span class="sp-prize-art" aria-hidden="true">${itemPicture(p.id, scope)}</span><span class="sp-prize-words"><small>${esc(t("spire.prize.next", { floor: p.floor }))}</small><b>${esc(p.name)}</b></span><span class="sp-prize-to-go">${esc(toGo(p.toGo))}</span>`;
/** The prize to read; the Spire's page makes a button of it. */
export const nextPrizeMark = (p: NextPrize | undefined, scope: string) =>
  p ? `<p class="sp-prize">${nextPrizeInside(p, scope)}</p>` : "";
