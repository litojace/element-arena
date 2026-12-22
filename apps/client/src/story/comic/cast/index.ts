/**
 * Everyone who may stand or speak in a comic: the champions, and the
 * guests registered here, a line for each file of theirs.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CRAGMUFF_GUEST } from "./cragmuff";
import type { Guest } from "./guest";
import { HEIGHTS_RESIDENTS } from "./heights-residents";
import { VILLAGERS } from "./villagers";

export const GUESTS = {
  ...CRAGMUFF_GUEST,
  ...VILLAGERS,
  ...HEIGHTS_RESIDENTS,
};
export type GuestId = keyof typeof GUESTS;
/** Someone with a name of their own: who a bubble can belong to. */
export type ComicSpeaker = CharacterId | GuestId;

export const isGuest = (who: string): who is GuestId =>
  Object.prototype.hasOwnProperty.call(GUESTS, who);

/** A speaker's name and element (lowercase), for its name tag. */
export function speakerTag(who: ComicSpeaker): {
  name: string;
  element: string;
} {
  if (isGuest(who)) {
    const { name, element }: Guest = GUESTS[who];
    return { name, element };
  }
  const { name, element } = CHARACTERS[who];
  return { name, element: element.toLowerCase() };
}
