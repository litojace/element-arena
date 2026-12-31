/**
 * What a shot of the Plaza is: the game's own Plaza with made-up players,
 * each given a list of things a player can do (walk, dash, emote). The
 * Plaza's rules move them; only the list is ours.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { PlazaEmote } from "../../../packages/shared/src/plaza";

export type Place = readonly [x: number, y: number];
/** One thing a player does, `at` seconds into the film (its warm-up is < 0). */
export type Deed = { at: number } &
  /** Walks there; `pace`: how far the stick is pushed (1 is a run). */
  ({ walk: Place; pace?: number } | { dash: true } | { emote: PlazaEmote });
export type Actor = {
  name: string;
  character: CharacterId;
  from: Place;
  deeds: Deed[];
};
/** From `at` on the picture eases, over `over` seconds, to this view. */
export type CameraMove = {
  at: number;
  over: number;
  middle: Place;
  /** Film px for one Plaza px. */
  scale: number;
};
export type Scene = {
  seconds: number;
  /** Seconds lived before the film starts, so nobody starts it frozen. */
  warm: number;
  /** Time of day, 0 to 1 (0.42 is midday, 0.9 night). */
  tod: number;
  /** The page's own player: only they can take the Photo Spot's photo. */
  me: Actor;
  /** Everybody else, in the order they came in. */
  others: Actor[];
  camera: CameraMove[];
  /** When the page's player presses the Photo Spot's button, and closes it. */
  photos?: { take: number; close?: number }[];
  /** What the game leaves to chance is drawn from this. */
  seed: number;
};
