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
import type { CharacterId } from "@arena/shared";
import type { AnimationState } from "../../animation/controller";
import type { Mood } from "../../creature-design";
import type { MessageKey } from "../../i18n";
import type { ComicCue } from "./comic-sounds";
import type { BackgroundTheme } from "../../music-files";

/** Who stands in a panel: a champion, or "you" (your champion, your skin). */
export type ComicCast = CharacterId | "you";

/** Where a thing sits in its panel, in percent of the panel's box. */
export interface PanelSpot {
  /** Centre, from the panel's left edge. */
  x: number;
  /** Feet (or the thing's foot), up from the panel's bottom edge. */
  bottom: number;
  /** Height, of the panel's height. */
  height: number;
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
   * Its face, if not the one its pose brings (the rig's Mood), and how it
   * changes in the panel: each from `at` ms on. The still shows the last.
   */
  mood?: Mood;
  moods?: { at: number; mood: Mood }[];
  /** No long morning shadow on the ground (a close-up, a figure cut off). */
  noShadow?: boolean;
  walkIn?: { from: number; ms: number };
  rise?: { at: number; ms: number };
}

export interface ComicBubble {
  /** Who speaks: its name tag takes that champion's element colour. */
  who: CharacterId;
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

/** Lettered sound: the same letters in every language (03-chapter-1.md). */
export interface ComicSound {
  text: string;
  /** Left and bottom, percent of the panel. */
  x: number;
  bottom: number;
  /** Degrees. */
  tilt: number;
  /** "soft" for a snore or a hum, "loud" for a crash. */
  size: "loud" | "soft";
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

/**
 * How a panel is drawn behind its cast, in layers at three depths
 * (comic-backdrops.ts): the Vale wide (sky, horizon, road, a framing tuft
 * in front), medium (no tuft), close (the same out of focus), a ray burst
 * for a big moment (clods of dirt flying past in front), or a plain
 * halftone close-up. Coloured by the comic's element (`--el-*`).
 */
export type ComicBackdrop =
  "vale-wide" | "vale-medium" | "vale-close" | "burst" | "close";

/** Where the camera looks: a pan in percent of the panel, and a zoom. */
export interface CameraShot {
  x: number;
  y: number;
  zoom: number;
}

export interface ComicPanel {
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
   * Its sound cues (comic-sounds.ts), each at `at` ms, `volume` of its own
   * (a faint snore). The screen adds a swish as it comes in and a pop per
   * bubble.
   */
  cues?: { at: number; cue: ComicCue; volume?: number }[];
  /**
   * A jolt of the camera (never the words) when something lands. `fly`:
   * the near layer is thrown past the camera with it (the burst's clods of
   * dirt); without it the near layer stays where it is.
   */
  shake?: { at: number; strength: "light" | "strong"; fly?: boolean };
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

export interface Comic {
  id: string;
  /** The element that colours its panels and name tags (lowercase). */
  element: string;
  /** "Chapter 1" and the chapter's name, over the page. */
  kicker: MessageKey;
  title: MessageKey;
  pages: ComicPage[];
}
