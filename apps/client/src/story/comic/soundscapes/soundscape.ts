/**
 * What a story comic's page sounds like behind its words, as data (owner,
 * 27 Dec: "cảnh có biển thì có tiếng biển ào ạc, cảnh đêm khuya thì có
 * tiếng côn trùng"). A place is at most two beds (sounds/files/story-beds.ts),
 * and none where its picture shows nothing that sounds (owner, 31 Dec: "tùm
 * lum quá rối"); a page is at its backdrop's
 * place unless it names another, or is silent on purpose, and says why. How
 * to choose: docs/audio/story-soundscapes.md.
 */
import type { BedLayer } from "../../../sounds/sound-beds";
import type { ComicCue } from "../cues";
import type { CueTuning } from "../cues/cue";
import type { PlaceId } from "./places";

export interface Place {
  hour: "morning" | "day" | "evening" | "night";
  /** At most two (docs/audio/story-soundscapes.md, "The rules"). */
  beds: readonly BedLayer[];
}

/** A stretch of a panel with nothing behind it, and why. */
export interface Hush {
  /** From this many ms into the panel… */
  at: number;
  /** …to this; none: until the next panel. */
  until?: number;
  why: string;
}

/** What is behind one panel. Nothing written: its backdrop's place. */
export interface PanelSound {
  place?: PlaceId;
  /** Nothing is heard behind it at all, and why. */
  silent?: string;
  /** Of the place's level: under a line that should be alone. */
  soft?: number;
  hush?: readonly Hush[];
  /**
   * Of the place's level: what stays under its plot notes, where the two
   * belong together (the premiere: this whole world hums), if not the usual
   * little (UNDER_NOTE in comic-soundscape.ts).
   */
  withNotes?: number;
}

/** One more sound of what a panel shows (ComicPanel.cues has the same). */
export interface SheetCue extends CueTuning {
  at: number;
  cue: ComicCue;
  volume?: number;
  /** Not heard with Reduce motion, which shows it done. */
  ofMotion?: true;
}

/**
 * A comic's sounds, by page id; a page's second panel is "page/1". Kept
 * apart from the chapter's own file: its words and figures don't change
 * with how it sounds.
 */
export type ComicSheet = Readonly<
  Record<string, PanelSound & { cues?: readonly SheetCue[] }>
>;
