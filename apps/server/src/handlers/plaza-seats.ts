import type { Server } from "socket.io";
import type { PlazaGiftGone } from "../../../../packages/shared/src/plaza.js";
import type { Parties } from "../party.js";
import type { PlazaWorld } from "../plaza.js";
import { PlazaSeats } from "../plaza-seats.js";

/*
 * One server's places at the Plaza (plaza-seats.ts), and what a player whose
 * party moved to another copy is sent: that copy's orbs and gift boxes, and
 * `plaza-moved`, which says why the others around them changed. The people,
 * the townsfolk and the ball come with the next snapshot, as they always do.
 */
export const plazaSeats = ({
  io,
  plaza,
  parties,
  chatFriends,
}: {
  io: Server;
  plaza: PlazaWorld;
  parties: Parties;
  /** Each online account's friends (id → name). */
  chatFriends: ReadonlyMap<string, ReadonlyMap<string, string>>;
}) =>
  new PlazaSeats(plaza, {
    partyOf: (id) => parties.of(id),
    friendsOf: (id) => chatFriends.get(id)?.keys() ?? [],
    moved(key, left) {
      const socket = io.sockets.sockets.get(key);
      if (!socket) return;
      const gone: PlazaGiftGone = left.flatMap((g) =>
        g.orbs.map(([orb]): PlazaGiftGone[number] => [g.id, orb, 0]),
      );
      if (gone.length) socket.emit("plaza-gift-gone", gone);
      const gifts = plaza.giftsFor(key);
      if (gifts.length) socket.emit("plaza-gifts", gifts);
      const orbs = plaza.orbsFor(key);
      if (orbs) socket.emit("plaza-orbs", orbs);
      socket.emit("plaza-moved", { why: "party" });
    },
  });
