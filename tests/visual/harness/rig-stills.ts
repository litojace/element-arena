// A champion alone on nothing, as the game's own rig has it at a moment of a
// move: its joints, its sleeves, its seat and its tail are the game's. For the
// App Store pictures (scripts/app-store/stage/rig-cutouts.ts).
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  rigAssets,
  toldFaceAssets,
} from "../../../apps/client/src/animation/assets";
import type {
  AnimationPose,
  AnimationState,
} from "../../../apps/client/src/animation/controller";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { ANGLE } from "./champion-moves";

export interface RigStill {
  id: CharacterId;
  skin?: SkinLook | null;
  move: AnimationState;
  /** Seconds since the move began. */
  at: number;
  /** Its face, where it looks, and what its arms, body and head do: a story
   *  comic's own acting (animation/acting.ts). */
  pose?: Pick<AnimationPose, "mood" | "gaze" | "acting" | "headLean" | "lean">;
  /** Only its arms, for the paws that come round an edge. */
  armsOnly?: boolean;
}
/** The square a still is drawn on. */
export interface StillCanvas {
  side: number;
  /** Canvas px a rig unit. */
  scale: number;
  /** How far down the soles are, of the side. */
  floor: number;
}
/** A move held by the pose itself, not by a trigger. */
const HELD = new Set<AnimationState>(["idle", "wave", "victory", "sit"]);
const FPS = 60;
const START = 5000;
const CAST_MS = 700;
/** The soles under a rig's middle (animation/on-ground.ts, SOLES). */
const SOLES = 23.5;
/** The alpha of a drawing, not of a glow. */
const SOLID = 200;

/** How far under `line` the lowest solid pixel is, rig units; under 0 all of it
 *  is over the line. None: nothing is drawn. */
function underLine(canvas: HTMLCanvasElement, line: number, scale: number) {
  const c = canvas.getContext("2d");
  if (!c) throw new Error("rig-stills: no 2D context to measure the still");
  const { width, height } = canvas,
    { data } = c.getImageData(0, 0, width, height);
  for (let i = data.length - 1; i > 0; i -= 4)
    if (data[i]! > SOLID)
      return (Math.floor((i >> 2) / width) + 1 - line) / scale;
  return undefined;
}

/** The still as a PNG's data URL, and how far its tail reaches `under` its
 *  floor; of who sits, all of it. (A standing champion's lowest part is what it
 *  stands on: Shadopus's arms come toward us.) */
export async function rigStill(
  { id, skin = null, move, at, pose, armsOnly }: RigStill,
  { side, scale, floor }: StillCanvas,
) {
  let ready!: (rig: FighterRig) => void;
  const made = new Promise<FighterRig>((resolve) => (ready = resolve));
  const told = pose?.mood || pose?.gaze;
  const assets = [
    ...rigAssets(id, skin),
    // (The story's faces: no fight loads them.)
    ...(told
      ? toldFaceAssets(id, skin, "down", [
          { mood: pose.mood ?? "normal", gaze: pose.gaze },
        ])
      : []),
  ];
  class Still extends Phaser.Scene {
    preload() {
      const sharp = Math.max(1, scale / 2);
      for (const a of assets)
        this.load.svg(a.key, a.url, {
          width: Math.ceil(a.width * sharp),
          height: Math.ceil(a.height * sharp),
        });
    }
    create() {
      ready(new FighterRig(this, id, assets));
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width: side,
    height: side,
    transparent: true,
    scene: [Still],
    banner: false,
    audio: { noAudio: true },
  });
  const rig = await made;
  game.loop.sleep();
  rig.controller.reset();
  if (!HELD.has(move)) rig.trigger(move, START, CAST_MS);
  for (let f = 0; f <= at * FPS; f++) {
    rig.root.setScale(scale);
    rig.render(
      {
        hp: CHARACTERS[id].health,
        speed: 0,
        angle: ANGLE.down,
        dash: false,
        jump: false,
        skin,
        greet: move === "wave",
        victory: move === "victory",
        sit: move === "sit",
        ...pose,
        noEffects: true,
        noSparks: true,
      },
      side / 2,
      side * floor - SOLES * scale,
      START + (f / FPS) * 1000,
    );
  }
  if (armsOnly)
    for (const [part, image] of rig["images"])
      if (part !== "armL" && part !== "armR") image.setVisible(false);
  game.step(START, 0);
  const picture = game.canvas.toDataURL("image/png");
  if (move !== "sit")
    for (const [part, image] of rig["images"])
      if (part !== "tail") image.setVisible(false);
  game.step(START, 0);
  const under = underLine(game.canvas, side * floor, scale);
  game.destroy(true);
  return { picture, under };
}
