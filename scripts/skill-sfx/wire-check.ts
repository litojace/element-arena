import type { WireSnapshot } from "@arena/shared";

/**
 * Stops a sound render given snapshots straight from the simulation. The
 * game reads the wire's (`packSnapshot`), which name an ability by its id;
 * a full snapshot's zones and shots have none, and the game leaves out what
 * it doesn't know. The render would lose every bed, pulse and ending
 * without a word.
 */
export function checkWire(snaps: readonly WireSnapshot[], file: string) {
  snaps.forEach((snap, i) => {
    for (const kind of ["zones", "projectiles"] as const)
      if (snap[kind].some((thing) => !thing.abilityId))
        throw new Error(
          `${file}: snapshot ${i} has ${kind} without an abilityId. ` +
            "Save each snapshot through packSnapshot(arena.snapshot()).",
        );
  });
}
