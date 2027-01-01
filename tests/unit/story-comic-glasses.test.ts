import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { RIG_BOUNDS } from "../../apps/client/src/animation/rig-bounds.data";
import { glassesOnChampion } from "../../apps/client/src/story/comic/cast/champion-glasses";
import {
  placeGlasses,
  withGlasses,
} from "../../apps/client/src/story/comic/cast/sunglasses";
import { withThing } from "../../apps/client/src/story/comic/cast/thing-in-hand";
import type { ComicRig } from "../../apps/client/src/story/comic/cast/guest";
import type { PoseOrder } from "../../apps/client/src/story/comic/comic-actors";
import {
  motionEnds,
  wornAt,
} from "../../apps/client/src/story/comic/comic-timing";
import { PICTURE_NAMES } from "../../apps/client/src/story/comic/scenery/pictures";
import {
  glassesPicture,
  glassesViews,
  wornPairs,
} from "../../apps/client/src/story/comic/scenery/worn-glasses-places";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

/** What a Phaser Container moves its pictures with. */
const moveTo: <T>(list: T[], item: T, index: number) => T = createRequire(
  import.meta.url,
)("phaser/src/utils/array/MoveTo");

// Sunglasses on the Promenade's faces (cast/sunglasses.ts): they go where
// each look's own eyes were measured, whoever you play and whatever you wear.
const looks = Object.keys(RIG_BOUNDS.looks).map((key) => {
  const [id, skin, stage] = key.split("~");
  return {
    key,
    id: id as CharacterId,
    skin: skin ? { skin, stage: Number(stage ?? 1) } : null,
  };
});

