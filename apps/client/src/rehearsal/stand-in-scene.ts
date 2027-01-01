import type Phaser from "phaser";
import { phaser } from "../phaser-runtime";
import type { Pt } from "../ultimate-fx/solids";
import { ownChance } from "./own-chance";

/**
 * A scene to play effects on where nobody sees them: they run their own code
 * (skill-effects.ts), into layers that are on no display list.
 *
 * Everything an effect asks of its scene is here, and all of it is the
 * stand-in's own: its layers, clock, events and tweens, and a camera that
 * shows nothing, so no jolt or flash reaches the real one. Every effect keeps
 * what it remembers under its scene, so it goes with the stand-in. Only the
 * textures and the renderer are the battle's; all it adds is the pictures an
 * effect keeps for the fight (graphics-list/picture-sheet.ts). Whatever else
 * an effect may come to ask for is missing here, and fails by name instead of
 * reaching the real scene.
 */
export class StandInScene {
  readonly scene: Phaser.Scene;
  /** What a zone, a shot or a wind-up is drawn into, empty at each frame. */
  readonly layer: Phaser.GameObjects.Graphics;
  /** Its own clock (ms). */
  now = 0;
  private readonly events: Phaser.Events.EventEmitter;
  private readonly tweens = new Counters();
  private readonly objects = new Set<Phaser.GameObjects.GameObject>();
  private readonly chance = ownChance();

  constructor(real: Phaser.Scene) {
    const lib = phaser()!,
      keep = <T extends Phaser.GameObjects.GameObject>(object: T) => {
        this.objects.add(object);
        object.once("destroy", () => this.objects.delete(object));
        return object;
      };
    this.events = new lib.Events.EventEmitter();
    const scene = {
      sys: real.sys,
      textures: real.textures,
      events: this.events,
      tweens: this.tweens,
      cameras: { main: unseenCamera(real.cameras.main) },
      add: {
        graphics: () => keep(new lib.GameObjects.Graphics(this.scene)),
        image: (x: number, y: number, key: string) =>
          keep(new lib.GameObjects.Image(this.scene, x, y, key)),
        rope: (...of: [number, number, string, undefined, Pt[]]) =>
          keep(new lib.GameObjects.Rope(this.scene, ...of)),
        rectangle: (...at: [number, number, number, number, number]) =>
          keep(new lib.GameObjects.Rectangle(this.scene, ...at)),
      },
    };
    this.scene = scene as unknown as Phaser.Scene;
    this.layer = this.scene.add.graphics();
  }

  /** One frame, `ms` after the last: what runs goes on, then `draw`. */
  frame(ms: number, draw: () => void) {
    this.now += ms;
    this.chance(() => {
      this.events.emit("preupdate", this.now, ms);
      this.layer.clear();
      this.tweens.step(ms);
      draw();
      this.events.emit("postupdate", this.now, ms);
    });
  }

  /** Over: every layer it made is gone, with what still ran. */
  close() {
    this.events.emit("shutdown");
    this.events.removeAllListeners();
    this.tweens.clear();
    for (const object of [...this.objects]) object.destroy();
  }
}

/** As large as the real one, looking at nothing in particular. */
const unseenCamera = ({ width, height }: Phaser.Cameras.Scene2D.Camera) => ({
  width,
  height,
  zoom: 1,
  worldView: { x: 0, y: 0, width: 0, height: 0 },
  midPoint: { x: 0, y: 0 },
});

/** What drawEachFrame (fx-kits.ts) asks of a tween: a count from 0 to 1. */
type Counting = Pick<
  Phaser.Types.Tweens.NumberTweenBuilderConfig,
  "duration" | "onStart" | "onUpdate" | "onComplete"
>;
/** Stands in for Phaser's tweens: it starts, goes on and ends as they do. */
class Counters {
  /** Whether it is at work now, as Phaser's manager says it. */
  processing = false;
  private running: { of: Counting; ms: number }[] = [];
  addCounter(of: Counting) {
    this.running.push({ of, ms: -1 });
  }
  step(ms: number) {
    this.processing = true;
    try {
      // What one begins while it ends starts in this very frame, as there.
      for (let i = 0; i < this.running.length; i++) {
        const tween = this.running[i],
          { of } = tween,
          say = (what: unknown, k: number) =>
            (what as ((t: { getValue(): number }) => void) | undefined)?.({
              getValue: () => k,
            });
        if (tween.ms < 0) {
          tween.ms = 0;
          say(of.onStart, 0);
          continue;
        }
        tween.ms += ms;
        const k = Math.min(1, tween.ms / Math.max(1, Number(of.duration)));
        say(of.onUpdate, k);
        if (k >= 1) say(of.onComplete, k);
      }
    } finally {
      this.processing = false;
    }
    this.running = this.running.filter(
      ({ of, ms }) => ms < Math.max(1, Number(of.duration)),
    );
  }
  clear() {
    this.running = [];
  }
}
