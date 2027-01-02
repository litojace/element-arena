/**
 * What a player's build of the game can read, as it says when it connects
 * (apps/client/src/networking/client-caps.ts). An iPhone app carries its own
 * copy of the client, so older builds stay on what they understand.
 */
import type { Server, Socket } from "socket.io";

export interface ClientReads {
  /** The court data it knows (COURTS_VERSION). */
  courts: number;
  /** The Spire's rare blessings it knows (SPIRE_RARES_VERSION). */
  rares: number;
  /** How raid bosses open (RAID_DOORS_VERSION). */
  doors: number;
}
/** From the connection's auth; 0 for what it doesn't mention. */
export function clientReads(auth: unknown): ClientReads {
  const said = (auth ?? {}) as Partial<Record<keyof ClientReads, unknown>>;
  const number = (v: unknown) =>
    typeof v === "number" && Number.isFinite(v) ? v : 0;
  return {
    courts: number(said.courts),
    rares: number(said.rares),
    doors: number(said.doors),
  };
}

interface Seat {
  code: string;
  id: string;
  socketId: string | null;
}
export type SeatReads = (
  room: { code: string },
  id: string,
  what: keyof ClientReads,
) => number | undefined;
/**
 * What the client in a room's seat reads; undefined while nobody is at it
 * (away right now, a bot), which the caller settles.
 */
export const seatReads =
  (io: Server, sessions: ReadonlyMap<string, Seat>): SeatReads =>
  (room, id, what) => {
    for (const s of sessions.values())
      if (s.code === room.code && s.id === id) {
        const socket: Socket | undefined = s.socketId
          ? io.sockets.sockets.get(s.socketId)
          : undefined;
        return socket?.data[what] as number | undefined;
      }
    return undefined;
  };
