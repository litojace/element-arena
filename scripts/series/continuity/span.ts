/** A stretch of a film by its seconds, as it is typed: "48-65.5" or
 *  "0:48-1:05.5"; and which shots lie in it. */
export interface Span {
  from: number;
  to: number;
}
/** What of a film a shot takes up, in seconds. */
export interface Lasting {
  from: number;
  lasts: number;
}
/** Two frames of a film are farther apart than this, in seconds. */
const JUST = 0.01;

const TIME = String.raw`(?:\d+:)?\d+(?:\.\d+)?`,
  SPAN = new RegExp(`^(${TIME})-(${TIME})$`);
const secondsOf = (time: string) =>
  time.split(":").reduce((sum, it) => 60 * sum + Number(it), 0);

export const isSpan = (text = "") => SPAN.test(text);
export function spanFrom(text: string): Span {
  const [, from, to] = (SPAN.exec(text) ?? []).map((it) => secondsOf(it));
  if (!(from < to))
    throw new Error(
      `"${text}" is no stretch of a film: say from-to in its seconds, as 48-65 or 0:48-1:05`,
    );
  return { from, to };
}
/** The shots that have a frame in it. */
export function shotsIn<S extends Lasting>(
  shots: readonly S[],
  { from, to }: Span,
): S[] {
  const found = shots.filter(
    (it) => it.from < to - JUST && it.from + it.lasts > from + JUST,
  );
  if (!found.length) {
    const last = shots.at(-1);
    throw new Error(
      `No shot from ${from} to ${to} s: the film ends at ${last ? (last.from + last.lasts).toFixed(1) : 0} s`,
    );
  }
  return found;
}
/** Those, and the shot on either side: a scene's borders are cuts too. */
export function shotsRound<S extends Lasting>(
  shots: readonly S[],
  span: Span,
): S[] {
  const found = shotsIn(shots, span),
    first = shots.indexOf(found[0]);
  return shots.slice(Math.max(0, first - 1), first + found.length + 1);
}
