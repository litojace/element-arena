/**
 * Dens (owner, 4 Dec 2026; docs/lobby-dens.md): the room behind your party
 * on the Lobby's stage. You pick yours; friends in your party see the
 * leader's. Three are free, four open by level, one is bought with coins,
 * and the later a den opens, the more there is to see and the more it moves
 * (owner: "phòng mua được tương xứng với level và giá tiền").
 *
 * In code a den is never a "room": a room is the leader's private match room
 * (party.room, the party-room event).
 *
 * The database sells, charges and checks (migrations
 * 20261205120000_lobby_dens.sql, 20261222130000_snow_cabin_level.sql and
 * 20270102220000_rooftop_den_level.sql);
 * this list is what the client shows and the game server accepts, and
 * tests/integration/lobby-dens.test.ts holds the two together.
 */
export const DEN_IDS = [
  "club",
  "locker",
  "tree",
  "dojo",
  "beach",
  "cabin",
  "roof",
  "space",
] as const;
export type DenId = (typeof DEN_IDS)[number];
export const isDenId = (v: unknown): v is DenId =>
  typeof v === "string" && (DEN_IDS as readonly string[]).includes(v);

/** Every player starts in it, and a guest sees it when the leader has none. */
export const DEFAULT_DEN: DenId = "club";

export type DenUnlock =
  | { kind: "free" }
  | { kind: "level"; level: number }
  | { kind: "coins"; price: number };

export interface DenInfo {
  /** As English names it; the player's language comes from the client's i18n. */
  name: string;
  unlock: DenUnlock;
}
/**
 * In the order the picker shows them: free, then by level, then by price.
 * Prices sit beside the Shop's skins (Rare 1,700, Epic 4,000 coins
 * since 2.0; docs/economy-review.md): the dearest den stays under an Epic.
 */
export const DENS: Record<DenId, DenInfo> = {
  club: { name: "Clubhouse", unlock: { kind: "free" } },
  locker: { name: "Locker Room", unlock: { kind: "free" } },
  tree: { name: "Treehouse", unlock: { kind: "free" } },
  dojo: { name: "Dojo", unlock: { kind: "level", level: 8 } },
  beach: { name: "Beach Hut", unlock: { kind: "level", level: 15 } },
  cabin: { name: "Snow Cabin", unlock: { kind: "level", level: 15 } },
  roof: { name: "Rooftop", unlock: { kind: "level", level: 40 } },
  space: { name: "Space Deck", unlock: { kind: "coins", price: 3500 } },
};

/**
 * Your dens as the server tells them: the one you chose, and those that are
 * yours: bought, or opened by your level (an app built when a den now
 * opened by level cost coins looks for it here).
 */
export interface DenState {
  den: DenId;
  owned: DenId[];
}

/** A server answer read safely: unknown ids are dropped, a missing den is the default. */
export function denStateOf(v: unknown): DenState {
  const o = (v ?? {}) as { den?: unknown; owned?: unknown };
  return {
    den: isDenId(o.den) ? o.den : DEFAULT_DEN,
    owned: Array.isArray(o.owned) ? o.owned.filter(isDenId) : [],
  };
}

/**
 * Whether you may stand in a den: free, yours (one bought stays yours at any
 * level, even if it opens by level now), or your level reaches it.
 */
export function denOpen(id: DenId, level: number, owned: readonly DenId[]) {
  const unlock = DENS[id].unlock;
  if (unlock.kind === "free" || owned.includes(id)) return true;
  return unlock.kind === "level" && level >= unlock.level;
}
