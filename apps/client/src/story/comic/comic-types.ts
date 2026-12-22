/**
 * A story comic as data (docs/story/04-systems.md on claude/story-design,
 * "Comic and dialogue"): pages of panels, each panel a backdrop, the
 * game's own champions in their rig's poses, speech bubbles, lettered
 * sound and a caption. The screen (comic-screen.ts) draws whatever this
 * holds, so a chapter's words or framing change in its data file only.
 *
 * These types live in the client for now: the story's shared types are
 * being written in packages/shared by another step (step 3). When they
 * land, the parts both sides need move there and this file imports them.
 */
import type { AnimationState } from "../../animation/controller";
import type { Mood } from "../../creature-design";
import type { MessageKey } from "../../i18n";
import type { ComicBackdrop } from "./backdrops";
import type { ComicSpeaker } from "./cast";
import type { ComicCue } from "./cues";
import type { CueTuning } from "./cues/cue";
import type { BackgroundTheme } from "../../music-files";

/**
 * Who stands in a panel: a champion or a guest (cast/), or "you" (your
 * champion, your skin).
 */
export type ComicCast = ComicSpeaker | "you";

/** Where a thing sits in its panel, in percent of the panel's box. */
export interface PanelSpot {
  /** Centre, from the panel's left edge. */
  x: number;
  /** Feet (or the thing's foot), up from the panel's bottom edge. */
  bottom: number;
  /** Height, of the panel's height. */
  height: number;
  /**
   * Moved right by this share of its own height: two who touch keep
   * touching in a panel of any shape (`x` is a share of its width).
   */
  aside?: number;
}

export interface ComicActor {
  who: ComicCast;
  /** The rig's own move (rig.ts), held still `at` seconds into it. */
  pose: AnimationState;
  at?: number;
  /** Which way it looks: at the camera ("down"), to a side, or away ("up":
   *  seen from behind, over its shoulder). */
  facing?: "down" | "left" | "right" | "up";
  /** Terradon pulled into its shell: only the shell shows (a boulder). */
  shell?: boolean;
  /**
   * How brightly its own lights burn (Cragmuff's horns), from 0, gone out,
   * to 1, blazing; 0.5 is its everyday look. Only guests with lights.
   */
  light?: number;
  spot: PanelSpot;
  /** The small tag under "you" ("You"), so a player finds themselves. */
  tag?: boolean;
  /**
   * Motion while its panel plays (comic-live.ts), in ms from the panel's
   * start: moves the rig plays at those times (a flinch, a wave), and an
   * entrance (walking in from `walkIn` percent of the panel to the side,
   * or rising out of the ground). With Reduce motion the still pose
   * stands from the start.
   */
  beats?: { at: number; pose: AnimationState }[];
  /**
   * The pose it holds instead from `at` ms on (it sits down, it stands up
   * and waves): only moves the rig holds (comic-actors.ts HELD). The still
   * shows the last.
   */
  holds?: { at: number; pose: AnimationState }[];
  /**
   * Its face, if not the one its pose brings (the rig's Mood), and how it
   * changes in the panel: each from `at` ms on. The still shows the last.
   */
  mood?: Mood;
  moods?: { at: number; mood: Mood }[];
  /** No long morning shadow on the ground (a close-up, a figure cut off). */
  noShadow?: boolean;
  /**
   * That shadow under a figure longer than it is tall: how far right of its
   * middle, and how wide, in shares of its height (0, SHADE_WIDTH).
   */
  shade?: { aside: number; width: number };
  /**
   * Where its ground is, and its height for its shadow, when its picture
   * reaches below its feet (comic-touch.ts works it out; never data).
   */
  ground?: { bottom: number; height: number };
  /**
   * It holds its move all through the panel (a headbutt that landed)
   * instead of playing it once. Only guests with one to hold.
   */
  stays?: boolean;
  /** Leaning, in degrees (its head to the right: over 0), as it stands. */
  lean?: number;
  /**
   * It turns into its next look, from `at` on over `ms` (Fawnfare's coat,
   * newborn to tuned). The still shows it turned. Only guests with one.
   */
  turns?: { at: number; ms: number };
  walkIn?: { from: number; ms: number };
  rise?: { at: number; ms: number };
}

export interface ComicBubble {
  /** Who speaks: its name tag takes its element's colour. */
  who: ComicSpeaker;
  /** The line, in every language (i18n areas: story, or quips for a † line). */
  line: MessageKey;
  /**
   * The area it may take: left and right edges and top, in percent of the
   * panel. The bubble is as wide as its words within it, near its speaker,
   * its tail pointing at the speaker (comic-bubbles.ts).
   */
  left: number;
  right: number;
  top: number;
  /** When it pops in, ms from the panel's start (with motion). */
  at?: number;
}

/**
 * Lettered sound: the same letters in every language (03-chapter-1.md),
 * or `{ line }` for the few written in each (a sung note's name, a sign).
 */
