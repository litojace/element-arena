// A champion alone on nothing, as the game's own rig has it at a moment of a
// move: its joints, its sleeves, its seat and its tail are the game's. For the
// App Store pictures (scripts/app-store/stage/rig-cutouts.ts).
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigAssets } from "../../../apps/client/src/animation/assets";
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
  mood?: AnimationPose["mood"];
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

/** The still as a PNG's data URL. */
export async function rigStill(
  { id, skin = null, move, at, mood }: RigStill,
  { side, scale, floor }: StillCanvas,
) {
  let ready!: (rig: FighterRig) => void;
  const made = new Promise<FighterRig>((resolve) => (ready = resolve));
  const assets = rigAssets(id, skin);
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
        mood,
        noEffects: true,
      },
      side / 2,
      side * floor - SOLES * scale,
      START + (f / FPS) * 1000,
    );
  }
  game.step(START, 0);
  const picture = game.canvas.toDataURL("image/png");
  game.destroy(true);
  return picture;
}
