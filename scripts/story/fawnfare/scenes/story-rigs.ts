// DESIGN PICTURES ONLY (from the story mocks, claude/story-mock-code):
// champions for the pictures,
// drawn by the game's own rig (animation/rig.ts) in its own poses, each
// cut out as a picture. By the pattern of champion-moves.ts.
import Phaser from "phaser";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { FighterRig } from "../../../../apps/client/src/animation/rig";
import { rigAssets } from "../../../../apps/client/src/animation/assets";
import {
  loadRigTextures,
  setRigTextureScale,
} from "../../../../apps/client/src/animation/rig-textures";
import type { SkinLook } from "../../../../apps/client/src/creature-design";
import type { AnimationState } from "../../../../apps/client/src/animation/controller";

export interface Pose {
  id: CharacterId;
  /** idle, wave, victory, hurt, defeat, basic, skill0…, dash, walk. */
  move: AnimationState;
  /** Seconds into the move. */
  t: number;
  dir?: "down" | "right" | "left" | "up";
  skin?: SkinLook | null;
  ms?: number;
}
const ANGLE = { down: Math.PI / 2, right: 0, left: Math.PI, up: -Math.PI / 2 };
const CELL = 200;

/** Each pose as a PNG data URL (transparent), `zoom` pixels per art unit. */
export async function renderPoses(poses: Pose[], zoom = 4): Promise<string[]> {
  const rigs: FighterRig[] = [];
  let ready!: () => void;
  const loaded = new Promise<void>((resolve) => (ready = resolve));
  class Poses extends Phaser.Scene {
    preload() {
      setRigTextureScale(this, zoom);
      const seen = new Set<string>();
      for (const p of poses) {
        const assets = rigAssets(p.id, p.skin ?? null).filter(
          (a) => !seen.has(a.key) && seen.add(a.key),
        );
        loadRigTextures(this, assets);
      }
    }
    create() {
      this.cameras.main.setZoom(zoom).setOrigin(0, 0);
      for (const p of poses)
        rigs.push(new FighterRig(this, p.id, rigAssets(p.id, p.skin ?? null)));
      ready();
    }
  }
  const host = document.createElement("div");
  host.style.cssText = "position:fixed;left:-99999px;top:0";
  document.body.append(host);
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    parent: host,
    width: poses.length * CELL * zoom,
    height: CELL * zoom,
    transparent: true,
    scene: [Poses],
    banner: false,
    audio: { noAudio: true },
    scale: { mode: Phaser.Scale.NONE },
  });
  await loaded;
  game.loop.sleep();
  const start = 5000;
  let last = start;
  poses.forEach((p, i) => {
    const rig = rigs[i];
    rig.controller.reset();
    const triggered = !["wave", "victory", "idle", "walk", "run"].includes(
      p.move,
    );
    if (triggered) rig.trigger(p.move, start, p.ms ?? 700);
    const end = start + p.t * 1000;
    for (let now = start; ; now = Math.min(end, now + 1000 / 60)) {
      rig.render(
        {
          hp: CHARACTERS[p.id].health,
          speed: p.move === "walk" ? 200 : p.move === "run" ? 260 : 0,
          angle: ANGLE[p.dir ?? "down"],
          dash: false,
          jump: false,
          skin: p.skin ?? null,
          greet: p.move === "wave",
          victory: p.move === "victory",
        } as never,
        i * CELL + CELL / 2,
        CELL * 0.7,
        now,
        1,
        false,
      );
      if (now >= end) break;
    }
    last = Math.max(last, end);
  });
  game.step(last, 0);
  const out = poses.map((_, i) => {
    const size = CELL * zoom;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(game.canvas, i * size, 0, size, size, 0, 0, size, size);
    // Trim to the drawing (a few px of room), so a panel places the figure,
    // not its empty cell.
    const d = g.getImageData(0, 0, size, size).data;
    let x0 = size,
      y0 = size,
      x1 = 0,
      y1 = 0;
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++)
        if (d[(y * size + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
    const pad = 6;
    x0 = Math.max(0, x0 - pad);
    y0 = Math.max(0, y0 - pad);
    x1 = Math.min(size - 1, x1 + pad);
    y1 = Math.min(size - 1, y1 + pad);
    const t = document.createElement("canvas");
    t.width = x1 - x0 + 1;
    t.height = y1 - y0 + 1;
    t.getContext("2d")!.drawImage(
      c,
      x0,
      y0,
      t.width,
      t.height,
      0,
      0,
      t.width,
      t.height,
    );
    return t.toDataURL("image/png");
  });
  game.destroy(true);
  host.remove();
  return out;
}
