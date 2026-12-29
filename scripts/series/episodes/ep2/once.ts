/** Something heavy that is the same for every shot: made when it is first asked
 *  for, and kept. */
export function once<T>(make: () => T): () => T {
  let made: { it: T } | undefined;
  return () => (made ??= { it: make() }).it;
}
