// In the harness page: what one boss costs a frame, and its painted page,
// drawn by the battle's own painter at a phone's size.
import Phaser from "phaser";
import type { RaidWarning } from "../../../packages/shared/src/raid";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { queueBossSpellArt } from "../../../apps/client/src/boss-spell-flipbook";
import { fxFor } from "../../../apps/client/src/fx-engine";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import { painters } from "../../../tests/visual/harness/boss-review";
import { showDesign } from "./designs";
import { atRest } from "./stand";

export interface Cost {
  /** Its first frame: its page painted, or its picture uploaded. */
  paintMs: number;
  pageMb: number;
  /** Images shown, the most in any facing, and the pixels they cover. */
  images: number;
  coveredPx: number;
  /** Draw calls a frame, the most in any facing: images of one page share one. */
  drawCalls: number;
  /** Every facing's pixels, and each piece's in the costliest one. */
  facings: number[];
  parts: Record<string, number>;
  /** The middle frame's time, drawing included. */
  frameMs: number;
  /** The part of it the boss's own code takes: posing and placing him. */
  placeMs: number;
}
export const SCREEN = { width: 1688, height: 780, zoom: 1.32 };
const FRAMES = 160;
/** The bosses' own pages, by their textures' names. */
const ATLAS =
  /^((cragmuff|inkpurr|snoozaku|prismell|lumiwick|vtwins)-atlas|lotl-(main|skin))/;

