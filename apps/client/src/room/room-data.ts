import { serverText } from "../i18n/server-text";
import { challengeOf, challengeRoom } from "../spire/weekly/challenge";
import { actionLabel, controlPrefs, skillLabels } from "../controls";
import { accountsUI, myId, selected, state } from "../app/app-state";
import { masteryMatches } from "../fighter-selection";
import {
  RoomMode as RoomKind,
  type RoomData,
  type RoomSeat,
} from "../screens/room-view";
import { isFfa, isTeams, teamOf } from "./teams";
import { isRaider } from "../../../../packages/shared/src/raid";
import {
  PETS,
  PET_POWERS,
  PET_SKIN_BY_ID,
  roundsNeeded,
  type Fighter,
} from "../../../../packages/shared/src/index";
import { framedAvatar, identityPortrait, portraitAvatar } from "../portraits";
import { identityOf } from "../app/identity";
import { photoIdOf } from "../../../../packages/shared/src/avatars";
import { arcadeName, petSkinName } from "../cosmetic-names";
import { translated } from "../i18n";
import { ARCADE_EVENTS } from "../../../../packages/shared/src/arcade";
import {
  pickLocked,
  pickMates,
  pickPetSeats,
  raidPickMates,
  seatPickOf,
} from "./pick-room-data";
import { type PickPet } from "../screens/pick-room-view";
import { pricesNow } from "../screens/price-list";
import { petSvgById } from "../pets/pet-art";
import { teamUpNote } from "./rooms-list";
import { roomMenuOpen } from "./room-view";
import { pickShown } from "./pick-rig";

/*
 * What the room and the pick room show, from the latest snapshot
 * (docs/code-health-plan.md, step D2): the roster, the seats, your
 * teammates' picks, the pets, the pet faces. Moved out of main.ts as it was.
 */

/** The roster's data, shared by the hub's Fighters screen and the rooms. */
export function rosterData() {
  const bindings = controlPrefs().bindings;
  return {
    playing: selected,
    matches: masteryMatches,
    owned: accountsUI.economy?.owned ?? [],
    prices: pricesNow(accountsUI.economy),
    looks: accountsUI.economy?.looks ?? {},
    look: accountsUI.raidLook ?? {},
    keys: {
      skills: skillLabels(bindings),
      basic: actionLabel(bindings, "basic"),
      dash: actionLabel(bindings, "dash"),
      jump: actionLabel(bindings, "jump"),
    },
  };
}
/** What the room's seats column shows. */
export function roomData(watch: boolean): RoomData {
  const s = state!;
  const mode: RoomKind = s.raid
    ? "raid"
    : isFfa()
      ? "ffa"
      : isTeams()
        ? "teams"
        : "duel";
  const players = s.players.filter((p) => isRaider(p));
  const hostId = players[0]?.id;
  const me = players.find((p) => p.id === myId);
  const challenge = challengeOf(s.raid?.spire);
  return {
    mode,
    watch,
    code: s.code,
    boss: s.raid?.boss,
    spire: s.raid?.spire
      ? {
          problem: s.raid.spire.problem && serverText(s.raid.spire.problem),
          zone: s.raid.spire.zone,
          challenge: challenge && challengeRoom(challenge),
        }
      : undefined,
    rounds: roundsNeeded(s.mutators, s.introRounds),
    random: !!s.mutators?.includes("random"),
    seats: players.map((p, i) => {
      const character = p.id === myId ? selected : p.character;
      const scope = `room-${watch ? "watch" : "seat"}-${i}`;
      // PvP: the seat shows the player (frame and initial), and their pick
      // beside it: yours and your teammate's, never another side's
      // (docs/hidden-picks.md).
      const pvp = mode !== "raid";
      return {
        id: p.id,
        name: p.name,
        character,
        avatar: pvp
          ? identityPortrait(identityOf(p, character))
          : framedAvatar(identityOf(p, character), scope),
        ready: p.ready,
        connected: p.connected,
        host: p.id === hostId,
        me: p.id === myId,
        team: mode === "teams" ? (teamOf(p) === 1 ? 1 : 0) : undefined,
        // No mastery flair in a room: the seat is the player and their
        // pick (owner, 18 Nov: nobody reads it).
        pick: pvp ? seatPick(p, scope) : undefined,
        reportPhoto:
          p.id !== myId && !watch
            ? (photoIdOf(p.avatar) ?? undefined)
            : undefined,
      };
    }),
    host: !watch && hostId === myId,
    arcade: s.arcade
      ? {
          name: arcadeName(s.arcade.id),
          text: translated(
            `progress.journey.arcade.${s.arcade.id}.text`,
            ARCADE_EVENTS[s.arcade.id].text,
          ),
        }
      : undefined,
    teamUp:
      mode === "teams" && me
        ? teamUpNote({ ...me, character: selected, locked: true })
        : "",
    watchers: s.watchers ?? [],
    menu: roomMenuOpen,
    listed: s.listing,
    unranked: !!s.unranked,
    botsFill: !!s.botsFill,
  };
}
/**
 * A seat's pick in a PvP lobby: what you may see of it. Your own and your
 * teammate's fighter (looking at, or locked in); another side's is hidden.
 */
// The pick room's rules live in room/pick-room-data.ts (pure, tested);
// these pass in this page's room, seat and fighter.
function seatPick(p: Fighter, scope: string): RoomSeat["pick"] {
  return seatPickOf(p, myId, { shown: pickShown(), locked: myLocked() }, (c) =>
    portraitAvatar(identityOf(p, c), `${scope}-pick`),
  );
}
export function myLocked() {
  return pickLocked(state, myId, selected);
}
export function mateData() {
  return pickMates(state, myId);
}
export function raidMates() {
  return raidPickMates(state, myId);
}
/** The pets your side brings (pickPetSeats); their faces' art loads here,
 * before the match, never during it. */
export function pickPets(): Record<string, PickPet> {
  const out: Record<string, PickPet> = {};
  for (const { seat: p, skin, state: petState } of pickPetSeats(
    state,
    myId,
    Date.now(),
  )) {
    const power = PETS[skin.species].power;
    out[p.id] = {
      art: pickPetFace(skin.id, p.id),
      name: petSkinName(skin),
      species: PETS[skin.species].name,
      rarity: skin.rarity,
      power: {
        name: translated(
          `progress.pets.power.${power}`,
          PET_POWERS[power].name,
        ),
        text: translated(
          `progress.pets.power.${power}.text`,
          PET_POWERS[power].text,
        ),
      },
      state: petState,
    };
  }
  return out;
}
/** Where each species' face sits in its art (x y width height of 100). */
const PET_FACE: Record<string, string> = {
  sproutling: "16 24.5 68 68",
  quillpup: "16 14 68 68",
  shellkin: "22 40 60 60",
};
const pickPetFaces = new Map<string, string>();
/** A pet's face for the pick room (the pets' art is in the startup script). */
function pickPetFace(skin: string, seat: string) {
  const key = `${skin}|${seat}`;
  const known = pickPetFaces.get(key);
  if (known !== undefined) return known;
  // Its head fills the ring: the art's square, cut to where each species'
  // face is (measured on the Classic look; the skins share its shape).
  const species = PET_SKIN_BY_ID[skin]?.species;
  const face = petSvgById(skin, {
    scope: `pick-${pickPetFaces.size}`,
    shadow: false,
    className: "pr-pet-art",
  }).replace(
    'viewBox="0 0 100 100"',
    `viewBox="${PET_FACE[species ?? ""] ?? "0 0 100 100"}"`,
  );
  pickPetFaces.set(key, face);
  return face;
}
