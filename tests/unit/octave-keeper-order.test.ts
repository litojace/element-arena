import { expect, it, vi } from "vitest";
import type Phaser from "phaser";
import type { KeeperMoment } from "../../apps/client/src/story/octave/octave-timeline";

/*
 * The Storm Twins are two bodies on one note: the one that stands nearer
 * (lower on the floor) covers the other, awake and at rest, whichever of
 * them is drawn first (owner, 1 Jan: the blue umbrella behind covered the
 * yellow one's edge).
 */
class Thing {
  depth = 0;
  visible = true;
  x = 0;
  y = 0;
  rotation = 0;
  scaleX = 1;
  scaleY = 1;
  alpha = 1;
  blendMode = 0;
  list: Thing[] = [];
  name = "";
  body?: number;
  constructor(
    readonly scene: any,
    readonly type: string,
  ) {}
  setName = (name: string) => Object.assign(this, { name });
  setDepth = (depth: number) => Object.assign(this, { depth });
  setVisible = (visible: boolean) => Object.assign(this, { visible });
  setPosition = (x: number, y: number) => Object.assign(this, { x, y });
  setRotation = () => this;
  setScale = () => this;
  setAlpha = () => this;
  setBlendMode = () => this;
  clear = () => this;
  fillStyle = () => this;
  fillEllipse = () => this;
  destroy = () => {
    const { list } = this.scene.children;
    list.splice(list.indexOf(this), 1);
  };
}

const homes = vi.hoisted(() => ({
  nearFirst: [
    { x: 405, y: 262 },
    { x: 300, y: 215 },
  ],
  farFirst: [
    { x: 300, y: 215 },
    { x: 405, y: 262 },
  ],
}));
vi.mock("../../apps/client/src/story/octave/keeper-light", () => ({
  LitPieces: class {
    light() {}
    unlight() {}
  },
}));
vi.mock("../../apps/client/src/story/octave/keeper-table", () => {
  // As the raids' rigs do: a container of its own, just over its layer.
  const row = (at: readonly { x: number; y: number }[]) => {
    const rigs = new Map<number, Thing>();
    return {
      homes: at,
      tall: 130,
      move: "link-beam",
      paint(g: any, _at: unknown, _pose: unknown, _move: string, i: number) {
        const rig = rigs.get(i) ?? g.scene.add.container(at[i].x, at[i].y);
        rigs.set(i, rig);
        rig.setDepth(g.depth + 0.001);
      },
    };
  };
  return { KEEPER_ROWS: [row(homes.nearFirst), row(homes.farFirst)] };
});
const { OctaveKeeper } =
  await import("../../apps/client/src/story/octave/octave-keeper");

function fakeScene() {
  const scene: any = { children: { list: [] as Thing[] } };
  const add = (type: string, x = 0, y = 0) => {
    const thing = new Thing(scene, type).setPosition(x, y);
    scene.children.list.push(thing);
    return thing;
  };
  scene.add = {
    graphics: () => add("Graphics"),
    container: (x: number, y: number) => add("Container", x, y),
  };
  return scene;
}
/** The bodies' feet as they are painted: the last one is on top. */
const painted = (scene: any) =>
  (scene.children.list as Thing[])
    .filter((o) => o.type === "Container")
    .map((o, i) => ({ o, i }))
    .sort((a, b) => a.o.depth - b.o.depth || a.i - b.i)
    .map(({ o }) => o.y);

const moment = (awake: boolean) =>
  ({ awake, out: 0, light: 1, windup: 0 }) as unknown as KeeperMoment;

it.each([
  ["the near one drawn first", 0],
  ["the far one drawn first", 1],
])("the nearer twin covers the other: %s", (_, note) => {
  const scene = fakeScene();
  const keeper = new OctaveKeeper(
    scene as Phaser.Scene,
    note,
    (y) => 2 + y / 10000,
  );
  for (const awake of [false, true, true]) {
    keeper.draw(moment(awake), 0.1, false, []);
    const feet = painted(scene);
    expect(feet.at(-1), awake ? "awake" : "at rest").toBe(262);
    expect(feet).toContain(215);
  }
});
