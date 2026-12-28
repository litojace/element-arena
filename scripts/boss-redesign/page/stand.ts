// In the harness page: raid bosses at rest, one per cell, drawn by the
// battle's own painters from a real server snapshot (no network, no HUD).
import Phaser from "phaser";
import { createRaidArena } from "../../../apps/server/src/raid-bosses";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { queueBossSpellArt } from "../../../apps/client/src/boss-spell-flipbook";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import { showDesign } from "./designs";
import { painters } from "../../../tests/visual/harness/boss-review";

/** One boss in one cell. */
export interface Cell {
  boss: RaidBossId;
  /** Where it faces, in degrees: 0 the camera, 90 screen right, 180 away. */
  turn: number;
  phase?: 1 | 2 | 3;
  form?: "gilded" | "ascendant";
  /** Which twin (storm-twins only): the other is left out. */
  twin?: 0 | 1;
}
export interface Stand {
  cells: Cell[];
  columns: number;
  width: number;
  height: number;
  /** Screen pixels per world pixel. */
  zoom: number;
  /** The boss's position in its cell, as a share of the cell's height. */
  floor: number;
  background: string;
  /** A redesign to draw (a, b), or none: today's. */
  look?: string;
  /** For how many seconds they have stood there (0.3): what drips or drifts moves on. */
  stood?: number;
}

/** A server snapshot of one boss at rest, its floor spot at the origin. */
export function atRest(cell: Cell, i = 0) {
  const arena = createRaidArena(`STAND${i}`, cell.boss);
  arena.add("hero", "Hero");
  arena.start();
  arena.phase = "playing";
  arena.raid.gilded = cell.form === "gilded";
  const state = arena.snapshot();
  state.raid!.phase = cell.phase ?? 1;
  if (cell.form === "ascendant") state.raid!.variant = "ascendant";
  state.raid!.warnings = [];
  state.raid!.airborne = false;
  // No lantern near: a shadow cast by one stays in its yard, not on a stand.
  state.raid!.lanterns = [];
  state.raid!.lights = [];
  const bosses = state.players.filter((p) => p.raidBoss);
  const shown = cell.twin === undefined ? bosses : [bosses[cell.twin]];
  const x = shown.reduce((sum, p) => sum + p.x, 0) / shown.length;
  const y = shown.reduce((sum, p) => sum + p.y, 0) / shown.length;
  for (const p of state.players) {
    p.x -= x;
    p.y -= y;
    if (!p.raidBoss) continue;
    p.angle = Math.PI / 2 - (cell.turn * Math.PI) / 180;
    if (!shown.includes(p)) p.x = 1e5;
  }
  return state;
}

/** Draws the stand and resolves once its picture is on the canvas. */
export async function drawStand(o: Stand) {
  showDesign(o.look);
  let ready!: () => void;
  const loaded = new Promise<void>((done) => (ready = done));
  const drawn: {
    cell: Cell;
    g: Phaser.GameObjects.Graphics;
    state: ReturnType<typeof atRest>;
  }[] = [];
  let paint: (() => void) | undefined;
  class Board extends Phaser.Scene {
    preload() {
      queueBossSpellArt(this);
      for (const { boss, form } of o.cells)
        queueBossPage(this, boss, form === "ascendant" ? form : undefined);
    }
    update() {
      paint?.();
    }
    create() {
      o.cells.forEach((cell, i) => {
        const state = atRest(cell, i);
        const g = this.add
          .graphics()
          .setPosition(
            ((i % o.columns) + 0.5) * o.width,
            (Math.floor(i / o.columns) + o.floor) * o.height,
          )
          .setScale(o.zoom);
        drawn.push({ cell, g, state });
      });
      ready();
    }
  }
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    width: o.columns * o.width,
    height: Math.ceil(o.cells.length / o.columns) * o.height,
    backgroundColor: o.background,
    scene: [Board],
    banner: false,
    audio: { noAudio: true },
    render: { antialias: true, preserveDrawingBuffer: true },
  });
  await loaded;
  game.loop.sleep();
  const clock = 0.6;
  // At least a few frames: rigs ease into their pose over the first ones.
  const frames = Math.max(6, Math.round((o.stood ?? 0) / 0.05));
  for (let n = 0; n < frames; n++) {
    game.loop.frame++;
    paint = () => {
      for (const { cell, g, state } of drawn) {
        g.clear();
        state.time = clock + n * 0.05;
        painters[cell.boss](g, state, false, clock + n * 0.05);
      }
    };
    game.step((clock + n * 0.05) * 1000, 50);
  }
}
