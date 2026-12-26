// A film of one champion on the game's own rig, seen from several sides at
// once: the same rigs live through every step, a frame at a time, so springs,
// particles and the change from one move to the next are a player's.
import Phaser from "phaser";
import { WORLD_ART } from "../../../packages/shared/src/world-art";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import { rigAssets } from "../../../apps/client/src/animation/assets";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../../apps/client/src/animation/rig-textures";
import type { AnimationState } from "../../../apps/client/src/animation/controller";
import { ANGLE } from "./champion-moves";

export interface FilmStep {
  /** What it does: a pose it keeps, or a cast it makes once. */
  move: "idle" | "walk" | "wave" | "victory" | "tucked" | AnimationState;
  seconds: number;
  /** How long a cast's own movement lasts (ms). */
  castMs?: number;
}
export interface FilmLook {
  /** One view's width and height, and the fighter's scale in it. */
  cell: { width: number; height: number };
  scale: number;
  /** The colour behind it, or "transparent". */
  background: string;
  /**
   * Its art drawn as fine as the picture shows it, on the canvas renderer, as
   * the Lobby's and the Shop's stages do (rig-textures.ts); without it, a
   * battle's art enlarged.
   */
  sharp?: boolean;
  /** A skin it wears, at its last stage unless `stage` says another. */
  skin?: string;
  stage?: 1 | 2 | 3;
  /** The floor line's colour; no line if unset. */
  ground?: number;
}
const POSES = new Set<FilmStep["move"]>([
  "idle",
  "walk",
  "wave",
  "victory",
  "tucked",
]);
const WALK_SPEED = 190;
const START = 5000;
/** The same luck in every film, so two drawings compare frame by frame. */
function seedRandom() {
  let seed = 1;
  Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

export function rigFilm(
  id: CharacterId,
  dirs: (keyof typeof ANGLE)[],
  steps: FilmStep[],
  { cell, scale, background, ground, sharp, skin, stage = 3 }: FilmLook,
) {
  const worn = skin ? { skin, stage } : null;
  const rigs: FighterRig[] = [];
  /** Where the fighter stands, and the origin the rig is placed by. */
  const floor = cell.height * 0.9,
    origin = floor - WORLD_ART.fighterFeet * scale;
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class Film extends Phaser.Scene {
    preload() {
      // A part is drawn at half its art's size times the fighter's scale.
      if (sharp) setRigTextureScale(this, scale / 2);
      loadRigTextures(this, rigAssets(id, worn));
    }
    create() {
      if (ground !== undefined)
        this.add
          .rectangle(0, floor, cell.width * dirs.length, 3, ground)
          .setOrigin(0, 0.5);
      seedRandom();
      // A rig plans its first blink from the scene's clock: start that here
      // too, however long the art took to load.
      this.time.now = START;
      for (const _ of dirs)
        rigs.push(new FighterRig(this, id, rigAssets(id, worn)));
      ready();
    }
  }
  const game = new Phaser.Game({
    type: sharp ? Phaser.CANVAS : Phaser.WEBGL,
    width: cell.width * dirs.length,
    height: cell.height,
    ...(background === "transparent"
      ? { transparent: true }
      : { backgroundColor: background }),
    scene: [Film],
    banner: false,
    render: { preserveDrawingBuffer: true },
    audio: { noAudio: true },
  });
  let at = 0,
    current = -1;
  return {
    loaded: loaded.then(() => {
      game.loop.sleep();
      seedRandom();
    }),
    /** Moves the film on by one frame and returns it as a PNG. */
    next(fps: number) {
      let from = 0;
      const index = steps.findIndex(({ seconds }) => (from += seconds) > at);
      const step = steps[index] ?? steps[steps.length - 1];
      const now = START + at * 1000;
      if (index !== current && index >= 0) {
        current = index;
        if (!POSES.has(step.move))
          for (const rig of rigs)
            rig.trigger(step.move as AnimationState, now, step.castMs ?? 500);
      }
      rigs.forEach((rig, i) => {
        rig.root.setScale(scale);
        rig.render(
          {
            hp: CHARACTERS[id].health,
            speed: step.move === "walk" ? WALK_SPEED : 0,
            angle: ANGLE[dirs[i]],
            dash: false,
            jump: false,
            skin: worn,
            greet: step.move === "wave",
            victory: step.move === "victory",
            shell: step.move === "tucked",
          },
          cell.width * (i + 0.5),
          origin,
          now,
        );
      });
      game.step(now, 1000 / fps);
      at += 1 / fps;
      return game.canvas.toDataURL();
    },
    /** How high its higher arm is now: 0 hanging down, 1 straight up. */
    armHeight: () =>
      Math.max(
        ...(["armL", "armR"] as const).map(
          (arm) => (1 - Math.cos(rigs[0]["images"].get(arm)!.rotation)) / 2,
        ),
      ),
  };
}
