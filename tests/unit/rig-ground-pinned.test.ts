import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { fxGroundY } from "../../apps/client/src/skins/fx-ground";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  LEGEND_VICTORIES,
  skinVictory,
} from "../../apps/client/src/skins/legend-victories";
import {
  goldScene,
  voidScene,
} from "../../apps/client/src/skins/mythic-moments";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { rigGroundDrop } from "../../apps/client/src/ground";
import { fakeChildren } from "./fake-children";

/**
 * Everything that lies on the ground under a fighter stays on it, at its
 * shadow's level, while the body rises (owner, 16 Dec: "aura luôn được pin
 * down ở mặt đất ngang level với shadow"). A match draws the rig at
 * `y - jump` in a jump or glide (up to 45 px) and hands it the shadow's
 * centre as `groundY` (battle/arena-scene.ts); before, the rig worked its
 * ground out from the lifted `y`, so a skin's floor rings, seals, the
 * ultimate-ready ring and entrance and victory floors rode the jump.
 */

vi.mock("phaser", () => ({ default: {} }));

// What the skin, entrance and victory code is handed, frame by frame.
const seen = vi.hoisted(() => ({
  skin: [] as FxContext[],
  floors: [] as number[],
}));
vi.mock("../../apps/client/src/skins/skin-fx", async (original) => {
  const real =
    await original<typeof import("../../apps/client/src/skins/skin-fx")>();
  return {
    ...real,
    drawSkinFx: (ctx: FxContext, ...rest: unknown[]) => {
      seen.skin.push({ ...ctx });
      return (real.drawSkinFx as (...a: unknown[]) => unknown)(ctx, ...rest);
    },
  };
});
vi.mock("../../apps/client/src/skins/collection-fx", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/collection-fx")
    >();
  return {
    ...real,
    playCollectionEntrance: (
      ...a: Parameters<typeof real.playCollectionEntrance>
    ) => {
      seen.floors.push(a[3]);
      return real.playCollectionEntrance(...a);
    },
    drawCollectionEntrance: (
      ...a: Parameters<typeof real.drawCollectionEntrance>
    ) => {
      seen.floors.push(a[3]);
      return real.drawCollectionEntrance(...a);
    },
    drawCollectionVictory: (
      ...a: Parameters<typeof real.drawCollectionVictory>
    ) => {
      seen.floors.push(a[3]);
      return real.drawCollectionVictory(...a);
    },
  };
});

/** Any Phaser object: every call answers with itself. */
const anything = (): any => {
  const target: Record<string, unknown> = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    alpha: 1,
    texture: { key: "" },
    frame: { source: { resolution: 1 } },
    setPosition(x: number, y: number) {
      target.x = x;
      target.y = y;
      return proxy;
    },
    setScale(x: number, y = x) {
      target.scaleX = x;
      target.scaleY = y;
      return proxy;
    },
    setRotation(r: number) {
      target.rotation = r;
      return proxy;
    },
    setTexture(key: string) {
      (target.texture as { key: string }).key = key;
      return proxy;
    },
  };
  const proxy: any = new Proxy(target, {
    get: (t, k) => (k in t ? t[k as string] : () => proxy),
  });
  return proxy;
};

/** Every filled circle (Duskveil's wisps among them). */
const dots: { x: number; y: number; r: number }[] = [];
/** A Graphics that records each strokeEllipse's centre y, and where each
 * path starts: a ring on the ground drawn in halves (fx-ground.ts
 * strokeGroundRing) starts each half at a side point, on its centre line.
 * Each Graphics knows its layer, so a test can tell the far half behind the
 * fighter from the near half in front. */
const ellipses: number[] = [];
const halves: { y: number; layer: number }[] = [];
let layers = 0;
function graphics(): any {
  const layer = layers++;
  const g: any = new Proxy(
    {},
    {
      get: (_t, k) =>
        k === "strokeEllipse"
          ? (_x: number, y: number) => (ellipses.push(y), g)
          : k === "moveTo"
            ? (_x: number, y: number) => (halves.push({ y, layer }), g)
            : k === "fillCircle"
              ? (x: number, y: number, r: number) => (dots.push({ x, y, r }), g)
              : () => g,
    },
  );
  return g;
}

/**
 * Where the still rings a stage paints as pictures are placed (ring-bake.ts):
 * those on the ground (fx-ground.ts groundRing, keyed "ground-ring|"), not a
 * halo's bands, which ride the head.
 */
