// In the harness page: today's boss and its redesign drawn on alternate
// frames of one scene, so whatever slows the machine slows both alike.
import Phaser from "phaser";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { queueBossSpellArt } from "../../../apps/client/src/boss-spell-flipbook";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import { painters } from "../../../tests/visual/harness/boss-review";
import { SCREEN, dress, type Moment } from "./cost";
import { showDesign } from "./designs";
import { atRest } from "./stand";

/** Each one's middle frame (ms), and how much more the redesign's took, frame by frame. */
export interface Race {
  today: number;
  design: number;
  more: number;
}
const PAIRS = 400;
/** Frames before the clock counts: pages uploaded, code warm. */
const WARM = 40;
const middle = (list: number[]) =>
  [...list].sort((a, b) => a - b)[list.length >> 1];

export async function race(boss: RaidBossId, moment: Moment): Promise<Race> {
  const lanes = ["", "a"].map((look) => ({ look, times: [] as number[] }));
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
        showDesign("a", true);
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
  const runners = lanes.map((lane) => ({
    ...lane,
    state: atRest({ boss, turn: 0, phase: moment.phase }),
    g: scene.add
      .graphics()
      .setPosition(SCREEN.width / 2, SCREEN.height * 0.6)
      .setScale(SCREEN.zoom),
  }));
  const gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl,
    pixel = new Uint8Array(4);
  let clock = 0.6;
  for (let n = 0; n < WARM + PAIRS; n++) {
    clock += 1 / 60;
    // Turn about within the pair as well.
    for (const { look, times, state, g } of n % 2
      ? runners
      : [...runners].reverse()) {
      showDesign(look, true);
      state.players.find((p) => p.raidBoss)!.angle =
        (Math.floor(n / 50) * Math.PI) / 4;
      paint = () => {
        g.clear();
        dress(scene, state, moment, clock);
        painters[boss](g, state, false, clock);
      };
      game.loop.frame++;
      const from = performance.now();
      game.step(clock * 1000, 1000 / 60);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      if (n >= WARM) times.push(performance.now() - from);
    }
  }
  game.destroy(true);
  const [today, design] = lanes.map((lane) => lane.times);
  return {
    today: middle(today),
    design: middle(design),
    more: middle(design.map((ms, i) => ms - today[i])),
  };
}
