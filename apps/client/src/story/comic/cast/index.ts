/**
 * Everyone who may stand or speak in a comic: the champions, and the
 * guests registered here, a line for each file of theirs.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { t } from "../../../i18n";
import { COILWORKS_RESIDENTS } from "./coilworks-residents";
import { CRAGMUFF_GUEST } from "./cragmuff";
import { DRIFTDOCK } from "./driftdock";
import { FAWNFARE_GUEST } from "./fawnfare";
import { GARDENS_PEOPLE } from "./gardens-people";
import { HEIGHTS_RESIDENTS } from "./heights-residents";
import type { FaceSpot, Guest } from "./guest";
import { INKPURR_GUESTS } from "./inkpurr";
import { PRISMELL_GUEST } from "./prismell";
import { PROMENADE_PEOPLE } from "./promenade-people";
import { SHEEP } from "./sheep";
import { SNOOZAKU_GUEST } from "./snoozaku";
import { HEARTHHOLLOW_PEOPLE } from "./hearthhollow-people";
import { LUMIWICK_GUEST } from "./lumiwick";
import { STORM_TWINS } from "./storm-twins";
import { TIDELOTL_GUEST } from "./tidelotl";
import { VILLAGERS } from "./villagers";
import { finalFacing } from "../comic-timing";
import type { ComicActor } from "../comic-types";
import { ROOM, type Room } from "../figure-room";

export const GUESTS = {
  ...CRAGMUFF_GUEST,
  ...TIDELOTL_GUEST,
  ...DRIFTDOCK,
  ...INKPURR_GUESTS,
  ...GARDENS_PEOPLE,
  ...HEIGHTS_RESIDENTS,
  ...SNOOZAKU_GUEST,
  ...VILLAGERS,
  ...PRISMELL_GUEST,
  ...PROMENADE_PEOPLE,
  ...LUMIWICK_GUEST,
  ...HEARTHHOLLOW_PEOPLE,
  ...COILWORKS_RESIDENTS,
  ...STORM_TWINS,
  ...FAWNFARE_GUEST,
  ...SHEEP,
};
export type GuestId = keyof typeof GUESTS;
/** Someone with a name of their own: who a bubble can belong to. */
export type ComicSpeaker = CharacterId | GuestId;

export const isGuest = (who: string): who is GuestId =>
  Object.prototype.hasOwnProperty.call(GUESTS, who);

/** The room a still of an actor is painted in (figure-room.ts). */
export const roomOf = ({ who }: { who: ComicSpeaker }): Room => ({
  ...ROOM,
  ...(isGuest(who) ? (GUESTS[who] as Guest).room : undefined),
});

/** Whether someone is a Keeper (cast/guest.ts). */
export function isKeeper(who: string): boolean {
  if (!isGuest(who)) return false;
  const { keeper }: Guest = GUESTS[who];
  return keeper === true;
}

/** The shortest someone is drawn, in rig units, if they say (cast/guest.ts). */
export function shortestOf(who: string): number | undefined {
  if (!isGuest(who)) return undefined;
  const { shortest }: Guest = GUESTS[who];
  return shortest;
}

/** Whether someone is a thing, with no face (cast/guest.ts). */
export function isFaceless(who: string): boolean {
  if (!isGuest(who)) return false;
  const { faceless }: Guest = GUESTS[who];
  return faceless === true;
}

/** Whether someone draws its own shadow in a light (cast/guest.ts). */
export function hasOwnShadow(who: string): boolean {
  if (!isGuest(who)) return false;
  const { ownShadow }: Guest = GUESTS[who];
  return ownShadow === true;
}

/** Where someone's face is once their panel has played, unless it is at their
 *  top. */
export const faceOf = (actor: ComicActor) => markedOn(actor, "face");
/** And what it wears there (Guest.crown), the same way. */
export const crownOf = (actor: ComicActor) => markedOn(actor, "crown");

function markedOn(
  actor: ComicActor,
  what: "face" | "crown",
): FaceSpot | undefined {
  const { who } = actor;
  const facing = finalFacing(actor);
  if (!isGuest(who) || facing === "up") return undefined;
  const { [what]: spot }: Guest = GUESTS[who];
  if (!spot || facing === "down") return spot?.front;
  const { left, right, ...rows } = spot.side;
  return facing === "left"
    ? spot.side
    : { ...rows, left: 1 - right, right: 1 - left };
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
