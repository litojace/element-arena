// Where a raid's boss stands, found by opening the server's own raid room and
// letting it live: a few of its places are written only in the room's code.
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import {
  RAID_BOSS_TRAITS,
  type RaidBossId,
  type RaidTrait,
  type RaidVariant,
} from "../../packages/shared/src/raid";
import type { RaidWorldId } from "../../apps/client/src/world-art";
import { windowRound, type Spot, type Window } from "./windows";

/** A fight's boss is the raid's, or the Ascendant of the Spire's boss floor. */
export type Fight = "raid" | "ascendant";
export const FIGHTS: readonly Fight[] = ["raid", "ascendant"];
const variantOf = (fight: Fight): RaidVariant | undefined =>
  fight === "ascendant" ? fight : undefined;

/** A raid's party is at most this many (they start on the court's left). */
const PARTY = 4;
const CHAPTERS = [1, 2, 3];
/** How long each chapter is watched (s): twice round its slowest sway. */
const WATCH = 80;
const TICK = 1 / 30;

/** The room's insides this file and the reader's test look at. */
type Room = ReturnType<typeof createRaidArena> & {
  started: boolean;
  nextAttack: number;
  setupArena(): void;
};

/** A raid's room as its fight starts, with a full party. */
export function openRoom(
  boss: RaidBossId,
  fight: Fight,
  trait?: RaidTrait,
): Room {
  const room = createRaidArena("LAYOUT", boss, {
    variant: variantOf(fight),
  }) as unknown as Room;
  for (let i = 0; i < PARTY; i++) room.add(`p${i}`, `P${i}`, "terradon");
  room.configure();
  room.start();
  if (trait) {
    room.raid.trait = trait;
    room.setupArena();
  }
  return room;
}

/** A raid arena by the name its pictures go by. */
export type RaidArenaId = RaidWorldId;
/** The arena a boss is fought in. The room calls Cragmuff's coliseum
 * "classic", as the duel court it once shared. */
export function arenaOf(boss: RaidBossId): RaidArenaId {
  const id = openRoom(boss, "raid").arenaId;
  return id === "classic" ? "raid-coliseum" : (id as RaidArenaId);
}

const bossesOf = (room: Room) => room.players.filter((p) => p.raidBoss);
const spotOf = ({ x, y }: Spot): Spot => ({ x, y });

/** Lives through a chapter in which the boss never attacks: where it is, tick
 * by tick. */
function* watch(room: Room, chapter: number) {
  room.phase = "playing";
  room.deadline = Infinity;
  room.started = true;
  room.raid.phase = chapter;
  for (let t = 0; t < WATCH; t += TICK) {
    room.nextAttack = Infinity;
    // Nobody falls: the watch would end.
    for (const p of room.players) if (!p.raidBoss) p.hp = 1e4;
    room.tick(TICK);
    yield* bossesOf(room).map(spotOf);
  }
}

export interface BossPlaces {
  /** Where it steps onto the court (the Storm Twins are two). */
  starts: Spot[];
  /** Where its feet are between attacks, in any chapter and trait. An attack
   * may take it anywhere on the court. */
  rests: Window;
  /** How wide it stands: its hit circle's radius, px. */
  body: number;
}
export function bossPlaces(boss: RaidBossId, fight: Fight): BossPlaces {
  const room = openRoom(boss, fight),
    bosses = bossesOf(room);
  const been: Spot[] = bosses.map(spotOf);
  for (const trait of RAID_BOSS_TRAITS[boss] ?? [])
    for (const chapter of CHAPTERS) {
      const at = [...watch(openRoom(boss, fight, trait), chapter)];
      const [x0, x1, y0, y1] = windowRound(at);
      been.push({ x: x0, y: y0 }, { x: x1, y: y1 });
    }
  const [x0, x1, y0, y1] = windowRound(been);
  return {
    starts: bosses.map(spotOf),
    rests: [Math.floor(x0), Math.ceil(x1), Math.floor(y0), Math.ceil(y1)],
    body: room.hitRadius(bosses[0]),
  };
}

/** Where a party stands as the fight starts. */
export const raiderStarts = (boss: RaidBossId, fight: Fight) =>
  openRoom(boss, fight)
    .players.filter((p) => !p.raidBoss)
    .map(spotOf);
