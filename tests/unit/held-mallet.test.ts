import { beforeAll, describe, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import { FighterRig } from "../../apps/client/src/animation/rig";
import {
  putAwayKey,
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import { mirroredArt } from "../../apps/client/src/animation/mirrored-art";
import { holdsMallet } from "../../apps/client/src/art/held-piece";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  grip,
  heldEnd,
  mallet,
} from "../../apps/client/src/skill-fx/astrabun/mallet";
import { CHAMPION_FX } from "../../apps/client/src/skill-fx";
import { showCast } from "../visual/harness/casts";
import { fakeChildren } from "./fake-children";
import { fakeObject } from "./fake-object";
import { fakeScene } from "./ultimate-scene";

/**
 * Astrabun's blows swing its mallet grown large while the small one stayed in
 * its paw: two mallets (23 Dec). The small one fades out and back in.
 */
vi.mock("phaser", () => ({ default: {} }));
beforeAll(() => showCast("polished"));

const DIRS = ["down", "left", "right", "up"] as const;
const worn = (collection?: string) =>
  collection ? { skin: `astrabun-${collection}`, stage: 3 } : null;
const armKey = (dir: (typeof DIRS)[number], collection?: string) =>
  rigKey("astrabun", dir, "armR", skinSuffix("astrabun", worn(collection)));

describe("the arm drawn without its mallet", () => {
  const drawn = (collection?: string) =>
    new Map(
      rigAssets("astrabun", worn(collection)).map((a) => [
        a.key,
        atob(a.url.split(",")[1]),
      ]),
    );

  it.each([undefined, "mochi-maker"])(
    "is there from every side, in %s",
    (collection) => {
      const art = drawn(collection);
      for (const dir of DIRS) {
        // A tailored costume's right arm is the left's picture turned over.
        const own = armKey(dir, collection),
          key = mirroredArt.get(own)?.key ?? own,
          arm = art.get(key)!,
          bare = art.get(putAwayKey(key))!;
        expect(holdsMallet(arm), dir).toBe(true);
        expect(holdsMallet(bare), dir).toBe(false);
        // The arm is left, and as many groups are opened as closed.
        expect(bare.match(/<path/g)?.length, dir).toBeGreaterThan(0);
        expect(bare.match(/<g\b/g)?.length, dir).toBe(
          bare.match(/<\/g>/g)?.length,
        );
      }
    },
  );

  it.each([
    "goldmend",
    "full-moon",
    "stars-stripes",
    "hon-viet",
    "alma-mexicana",
    "starlight-idol",
  ])("is not made in %s, which holds something else", (collection) => {
    const away = [...drawn(collection).keys()].filter((key) =>
      key.includes(putAwayKey("")),
    );
    expect(away).toEqual([]);
  });
});

describe("the mallet in the paw", () => {
  function astrabun() {
    const children = fakeChildren();
    const scene = {
      time: { now: 0 },
      textures: { exists: () => true },
      add: {
        container: () => fakeObject({ ...children }),
        graphics: () => fakeObject(),
        image: (_x: number, _y: number, key: string) =>
          fakeObject({ texture: { key }, tintTopLeft: 0xffffff }),
      },
    };
    const rig = new FighterRig(scene as any, "astrabun", rigAssets("astrabun"));
    let now = 0;
    /** How much of it shows after a frame, and what the arm itself is drawn as. */
    return (swinging: boolean) => {
      rig.render(
        { hp: 100, speed: 0, angle: 0, dash: false, jump: false, swinging },
        200,
        174,
        (now += 16),
        1,
        false,
      );
      const arms = children.list.filter(
        (o) => o.visible && o.texture.key.startsWith(armKey("right")),
      );
      return arms.length === 1 && arms[0].texture.key === armKey("right")
        ? 1
        : (arms.find((o) => o.texture.key === armKey("right"))?.alpha ?? 0);
    };
  }

  it("fades out while the big one swings, and back in after", () => {
    const frame = astrabun();
    expect(frame(false)).toBe(1);
    const out = Array.from({ length: 10 }, () => frame(true)),
      back = Array.from({ length: 10 }, () => frame(false));
    expect(out.at(-1)).toBe(0);
    expect(back.at(-1)).toBe(1);
    // No step of it is more than a third: it never blinks.
    const all = [1, ...out, ...back];
    for (let i = 1; i < all.length; i++)
      expect(Math.abs(all[i] - all[i - 1])).toBeLessThan(0.34);
  });

  it.each([
    ["mallet-bop", CHARACTERS.astrabun.basic],
    ["mochi-pound", CHARACTERS.astrabun.skills[1]],
  ])("is put away by %s only while its big one shows", (id, move) => {
    expect(move.id).toBe(id);
    const { scene } = fakeScene(),
      fx = fxFor(scene),
      me = fx.follow("me"),
      swung: number[] = [];
    let lasts = 0,
      draw: (k: number) => void = () => undefined;
    CHAMPION_FX.astrabun[id].cast!(
      scene,
      move,
      300,
      300,
      0,
      0xd78bff,
      (ms, frame) => {
        lasts = ms;
        draw = frame;
      },
      Object.assign(() => me(), { ...me, swings: () => swung.push(1) }),
    );
    const swings = (ms: number) => {
      swung.length = 0;
      draw(Math.min(1, ms / lasts));
      return swung.length > 0;
    };
    expect(swings(60)).toBe(true);
    expect(swings(lasts)).toBe(false);
  });

  // From behind, the handle came out of the other side of its body; from the
  // front, its cut end lay on its bare belly (25 Dec).
  it("is swung from the paw that holds the small one", () => {
    const paws = { armL: { x: 20, y: 0 }, armR: { x: -20, y: 4 } },
      seen = Object.assign(() => ({ x: 0, y: 0 }), {
        part: (part: string) => paws[part as keyof typeof paws],
      });
    expect(grip(seen, { x: 0, y: 0 })).toEqual(paws.armR);
  });

  /** The shapes of a mallet, in the order they are drawn. */
  function drawnMallet(draw: typeof mallet | typeof heldEnd) {
    const { graphics, circles, outlines } = fakeScene(),
      hand = { x: 0, y: 0 },
      head = { x: 60, y: 0 };
    if (draw === mallet) mallet(graphics(), hand, head, 0, 0xd78bff, 1);
    else heldEnd(graphics(), hand, head, 1);
    return { circles, outlines };
  }

  it.each([
    ["the mallet", mallet],
    ["its end before the rabbit", heldEnd],
  ])("has a paw closed round it and a round end past it, in %s", (_, draw) => {
    const { circles, outlines } = drawnMallet(draw),
      [ink, wood] = circles;
    // The end: wood in its own outline, behind the paw.
    expect(ink[2]).toBeGreaterThan(wood[2]);
    const around = outlines.filter((points) => {
      const xs = points.map((p) => p.x),
        ys = points.map((p) => p.y);
      return (
        Math.min(...xs) < 0 &&
        Math.max(...xs) < 10 &&
        // Wider than the wood it is closed round (8.4 px with its outline).
        Math.max(...ys) - Math.min(...ys) > 8.4
      );
    });
    // The paw and its outline, the end's wood not under them.
    expect(around).toHaveLength(2);
    const paw = Math.min(...around.flat().map((p) => p.x));
    expect(wood[0]).toBeLessThan(paw);
  });

  it("is known to the engine for the frame it is swung, and by whom", () => {
    const fx = fxFor(fakeScene().scene);
    expect(fx.swinging("me")).toBe(false);
    fx.follow("me").swings?.();
    expect(fx.swinging("me")).toBe(true);
    expect(fx.swinging("foe")).toBe(false);
  });
});