describe("sunglasses in a comic", () => {
  it("finds the eyes of every champion in every look, and its head's edges from behind", () => {
    expect(new Set(looks.map((l) => l.id)).size).toBe(
      Object.keys(CHARACTERS).length,
    );
    const lost: string[] = [];
    for (const { key, id, skin } of looks) {
      const on = (facing: "down" | "left" | "right" | "up") =>
        glassesOnChampion(id, facing, skin as never);
      const front = on("down"),
        left = on("left"),
        right = on("right"),
        back = on("up");
      // In rig units: the pair's middle on the face's, one eye to its side.
      if (!front || Math.abs(front.at[0].x) > 3) lost.push(`${key} front`);
      if (!left || left.at[0].x > -5) lost.push(`${key} left`);
      if (!right || right.at[0].x < 5) lost.push(`${key} right`);
      if (front && (front.width < 30 || front.width > 56))
        lost.push(`${key} width ${front.width}`);
      // Behind: an arm's end either side, as wide apart as the eyes or more.
      const [a, b] = back?.at ?? [];
      if (!a || !b || a.x > -15 || b.x < 15) lost.push(`${key} back`);
      // Each lies along the head's edge, its end never turned away from it.
      if (a && b && (a.turn > 0 || b.turn < 0 || b.turn > 1))
        lost.push(`${key} back turned ${a.turn}, ${b.turn}`);
      if (a && b && front && b.x - a.x < front.width * 0.9)
        lost.push(`${key} back ${b.x - a.x} for eyes ${front.width}`);
    }
    expect(lost).toEqual([]);
  });

  it("slides down the nose, along a tilted face too", () => {
    const eyes = { x: 4, y: -20, rotation: 0, width: 43 };
    expect(placeGlasses(eyes)).toMatchObject({ x: 4, y: -20 });
    const slipped = placeGlasses(eyes, { slipped: 0.5 });
    expect(slipped.x).toBeCloseTo(4);
    expect(slipped.y).toBeGreaterThan(-20 + 5);
    const lying = placeGlasses(
      { ...eyes, rotation: Math.PI / 2 },
      { slipped: 0.5 },
    );
    expect(lying.x).toBeCloseTo(4 - (slipped.y + 20));
    expect(lying.y).toBeCloseTo(-20);
    // Askew, it turns about its own middle.
    const askew = placeGlasses(eyes, { crooked: 90 });
    expect(askew.rotation).toBeCloseTo(eyes.rotation + Math.PI / 2);
    expect(askew.y).toBeCloseTo(-20);
  });

  it("fades in when it is put on, never blinks on", () => {
    const actor: ComicActor = {
      who: "tidefin",
      pose: "idle",
      spot: { x: 50, bottom: 10, height: 40 },
      glasses: { pair: "gold", at: 1000 },
    };
    expect(wornAt(actor, 1000)).toBe(0);
    expect(wornAt(actor, 2000)).toBe(1);
    for (let ms = 900; ms < 1400; ms += 16)
      expect(wornAt(actor, ms + 16)! - wornAt(actor, ms)!).toBeLessThan(0.15);
    expect(wornAt({ ...actor, glasses: { pair: "gold" } }, 0)).toBe(1);
    expect(wornAt({ ...actor, glasses: undefined }, 0)).toBeUndefined();
    const panel = { backdrop: "promenade-arch", width: 1, ms: 500 } as const;
    expect(motionEnds({ ...panel, actors: [actor] })).toBeGreaterThan(1200);
  });

  it("has every pair painted, from the front, the side and behind", () => {
    const missing = wornPairs
      .flatMap((pair) => glassesViews.map((view) => glassesPicture(pair, view)))
      .filter((name) => !PICTURE_NAMES.includes(name));
    expect(missing).toEqual([]);
  });

  // Before c5-t1, 22 Dec: Wombolder turned from the light to you, and wore
  // the pair as seen from its side on the back of its head until it did.
  it("are seen from the side their wearer is seen from, all through its turns", () => {
    const images: { key: string; shown: boolean }[] = [];
    /** A picture that only remembers whether it is shown. */
    const image = (key: string) => {
      const seen = { key, shown: true };
      images.push(seen);
      const fake: unknown = new Proxy(
        {},
        {
          get: (_, name) => (value: unknown) => {
            if (name === "setVisible") seen.shown = !!value;
            return fake;
          },
        },
      );
      return fake;
    };
    const scene = {
      textures: { exists: () => true },
      add: { image: (_x: number, _y: number, key: string) => image(key) },
    };
    const root = { add() {}, moveTo() {}, list: [] };
    const rig = {
      render() {},
      trigger() {},
      destroy() {},
      glassesOn: () => [
        { over: { parentContainer: root }, x: 0, y: 0, rotation: 0, width: 40 },
      ],
    } as unknown as ComicRig;
    const pictures = new Map(
      glassesViews.map((view) => [
        glassesPicture("gold", view),
        { naturalWidth: 100, naturalHeight: 50 } as HTMLImageElement,
      ]),
    );
    const order = {
      who: "wombolder",
      facing: "left",
      turnsFrom: ["up", "down"],
    } as unknown as PoseOrder;
    const worn = withGlasses(() => rig, { pair: "gold" }, pictures)(
      scene as never,
      0,
      order,
    );
    for (const [facing, view] of [
      ["up", "back"],
      ["down", "front"],
      ["left", "side"],
    ] as const) {
      worn.render({ order: { ...order, facing } } as never, 0, 0, 0, 1, 1);
      const seen = images.filter((i) => i.shown).map((i) => i.key);
      expect(seen, facing).toEqual([`comic-${glassesPicture("gold", view)}`]);
    }
  });

  // 31 Dec: a turn put its parts in another order, the face last and the pair
  // under it, and the panel's frame threw ("Supplied index out of bounds").
  it("lie right over the face, wherever a turn left them", () => {
    const list: unknown[] = [];
    const root = {
      list,
      add: (image: unknown) => list.includes(image) || list.push(image),
      moveTo: (image: unknown, index: number) => moveTo(list, image, index),
    };
    const face = { parentContainer: root },
      pair: unknown = new Proxy({}, { get: () => () => pair });
    const rig = {
      render() {},
      glassesOn: () => [{ over: face, x: 0, y: 0, rotation: 0, width: 40 }],
    } as unknown as ComicRig;
    const scene = {
      textures: { exists: () => true },
      add: { image: () => pair },
    };
    const order = { who: "wombolder", facing: "down" } as unknown as PoseOrder;
    const worn = withGlasses(
      () => rig,
      { pair: "gold" },
      new Map([
        [
          glassesPicture("gold", "front"),
          { naturalWidth: 100, naturalHeight: 50 } as HTMLImageElement,
        ],
      ]),
    )(scene as never, 0, order);
    for (const [left, lies] of [
      [
        ["body", face, "brim"],
        ["body", face, pair, "brim"],
      ],
      [
        ["body", face, "brim", pair],
        ["body", face, pair, "brim"],
      ],
      [
        ["body", pair, face, "brim"],
        ["body", face, pair, "brim"],
      ],
      [
        ["body", pair, face],
        ["body", face, pair],
      ],
    ]) {
      list.splice(0, Infinity, ...left);
      worn.render({ order } as never, 0, 0, 0, 1, 1);
      expect(list.map((x) => lies.indexOf(x))).toEqual(lies.map((_, i) => i));
    }
  });

  // Before c5-t4, 22 Dec: Gilt ran up with a pen in its mouth, bare-eyed.
  it("stay on a figure that holds something", () => {
    const place = { x: 1, y: 2, rotation: 0, width: 40 };
    const crown = { x: 3, y: 4 };
    const rig = {
      render() {},
      trigger() {},
      destroy() {},
      glassesOn: () => [place],
      crownOn: () => crown,
    } as unknown as ComicRig;
    const image: unknown = new Proxy({}, { get: () => () => image });
    const scene = {
      textures: { exists: () => true },
      add: { image: () => image },
    };
    const holding = withThing(
      () => rig,
      { picture: "photo-pen", x: 27, up: 24, width: 32 },
      { width: 100, height: 40 } as HTMLCanvasElement,
    )(scene as never, 0, {} as PoseOrder);
    expect(holding.glassesOn?.()).toEqual([place]);
    expect(holding.crownOn?.()).toEqual(crown);
  });
});