export type SoundSize = "loud" | "soft" | "sung";
export interface ComicSound {
  text: string | { line: MessageKey };
  /** Left and bottom, percent of the panel. */
  x: number;
  bottom: number;
  /** Degrees. */
  tilt: number;
  /**
   * "soft" for a snore or a hum, "loud" for a crash. "sung" is the eighth
   * note's alone: the largest, green, landing slowly and long to fade.
   */
  size: SoundSize;
  /** When it lands, ms from the panel's start. */
  at?: number;
  /** It drifts up and fades after landing (a hum, a snore), once. */
  drift?: boolean;
}

export interface ComicProp {
  /** A rock from the Plaza's art kit (hub-art/gfx.ts), by its seed. */
  rock: number;
  spot: PanelSpot;
  tilt?: number;
  /** Out of focus, behind a close-up. */
  soft?: boolean;
}

export type PanelCueData = {
  at: number;
  cue: ComicCue;
  volume?: number;
  /** The room already plays it when the comic opens out of a fight. */
  carried?: boolean;
} & CueTuning;

/** Where the camera looks: a pan in percent of the panel, and a zoom. */
export interface CameraShot {
  x: number;
  y: number;
  zoom: number;
}

export interface ComicPanel {
  /** What is drawn behind its cast (backdrops/), tinted by the comic's element. */
  backdrop: ComicBackdrop;
  /**
   * The camera's slow move while the panel plays: from one shot to another
   * over `ms` (a push in, a drift). The farther layers of the backdrop move
   * less (parallax). Still with Reduce motion.
   */
  camera?: { from: CameraShot; to: CameraShot; ms: number };
  /** How long its motion plays, ms; then it waits for a tap. */
  ms: number;
  /**
   * Its sound cues (cues/), each at `at` ms, `volume` of its own
   * (a faint snore), or tuned (comic-sounds.ts). The screen adds a swish as
   * it comes in and a pop per bubble.
   */
  cues?: PanelCueData[];
  /**
   * A jolt of the camera (never the words) when something lands. `fly`:
   * the near layer is thrown past the camera with it (the burst's clods of
   * dirt); without it the near layer stays where it is.
   */
  shake?: { at: number; strength: "light" | "strong"; fly?: boolean };
  /**
   * Rings going out from a point (percent of the panel, up from its
   * bottom), one in each Keeper's colour, then coming back as one,
   * green; the panel's frame turns the same green (story-last-note.css).
   */
  rings?: { x: number; bottom: number };
  /**
   * Two of its cast touch: `from`, facing left, reaches `on`, facing right,
   * `deep` into its outline (percent of the panel's height). Both name the
   * same `spot.x`: they meet there, measured from how each is painted
   * (comic-touch.ts), so no champion's shape needs a number here.
   */
  touch?: { from: ComicCast; on: ComicCast; deep: number };
  /**
   * How brightly the one light of a dark place burns (Backdrop.light), from
   * 0, gone out, to 1; it fades to `to`, from `at` on over `ms`. The still
   * shows the last.
   */
  light?: { from: number; to?: number; at?: number; ms?: number };
  /** Its share of the page's width (CSS fr). */
  width: number;
  /** A hole in the ground (where Wombolder burst out), centred at x. */
  hole?: { x: number; width: number };
  props?: ComicProp[];
  actors: ComicActor[];
  sounds?: ComicSound[];
  bubbles?: ComicBubble[];
  /** A narrator's line along the panel's foot (Oswald in Vietnamese). */
  caption?: MessageKey;
  /** When the caption fades in, ms from the panel's start (0: at once). */
  captionAt?: number;
}

export interface ComicReply {
  id: string;
  line: MessageKey;
}

export interface ComicPage {
  id: string;
  panels: ComicPanel[];
  /** Shown once its panels are, instead of Next: the player picks one. */
  replies?: ComicReply[];
  /** Only read after this reply was picked (its id). */
  after?: string;
  /** A song comes in on this page (comic-music.ts). */
  song?: ComicSong;
}

/**
 * A song under the comic, from a moment on (chapter 1's KRUMP): one of the
 * owner's recordings (music-files.ts), never a new one. It comes in `at`
 * ms into its page's first panel and plays on until a reply is picked,
 * reading goes back before its page, or the comic closes.
 */
export interface ComicSong {
  theme: BackgroundTheme;
  /** Where in the recording it starts (s): a downbeat that lands on `at`. */
  from: number;
  at: number;
  /** Of the song's level in the mix (MUSIC_TRACKS gain): under the words. */
  volume: number;
}

/**
 * Where a comic plays on its chapter's trail (world/world-model.ts,
 * trailStops): right before a stage, or right after one is won (before the
 * side stages it opens). Two at one place play in the registry's order.
 */
export type ComicPlace = { before: string } | { after: string };

export interface Comic {
  id: string;
  place: ComicPlace;
  /** The element that colours its panels and name tags (lowercase). */
  element: string;
  /** "Chapter 1" and the chapter's name, over the page. */
  kicker: MessageKey;
  title: MessageKey;
  pages: ComicPage[];
}
