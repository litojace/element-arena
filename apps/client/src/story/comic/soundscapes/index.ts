/**
 * Which place each panel of a comic is heard in, and a chapter's sheet of
 * sounds laid over its panels. A chapter's sheet is a file of its own
 * beside this one and one line here.
 */
import type { Comic, ComicPanel } from "../comic-types";
import { BACKDROP_PLACES, BACKDROP_SILENCES } from "./backdrops";
import { CHAPTER_1_SHEETS } from "./chapter-1";
import { CHAPTER_2_SHEETS } from "./chapter-2";
import { CHAPTER_3_SHEETS } from "./chapter-3";
import { CHAPTER_4_SHEETS } from "./chapter-4";
import { CHAPTER_5_SHEETS } from "./chapter-5";
import { CHAPTER_6_SHEETS } from "./chapter-6";
import { CHAPTER_7_SHEETS } from "./chapter-7";
import { FINALE_SHEETS } from "./finale";
import type { PlaceId } from "./places";
import type { ComicSheet } from "./soundscape";

/** Every chapter's sheet, by comic id. */
export const SOUND_SHEETS: Readonly<Record<string, ComicSheet>> = {
  ...CHAPTER_1_SHEETS,
  ...CHAPTER_2_SHEETS,
  ...CHAPTER_3_SHEETS,
  ...CHAPTER_4_SHEETS,
  ...CHAPTER_5_SHEETS,
  ...CHAPTER_6_SHEETS,
  ...CHAPTER_7_SHEETS,
  ...FINALE_SHEETS,
};

/** Why nothing is heard behind a panel, if nothing is on purpose. */
export function silenceOf({ sound, backdrop }: ComicPanel): string | undefined {
  if (sound?.place) return undefined;
  return sound?.silent ?? BACKDROP_SILENCES[backdrop];
}

/** Where a panel is heard; none: it is silent (silenceOf says why). */
export function placeOf(panel: ComicPanel): PlaceId | undefined {
  if (silenceOf(panel)) return undefined;
  return panel.sound?.place ?? BACKDROP_PLACES[panel.backdrop];
}

/** A panel's name in its comic's sheet. */
export const sheetKey = (page: string, panel: number) =>
  panel ? `${page}/${panel}` : page;

/** The comic with its sheet's sounds in its panels. */
export function withSounds(comic: Comic): Comic {
  const sheet = SOUND_SHEETS[comic.id];
  if (!sheet) return comic;
  return {
    ...comic,
    pages: comic.pages.map((page) => ({
      ...page,
      panels: page.panels.map((panel, i) => {
        const entry = sheet[sheetKey(page.id, i)];
        if (!entry) return panel;
        const { cues = [], ...sound } = entry;
        return {
          ...panel,
          sound: { ...panel.sound, ...sound },
          cues: [...(panel.cues ?? []), ...cues],
        };
      }),
    })),
  };
}
