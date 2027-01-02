/**
 * Where a story comic is read without its music (reading-music.ts): its
 * silences, the places that want quiet, and what those leave. It names no
 * recording, so the comics' data (comics.ts) loads where no sound file does.
 */
import type { Comic, ComicPanel } from "./comic-types";
import { placeOf, silenceOf } from "./soundscapes";
import { PLACES } from "./soundscapes/places";

/** Why no music is under a panel, if none is on purpose. */
export function withoutMusic(panel: ComicPanel): string | undefined {
  const place = placeOf(panel);
  return (
    silenceOf(panel) ?? panel.sound?.noMusic ?? (place && PLACES[place].noMusic)
  );
}

const AFTER_THE_NOTE =
  "The eighth note is the one its piece never plays: none from there on.";
const ALONE = "Alone among panels without: it would come only to go again.";

/**
 * The comic with why there is no music written on the panels that have none
 * because of others. (On the panel itself: the stage shows copies of them.)
 */
export function withMusicRests(comic: Comic): Comic {
  const panels = comic.pages.flatMap((page) => page.panels);
  const note = panels.findIndex(({ cues }) =>
    cues?.some(({ cue }) => cue === "eighthNote"),
  );
  const end = note < 0 ? panels.length : note;
  const has = panels.map((p, i) => i < end && !withoutMusic(p));
  const why = (i: number) => {
    if (i >= end) return AFTER_THE_NOTE;
    if (panels.length > 1 && has[i] && !has[i - 1] && !has[i + 1]) return ALONE;
  };
  let i = 0;
  return {
    ...comic,
    pages: comic.pages.map((page) => ({
      ...page,
      panels: page.panels.map((panel) => {
        const noMusic = why(i++);
        return noMusic
          ? { ...panel, sound: { ...panel.sound, noMusic } }
          : panel;
      }),
    })),
  };
}
