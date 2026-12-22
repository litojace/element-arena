/**
 * Everyone who may stand or speak in a comic: the champions, and the
 * guests registered here, a line for each file of theirs.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { t } from "../../../i18n";
import { CRAGMUFF_GUEST } from "./cragmuff";
import { DRIFTDOCK } from "./driftdock";
import { GARDENS_PEOPLE } from "./gardens-people";
import type { Guest } from "./guest";
import { HEIGHTS_RESIDENTS } from "./heights-residents";
import { INKPURR_GUESTS } from "./inkpurr";
import { SNOOZAKU_GUEST } from "./snoozaku";
import { TIDELOTL_GUEST } from "./tidelotl";
import { VILLAGERS } from "./villagers";
import { ROOM, type Room } from "../still-sheet";

export const GUESTS = {
  ...CRAGMUFF_GUEST,
  ...VILLAGERS,
  ...TIDELOTL_GUEST,
  ...DRIFTDOCK,
  ...INKPURR_GUESTS,
  ...GARDENS_PEOPLE,
  ...HEIGHTS_RESIDENTS,
  ...SNOOZAKU_GUEST,
};
export type GuestId = keyof typeof GUESTS;
/** Someone with a name of their own: who a bubble can belong to. */
export type ComicSpeaker = CharacterId | GuestId;

export const isGuest = (who: string): who is GuestId =>
  Object.prototype.hasOwnProperty.call(GUESTS, who);

/** The room a still of an actor is painted in (still-sheet.ts). */
export const roomOf = ({ who }: { who: ComicSpeaker }): Room => ({
  ...ROOM,
  ...(isGuest(who) ? (GUESTS[who] as Guest).room : undefined),
});

/** How much wider than a champion someone stands (cast/guest.ts). */
export function girthOf(who: string): number {
  if (!isGuest(who)) return 1;
  const { girth = 1 }: Guest = GUESTS[who];
  return girth;
}

/** A speaker's name and element (lowercase), for its name tag. */
export function speakerTag(who: ComicSpeaker): {
  name: string;
  element: string;
} {
  if (isGuest(who)) {
    const { name, element }: Guest = GUESTS[who];
    return { name: typeof name === "string" ? name : t(name.line), element };
  }
  const { name, element } = CHARACTERS[who];
  return { name, element: element.toLowerCase() };
}
