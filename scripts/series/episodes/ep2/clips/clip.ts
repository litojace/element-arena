/** A few seconds in the kitchen, told by the moment. */
import type { CharacterId } from "@arena/shared";
import type { Caption } from "../../../engine/captions";
import type { FaceTable } from "../../../engine/faces";
import type { SpoonLying } from "../cast/spoon-lying";
import type { InRoom } from "../kitchen/room";
import type { Shown } from "../kitchen-stage";
import type { InTheAir } from "../cast/box-alone";
import type { Burning } from "../cast/burning-nut";
import type { NutOnCake } from "../cast/nut-on-cake";
import type { ChalkNumber } from "../cast/held-box";
import type { FallenFlour } from "../kitchen/fallen-flour";
import type { Ink } from "../kitchen/ink-trails";
import type { FireBurst } from "../kitchen/fire-burst";
import type { HeelWake } from "../kitchen/heel-wake";
import type { HeelRidge } from "../kitchen/heel-ridge";
import type { PushTrack } from "../kitchen/push-track";
import type { FlourDrift } from "../kitchen/flour-drift";
import type { FlourSkirt } from "../kitchen/flour-skirt";
import type { Poof } from "../kitchen/poof";

/** What of a clip is made ready once, before its first frame. */
export interface Ready {
  /** `stands` so many degrees round in the room: 0 has its number to us. */
  box(number: ChalkNumber, at: InRoom["at"], stands?: number): InRoom;
  tumblingBox(at: InRoom["at"], turned: InTheAir): InRoom;
  burst(
    c: CanvasRenderingContext2D,
    lens: Shown["lens"],
    from: InRoom["at"],
    age: number,
  ): void;
  /** The burning nut's blast, `age` seconds after it. */
  blast: FireBurst;
  /** Thrown up behind heels that plow through the flour, dragged left at
   *  `speed` units a second. */
  wake: HeelWake;
  /** Pushed up behind heels that give way. */
  ridge: HeelRidge;
  /** What the box has left along the bench. */
  pushTrack: PushTrack;
  /** A heap of it on the floor, before whoever is in it. */
  drift: FlourDrift;
  /** A small cloud, where flour is knocked loose. */
  poof: Poof;
  /** Pushed over the floor before a blast. */
  skirt: FlourSkirt;
  /** What the flour burst leaves lying everywhere. */
  flour: FallenFlour;
  /** Down the wall, and later along the bench. */
  ink: Ink;
  /** The spoon, its handle in a beam, and `pulled` so many cm out of it. */
  stuck(at: InRoom["at"], turn: number, pulled?: number): InRoom;
  /** What it leaves in the wood. */
  hole(at: InRoom["at"]): InRoom;
  /** Pyranda's chestnut in the air, on fire. */
  burningNut(at: InRoom["at"], burns: Burning): InRoom;
  /** Pyranda's bag, put down. */
  bag(at: InRoom["at"]): InRoom;
  /** One chestnut, out of it. */
  nut(at: InRoom["at"]): InRoom;
  /** That one pressed into the small cake's icing. */
  nutOnCake: NutOnCake;
  /** Cindrake's spoon with no paw on it; one that comes down
   *  goes over (`roll`) to its open side up. */
  spoon(at: InRoom["at"], turn: number, roll?: number): InRoom;
  /** The same once it lies (cast/spoon-lying.ts). */
  spoonLying: SpoonLying;
}
export interface Clip {
  seconds: number;
  cast: readonly CharacterId[];
  faces: FaceTable;
  /** So many seconds of the same view went before it, with no cut: what burns
   *  and swings by itself goes on from there. */
  goneBefore?: number;
  /** Its near legs from the side have one soft line (props/soft-leg.ts). */
  softLegs?: boolean;
  /** Seconds at which the picture cuts: nothing swings on over them. */
  cuts?: readonly number[];
  shows(t: number, ready: Ready): Shown;
  /** The sounds that are written in it, in seconds of its own. */
  words?: readonly Caption[];
  /** It breathes and blinks by its own account. */
  livesItself?: boolean;
  /** In the air, over the room. */
  over?(
    c: CanvasRenderingContext2D,
    t: number,
    ready: Ready,
    shown: Shown,
  ): void;
}
