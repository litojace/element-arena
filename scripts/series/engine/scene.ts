/** What an episode's scene hands the film: who, how long, and each frame. */
import type { CharacterId } from "@arena/shared";
import type { CameraMark } from "./camera";
import type { Caption } from "./captions";
import type { FaceTable } from "./faces";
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
  /** One behind the picture: so much further down under a voice than its kind, in
   *  dB, where it is louder than that and is not to be over words. */
  underMore?: number;
  /** So much louder than it is made, in dB, so long after its start, and evenly
   *  from one of these to the next: thunder that rolls on. */
  rolls?: readonly { after: number; db: number }[];
  /** And no peak of it is over this, in dBFS: those few are held down. */
  peaks?: number;
  /** Of a recording: it starts so many seconds further into it. */
  skips?: number;
  /** Behind the picture: it doesn't hold its breath round a knock. */
  throughHush?: boolean;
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
  /** Cut off in the middle, because something happens: a knock, a fall. */
  stops?: boolean;
  /** It drops to almost nothing for so long, and goes on. */
  holds?: Stretch;
  /** Its highest voice goes up a half step there, and stays. */
  climbs?: Stretch;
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
