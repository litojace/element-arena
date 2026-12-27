/**
 * What a comic's places need decoded before it opens (soundscapes/): their
 * beds, and the sounds heard now and then. Its cues' are comic-cues.ts's.
 */
import type { SoundId } from "../../sounds/sound-files";
import type { Comic } from "./comic-types";
import { cueRecordings } from "./cues/takes";
import { placeOf } from "./soundscapes";
import { PLACES } from "./soundscapes/places";

const placesIn = (comic: Comic) => [
  ...new Set(
    comic.pages
      .flatMap((page) => page.panels.map(placeOf))
      .filter((place) => place !== undefined),
  ),
];

/** The beds a comic's pages have behind them, each once. */
export const comicBeds = (comic: Comic): SoundId[] => [
  ...new Set(
    placesIn(comic).flatMap((id) => PLACES[id].beds.map((b) => b.bed)),
  ),
];

/** The recordings its places play now and then, each once. */
export const strayRecordings = (comic: Comic): SoundId[] => [
  ...new Set(
    placesIn(comic)
      .flatMap((id) => PLACES[id].strays ?? [])
      .flatMap((stray) => cueRecordings(stray.cue)),
  ),
];
