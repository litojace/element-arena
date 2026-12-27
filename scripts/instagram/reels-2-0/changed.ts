/**
 * Which of the fighters whose drawing changed are in which fight of a Reel
 * (retake.ts): same.ts leaves them out of its comparison there.
 */
type Fight = { film: string; fighters: readonly (readonly string[])[] };

/** By film, those of `names` in it. A name that no fight has is a mistake. */
export function changedIn(
  names: string[],
  fights: Fight[],
): Record<string, string[]> {
  const has = ({ fighters }: Fight, name: string) =>
    fighters.some(([called]) => called === name);
  const nowhere = names.filter((name) => !fights.some((f) => has(f, name)));
  if (nowhere.length)
    throw new Error(
      `nobody is called "${nowhere.join('", "')}" in ${fights.map(({ film }) => film).join(", ")}`,
    );
  return Object.fromEntries(
    fights.map((fight) => [
      fight.film,
      names.filter((name) => has(fight, name)),
    ]),
  );
}
