/**
 * What a story comic's page sounds like behind its words, as data (owner,
 * 27 Dec: "cảnh có biển thì có tiếng biển ào ạc, cảnh đêm khuya thì có
 * tiếng côn trùng"). A place is one or two beds that loop and, now and
 * then, a sound of its own; a page is at its backdrop's place unless it
 * names another, or is silent on purpose, and says why. How to choose:
 * docs/audio/story-soundscapes.md.
 */
import type { BedLayer } from "../../../sounds/sound-beds";
import type { ComicCue } from "../cues";
import type { CueTuning } from "../cues/cue";
import type { PlaceId } from "./places";

/** A single sound of a place, now and then: a bird, a drip, a gull. */
export interface Stray {
  cue: ComicCue;
  /** Seconds from one to the next: a new chance each time, never a beat. */
  every: readonly [least: number, most: number];
  /** Of the cue's usual level: far off. */
  volume: number;
  /** How far to either side it may be, 0 to 1 (0.6 unless given). */
  spread?: number;
}

export interface Place {
  hour: "morning" | "day" | "evening" | "night";
  /** At most two (docs/audio/story-soundscapes.md, "Two or three layers"). */
  beds: readonly BedLayer[];
  strays?: readonly Stray[];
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
