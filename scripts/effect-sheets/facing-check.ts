/** Which way a fighter is drawn, picture by picture (undefined: not drawn). */
export type Facings = readonly (string | undefined)[];

/** A turn undone sooner than this is a twitch, not a turn (s). */
export const TWITCH = 0.25;

/**
 * Where a fighter's drawn facing changes and is back within `TWITCH`, as the
 * picture it first changed in. `fps` pictures are shown a second.
 */
export function facingTwitches(facings: Facings, fps: number): number[] {
  const found: number[] = [];
  for (let i = 1; i < facings.length; i++) {
    const before = facings[i - 1];
    if (facings[i] === before) continue;
    const back = facings.indexOf(before, i + 1);
    if (back > 0 && (back - i) / fps <= TWITCH) found.push(i);
  }
  return found;
}

/** Fails a film in which a fighter twitches, naming who and when. */
export function expectSteadyFacing(film: Record<string, Facings>, fps: number) {
  if (!Object.values(film).some((facings) => facings.some(Boolean)))
    throw new Error("No facing was read: nothing in this film is checked");
  const said = Object.entries(film).flatMap(([id, facings]) => {
    const at = facingTwitches(facings, fps);
    return at.length
      ? [`${id} at ${at.map((i) => `${(i / fps).toFixed(2)} s`).join(", ")}`]
      : [];
  });
  if (said.length)
    throw new Error(
      `A fighter turns and turns back within ${TWITCH} s: ${said.join("; ")}`,
    );
}