/** What it is doing while it is measured. */
export interface Moment {
  phase: 1 | 2 | 3;
  variant?: "ascendant";
  gilded?: boolean;
  /** An attack it is halfway into winding up. */
  windUp?: RaidWarning["kind"];
  /** Its weak point open; Tidelotl on the sand of an island. */
  stranded?: boolean;
  /** Inkpurr's copies, out all round him. */
  copies?: number;
  /** race.ts: the redesign's pieces left out, to see what they cost. */
  without?: string;
  /** Tidelotl going under and coming up again, over and over. */
  diving?: boolean;
  /** At the Low graphics level. */
  low?: boolean;
}
/** One dive and coming up, in seconds: about as long as each is drawn. */
const DIVES = 1;
/** The attack's warning, always half its time ago and half to go. */
const halfway = (kind: RaidWarning["kind"], time: number): RaidWarning => ({
  id: 1,
  kind,
  x: 0,
  y: 0,
  tx: 0,
  ty: 0,
  radius: 100,
  startedAt: time - 0.7,
  at: time + 0.7,
});
/** Puts a boss at rest in the moment it is measured at. */
export function dress(
  scene: Phaser.Scene,
  state: ReturnType<typeof atRest>,
  { variant, gilded, windUp, stranded, diving, copies, low }: Moment,
  clock: number,
) {
  state.time = clock;
  if (variant) state.raid!.variant = variant;
  if (gilded) state.raid!.gilded = true;
  if (low) fxFor(scene).density = 0.35;
  if (copies)
    state.raid!.decoys = Array.from({ length: copies }, (_, i) => ({
      id: i + 1,
      x: Math.cos(i * 2.4) * 230,
      y: Math.sin(i * 2.4) * 110,
    }));
  if (windUp) state.raid!.warnings = [halfway(windUp, clock)];
  if (diving) state.raid!.submerged = clock % DIVES < DIVES / 2;
  if (stranded) {
    const { x, y } = state.players.find((p) => p.raidBoss)!;
    state.raid!.exposedUntil = clock + 5;
    state.raid!.islands = [{ x, y, radius: 220, sunk: false }];
  }
}
/** Counts the calls that draw; returns how many since it was last asked. */
function countDraws(gl: WebGLRenderingContext) {
  let drawn = 0;
  for (const name of ["drawArrays", "drawElements"] as const) {
    const draw = gl[name].bind(gl) as (...args: number[]) => void;
    gl[name] = (...args: number[]) => {
      drawn++;
      draw(...args);
    };
  }
  return () => {
    const since = drawn;
    drawn = 0;
    return since;
  };
}
/** The boss's own images that are shown (its arena's effects left out). */
export function shownParts(o: any): Phaser.GameObjects.Image[] {
  if (!o.visible) return [];
  if (o.list) return o.list.flatMap(shownParts);
  return o.type === "Image" && ATLAS.test(o.texture.key) ? [o] : [];
}
/** `shipped`: with its page loaded as a picture, not painted. */
export async function measure(
  boss: RaidBossId,
  look: string,
  shipped = false,
  moment: Moment = { phase: 1 },
): Promise<Cost> {
  showDesign(look, shipped);
  let scene!: Phaser.Scene, paint: (() => void) | undefined;
  let ready!: () => void;
  const loaded = new Promise<void>((done) => (ready = done));
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    ...SCREEN,
    banner: false,
    audio: { noAudio: true },
    render: { antialias: true, preserveDrawingBuffer: true },
    scene: {
      preload(this: Phaser.Scene) {
        queueBossSpellArt(this);
        queueBossPage(this, boss, moment.variant);
      },
      create(this: Phaser.Scene) {
        scene = this;
        ready();
      },
      update: () => paint?.(),
    },
  });
  await loaded;
  game.loop.sleep();
  const state = atRest({ boss, turn: 0, phase: moment.phase }),
    self = state.players.find((p) => p.raidBoss)!,
    g = scene.add
      .graphics()
      .setPosition(SCREEN.width / 2, SCREEN.height * 0.6)
      .setScale(SCREEN.zoom);
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl,
    pixel = new Uint8Array(4),
    times: number[] = [],
    placing: number[] = [];
  const drawsSince = countDraws(gl);
  let clock = 0.6,
    images = 0,
    coveredPx = 0,
    drawCalls = 0,
    paintMs = 0;
  let parts: Cost["parts"] = {};
  const facings: number[] = [],
    pixels = (i: Phaser.GameObjects.Image) => {
      const { width, height } = i.isCropped ? (i as any)._crop : i.frame;
      return Math.abs(width * i.scaleX * height * i.scaleY) * SCREEN.zoom ** 2;
    };
  paint = () => {
    g.clear();
    dress(scene, state, moment, clock);
    const from = performance.now();
    painters[boss](g, state, false, clock);
    placing.push(performance.now() - from);
  };
  for (let n = 0; n < FRAMES; n++) {
    clock += 1 / 60;
    self.angle = (Math.floor(n / 20) * Math.PI) / 4;
    game.loop.frame++;
    const from = performance.now();
    game.step(clock * 1000, 1000 / 60);
    // Wait for the drawing itself, not only for its commands.
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const took = performance.now() - from;
    drawCalls = Math.max(drawCalls, drawsSince());
    if (n === 0) paintMs = took;
    else times.push(took);
    const shown = scene.children.list.flatMap(shownParts);
    images = Math.max(images, shown.length);
    // Once it has turned all the way, at the end of its stay there.
    if (n % 20 !== 19) continue;
    const covers = shown.reduce((sum, i) => sum + pixels(i), 0);
    facings.push(Math.round(covers));
    if (covers <= coveredPx) continue;
    coveredPx = covers;
    parts = {};
    for (const i of shown)
      parts[i.frame.name] = (parts[i.frame.name] ?? 0) + Math.round(pixels(i));
  }
  const pageMb = scene.textures
    .getTextureKeys()
    .filter((key) => ATLAS.test(key))
    .map((key) => scene.textures.get(key).getSourceImage())
    .reduce((sum, page) => sum + (page.width * page.height * 4) / 2 ** 20, 0);
  // The first is its page being made ready.
  placing.shift();
  for (const list of [times, placing]) list.sort((a, b) => a - b);
  game.destroy(true);
  return {
    paintMs,
    pageMb,
    images,
    coveredPx,
    drawCalls,
    facings,
    parts,
    frameMs: times[times.length >> 1],
    placeMs: placing.reduce((sum, ms) => sum + ms, 0) / placing.length,
  };
}
