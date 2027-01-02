/**
 * A tile that can't be opened yet answers a tap with a short shake of its
 * head, where its own words say why (themes/poster/play-modes.css, .is-nope).
 */
export function sayNo(tile: HTMLElement) {
  tile.classList.remove("is-nope");
  // Read its size, so a second tap shakes it again.
  void tile.offsetWidth;
  tile.classList.add("is-nope");
}
