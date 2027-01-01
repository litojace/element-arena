/**
 * Whoever sits is on the ground with its seat, its feet and its tail alike
 * (the owner, on Cindrake by the flour sacks, who hung in the air: its body
 * had not come down with its legs, and its tail lay lower than both).
 * Measured by engine/on-its-seat.ts.
 */
/** In rig units: so far from the ground the seat may be, from the lower of its
 *  feet; and so much lower than the seat its tail. */
const GIVES = { ground: 1.3, feet: 1.6, tail: 0.6 } as const;

export interface SeatRows {
  /** How far under the ground each one's lowest row is, in rig units. */
  seat: number;
  feet: number;
  tail?: number;
}
/** What is wrong with a seat whose parts end there. */
export function seatFaults({ seat, feet, tail }: SeatRows): string[] {
  const far = (n: number) => `${Math.abs(n).toFixed(1)} rig units`,
    apart = feet - seat,
    hangs = tail === undefined ? 0 : tail - seat;
  return [
    ...(Math.abs(seat) > GIVES.ground
      ? [`its seat is ${far(seat)} ${seat < 0 ? "over" : "under"} the ground`]
      : []),
    ...(Math.abs(apart) > GIVES.feet
      ? [`its feet are ${far(apart)} ${apart < 0 ? "over" : "under"} its seat`]
      : []),
    ...(hangs > GIVES.tail
      ? [`its tail lies ${far(hangs)} lower than its seat`]
      : []),
  ];
}
