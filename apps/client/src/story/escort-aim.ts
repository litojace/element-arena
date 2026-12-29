/**
 * Where you look while you keep someone (story/escort.ts): on a phone or a
 * controller your fighter faces the nearest foe, and with none on the court
 * it faces the one it looks after, not wherever it last aimed. In the second
 * "Shh" gives the two of them to look at each other, it does so whatever
 * your cursor points at.
 */
import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";

type Told = Pick<Snapshot, "story" | "players">;

/** The one you look after, if this stage has one. */
export function escortOf({ story, players }: Told): Fighter | undefined {
  const id = story?.escort?.id;
  return id ? players.find((p) => p.id === id) : undefined;
}

/** Fawnfare, in the second you look at each other. */
export const eyeToEye = (state: Told) =>
  state.story?.shy?.step === "look" ? escortOf(state) : undefined;
