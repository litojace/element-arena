/**
 * Where each backdrop is heard when its page says nothing (soundscape.ts),
 * and the backdrops with nothing behind them. By name, not checked against
 * the pictures of this build: a chapter that joins later has its line here
 * first (tests/unit/story-soundscapes.test.ts wants one for every backdrop
 * a comic uses).
 */
import type { PlaceId } from "./places";

/** `place` for each of these backdrops. */
const at = (place: PlaceId, ...backdrops: string[]) =>
  Object.fromEntries(backdrops.map((b) => [b, place]));

export const BACKDROP_PLACES: Readonly<Partial<Record<string, PlaceId>>> = {
  // Chapter 1, Stonewool Vale.
  ...at("vale-day", "vale-wide", "vale-medium", "vale-close", "burst"),
  ...at("vale-day", "well-dry", "well-full", "square-wakes"),
  ...at("village-asleep", "square-asleep", "square-told", "square-told-asleep"),
  ...at("vale-evening", "dusk-well"),
  ...at("vale-night", "well-night"),
  ...at("under-the-vale", "hollow"),
  ...at("among-columns", "columns-dug"),
  ...at("high-stone", "heights", "spire-view"),
  ...at("canyon", "canyon", "gate-shut", "gate-rising", "gate-open"),
  ...at("camp", "camp"),
  ...at("coliseum-day", "arena-day"),
  ...at("coliseum-full", "arena-full"),
  ...at("coliseum-evening", "arena-late", "arena-full-late"),
  ...at("coliseum-night", "arena-night"),
  // Chapter 2, Pearlwater Shallows.
  ...at("shore-tide-out", "shallows-wide", "shallows-low-tide"),
  ...at("shore-tide-out", "shallows-bakery", "shallows-dock-end"),
  ...at("shore-tide-out", "shallows-flats", "shallows-stowaways"),
  ...at("shore-tide-in", "shallows-surging", "shallows-flooded"),
  ...at("shore-tide-in", "shallows-flooded-close", "shallows-wreck"),
  ...at("shore-tide-in", "shallows-road", "shallows-island-rising"),
  ...at("shore-tide-in", "shallows-island-tide"),
  ...at("reeds", "shallows-pool", "shallows-seedlings", "shallows-marsh"),
  ...at("reeds", "shallows-court-close"),
  ...at("sea-temple", "shallows-rim", "shallows-throne", "shallows-court"),
  ...at("under-water", "shallows-below", "shallows-below-close"),
  ...at("harbor-evening", "shallows-evening"),
  ...at("sea-night", "shallows-idol-steps", "shallows-idol-note"),
  ...at("sea-night", "shallows-idol-top", "shallows-idol-top-lit"),
  ...at("sea-night", "shallows-idol-top-moonless", "shallows-night-boat"),
  // Chapter 3, Inkwell Gardens.
  ...at("gardens-landing", "gardens-wide-copies", "gardens-wide-lit"),
  ...at("gardens-night", "gardens-wide-close", "gardens-wide-crowded"),
  ...at("gardens-night", "gardens-wide-few", "gardens-wide-catch"),
  ...at("gardens-night", "gardens-path-close", "gardens-lane"),
  ...at("gardens-night", "gardens-row-lamp", "gardens-row-window"),
  ...at("gardens-night", "gardens-row-dusk", "gardens-doorway"),
  ...at("gardens-night", "gardens-doorway-lit", "gardens-gate"),
  ...at("gardens-night", "gardens-gate-hands", "gardens-gate-dark"),
  ...at("teahouse", "gardens-teahouse", "gardens-teahouse-close"),
  ...at("workshop", "gardens-workshop"),
  ...at("lantern-yard", "gardens-yard-crowd", "gardens-yard-hung"),
};

/** Backdrops that are silent, each with why. */
const nowhere = (why: string, ...backdrops: string[]) =>
  Object.fromEntries(backdrops.map((b) => [b, why]));

export const BACKDROP_SILENCES: Readonly<Partial<Record<string, string>>> = {
  ...nowhere(
    "The tally of the notes: only the Keeper's note is heard.",
    ...[1, 2, 3, 4, 5, 6, 7].map((n) => `hum-${n}`),
    "hum-cards",
  ),
  ...nowhere(
    "In the dark there is only the small hum, for whoever listens.",
    "black",
  ),
  ...nowhere("A shape in the dark: what comes next has no place yet.", "close"),
  ...nowhere(
    "The picture is the inside of a cup: the room goes away.",
    "gardens-cup",
    "gardens-cup-tips",
  ),
};