const placed: number[] = [];
const sink = {
  res: 2,
  ring: (key: string) => ({ key }),
  place: (ring: { key: string }, _x: number, y: number) =>
    void (ring.key.startsWith("ground-ring|") && placed.push(y)),
};

function rigFor(id: CharacterId, skin: AnimationPose["skin"]) {
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    cameras: { main: { zoomX: 1, zoomY: 1 } },
    load: { isLoading: () => false, start() {} },
    add: {
      container: () => Object.assign(anything(), fakeChildren()),
      graphics,
      image: (x: number, y: number, key: string) =>
        anything().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, id, rigAssets(id, skin));
  (rig as any).tiltAt = Infinity;
  // A stage's ring layers (rig-rings.ts), so still rings are placed as
  // pictures and their spot can be read.
  (rig as any).rings = {
    begin() {},
    sink: () => sink,
    setVisible() {},
    top: () => graphics(),
    setDepths() {},
    destroy() {},
  };
  // A match's fighter scale (arena-scene.ts: view.fighterX * 0.7).
  rig.root.setScale(0.7, 0.7);
  return rig;
}

/** The body's breath (rig.ts: idle = sin(now / 430)) at its top and bottom. */
const BREATH_UP = 430 * (Math.PI / 2 + 2 * Math.PI * 40);
const BREATH_DOWN = 430 * ((3 * Math.PI) / 2 + 2 * Math.PI * 40);
/** No lift, a glide's height (34) and a jump's top (45), as a match draws them. */
const LIFTS = [0, 34, 45];
const X = 400,
  Y = 300;
/** The shadow's centre in a match for a fighter standing at Y. */
const shadowY = (id: CharacterId) =>
  Y + (WORLD_ART.fighterFeet + rigGroundDrop(id)) * 0.7;

const basePose = (
  skin: AnimationPose["skin"],
  extra: Partial<AnimationPose> = {},
): AnimationPose => ({
  hp: 100,
  speed: 0,
  angle: Math.PI / 2,
  dash: false,
  jump: false,
  skin,
  ...extra,
});

/** Render the rig lifted by each height at the breath's top and bottom, as a
 * match does: the body at `Y - lift`, the ground handed over. */
function sweep(
  rig: FighterRig,
  id: CharacterId,
  pose: (lift: number) => AnimationPose,
  each: (lift: number) => void,
) {
  for (const lift of LIFTS)
    for (const now of [BREATH_UP, BREATH_DOWN]) {
      rig.render(pose(lift), X, Y - lift, now, 1, false, shadowY(id));
      each(lift);
    }
}

beforeEach(() => {
  seen.skin.length = 0;
  seen.floors.length = 0;
  ellipses.length = 0;
  halves.length = 0;
  placed.length = 0;
  dots.length = 0;
});

// Every champion skin with effects, at each Awakening stage: the data, not
// a hand-picked few, so a new skin is covered on its own.
const SKINS = CHAMPION_SKINS.filter((s) => SKIN_ART[s.id]);
const CHAMPIONS = Object.keys(CHARACTERS) as CharacterId[];

