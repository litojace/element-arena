/** What an episode's scene hands the film: who, how long, and each frame. */
import type { CharacterId } from "@arena/shared";
import type { CameraMark } from "./camera";
import type { Caption } from "./captions";
import type { FaceTable } from "./faces";
import type { Looks } from "./looks";
import type { Line } from "./speech";

export const FPS = 30;
/** One sound of the world, and when. */
export interface Sound<Kind extends string = string> {
  kind: Kind;
  at: number;
  /** 1 as it is made. */
  loud?: number;
  /** A sound that goes on: how long. */
  for?: number;
  /** One behind the picture (sound/beds.ts) comes up from nothing in so many
   *  seconds. */
  risesFor?: number;
  /** A tick or a pluck that comes again and again: every so many seconds.
   *  Never feet: those have `lands`. */
  every?: number;
  /** What scrapes along: it goes so many times as fast. */
  quick?: number;
  /** One of several alike, each with its own voice: which, from 0 on. */
  nth?: number;
  /** Steps: when each foot comes down, in seconds from `at`, as the picture has
   *  it (check-step-sounds.mts reads them off it). */
  lands?: readonly number[];
  /** Those of somebody past the picture's edge: no foot of theirs is seen. */
  unseen?: boolean;
  /** A knock: so long after it the weather still holds its breath, where that
   *  is longer than after any other. */
  quietFor?: number;
}
/** From one second to another. */
export interface Stretch {
  from: number;
  to: number;
}
/** A piece of music. It ends in its own time: its last note has died away by
 *  `to`, which may be a moment into the next scene. */
export interface MusicCue extends Stretch {
  piece: string;
  /** 1 as it is made. */
  loud?: number;
  /** Cut off in the middle, because something happens: a knock, a fall. */
  stops?: boolean;
  /** It drops to almost nothing for so long, and goes on. */
  holds?: Stretch;
  /** Its highest voice goes up a half step there, and stays. */
  climbs?: Stretch;
  /** The moments of the picture it is scored to, by their names in its score
   *  (sound/score/marks.ts), in the film's seconds. */
  marks?: Readonly<Record<string, number>>;
  /** Where somebody speaks over it, for a score that makes room. */
  words?: readonly Stretch[];
}
/** A scene's data: read by the picture (a page) and by the sound (node). */
export interface SceneScript {
  name: string;
  seconds: number;
  cast: readonly CharacterId[];
  /** Where the picture cuts: nobody eases across one from pose to pose. */
  cuts?: readonly number[];
  camera: readonly CameraMark[];
  /** How each of them feels, from moment to moment; plain if it says none. */
  faces?: FaceTable;
  /** What they wear, all film long; their own look if it says none. */
  looks?: Looks;
  lines: readonly Line<CharacterId>[];
  /** Cries with no words: heard and mouthed, never captioned. */
  screams: readonly Line<CharacterId>[];
  /** Words for sounds, for those who watch with the sound off. */
  soundWords: readonly Caption[];
  sounds: readonly Sound[];
  /** Where it is out of doors: no walls give the sound back. */
  outdoors?: readonly { from: number; to: number }[];
  /** Where the music plays; nowhere else. */
  music: readonly MusicCue[];
}
