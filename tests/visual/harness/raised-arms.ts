// Every moment of a move at which an arm is raised, on the game's own rig: how
// each arm goes frame by frame, and a close-up of the frame asked for. For
// scripts/champion-redesign/raised-arms-sheet.ts.
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigAssets } from "../../../apps/client/src/animation/assets";
import type { AnimationState } from "../../../apps/client/src/animation/controller";
import { FighterRig } from "../../../apps/client/src/animation/rig";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import { ANGLE } from "./champion-moves";

export interface ArmScene {
  id: CharacterId;
  move: AnimationState;
  dir: keyof typeof ANGLE;
  skin?: SkinLook | null;
  /** Seconds from the move's start, or its frame with an arm highest. */
  at: number | "highest";
}
export interface ArmsSheet {
  cell: { width: number; height: number };
  columns: number;
  /** Canvas px a rig unit; the pictures are made that sharp. */
  scale: number;
  background: string;
  /** The rig unit under the middle that is in the middle of a cell. */
  middle: number;
  /** Seconds of a move that are looked through for "highest". */
  seconds: number;
}
type Arm = "armL" | "armR";
const ARMS: readonly Arm[] = ["armL", "armR"];
/** A move held by the pose itself, not by a trigger. */
const HELD = new Set<AnimationState>(["wave", "victory", "sit"]);
const FPS = 60;
const START = 5000;
const CAST_MS = 700;

/** What is told of each arm in one frame. */
export interface ArmFrame {
  t: number;
  /** In the raised drawing, by arm. */
  raised: Record<Arm, boolean>;
  /** Its turn on the body, radians. */
  turn: Record<Arm, number>;
}

export function raisedArms(
  scenes: ArmScene[],
  { cell, columns, scale, background, middle, seconds }: ArmsSheet,
) {
  const rows = Math.ceil(scenes.length / columns);
  const rigs: FighterRig[] = [];
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class Arms extends Phaser.Scene {
    preload() {
      const seen = new Set<string>();
      for (const { id, skin } of scenes)
        for (const a of rigAssets(id, skin ?? null)) {
          if (seen.has(a.key)) continue;
          seen.add(a.key);
          const sharp = Math.max(1, scale / 2);
          this.load.svg(a.key, a.url, {
            width: Math.ceil(a.width * sharp),
            height: Math.ceil(a.height * sharp),
          });
        }
    }
    create() {
      for (const { id, skin } of scenes)
        rigs.push(new FighterRig(this, id, rigAssets(id, skin ?? null)));
      ready();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    ...cell,
    backgroundColor: background,
    scene: [Arms],
    banner: false,
    render: { preserveDrawingBuffer: true },
    audio: { noAudio: true },
  });
  const play = (i: number, until: number) => {
    const { id, move, dir, skin } = scenes[i],
      rig = rigs[i],
      frames: ArmFrame[] = [];
    rig.controller.reset();
    if (!HELD.has(move)) rig.trigger(move, START, CAST_MS);
    const x = cell.width / 2,
      y = cell.height / 2 - middle * scale;
    for (let f = 0; ; f++) {
      const t = Math.min(until, f / FPS);
      rig.root.setScale(scale);
      rig.render(
        {
          hp: move === "defeat" ? 0 : CHARACTERS[id].health,
          speed: 0,
          angle: ANGLE[dir],
          dash: false,
          jump: false,
          skin: skin ?? null,
          greet: move === "wave",
          victory: move === "victory",
          noEffects: true,
        },
        x,
        y,
        START + t * 1000,
      );
      const raised = { ...rig["raised"] } as Record<Arm, boolean>,
        turn = Object.fromEntries(
          ARMS.map((arm) => [arm, rig["images"].get(arm)!.rotation]),
        ) as Record<Arm, number>;
      frames.push({ t, raised, turn });
      if (t >= until) {
        // (A hop leaves the cell: only the figure is looked at.)
        rig.root.setPosition(x, y);
        return frames;
      }
    }
  };
  return {
    loaded,
    /** Plays every scene to its moment, and tells of each how its arms went. */
    draw() {
      game.loop.sleep();
      return scenes.map(({ at, dir }, i) => {
        const frames = play(i, at === "highest" ? seconds : at);
        if (at !== "highest") return { at, frames };
        const up = ({ raised, turn }: ArmFrame) =>
          Math.max(
            ...ARMS.map(
              (arm) =>
                (1 - Math.cos(turn[arm])) *
                (dir === "up" || raised[arm] ? 1 : 0.1),
            ),
          );
        const best = frames.reduce((a, b) => (up(b) > up(a) + 1e-3 ? b : a));
        rigs[i].destroy();
        rigs[i] = new FighterRig(
          game.scene.scenes[0],
          scenes[i].id,
          rigAssets(scenes[i].id, scenes[i].skin ?? null),
        );
        play(i, best.t);
        return { at: best.t, frames };
      });
    },
    /** A picture of each in turn, side by side. */
    picture() {
      const sheet = document.createElement("canvas");
      sheet.width = cell.width * columns;
      sheet.height = cell.height * rows;
      const c = sheet.getContext("2d")!;
      scenes.forEach((_, i) => {
        rigs.forEach((rig, j) => rig.setVisible(i === j));
        game.step(START, 0);
        c.drawImage(
          game.canvas,
          cell.width * (i % columns),
          cell.height * Math.floor(i / columns),
        );
      });
      return sheet.toDataURL();
    },
  };
}
