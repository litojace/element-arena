/**
 * What a comic's places need decoded before it opens (soundscapes/): their
 * beds. Its cues' are comic-cues.ts's.
 */
import { tuneOf } from "../../music/chapter-tunes";
import type { SoundId } from "../../sounds/sound-files";
import type { Comic } from "./comic-types";
import { placeOf } from "./soundscapes";
import { PLACES } from "./soundscapes/places";

const placesIn = (comic: Comic) => [
  ...new Set(
    comic.pages
      .flatMap((page) => page.panels.map(placeOf))
      .filter((place) => place !== undefined),
  ),
];

/** Whether some page of a comic may have no music (comic-music.ts). */
const quietSomewhere = (comic: Comic) =>
  !tuneOf(comic.id.split(".")[0]) ||
  comic.pages.some((page) =>
    page.panels.some((panel) => panel.sound?.music?.mood === "silent"),
  );

/** The beds a comic's pages have behind them, each once: none under music. */
export const comicBeds = (comic: Comic): SoundId[] =>
  quietSomewhere(comic)
    ? [
        ...new Set(
          placesIn(comic).flatMap((id) => PLACES[id].beds.map((b) => b.bed)),
        ),
      ]
    : [];
