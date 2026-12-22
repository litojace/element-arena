/**
 * Your Keepers (packages/shared/src/den-keepers.ts): who you befriended and
 * who is in, as the server told it last. The Lobby's stage, the den
 * sheet and your party read it here; only this module changes it.
 */
import {
  denKeepersOf,
  MOVE_IN_UNTIL,
  moveKeeper,
  NO_KEEPERS,
  type DenKeepers,
} from "../../../../../packages/shared/src/den-keepers";
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

const PATH = "/api/account/den-keepers";
type Api = (path: string, body?: unknown) => Promise<unknown>;

let mine: DenKeepers = NO_KEEPERS;
/** Whose they are, so an answer for another login never lands. */
let owner: string | undefined;
/** Choices reach the server in the order they were made. */
let asks: Promise<unknown> = Promise.resolve();

/** As the server has them: what your party is told follows this one. */
let saved: DenKeepers = NO_KEEPERS;

export const myKeepers = () => mine;
export const savedKeepers = () => saved;

/**
 * Whether a friend is in the den, or will be once its win has been read:
 * else it waits in the den sheet.
 */
export const movesIn = (id: RaidBossId) =>
  mine.friends.includes(id)
    ? mine.home.includes(id)
    : mine.home.length < MOVE_IN_UNTIL;

/** Signed out, or another login: nobody's until they are read. */
export function forgetKeepers() {
  owner = undefined;
  mine = saved = NO_KEEPERS;
}

/** Read them for a login. */
export async function loadKeepers(
  account: string,
  api: Api,
  changed: () => void,
) {
  owner = account;
  const told = denKeepersOf(await api(PATH));
  if (owner !== account) return;
  mine = saved = told;
  changed();
}

/**
 * Call a Keeper in or send it out. It moves at once; refused or
 * unreachable, it goes back and the error is the caller's to show.
 */
export async function setKeeperHome(
  id: RaidBossId,
  home: boolean,
  api: Api,
  changed: () => void,
) {
  const account = owner;
  mine = moveKeeper(mine, id, home);
  const shown = mine;
  changed();
  const sent = asks.then(() => api(PATH, { keeper: id, home }));
  asks = sent.catch(() => {});
  try {
    const told = denKeepersOf(await sent);
    // A newer choice is on its way: its answer is the one that counts.
    if (owner !== account) return;
    saved = told;
    if (mine === shown) mine = told;
    changed();
  } catch (error) {
    if (owner === account && mine === shown) {
      mine = saved;
      changed();
    }
    throw error;
  }
}
