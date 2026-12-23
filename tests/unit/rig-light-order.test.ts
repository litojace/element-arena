import { beforeEach, describe, expect, it, vi } from "vitest";
import MoveAbove from "phaser/src/utils/array/MoveAbove.js";
import MoveTo from "phaser/src/utils/array/MoveTo.js";
import type { CharacterId } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";

/**
 * A costume's light lies on the part it lights, under every part drawn over
 * that one. The rig adds its lights after the body, and Phaser's
 * `moveAbove` leaves an object that is already higher where it is: the
 * light of the glowing ring round Glacelle's neck (Hồn Việt, Stage III)
 * stayed on top of the whole body and shone over the face as a white smile
 * (22 Dec). The wash, each part's twin in one color, had the same order.
 */

vi.mock("phaser", () => ({ default: {} }));

/** Any Phaser object: every call answers with itself. */
function fakeObject(own: Record<string, unknown> = {}) {
  Object.assign(own, { x: 0, y: 0, scaleX: 1, scaleY: 1, alpha: 1 });
  own.visible = true;
  own.texture ??= { key: "" };
  own.frame = { source: { resolution: 1 } };
  const object: any = new Proxy(own, {
    get: (_, name: string) => {
      if (name in own) return own[name];
      if (name === "setFrame" || name === "then") return undefined;
      return (...args: any[]) => {
        if (name === "setTexture") own.texture = { key: args[0] };
        if (name === "setVisible") own.visible = args[0];
        return object;
      };
    },
  });
  return object;
}

/** A container that keeps its list with Phaser's own array code. */
function fakeContainer() {
  const list: any[] = [];
  const moves = { count: 0 };
  const container = fakeObject({
    list,
    add: (child: unknown) => void list.push(child),
    moveTo: (child: unknown, index: number) => {
      moves.count++;
      MoveTo(list, child, index);
    },
    moveAbove: (child: unknown, base: unknown) => {
      moves.count++;
      MoveAbove(list, child, base);
    },
  });
  return { container, list, moves };
}

const REST: AnimationPose = {
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
};
const VIEWS = {
  front: Math.PI / 2,
  left: Math.PI,
  back: -Math.PI / 2,
  right: 0,
};

function rigOf(id: CharacterId, collection: string) {
  const { container, list, moves } = fakeContainer();
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => container,
      graphics: () => fakeObject(),
      image: (_x: number, _y: number, key: string) =>
        fakeObject({ texture: { key } }),
    },
  };
  const skin = { skin: `${id}-${collection}`, stage: 3 };
  const rig = new FighterRig(scene as any, id, rigAssets(id, skin));
  const body = new Set(list);
  let now = 0;
  return {
    list,
    moves,
    isPart: (object: unknown) => body.has(object),
    draw: (pose: Partial<AnimationPose> = {}) =>
      rig.render({ ...REST, skin, ...pose }, 200, 174, (now += 16), 1, false),
  };
}

/** The key of the part right under an object: the first below it. */
function partUnder(r: ReturnType<typeof rigOf>, object: unknown): string {
  let i = r.list.indexOf(object) - 1;
  while (i >= 0 && !r.isPart(r.list[i])) i--;
  return r.list[i]?.texture.key ?? "nothing";
}

describe("a rig's lights lie on the parts they light", () => {
  beforeEach(() => void vi.spyOn(Math, "random").mockReturnValue(0.5));

  it.each([
    ["glacelle", "hon-viet"],
    ["cindrake", "goldmend"],
    ["voltkit", "nova-vanguard"],
  ] as const)("%s in %s, from every side, turning back too", (id, skin) => {
    const r = rigOf(id, skin);
    let lights = 0;
    for (const view of [...Object.keys(VIEWS), ...Object.keys(VIEWS)]) {
      r.draw({ angle: VIEWS[view as keyof typeof VIEWS] });
      for (const light of r.list) {
        const key: string = light.texture.key;
        if (!key.includes("~lume-") || !light.visible) continue;
        lights++;
        expect(`${view}: ${partUnder(r, light)}`).toBe(
          `${view}: ${key.slice(0, key.indexOf("~lume-"))}`,
        );
      }
    }
    expect(lights).toBeGreaterThan(0);
  });

  it("the wash of a part stays under the parts over it, with lights on", () => {
    const r = rigOf("glacelle", "hon-viet");
    for (const angle of Object.values(VIEWS)) {
      r.draw({ angle });
      r.draw({ angle, wash: { color: 0xffffff, alpha: 0.5 } });
      const twins = r.list.filter(
        (o) => !r.isPart(o) && !o.texture.key.includes("~lume-"),
      );
      expect(twins.length).toBeGreaterThan(5);
      for (const twin of twins)
        expect(partUnder(r, twin)).toBe(twin.texture.key);
    }
  });

  it("moves nothing in a frame where nothing is out of place", () => {
    const r = rigOf("glacelle", "hon-viet");
    const pose = { wash: { color: 0xffffff, alpha: 0.5 } };
    r.draw(pose);
    r.moves.count = 0;
    for (let i = 0; i < 5; i++) r.draw(pose);
    expect(r.moves.count).toBe(0);
  });
});
