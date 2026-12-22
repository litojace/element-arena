import { describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";

/**
 * `partPoint` tells a skill effect where a tail tip or a paw is drawn. The
 * art facing right is the art facing left turned round, so its tail is on
 * the other side: without that, Coilemur's cable left from its nose when it
 * faced right (22 Dec).
 */
vi.mock("phaser", () => ({ default: {} }));

/** Any Phaser object: keeps where it is put, and answers with itself. */
const anything = (x = 0, y = 0): any => {
  const own: Record<string, unknown> = {
    x,
    y,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    alpha: 1,
    texture: { key: "" },
    setPosition: (nx: number, ny: number) => (
      Object.assign(own, { x: nx, y: ny }),
      self
    ),
    setScale: (sx: number, sy = sx) => (
      Object.assign(own, { scaleX: sx, scaleY: sy }),
      self
    ),
    setRotation: (rotation: number) => (Object.assign(own, { rotation }), self),
    setTexture: (key: string) => (
      Object.assign(own, { texture: { key } }),
      self
    ),
  };
  const self: any = new Proxy(own, {
    get: (t, k) => (k in t ? t[k as string] : () => self),
  });
  return self;
};

const X = 400;
/** How far right of the fighter a part is drawn when it faces `angle`. */
function sideOf(
  id: CharacterId,
  part: "tail" | "armL",
  ax: number,
  angle: number,
) {
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    cameras: { main: { zoomX: 1, zoomY: 1 } },
    load: { isLoading: () => false, start() {} },
    add: { container: anything, graphics: anything, image: anything },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id, undefined));
  rig.render(
    { hp: 100, speed: 0, angle, dash: false, jump: false, skin: undefined },
    X,
    300,
    0,
    1,
    true,
  );
  return rig.partPoint(part, ax, 100)!.x - X;
}

describe("where a part of a fighter's art is drawn", () => {
  it.each([
    ["coilemur", "tail", 165],
    ["cindrake", "tail", 165],
    ["voltkit", "tail", 168],
    ["coilemur", "armL", 72],
    ["voltkit", "armL", 72],
  ] as const)("turns round with %s's %s", (id, part, ax) => {
    const left = sideOf(id, part, ax, Math.PI),
      right = sideOf(id, part, ax, 0);
    expect(Math.abs(left)).toBeGreaterThan(5);
    expect(right).toBeCloseTo(-left, 0);
    if (part === "tail") expect(left).toBeGreaterThan(0);
  });
});
