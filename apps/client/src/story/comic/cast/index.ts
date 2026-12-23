/**
 * Everyone who may stand or speak in a comic: the champions, and the
 * guests registered here, a line for each file of theirs.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { t } from "../../../i18n";
import { CRAGMUFF_GUEST } from "./cragmuff";
import { DRIFTDOCK } from "./driftdock";
import { GARDENS_PEOPLE } from "./gardens-people";
import { COILWORKS_RESIDENTS } from "./coilworks-residents";
import { HEIGHTS_RESIDENTS } from "./heights-residents";
import { STORM_TWINS } from "./storm-twins";
import type { FaceSpot, Guest } from "./guest";
import { HEARTHHOLLOW_PEOPLE } from "./hearthhollow-people";
import { INKPURR_GUESTS } from "./inkpurr";
import { LUMIWICK_GUEST } from "./lumiwick";
import { SNOOZAKU_GUEST } from "./snoozaku";
import { TIDELOTL_GUEST } from "./tidelotl";
import { VILLAGERS } from "./villagers";
import { finalFacing } from "../comic-timing";
import type { ComicActor, Facing } from "../comic-types";
import { ROOM, type Room } from "../still-sheet";

export const GUESTS = {
  ...CRAGMUFF_GUEST,
  ...VILLAGERS,
  ...HEIGHTS_RESIDENTS,
  ...COILWORKS_RESIDENTS,
  ...STORM_TWINS,
  ...TIDELOTL_GUEST,
  ...DRIFTDOCK,
  ...INKPURR_GUESTS,
  ...GARDENS_PEOPLE,
  ...LUMIWICK_GUEST,
  ...HEARTHHOLLOW_PEOPLE,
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

/** The shortest someone is drawn, in rig units, if they say (cast/guest.ts). */
export function shortestOf(who: string): number | undefined {
  if (!isGuest(who)) return undefined;
  const { shortest }: Guest = GUESTS[who];
  return shortest;
}

/** Whether someone is a Keeper (cast/guest.ts). */
export function isKeeper(who: string): boolean {
  if (!isGuest(who)) return false;
  const { keeper }: Guest = GUESTS[who];
  return keeper === true;
}

/** Whether someone is a thing, with no face (cast/guest.ts). */
export function isFaceless(who: string): boolean {
  if (!isGuest(who)) return false;
  const { faceless }: Guest = GUESTS[who];
  return faceless === true;
}

/** Where someone's face is once their panel has played, unless it is at their
 *  top. */
export function faceOf(actor: ComicActor): FaceSpot | undefined {
  const { who } = actor;
  const facing = finalFacing(actor);
  if (!isGuest(who) || facing === "up") return undefined;
  const { face }: Guest = GUESTS[who];
  if (!face || facing === "down") return face?.front;
  const { left, right, ...rows } = face.side;
  return facing === "left"
    ? face.side
    : { ...rows, left: 1 - right, right: 1 - left };
}

/**
 * How far right of the middle of `who`'s picture its shadow lies, as a share
 * of the shadow's width, so it is under the feet (Guest.feetBehind).
 */
export function shadowAside(who: string, facing?: Facing): number {
  if (!isGuest(who)) return 0;
  const { feetBehind = 0 }: Guest = GUESTS[who];
  return facing === "right" ? -feetBehind : facing === "left" ? feetBehind : 0;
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