describe("a fighter's floor effects stay on its shadow while it jumps", () => {
  it("covers the skins with effects", () =>
    expect(SKINS.length).toBeGreaterThan(50));

  for (const skin of SKINS)
    it(`${skin.id}: its floor lies on the shadow, whatever the lift`, () => {
      const id = skin.champion as CharacterId;
      for (const stage of [1, 2, 3]) {
        const look = { skin: skin.id, stage };
        const rig = rigFor(id, look);
        sweep(
          rig,
          id,
          (lift) => basePose(look, { jump: lift > 0, ultReady: true }),
          (lift) => {
            const ctx = seen.skin.at(-1)!;
            expect(ctx, `${skin.id} stage ${stage}: no effects`).toBeTruthy();
            expect(
              fxGroundY(ctx),
              `${skin.id} stage ${stage}, lifted ${lift}`,
            ).toBeCloseTo(shadowY(id), 6);
            // What it wears on the body still rises with the body.
            expect(ctx.y).toBeCloseTo(Y - lift, 6);
          },
        );
        // Every still ring placed (Mythical rings, rune circles, seals on
        // the floor) lies on the shadow too.
        if (SKIN_ART[skin.id].mythic && stage >= 2)
          expect(placed.length, `${skin.id} stage ${stage}`).toBeGreaterThan(0);
        for (const y of placed)
          expect(y, `${skin.id} stage ${stage}: a ring`).toBeCloseTo(
            shadowY(id),
            6,
          );
        placed.length = 0;
      }
    });

  for (const id of CHAMPIONS)
    it(`${id}: the ultimate-ready ring lies on the shadow`, () => {
      const rig = rigFor(id, null);
      // The ring eases in over 200 ms once the ultimate fills (blinks fade):
      // a few frames first, so it is there in full.
      for (let at = BREATH_UP - 300; at < BREATH_UP; at += 50)
        rig.render(
          basePose(null, { ultReady: true }),
          X,
          Y,
          at,
          1,
          false,
          shadowY(id),
        );
      halves.length = 0;
      sweep(
        rig,
        id,
        (lift) => basePose(null, { jump: lift > 0, ultReady: true }),
        (lift) => {
          // Its two rings (pulse and rim), each in two halves, each frame.
          const ring = halves.splice(0);
          expect(ring.length, `${id} lifted ${lift}`).toBeGreaterThanOrEqual(4);
          for (const { y } of ring)
            expect(y, `${id} lifted ${lift}`).toBeCloseTo(shadowY(id), 6);
        },
      );
    });

  it("the ultimate-ready ring eases in from nothing when the ultimate fills", () => {
    const id: CharacterId = "voltkit";
    const rig = rigFor(id, null);
    const shown: number[] = [];
    for (let f = 0; f < 6; f++) {
      rig.render(
        basePose(null, { ultReady: true }),
        X,
        Y,
        BREATH_UP + f * 50,
        1,
        false,
        shadowY(id),
      );
      shown.push(halves.splice(0).length);
    }
    // No ring on the frame it fills; then both of its rings, once it shows.
    expect(shown[0]).toBe(0);
    expect(shown.at(-1)).toBeGreaterThanOrEqual(4);
  });

  it("the ultimate-ready ring shows with Reduce motion too (a signal in play), still and on the ground", () => {
    const id: CharacterId = "voltkit";
    const rig = rigFor(id, null);
    for (let at = BREATH_UP - 300; at <= BREATH_UP; at += 50)
      rig.render(
        basePose(null, { ultReady: true }),
        X,
        Y,
        at,
        1,
        true,
        shadowY(id),
      );
    const drawn = halves.splice(0);
    expect(drawn.length).toBeGreaterThanOrEqual(4);
    for (const { y } of drawn) expect(y).toBeCloseTo(shadowY(id), 6);
  });

  it("the ultimate-ready ring lies on the ground: its far half behind the fighter, its near half in front", () => {
    const id: CharacterId = "terradon";
    const rig = rigFor(id, null);
    for (let at = BREATH_UP - 300; at <= BREATH_UP; at += 50)
      rig.render(
        basePose(null, { ultReady: true }),
        X,
        Y,
        at,
        1,
        false,
        shadowY(id),
      );
    const drawn = halves.splice(0);
    // Each ring's two halves go to two layers: one under the fighter and
    // one over it (none of it is drawn whole on the layer over the body).
    expect(new Set(drawn.map((h) => h.layer)).size).toBe(2);
    const counts = [...new Set(drawn.map((h) => h.layer))].map(
      (layer) => drawn.filter((h) => h.layer === layer).length,
    );
    expect(counts[0]).toBe(counts[1]);
    // And no whole ellipse over the fighter, as it was once drawn.
    expect(ellipses.splice(0)).toEqual([]);
  });

  it("an entrance and a victory finale start from the shadow's ground", () => {
    const id: CharacterId = "pyranda";
    const look = { entrance: "galaxy-entrance", victory: "galaxy-victory" };
    // Both take the feet line as their origin and add the feet's depth
    // themselves (collection-fx.ts): that lands on the shadow's centre.
    const landsAt = (y: number) => y + WORLD_ART.fighterFeet * 0.7;
    for (const lift of LIFTS) {
      for (const pose of [
        { greet: true },
        { victory: true },
      ] as Partial<AnimationPose>[]) {
        const rig = rigFor(id, null);
        seen.floors.length = 0;
        for (const now of [BREATH_UP, BREATH_UP + 16, BREATH_DOWN])
          rig.render(
            basePose(null, { ...pose, look }),
            X,
            Y - lift,
            now,
            1,
            false,
            shadowY(id),
          );
        expect(seen.floors.length, `lifted ${lift}`).toBeGreaterThan(0);
        for (const y of seen.floors)
          expect(landsAt(y), `lifted ${lift}`).toBeCloseTo(shadowY(id), 6);
      }
    }
  });

  it("without a ground handed over, the ground lies under y (a stage)", () => {
    const id: CharacterId = "shadopus";
    const look = { skin: "shadopus-nebula", stage: 3 };
    const rig = rigFor(id, look);
    rig.render(basePose(look), X, Y, BREATH_UP, 1, false);
    expect(fxGroundY(seen.skin.at(-1)!)).toBeCloseTo(shadowY(id), 6);
  });
});

