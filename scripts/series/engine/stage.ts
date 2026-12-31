/** What a scene hands the film: its script, and the picture of any moment. */
import type { CharacterId } from "@arena/shared";
import type { ArmPose } from "./arms";
import type { LegPose } from "./legs";
import type { FigurePose } from "./figures";
import type { Cling } from "../props/cling";
import type { Crowned } from "../props/ear-places";
import type { OverTheLid } from "../props/over-the-lid";
import type { GoesRound } from "../props/round-figure";
import type { SceneScript } from "./scene";
import type { Studio } from "./studio";
import type { EarsTurned } from "./lay-parts";
import type { TailPose } from "./tail-chain";
import type { TossedNut } from "./tossed-nut";

/** A figure in a place: its feet, its size, and how it is drawn. */
export interface Placed {
  id: CharacterId;
  x: number;
  y: number;
  /** Its height in the place's units: a place says how tall at what depth. */
  tall: number;
  /** Turned about its middle, in radians: a tumble. */
  turn?: number;
  /** Under a beam, all four round it (props/cling.ts): x and y are the spot
   *  on the beam's middle line over its own middle. */
  clings?: Cling;
  /** Its fur stands out with static: 0 not at all, 1 a ball. */
  fluff?: number;
  /** Wound up in its own tail. */
  wound?: boolean;
  /** How far that ball has come open, 0 to 1 (props/tail-ball.ts). */
  opens?: number;
  /** So far the ball lies to the right of whoever leans out of it, in its art's
   *  units. */
  ballAside?: number;
  /** With its own tail round in front of it (props/laid-tail.ts). */
  curled?: boolean;
  /** Before the table (or whatever stands in the middle), or behind it. */
  before?: boolean;
  /** Behind the box and over its lid (props/over-the-lid.ts). */
  overLid?: OverTheLid;
  /** Its shadow falls at its feet. */
  shadow?: boolean;
  /** Held in front of its body: how far from the
   *  body's own joint, in rig units, and how much narrower it is squeezed. */
  holds?: {
    what: "chestnuts";
    x: number;
    y: number;
    squeezed?: number;
    /** Tipped against the body, radians. */
    turn?: number;
    /** Both arms the scene doesn't bend are round it (every-arm.ts). */
    hugged?: boolean;
    /** Set down there, its middle on this spot, not held up by the body; or
     *  so far on its way `down` from its arms, 0 to 1. */
    rests?: { x: number; y: number; down?: number };
    /** One more on its way into it (engine/tossed-nut.ts). */
    tossed?: TossedNut;
  };
  /** Parts turned further than the rig lets them, in radians: goggles that
   *  have slipped (headwear never moves there), a tail that lies about, the
   *  ears from the front: pressed outward by what is on its head, or one of them
   *  turned back to listen. */
  turned?: {
    readonly flame?: number;
    readonly tail?: number;
    readonly ears?: EarsTurned;
  };
  /** Something stands on its crown, between its ears (props/box-on-head.ts):
   *  they have moved out beside it, all the way or so far. */
  crowned?: boolean | Crowned;
  /** It turns round in space, between two of the game's pictures of it
   *  (props/round-figure.ts): it is posed as from the front, its `arms` are
   *  those of the front, and its legs a gait's (`gaitRound`). */
  round?: GoesRound;
  /** Its tail, bent by the scene in place of the rig's own (engine/tails.ts). */
  tail?: TailPose;
  /** Arms the scene bends itself: the rig's own stay out of sight. */
  arms?: readonly ArmPose[];
  /** And its legs, both or none, as the arms (engine/legs.ts). */
  legs?: readonly LegPose[];
  /** How high one who runs or hops is over the ground, in rig units: its shadow
   *  stays there, and shrinks. (One who walks has none.) */
  rise?: number;
  /** Its feet slide on the ground, and raise its dust: a stop. */
  skids?: boolean;
  /** How far down on its seat it is, 0 to 1: from the side its legs then lie
   *  along the ground. (Its body: `seated` in acting.ts.) */
  sits?: number;
  /** Out of doors: how deep in the picture it is, if not where its foot is
   *  just now. */
  depth?: number;
  /** Out of doors: how deep those that go over it are, if not where it is. */
  armsAt?: number;
  /** Nothing of it shows below this line: it is down behind something. */
  hiddenBelow?: number;
}
/** A scene ready to draw: on its own clock, in whichever place it is. */
export interface ScenePicture {
  poseAt(t: number, id: CharacterId): FigurePose;
  /** Who is in the picture's place at `t`. */
  castAt(t: number): readonly CharacterId[];
  /** Everything but the words, the cast being posed already. */
  draw(t: number): void;
}
export interface SceneFilm {
  script: SceneScript;
  open(studio: Studio): Promise<ScenePicture>;
}
