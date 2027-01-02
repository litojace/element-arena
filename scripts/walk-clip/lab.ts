/**
 * Champions walking over marked ground on the game's own rig, each under a
 * camera that goes along: the lab a walk is drawn in. Runs in the page
 * (lab.spec.ts).
 */
import Phaser from "phaser";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { framesOf, watchRigs, type Frame } from "./feet";

/** A stretch of the way: how it goes, in rig units a second. */
export interface Leg {
  seconds: number;
  vx: number;
  vy: number;
  /** Which way it looks, if not where it goes. */
  angle?: number;
  /** Knocked out. */
  out?: boolean;
  /** Sitting down. */
  sits?: boolean;
}
export interface Walker {
  id: CharacterId;
  skin?: string;
  legs: Leg[];
}
export interface LabLook {
  cell: { width: number; height: number };
  across: number;
  scale: number;
  fps: number;
  /** No pictures wanted: only the numbers. */
  numbers?: boolean;
}
const LANE = 6000,
  START = 5000;

const wearing = ({ skin }: Walker) =>
  skin ? { skin, stage: 3 as const } : null;

export async function openLab(walkers: Walker[], look: LabLook) {
  watchRigs();
  const { cell, across, scale, fps } = look;
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  const rigs: FighterRig[] = [];
  class Lab extends Phaser.Scene {
    preload() {
      const keys = new Set<string>();
      for (const w of walkers)
        for (const a of rigAssets(w.id, wearing(w)))
          if (!keys.has(a.key)) {
            keys.add(a.key);
            this.load.svg(a.key, a.url, { width: a.width, height: a.height });
          }
    }
    create() {
      this.time.now = START;
      this.cameras.remove(this.cameras.main);
      walkers.forEach((w, i) => {
        const y = i * LANE + 3000,
          floor = y + WORLD_ART.fighterFeet * scale;
        const g = this.add.graphics().setDepth(-10);
        g.fillStyle(0xcfe3b4).fillRect(-9000, floor - 60, 18000, 140);
        // A mark every 20 rig units.
        for (let n = -300; n < 300; n++) {
          g.fillStyle(n % 5 ? 0xa9c288 : 0x6f8f55);
          g.fillRect(n * 20 * scale - 1, floor - 60, 2, 140);
        }
        g.fillStyle(0x44603a, 0.5).fillRect(-9000, floor - 0.5, 18000, 1);
        this.cameras
          .add(
            (i % across) * cell.width,
            Math.floor(i / across) * cell.height,
            cell.width,
            cell.height,
          )
          .setBackgroundColor("#e9f2ff");
        rigs.push(new FighterRig(this, w.id, rigAssets(w.id, wearing(w))));
      });
      ready();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    width: cell.width * across,
    height: cell.height * Math.ceil(walkers.length / across),
    scene: [Lab],
    banner: false,
    render: { preserveDrawingBuffer: true, antialias: true },
    audio: { noAudio: true },
  });
  await loaded;
  game.loop.sleep();
  const at = walkers.map(() => ({ x: 0, y: 0 }));
  let frame = 0;
  const step = () => {
    const t = frame / fps,
      now = START + t * 1000;
    const scene = game.scene.scenes[0];
    walkers.forEach((w, i) => {
      let from = 0;
      const leg =
        w.legs.find(({ seconds }) => (from += seconds) > t) ?? w.legs.at(-1)!;
      const p = at[i];
      p.x += leg.vx / fps;
      p.y += leg.vy / fps;
      const speed = Math.hypot(leg.vx, leg.vy) * 0.7;
      const y = i * LANE + 3000 + p.y * scale;
      rigs[i].root.setScale(scale);
      rigs[i].render(
        {
          hp: leg.out ? 0 : CHARACTERS[w.id].health,
          sit: leg.sits,
          speed,
          angle:
            leg.angle ??
            (speed
              ? Math.atan2(leg.vy, leg.vx)
              : (w.legs[0].angle ?? Math.atan2(w.legs[0].vy, w.legs[0].vx))),
          moveAngle: speed ? Math.atan2(leg.vy, leg.vx) : undefined,
          dash: false,
          jump: false,
          skin: wearing(w),
        },
        p.x * scale,
        y,
        now,
      );
      scene.cameras.cameras[i].setScroll(
        p.x * scale - cell.width / 2,
        y + WORLD_ART.fighterFeet * scale - cell.height * 0.86,
      );
    });
    if (!look.numbers) game.step(now, 1000 / fps);
    frame++;
  };
  return {
    next() {
      step();
      return game.canvas.toDataURL("image/jpeg", 0.92);
    },
    numbers(frames: number): Frame[][] {
      for (let i = 0; i < frames; i++) step();
      return rigs.map(framesOf);
    },
  };
}
