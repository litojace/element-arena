/**
 * What a moment Reel is made of (README.md here). Every time inside the fight
 * is a tick of its round, as cast-moments.ts prints them (30 a second, one a
 * frame); every time on the Reel's own clock is in seconds.
 */
import type { DuelOf } from "../../pvp-video/cast-moments";
import type { Box } from "../../tiktok/safe-zone";
import type { Recording } from "./cues";
import type { SONGS } from "./songs";

/** A round to film: one duel, played again from its seed. */
export type Take = {
  of: DuelOf;
  round: number;
  /** The seat the story is about: the camera's friend, its bar in green. */
  hero: 0 | 1;
  /** By seat, as players name themselves (scripts/pvp-video/names.json). */
  names: [string, string];
  /** The first tick filmed. */
  from: number;
};

/** A word on a close photo and its arrow to whom it is about, in px from the
 * card's corner; it comes `at` seconds into the photo. */
export type Tag = {
  text: string;
  at: number;
  left: number;
  top: number;
  arrow: { from: [x: number, y: number]; to: [x: number, y: number] };
  /** Heard as it comes. */
  sound?: Recording;
};

/** A photo taken closer: its card in the picture, the point of the filmed frame
 * in its middle, how much larger that is than filmed, and its words. */
export type Close = {
  card: Box;
  at: { x: number; y: number };
  zoom: number;
  tags: Tag[];
};

/** A stretch of the Reel, one after the other. */
export type Piece =
  /** The fight as it was, from a tick up to another. */
  | { play: [from: number, to: number] }
  /** One tick, stopped as a photo (photo.ts): never a bare still picture. */
  | { photo: number; seconds: number; close?: Close }
  /** Back from a tick to an earlier one, `by` ticks a frame. */
  | { rewind: [from: number, to: number]; by: number };

/** Words over the picture, bare. */
export type Caption = {
  text: string;
  at: number;
  until: number;
  /** Near the top (default) or low in the picture. */
  place?: "top" | "low";
  /** The Reel's big question. */
  big?: true;
};

/** Counts up by one at each of its ticks. */
export type Counter = { label: string; ticks: number[] };

/** One small mark on a spot of the court, from a tick to another. */
export type Mark = { x: number; y: number; from: number; to: number };

/** A narrator: a recorded take (OUT/voice/<take>.mp3), and where each of its
 * lines goes. `text` is what is said, for whoever reads this. */
export type Voice = {
  take: string;
  lines: { text: string; take: [from: number, to: number]; at: number }[];
};

/** Words the game shows over a fight: "TIMELOCKED COMBO!", "CHESTNUT STORM",
 * "POUND!". */
export type GameWords = "combo" | "ultimate's name" | "pound";

export type Lean = { from: number; to: number; px?: number; down?: number };

export type Reel = {
  take: Take;
  edit: Piece[];
  captions: Caption[];
  counter?: Counter;
  /** Ticks on which the camera punches in (punch.ts). */
  punches?: number[];
  /** Heard as each photo is taken. */
  photoSound?: Recording;
  mark?: Mark;
  /** The logo is over the first action until this second. */
  logoUntil: number;
  /** The logo stands in the middle, or right of it when a fighter is there. */
  logoSide?: "right";
  /** The end card starts here and lasts to the Reel's end. */
  endCard: number;
  /** World units across the picture, at the film's start and at its end;
   * `middle` is how far down the fighters stand (px): higher up when they
   * fight by the court's far wall, so less of it shows. */
  camera: { wide: number; close: number; middle?: number };
  /** The game's own words left out of the film, where they lie across the
   * moment it tells or a fighter's face. The fight stays as played. */
  without?: GameWords[];
  /** Between two ticks the camera looks this far right (px; left below 0), so
   * the game's own words beside a fighter are whole, or has the fighters this
   * much lower, clear of the words above one that jumps. */
  leans?: Lean[];
  voice?: Voice;
  /** The song (songs.ts): its bar `bar` (from 0) opens on the round's tick
   * `on`, the knockout. No two Reels in a row share a song. */
  song: { name: keyof typeof SONGS; bar: number; on: number };
};
