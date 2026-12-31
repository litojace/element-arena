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
import {
  spireZoneTop,
  type SpireState,
} from "../../../../../packages/shared/src/spire";
import { cosmeticName } from "../../cosmetic-names";
import { t } from "../../i18n";
import { avatarImage, framePortrait } from "../../portraits";
import { itemPicture } from "../../shop-ui";
import { esc } from "../../ui/components";
import type { SpireViewer } from "../viewer";

/** Who the prize is pictured on. */
type Wearer = Pick<SpireViewer, "avatar" | "pets">;
export interface NextPrize extends Pick<SpireItem, "id" | "slot"> {
  name: string;
  floor: number;
  /** Your highest floor. */
  highest: number;
  /** How far it is, in words; empty where no count would be true. */
  away: string;
  avatar?: string | null;
}
const counted = (key: "spire.prize.toGo" | "spire.prize.up", n: number) =>
  t(`${key}.${n === 1 ? "one" : "other"}`, { n });

/** What `highest`, the player's highest floor, has ahead; none when all are won. */
export function nextPrize(
  highest: number,
  { avatar, pets = [] }: Wearer = {},
  items: readonly SpireItem[] = drawnSpireItems(),
): NextPrize | undefined {
  const next = nextSpirePrize(highest, items);
  if (!next) return undefined;
  // One floor can give a look to three pets: yours is the one pictured.
  const item =
    pets
      .map((p) =>
        next.items.find((i) => i.slot === "pet-look" && i.species === p),
      )
      .find((i) => i !== undefined) ?? next.items[0];
  return {
    id: item.id,
    slot: item.slot,
    name: cosmeticName(item.id) ?? item.name,
    floor: next.floor,
    highest,
    away: counted("spire.prize.toGo", next.floor - highest),
    avatar,
  };
}

type Climb = Pick<SpireState, "best" | "startFloor" | "zone" | "set">;
/**
 * Seen from a climb: how many floors up from where this one stands, which can
 * be far below your record ("Floor 44 next" is not one floor from 50). A
 * climb of a zone below the prize's counts only when it is your record.
 *
 * No prize while the record isn't known (a guess could promise one already
 * won), nor in a floor set, which gives other prizes.
 */
export function nextPrizeIn(
  s: Climb,
  viewer: SpireViewer,
  items?: readonly SpireItem[],
): NextPrize | undefined {
  if (viewer.highest === undefined || s.set) return undefined;
  const prize = nextPrize(Math.max(viewer.highest, s.best), viewer, items);
  if (!prize) return undefined;
  const here = s.best || s.startFloor - 1,
    countable = prize.floor <= spireZoneTop(s.zone) || here >= prize.highest;
  return {
    ...prize,
    away: countable ? counted("spire.prize.up", prize.floor - here) : "",
  };
}

/** A frame round your own avatar; a look on its pet; the piece itself. */
export const prizePicture = (p: NextPrize, scope: string) =>
  p.slot === "frame"
    ? framePortrait(avatarImage(p.avatar), p.id)
    : itemPicture(p.id, scope);
/** `scope`: whose picture this is, so two on one page don't share an id. */
const inside = (p: NextPrize, scope: string) =>
  `<span class="sp-prize-art" aria-hidden="true">${prizePicture(p, scope)}</span><span class="sp-prize-words"><small>${esc(t("spire.prize.next", { floor: p.floor }))}</small><b>${esc(p.name)}</b>${p.away ? `<span class="sp-prize-away">${esc(p.away)}</span>` : ""}</span>`;
/**
 * The prize to read, while the cards' clock runs. Two lines: the header says
 * the floor that comes next, and three stood into the golden cards on a phone.
 */
export const nextPrizeMark = (p: NextPrize | undefined, scope: string) =>
  p ? `<p class="sp-prize">${inside({ ...p, away: "" }, scope)}</p>` : "";
/** The prize as a button: a tap shows it large (preview.ts). */
export const nextPrizeButton = (p: NextPrize | undefined, scope: string) =>
  p
    ? `<button type="button" class="sp-prize" data-spire-prize aria-haspopup="dialog" aria-label="${esc(t("spire.prize.open", { name: p.name }))}">${inside(p, scope)}</button>`
    : "";
