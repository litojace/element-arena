/** What a scene hands the film: its script, and the picture of any moment. */
import type { CharacterId } from "@arena/shared";
import type { Part } from "../../../apps/client/src/animation/assets";
import type { FigurePose } from "./figures";
import type { AtTheBox } from "../props/at-the-box";
import type { SceneScript } from "./scene";
import type { Studio } from "./studio";

/** An ear to a lid: where the head lies, on its side, and how it breathes. */
export interface Listening {
  /** The head's middle, and the height of what it lies on. */
  x: number;
  y: number;
  /** How far over the head lies, in radians. */
  turn: number;
  lift: number;
}
/** A figure in a place: its feet, its size, and how it is drawn. */
export interface Placed {
  id: CharacterId;
  x: number;
  y: number;
  /** Its height in the place's units: a place says how tall at what depth. */
  tall: number;
  /** Turned about its middle, in radians: a tumble. */
  turn?: number;
  /** Upside down, its feet on what is above. */
  hangs?: boolean;
  /** Wound up in its own tail. */
  wound?: boolean;
  /** Before the table (or whatever stands in the middle), or behind it. */
  before?: boolean;
  /** Leaning over the box, an ear to its lid (props/listening.ts). */
  listens?: Listening;
  /** Far too near the box (props/at-the-box.ts). */
  near?: AtTheBox;
  /** Its shadow falls at its feet. */
  shadow?: boolean;
  /** Held against its body, under these parts of it: how far from the
   *  body's own joint, in rig units, and how much narrower it is squeezed. */
  holds?: {
    what: "chestnuts";
    x: number;
    y: number;
    squeezed?: number;
    under: readonly Part[];
  };
}
/** A scene ready to draw: on its own clock, in whichever place it is. */
export interface ScenePicture {
  poseAt(t: number, id: CharacterId): FigurePose;
  /** Everything but the words, the cast being posed already. */
  draw(t: number): void;
}
export interface SceneFilm {
  script: SceneScript;
  open(studio: Studio): Promise<ScenePicture>;
}
