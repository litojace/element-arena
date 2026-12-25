// In the harness page: today's boss and its redesign, each alone in a scene
// of its own, drawn turn about, so whatever slows the machine slows both alike.
import Phaser from "phaser";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { queueBossSpellArt } from "../../../apps/client/src/boss-spell-flipbook";
import { queueBossPage } from "../../../apps/client/src/boss-vector-prewarm";
import { painters } from "../../../tests/visual/harness/boss-review";
import { SCREEN, dress, shownParts, type Moment } from "./cost";
import { showDesign } from "./designs";
import { atRest } from "./stand";

/** Each one's usual frame (ms), and how much more the redesign's took, frame by frame. */
export interface Race {
  today: number;
  design: number;
  more: number;
}
const PAIRS = 400;
/** Frames before the clock counts: pages uploaded, code warm. */
const WARM = 40;
/** The mean of the middle half: the browser's clock ticks only every 0.1 ms. */
const middle = (list: number[]) => {
  const half = [...list]
    .sort((a, b) => a - b)
    .slice(list.length >> 2, -(list.length >> 2));
  return half.reduce((sum, ms) => sum + ms, 0) / half.length;
};

/** One look of the boss alone in a scene of its own: `frame` draws and times one. */
async function laneOf(
  game: Phaser.Game,
  name: string,
  look: string,
  boss: RaidBossId,
  moment: Moment,
) {
  let paint: (() => void) | undefined;
  showDesign(look, true);
  const scene = await new Promise<Phaser.Scene>((ready) =>
    game.scene.add(
      name,
      {
        preload(this: Phaser.Scene) {
          queueBossSpellArt(this);
          queueBossPage(this, boss, moment.variant);
        },
        create(this: Phaser.Scene) {
          ready(this);
        },
        update: () => paint?.(),
      },
      true,
    ),
  );
  const state = atRest({ boss, turn: 0, phase: moment.phase }),
    self = state.players.find((p) => p.raidBoss)!,
    left = look && moment.without ? new RegExp(moment.without) : undefined,
    gl = (game.renderer as Phaser.Renderer.WebGL.WebGLRenderer).gl,
    pixel = new Uint8Array(4),
    g = scene.add
      .graphics()
      .setPosition(SCREEN.width / 2, SCREEN.height * 0.6)
      .setScale(SCREEN.zoom);
  return {
    times: [] as number[],
    shown: (on: boolean) => scene.scene.setActive(on).setVisible(on),
    frame(clock: number, angle: number) {
      showDesign(look, true);
      self.angle = angle;
      paint = () => {
        g.clear();
        dress(scene, state, moment, clock);
        painters[boss](g, state, false, clock);
        if (left)
          for (const image of scene.children.list.flatMap(shownParts))
            if (left.test(image.frame.name)) image.setVisible(false);
      };
      game.loop.frame++;
      const from = performance.now();
      game.step(clock * 1000, 1000 / 60);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return performance.now() - from;
    },
  };
}

/** `looks`: the two to race. The same twice should come out even. */
export async function race(
  boss: RaidBossId,
  moment: Moment,
  looks = ["", "a"],
): Promise<Race> {
  const game = new Phaser.Game({
    type: Phaser.WEBGL,
    ...SCREEN,
    banner: false,
    audio: { noAudio: true },
    render: { antialias: true, preserveDrawingBuffer: true },
  });
  await new Promise<void>((done) => game.events.once("ready", done));
  const lanes: Awaited<ReturnType<typeof laneOf>>[] = [];
  for (const [i, look] of looks.entries())
    lanes.push(await laneOf(game, `lane${i}`, look, boss, moment));
  game.loop.sleep();
  let clock = 0.6;
  for (let n = 0; n < WARM + PAIRS; n++) {
    clock += 1 / 60;
    const angle = (Math.floor(n / 50) * Math.PI) / 4;
    // Turn about within the pair as well.
    for (const lane of n % 2 ? lanes : [...lanes].reverse()) {
      for (const each of lanes) each.shown(each === lane);
      const ms = lane.frame(clock, angle);
      if (n >= WARM) lane.times.push(ms);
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
