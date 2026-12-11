import { isRaider } from "../../../../packages/shared/src/raid";
import {
  PET_SKIN_BY_ID,
  type CharacterId,
  type Fighter,
  type PetSkin,
  type Snapshot,
} from "@arena/shared";
import type { RoomSeat } from "../screens/room-view";

/*
 * What the pick room shows, worked out from the room's snapshot and your
 * seat alone (docs/code-health-plan.md, step C0). Pure: no DOM, no module
 * state, so each rule has a unit test (tests/unit/pick-room-data.test.ts).
 * main.ts passes its `state`, `myId` and `selected` in.
 */

/** A fighter's side: its team, else its seat (Free-for-all: everyone alone). */
export function seatTeam(s: Snapshot | undefined, p: Fighter) {
  return (
    p.team ??
    (s?.mode === "ffa"
      ? (s?.players.indexOf(p) ?? 0)
      : (s?.players.indexOf(p) ?? 0) % 2 === 0
        ? 0
        : 1)
  );
}

/** Your pick in this PvP room is locked in (the server's word). */
export function pickLocked(
  s: Snapshot | undefined,
  myId: string,
  selected: CharacterId,
) {
  const me = s?.players.find((p) => p.id === myId);
  return !!me?.locked && me.character === selected;
}

/** Fighters your side shows on the picker's tiles, with who shows them. */
export type PickMates = Partial<
  Record<CharacterId, { name: string; locked: boolean }>
>;

/** 2v2: your teammate's fighter (looking at, or locked in) for the picker. */
export function pickMates(
  s: Snapshot | undefined,
  myId: string,
): PickMates | undefined {
  if (s?.mode !== "teams" || s.phase !== "lobby") return undefined;
  const me = s.players.find((p) => p.id === myId);
  if (!me) return undefined;
  const out: PickMates = {};
  for (const p of s.players) {
    if (p.id === myId || p.veiled || seatTeam(s, p) !== seatTeam(s, me))
      continue;
    const c = p.locked ? p.character : p.browse;
    if (c) out[c] = { name: p.name, locked: !!p.locked };
  }
  return out;
}

/**
 * A raid: what each teammate is playing, on its tile. Never "taken": a raid
 * party may bring the same fighter twice (the server's pickTakenBy is 2v2's
 * rule only).
 */
export function raidPickMates(
  s: Snapshot | undefined,
  myId: string,
): PickMates | undefined {
  if (!s?.raid || s.phase !== "lobby") return undefined;
  const out: PickMates = {};
  for (const p of s.players)
    if (p.id !== myId && isRaider(p))
      out[p.character] = { name: p.name, locked: false };
  return out;
}

/**
 * A seat's pick in a PvP lobby: what you may see of it. Your own and your
 * teammate's fighter (looking at, or locked in); another side's is hidden.
 * `mine` is your own pick as the picker shows it; `art` draws a fighter.
 */
export function seatPickOf(
  p: Fighter,
  myId: string,
  mine: { shown: CharacterId; locked: boolean },
  art: (shown: CharacterId) => string,
): RoomSeat["pick"] {
  if (p.veiled) return { hidden: true, locked: !!p.locked };
  const isMe = p.id === myId;
  const shown = isMe
    ? mine.shown
    : p.locked
      ? p.character
      : (p.browse ?? undefined);
  const locked = isMe ? mine.locked : !!p.locked;
  if (!shown) return { locked };
  return {
    locked,
    character: shown,
    // In the skin (or Colors) they wear, as their fighter will be.
    art: art(shown),
  };
}

/** A pet your side brings, and whether its power works this match. */
export interface PickPetSeat {
  seat: Fighter;
  skin: PetSkin;
  state: "on" | "company" | "asleep";
}

/**
 * The pets your side brings into this PvP match (owner, 6 Dec 2026): yours,
 * and a 2v2 teammate's, from the room's own snapshot (the server read each
 * at join: arena_my_pet). Its power works only when no enemy is a person
 * (Arena.petAwake, docs/pets.md): the empty seats fill with bots when the
 * match starts, so a side whose enemies are all still empty seats keeps it.
 */
export function pickPetSeats(
  s: Snapshot | undefined,
  myId: string,
  now: number,
): PickPetSeat[] {
  const me = s?.players.find((p) => p.id === myId);
  if (!s || !me || s.raid) return [];
  const teams = s.mode === "teams";
  const out: PickPetSeat[] = [];
  const seated = s.players.filter((p) => isRaider(p));
  for (const p of seated) {
    if (
      p.id !== myId &&
      (!teams || p.veiled || seatTeam(s, p) !== seatTeam(s, me))
    )
      continue;
    const skin = p.pet ? PET_SKIN_BY_ID[p.pet.skin] : undefined;
    if (!p.pet || !skin || skin.species !== p.pet.species) continue;
    const powered =
      p.pet.power && (p.pet.until === undefined || now < p.pet.until);
    const people = seated.some(
      (o) => o !== p && seatTeam(s, o) !== seatTeam(s, p),
    );
    out.push({
      seat: p,
      skin,
      state: !powered ? "asleep" : people ? "company" : "on",
    });
  }
  return out;
}
