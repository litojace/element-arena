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
   * Without the piece it holds or the light round it: Duskveil while its
   * lantern hangs on a post. A champion in its own look, never "you" (whose
   * skin may hold anything).
   */
  emptyHands?: true;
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
  /**
   * What grows on its head leans `lean` radians (over 0: to the viewer's
   * right), and tugs further that way at each of `tugs` ms (Pangrove's
   * sprout, pointing). Champions only.
   */
  crest?: { lean: number; tugs?: number[] };
  /** No long morning shadow on the ground (a close-up, a figure cut off). */
  noShadow?: boolean;
  walkIn?: { from: number; ms: number };
  rise?: { at: number; ms: number };
}

/**
 * How a line is said, shown by its bubble (bubbles/voices.ts): plain speech,
 * a shout's burst, a whisper's broken line, a small voice (shy, shaky, a
 * sigh) in a thinner one, or a Keeper's double line.
 */
export type BubbleVoice = "speech" | "shout" | "whisper" | "small" | "grand";

/** A side of the panel. */
export type PanelEdge = "top" | "bottom" | "left" | "right";

export interface ComicBubble {
  /** Who speaks. */
  who: ComicSpeaker;
  /**
   * Which of the panel's actors it is, by its place in their list, where
   * several are the same one (Inkpurr's copies, a word each).
   */
  from?: number;
  /** Who says it with them, in one breath: the bubble has a tail to each. */
  with?: ComicSpeaker;
  /** The line, in every language (i18n areas: story, or quips for a † line). */
  line: MessageKey;
  /** How it is said. Without it: speech, or grand for a Keeper. */
  voice?: BubbleVoice;
  /**
   * Its speaker is outside the panel, past this edge: its tail leaves by it.
   * (Without it, someone who isn't in the panel is past the nearer side.)
   */
  offstage?: PanelEdge;
  /**
   * About where it goes: left and right edges and top, in percent of the
   * panel. A wish, not a box: the bubble is shaped round its words and
   * placed near here where it covers no face, its tail at its speaker
   * (bubbles/placement.ts). One speaker's second in a row is joined to the
   * first wherever that is.
   */
  left: number;
  right: number;
  top: number;
  /** When it pops in, ms from the panel's start (with motion). */
  at?: number;
  /** When it goes again, ms, while its panel plays on. */
  until?: number;
}

/**
 * Lettered sound: the same letters in every language (03-chapter-1.md),
 * or `{ line }` for the few written in each (a sung note's name, a sign).
 */
export interface ComicSound {
  text: string | { line: MessageKey };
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

interface PropPlace {
  spot: PanelSpot;
  tilt?: number;
  /** Out of focus, behind a close-up. */
  soft?: boolean;
}

/** A rock from the Plaza's art kit (hub-art/gfx.ts), by its seed. */
export interface RockProp extends PropPlace {
  rock: number;
}

/** A thing painted as a picture of its own (scenery/painted/<picture>.webp). */
export interface PictureProp extends PropPlace {
  picture: string;
  /** In front of the cast (a bucket hanging near the eye). */
  front?: boolean;
  /**
   * It moves from `at` ms on, once or a few times, then rests: a dummy
   * wobbles on its post, a pillar shivers when it is struck, a bubble bobs
   * on the water, a bucket swings on its rope (story-scenery.css).
   */
  motion?: { kind: "wobble" | "shiver" | "bob" | "swing"; at: number };
  /**
   * Words lettered on it in the player's language (a scroll): the box they
   * fill, in percent of the picture, and when they fade in.
   */
  words?: {
    line: MessageKey;
    at: number;
    left: number;
    top: number;
    width: number;
    height: number;
  };
}

export type ComicProp = RockProp | PictureProp;

/** A soft puff of steam or dust, there and gone. */
export interface ComicPuff {
  of: "steam" | "dust";
  /** Its middle, percent of the panel's width; its foot, of its height. */
  x: number;
  bottom: number;
  /** Its height at its fullest, percent of the panel's. */
  size: number;
  /** When it starts and how long it lives, ms. */
  at: number;
  ms: number;
  /** How far it blows sideways, in percent of its own width (left: under 0). */
  blow?: number;
  /** In front of the cast. */
  front?: boolean;
}

/** Where the camera looks: a pan in percent of the panel, and a zoom. */
export interface CameraShot {
  x: number;
  y: number;
  zoom: number;
}

export interface ComicPanel {
  /** What is drawn behind its cast (backdrops/), tinted by the comic's element. */
  backdrop: ComicBackdrop;
  /** The element that tints it instead (the card for the next chapter). */
  element?: string;
  /**
   * The camera's slow move while the panel plays: from one shot to another
   * over `ms` (a push in, a drift). The farther layers of the backdrop move
   * less (parallax). Still with Reduce motion.
   */
  camera?: { from: CameraShot; to: CameraShot; ms: number };
  /**
   * A still of a panel read before (previously.ts): cooler and a little
   * darker than it was, fading in, its figures standing as they ended.
   */
  memory?: boolean;
  /** How long its motion plays, ms; then it waits for a tap. */
  ms: number;
  /**
   * Its sound cues (cues/), each at `at` ms, `volume` of its own
   * (a faint snore), or tuned (comic-sounds.ts). The screen adds a swish as
   * it comes in and a pop per bubble.
   */
  cues?: ({ at: number; cue: ComicCue; volume?: number } & CueTuning)[];
  /**
   * A jolt of the camera (never the words) when something lands. `fly`:
   * the near layer is thrown past the camera with it (the burst's clods of
   * dirt); without it the near layer stays where it is.
   */
  shake?: { at: number; strength: "light" | "strong"; fly?: boolean };
  /** Its share of the page's width (CSS fr). */
  width: number;
  props?: ComicProp[];
  puffs?: ComicPuff[];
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
