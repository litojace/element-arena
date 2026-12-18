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
import type { MessageKey } from "../../i18n";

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
  /** Which way it looks: at the camera ("down"), or to a side. */
  facing?: "down" | "left" | "right";
  /** Terradon pulled into its shell: only the shell shows (a boulder). */
  shell?: boolean;
  spot: PanelSpot;
  /** The small ink tag under "you" ("You"), so a player finds themselves. */
  tag?: boolean;
}

export interface ComicBubble {
  /** Who speaks: its name tag takes that champion's element colour. */
  who: CharacterId;
  /** The line, in every language (i18n areas: story, or quips for a † line). */
  line: MessageKey;
  /** Left and right edges and top, in percent of the panel. */
  left: number;
  right: number;
  top: number;
  /** The tail's point along the bubble's width, percent. */
  tail: number;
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
}

export interface ComicProp {
  /** A rock from the Plaza's art kit (hub-art/gfx.ts), by its seed. */
  rock: number;
  spot: PanelSpot;
  tilt?: number;
}

/**
 * How a panel is drawn behind its cast: the valley's two bands, a ray
 * burst for a big moment, or a plain halftone close-up. Coloured by the
 * comic's element (`--el-*`).
 */
export type ComicBackdrop = "ground" | "burst" | "close";

export interface ComicPanel {
  backdrop: ComicBackdrop;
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
