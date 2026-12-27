import { describe, expect, it, vi } from "vitest";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { turnAbout } from "../../apps/client/src/animation/turn-about";

vi.mock("phaser", () => ({ default: {} }));

/** Where a Phaser object at (x, y), turned, draws its own point (px, py). */
class Thing {
  x = 0;
  y = 0;
  rotation = 0;
  setPosition(x: number, y: number) {
    [this.x, this.y] = [x, y];
    return this;
  }
  setRotation(r: number) {
    this.rotation = r;
    return this;
  }
  setAngle(degrees: number) {
    return this.setRotation((degrees * Math.PI) / 180);
  }
  draws(px: number, py: number) {
    const c = Math.cos(this.rotation),
      s = Math.sin(this.rotation);
    return { x: this.x + c * px - s * py, y: this.y + s * px + c * py };
  }
}
/** Any other Phaser call answers the object itself. */
const phaser = (thing: Thing): any =>
  new Proxy(thing, {
    get: (t: any, key, self) => (key in t ? t[key] : () => self),
  });

describe("turning a figure about a point", () => {
  it("lays it on its side about its middle, clockwise", () => {
    const thing = new Thing();
    // Feet at (100, 200), its middle 40 over them.
    turnAbout(thing, { x: 100, y: 200 }, { x: 100, y: 160 }, Math.PI / 2);
    expect(thing.x).toBeCloseTo(60);
    expect(thing.y).toBeCloseTo(160);
    // Its head, 80 over its feet, now points right.
    expect(thing.draws(0, -80).x).toBeCloseTo(140);
    expect(thing.draws(0, -80).y).toBeCloseTo(160);
  });

  it("takes a fighter's effect layers with its body", () => {
    const layers: Thing[] = [];
    const root = new Thing();
    const add = (thing: Thing) => phaser(thing);
    const scene = {
      time: { now: 0 },
      textures: { exists: () => true },
      add: {
        container: () => add(root),
        graphics: () => {
          layers.push(new Thing());
          return add(layers.at(-1)!);
        },
        image: () => add(new Thing()),
      },
    };
    const rig = new FighterRig(scene as any, "voltkit", rigAssets("voltkit"));
    root.setPosition(100, 200);
    rig.turn({ x: 100, y: 160 }, Math.PI);
    // Under, halo and effects: a spark drawn beside its head in the world
    // (120, 120) lands where the upside-down head's side now is.
    expect(layers.length).toBeGreaterThanOrEqual(3);
    for (const layer of layers) {
      expect(layer.draws(120, 120).x).toBeCloseTo(80);
      expect(layer.draws(120, 120).y).toBeCloseTo(200);
    }
    expect(root.draws(20, -80).x).toBeCloseTo(80);
    expect(root.draws(20, -80).y).toBeCloseTo(200);
  });
});
