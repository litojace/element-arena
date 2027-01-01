import { describe, expect, it, vi } from "vitest";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type {
  AnimationPose,
  AnimationState,
} from "../../apps/client/src/animation/controller";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { hasLivingProp } from "../../apps/client/src/skins/legend-props";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  poseFor,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import type { Facing } from "../../apps/client/src/story/comic/comic-types";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { RigImage } from "./rig-stage";

vi.mock("phaser", () => ({ default: {} }));

// A champion in a skin has no aura in a story comic: nothing round it, under
// it or flying off it (owner, 31 Dec, of a Goldmend whose dots turned round
// its feet at the wrong angle to the painted ground). What it wears or holds
// stays: the halo or the seal on a Mythical's back, a lantern's flame.

const AT = { x: 200, y: 174 },
  FRAME = 50;
const FACINGS: readonly Facing[] = ["down", "left", "up"];
/** A move, and how fast it goes along (rig units a second). */
const MOVES: readonly [AnimationState, number][] = [
  ["idle", 0],
  ["walk", 90],
  ["wave", 0],
  ["victory", 0],
];

/** The y of every mark drawn on a Phaser Graphics stand-in. */
function inkOf() {
  const ys: number[] = [];
  const g: unknown = new Proxy(
    {},
    {
      get:
        (_, method: string) =>
        (...args: any[]) => {
          if (/^(stroke|fill)Points$/.test(method))
            ys.push(...args[0].map((p: { y: number }) => p.y));
          else if (/^(lineBetween|fillTriangle|strokeTriangle)$/.test(method))
            ys.push(...args.slice(0, 6).filter((_, i) => i % 2));
          else if (
            /^(moveTo|lineTo|arc|slice|(fill|stroke)(Circle|Ellipse|Rect))$/.test(
              method,
            )
          )
            ys.push(args[1]);
          return g;
        },
    },
  );
  return { g, ys };
}

/** What a comic's own pose of `skin` draws besides its body's parts. */
function drawn(
  champion: PoseOrder["who"] & keyof typeof own,
  skin: PoseOrder["skin"],
  facing: Facing,
  [move, speed]: (typeof MOVES)[number],
  change: Partial<AnimationPose> = {},
) {
  const ink = inkOf();
  const scene = {
    time: { now: 0 },
    textures: { exists: () => true },
    add: {
      container: () => new RigImage(),
      graphics: () => ink.g,
      image: (x: number, y: number, key: string) =>
        new RigImage().setPosition(x, y).setTexture(key),
    },
  };
  const rig = new FighterRig(scene as any, champion, own[champion]);
  // (Its parts stay its own look's: only the effects are judged.)
  vi.spyOn(rig, "wear").mockImplementation(() => {});
  const order: PoseOrder = {
    who: champion,
    skin,
    pose: move,
    at: 0,
    facing,
    shell: false,
  };
  const pose = { ...poseFor(order, move, speed, {}), ...change };
  let flying = 0;
  for (let now = 1000; now <= 1600; now += FRAME) {
    rig.render(pose, AT.x, AT.y, now, 1, false);
    flying += (rig as any).particles.length;
  }
  return { ys: ink.ys, flying, ground: (rig as any).groundPointY(AT.y) };
}

const SKINS = CHAMPION_SKINS.map(({ id, champion, rarity }) => ({
  id,
  champion,
  rarity,
  stages: rarity === "mythical" ? [1, 2, 3] : [1],
}));
const own = Object.fromEntries(
  [...new Set(SKINS.map((s) => s.champion))].map((c) => [
    c,
    rigAssets(c, null),
  ]),
) as Record<(typeof SKINS)[number]["champion"], ReturnType<typeof rigAssets>>;

/** Whether it wears or holds something that moves, seen from here. */
const wornLight = (id: string, rarity: string, stage: number, from: Facing) =>
  (rarity === "mythical" && stage >= 3) || (hasLivingProp(id) && from !== "up");

describe("a champion's skin in a story comic", () => {
  it("is tried in every rarity, and every skin there is", () => {
    expect(new Set(SKINS.map((s) => s.rarity))).toEqual(
      new Set(["common", "rare", "epic", "legendary", "mythical"]),
    );
    expect(SKINS.map((s) => s.id).sort()).toEqual(Object.keys(SKIN_ART).sort());
  });

  it.each(SKINS)(
    "$id: only what it wears",
    ({ id, champion, rarity, stages }) => {
      for (const facing of FACINGS)
        for (const move of MOVES)
          for (const stage of stages) {
            const say = `${id} ${stage}, ${move[0]}, ${facing}`;
            const seen = drawn(champion, { skin: id, stage }, facing, move);
            expect(seen.flying, `${say}: flies off it`).toBe(0);
            expect(
              seen.ys.filter((y) => y > seen.ground - 1),
              `${say}: on the ground`,
            ).toEqual([]);
            if (wornLight(id, rarity, stage, facing))
              expect(
                seen.ys.length,
                `${say}: what it wears is gone`,
              ).toBeGreaterThan(0);
            else expect(seen.ys, `${say}: round it`).toEqual([]);
          }
    },
  );

  it("leaves Duskveil's wisps to its own look", () => {
    const of = (skin: PoseOrder["skin"]) =>
      drawn("duskveil", skin, "down", MOVES[0]).ys;
    expect(of(null)).not.toEqual([]);
    const { id } = SKINS.find(
      (s) => s.champion === "duskveil" && s.rarity === "common",
    )!;
    expect(of({ skin: id, stage: 1 })).toEqual([]);
  });

  it.each(SKINS.filter((s) => /legendary|mythical/.test(s.rarity)))(
    "$id keeps its aura in a fight",
    ({ id, champion }) => {
      const fight = { wornOnly: undefined, noSparks: undefined },
        seen = drawn(champion, { skin: id, stage: 1 }, "down", MOVES[0], fight);
      expect(seen.ys.some((y) => y > seen.ground - 1)).toBe(true);
    },
  );
});
