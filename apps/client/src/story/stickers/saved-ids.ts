/** Lists of ids the stickers keep on this device: picks, packs seen. */

/** The list kept under `key`, or null when there is none to read. */
export function savedIds(key: string): string[] | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(saved)
      ? saved.filter((id): id is string => typeof id === "string")
      : null;
  } catch {
    return null;
  }
}

export function saveIds(key: string, ids: readonly string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    /* No storage: for this visit. */
  }
}
