/** What costs much to paint, kept while it is asked for again: only the last
 *  few of it. (A camera on its way asks for a new one each frame: all of them
 *  kept fill the page's memory until it crashes.) */
export function lastFew<T>(few: number) {
  const kept = new Map<string, T>();
  return (key: string, make: () => T): T => {
    if (kept.has(key)) return kept.get(key)!;
    const made = make();
    if (kept.size >= few) kept.delete(kept.keys().next().value!);
    kept.set(key, made);
    return made;
  };
}
