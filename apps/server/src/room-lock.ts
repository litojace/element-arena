/**
 * Rooms in the public list (Rooms, owner 5 Dec 2026): what the server keeps
 * about a room its host listed. A password is kept only as a salted scrypt
 * hash, in this server's memory, for as long as the room lives: it is never
 * stored, logged or sent to any client.
 */
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const KEY_BYTES = 32;
/** Light enough to check off the game loop (libuv's pool), costly to guess. */
const COST = { N: 1 << 14, r: 8, p: 1 } as const;

export interface RoomLock {
  salt: Buffer;
  hash: Buffer;
}
export interface RoomListingState {
  lock?: RoomLock;
  /** Accounts the host removed: they can't come back into this room. */
  removed: Set<string>;
}

const derive = (password: string, salt: Buffer) =>
  new Promise<Buffer>((resolve, reject) =>
    scrypt(password.normalize("NFC"), salt, KEY_BYTES, COST, (error, key) =>
      error ? reject(error) : resolve(key),
    ),
  );

export async function lockWith(password: string): Promise<RoomLock> {
  const salt = randomBytes(16);
  return { salt, hash: await derive(password, salt) };
}

export async function opens(lock: RoomLock, password: string) {
  const key = await derive(password, lock.salt);
  return key.length === lock.hash.length && timingSafeEqual(key, lock.hash);
}
