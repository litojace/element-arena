/**
 * The round after its last blow, for dump.ts. The server stops there without
 * putting anyone at rest, and a film shows the break as play so that no
 * round's card covers it: left as they are, the fighters would run on the
 * spot to the last frame. Here they stand, and the winner cheers, as in the
 * game's own break (film-patches.ts). The round's clock stands too: shown as
 * play, the break's three seconds would have the closing ring's red over the
 * whole court.
 */
type Snap = Record<string, any>;

/** A fighter with no move left over: it breathes and blinks where it is. */
const atRest = ({ charge, burrow, ricochet, ...p }: Snap): Snap => ({
  ...p,
  vx: 0,
  vy: 0,
  dashUntil: 0,
  jumpUntil: 0,
});

/** The same snapshots, everyone at rest from the one `end`, and `cheers` the
 * one who won. */
export const restAfter = (snaps: Snap[], end: number): Snap[] =>
  snaps.map((snap, i) =>
    i < end
      ? snap
      : {
          ...snap,
          remaining: snaps[end - 1].remaining,
          overtime: snaps[end - 1].overtime,
          players: snap.players.map(atRest),
          cheers: snap.roundWinner ?? snap.winner ?? undefined,
        },
  );

/** Who still moves in a snapshot from `end` on: nobody may. */
export const stillMoving = (snaps: Snap[], end: number): string[] =>
  snaps
    .slice(end)
    .flatMap((snap, i) =>
      snap.players
        .filter(
          (p: Snap) =>
            p.vx ||
            p.vy ||
            p.dashUntil > snap.time ||
            p.jumpUntil > snap.time ||
            p.charge,
        )
        .map((p: Snap) => `${p.name} in snapshot ${end + i}`),
    );
