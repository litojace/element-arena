/** The shots a command names: by a stretch of the film's seconds, one by one by
 *  their names, or all of them. */
import { isSpan, shotsIn, shotsRound, spanFrom, type Lasting } from "./span";

export function askedShots<S extends Lasting & { name: string }>(
  all: readonly S[],
  asked: readonly string[],
  { borders = false } = {},
): S[] {
  const [first] = asked;
  if (!first) return [...all];
  if (asked.length === 1 && isSpan(first))
    return (borders ? shotsRound : shotsIn)(all, spanFrom(first));
  return asked.map((name) => {
    const found = all.find((it) => it.name === name);
    if (!found)
      throw new Error(
        `The film has no shot "${name}": it has ${all.map((it) => it.name).join(" ")}`,
      );
    return found;
  });
}
/** The shots of a film one after the other, each with the second it starts at. */
export function oneByOne<S extends { lasts: number }>(shots: readonly S[]) {
  let at = 0;
  return shots.map((shot) => {
    const from = at;
    at += shot.lasts;
    return { ...shot, from };
  });
}