/** The scene a skin wins with, its drawing watched. */
function ownSceneDrawn(skin: string) {
  const { goldmend } = SKIN_ART[skin],
    legend = skinVictory(skin),
    scene = legend
      ? LEGEND_VICTORIES[legend]
      : goldmend
        ? goldScene("victory")
        : voidScene("victory");
  return {
    draw: vi.spyOn(scene as { draw: (...a: unknown[]) => void }, "draw"),
  };
}

describe("on the results' stage", () => {
  const look = { skin: "voltkit-goldmend", stage: 3 };
  /** The skin's ground in the middle of Voltkit's sideways hops. */
  const hop = (follows: boolean) => {
    const rig = rigFor("voltkit", look);
    rig.groundFollows = follows;
    for (const now of [5000, 5016])
      rig.render(basePose(look), X, Y, now, 1, false, shadowY("voltkit"));
    rig.trigger("victory", 5016, Infinity);
    for (let now = 5032; now < 5300; now += 16)
      rig.render(basePose(look), X, Y, now, 1, false, shadowY("voltkit"));
    return { aside: rig.aside, x: seen.skin.at(-1)!.x - X };
  };
  it("a victory's sideways hop takes the ground under it along", () => {
    const { aside, x } = hop(true);
    expect(Math.abs(aside)).toBeGreaterThan(8);
    expect(x).toBeCloseTo(aside * 0.7, 6);
  });
  it("anywhere else the ground stays where it stands", () => {
    expect(hop(false).x).toBe(0);
  });
  it.each(
    CHAMPION_SKINS.filter((s) => ownScene("victory", s.id)).map((s) => [
      s.id,
      s.champion,
    ]),
  )(
    "the victory scene %s brings stands still while its winner hops",
    (skin, id) => {
      const { draw } = ownSceneDrawn(skin),
        look = { skin, stage: 3 },
        rig = rigFor(id, look),
        at: number[] = [];
      draw.mockImplementation((...a: unknown[]) => {
        at.push(a.find((v) => typeof v === "number") as number);
      });
      rig.groundFollows = true;
      for (const now of [5000, 5016])
        rig.render(basePose(look), X, Y, now, 1, false, shadowY(id));
      rig.trigger("victory", 5016, Infinity);
      for (let now = 5032; now < 8000; now += 16)
        rig.render(basePose(look), X, Y, now, 1, false, shadowY(id));
      draw.mockRestore();
      expect(at.length).toBeGreaterThan(50);
      expect(Math.max(...at.map((x) => Math.abs(x - X)))).toBe(0);
    },
  );
  it("Duskveil's wisps circle clear of a beaten mouth", () => {
    // The lowest its mouth hangs, over a wisp's glow: rig units above the
    // feet line's origin.
    const rig = rigFor("duskveil", null);
    rig.render(basePose(null), X, Y, 5000, 1, false, shadowY("duskveil"));
    rig.trigger("beaten", 5016, Infinity);
    for (let now = 5016; now < 7000; now += 16)
      rig.render(basePose(null), X, Y, now, 1, false, shadowY("duskveil"));
    dots.length = 0;
    for (let now = 7000; now < 12000; now += 16)
      rig.render(basePose(null), X, Y, now, 1, false, shadowY("duskveil"));
    // Those in front of it are the near half of the circle: below its middle.
    const near = dots.filter((d) => d.y > Y - 3 * 0.7);
    expect(near.length).toBeGreaterThan(100);
    const over = near.filter(
      (d) => Math.abs(d.x - X) < 8 && d.y - d.r < Y - 0.5 * 0.7,
    );
    expect(over).toEqual([]);
  });
});
