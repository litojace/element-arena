import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import {
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import {
  FAR_SOLE,
  floorUnder,
  SOLES,
  undersideOf,
} from "../../apps/client/src/animation/on-ground";
import { rigLooks } from "../../apps/client/src/animation/rig-drawings";
import { UNDERSIDES } from "../../apps/client/src/animation/tail-undersides.data";
import type { SkinLook } from "../../apps/client/src/creature-design";
import { profilePartOrder } from "../../apps/client/src/creature-profile";
import { actingAt } from "../../apps/client/src/story/comic/acting/acts";
import {
  GESTURES,
  type GestureName,
} from "../../apps/client/src/story/comic/acting/gestures";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));

/**
 * Whoever stands or walks on the ground has its tail on it, never under its
 * feet (owner, 31 Dec: "tránh vẽ đuôi thấp hơn chân mặc dù đang đứng trên đất
 * nha"; docs/figures-on-ground.md). Lengths are rig units: a champion is
 * about 80 tall.
 */
const FLOATS: readonly CharacterId[] = [
  "auralynx",
  "lumoth",
  "mystowl",
  "duskveil",
  "glacelle",
];
const WAYS = {
  left: Math.PI,
  right: 0,
  down: Math.PI / 2,
  up: -Math.PI / 2,
} as const;
type Way = keyof typeof WAYS;
const ON_FOOT = (Object.keys(CHARACTERS) as CharacterId[]).filter(
  (id) => !FLOATS.includes(id),
);
/** One who stands there: a champion in a look, seen some way. */
interface Seen {
  id: CharacterId;
  skin?: SkinLook;
  way: Way;
}
const pointsOf = ({ id, skin, way }: Seen) =>
  undersideOf(id, skinSuffix(id, skin), way);
const hasTail = (seen: Seen) => pointsOf(seen).length > 0;
const everyWay = (id: CharacterId, skin?: SkinLook) =>
  (Object.keys(WAYS) as Way[])
    .map((way): Seen => ({ id, skin, way }))
    .filter(hasTail);
const TAILS = ON_FOOT.flatMap((id) => everyWay(id));
/** Everybody sits on the ground, whoever floats too. */
const SEATED = (Object.keys(CHARACTERS) as CharacterId[]).flatMap((id) =>
  everyWay(id),
);
/** Whose tail lies there then: any other's is held up. */
const LIES: readonly CharacterId[] = [
  "voltkit",
  "cindrake",
  "tidefin",
  "auralynx",
  "terradon",
  "coilemur",
  "pyranda",
  "pangrove",
];
/** Frames until one who sits is down. */
const SAT_DOWN = 60;
/** Every skin whose tail isn't its champion's own. */
const SKIN_TAILS = rigLooks()
  .filter(
    ({ id, key, look }) => look && ON_FOOT.includes(id) && UNDERSIDES[key],
  )
  .map(({ id, key, look }) => [key, everyWay(id, look!)] as const)
  .filter(([, seen]) => seen.length);
const named = (seen: Seen[]) =>
  seen.map((one) => [one.id, one.way, one] as const);

/** How far under the near sole's line (+) or over it the tail reaches, frame
 *  by frame for `seconds`. */
function tailHeights(
  seen: Seen,
  does: Partial<AnimationPose> & { walks?: boolean; lift?: number } = {},
  seconds = does.walks ? 3 : 5,
) {
  const { id, skin, way } = seen,
    { walks, lift = 0, ...posed } = does,
    { rig } = fakeRig(id, skin),
    { root, images } = rig as any,
    tail = images.get("tail"),
    points = pointsOf(seen),
    mirror = way === "right" ? -1 : 1,
    pose: AnimationPose = {
      hp: 100,
      speed: walks ? 60 : 0,
      angle: WAYS[way],
      dash: false,
      jump: false,
      skin,
      ...posed,
    },
    heights: number[] = [];
  let x = 0,
    y = 0;
  for (let f = 1; f <= seconds * 60; f++) {
    if (walks) {
      x += Math.cos(pose.angle);
      y += Math.sin(pose.angle);
    }
    rig.render(pose, x, y, 5000 + (f * 1000) / 60, 1, false, y + lift);
    const c = Math.cos(tail.rotation),
      s = Math.sin(tail.rotation),
      rc = Math.cos(root.rotation),
      rs = Math.sin(root.rotation),
      low = Math.max(
        ...points.map(([px, py]) => {
          const tx = tail.x + px * mirror * c - py * s,
            ty = tail.y + px * mirror * s + py * c;
          return root.y + (tx * rs + ty * rc) * root.scaleY;
        }),
      );
    heights.push((low - y) / rig.baseY - SOLES);
  }
  return heights;
}

describe("a tail and the ground", () => {
  it.each(named(TAILS))("%s, %s: never under its feet", (_id, _way, seen) => {
    for (const walks of [false, true])
      expect(Math.max(...tailHeights(seen, { walks }))).toBeLessThan(0);
  });

  it.each(SKIN_TAILS)("%s: never under its feet", (_key, all) => {
    for (const seen of all)
      expect(Math.max(...tailHeights(seen, {}, 2.2)), seen.way).toBeLessThan(0);
  });

  it.each(named(TAILS))("%s, %s: on the ground as it leans", (_i, _w, seen) => {
    for (const lean of [-0.17, -0.12, 0.12, 0.17]) {
      // (Its soles come up a little as it turns about its middle.)
      const soles = SOLES * (Math.cos(lean) - 1);
      expect(Math.max(...tailHeights(seen, { lean }, 2.2))).toBeLessThan(soles);
    }
  });

  it.each(named(TAILS))(
    "%s, %s: on the ground as it acts",
    (who, way, seen) => {
      for (const does of Object.keys(GESTURES) as GestureName[]) {
        const as = { who, facing: way, nearFull: false },
          acts = actingAt([{ does }], as, Infinity, true)!,
          // (Its arms aside: bending one takes a real texture.)
          noArms = { lead: undefined, other: undefined, reach: undefined },
          heights = tailHeights(seen, { acting: { ...acts, ...noArms } }, 1);
        expect(Math.max(...heights), does).toBeLessThan(0);
      }
    },
  );

  it.each(named(TAILS))(
    "%s, %s: as high in Reduce motion at any frame rate",
    (id, way) => {
      const at = (step: number) => {
        const { rig } = fakeRig(id),
          angle = WAYS[way],
          pose = { hp: 100, speed: 0, angle, dash: false, jump: false };
        for (let now = step; now <= 2000; now += step)
          rig.render(pose, 0, 0, now, 1, true);
        const { rotation, y } = (rig as any).images.get("tail");
        return { rotation, y };
      };
      const [fast, slow] = [at(10), at(40)];
      expect(slow.rotation).toBeCloseTo(fast.rotation, 4);
      expect(slow.y).toBeCloseTo(fast.y, 2);
    },
  );

  it("Mystowl's, from behind, is never under the feet it hovers on", () => {
    const seen: Seen = { id: "mystowl", way: "up" };
    expect(Math.max(...tailHeights(seen, { landed: true }))).toBeLessThan(0);
  });

  it.each(named(SEATED))("%s, %s: rests where it sits", (id, _way, seen) => {
    // (At the lowest it comes as it sways.)
    const heights = tailHeights(seen, { sit: true }).slice(SAT_DOWN),
      over = floorUnder(1) - SOLES - Math.max(...heights);
    expect(over).toBeGreaterThan(0);
    if (LIES.includes(id)) expect(over).toBeLessThan(2);
  });

  it.each(named(SEATED))(
    "%s, %s: goes down and comes up with it, without a jump",
    (_id, _way, seen) => {
      const { rig } = fakeRig(seen.id),
        tail = (rig as any).images.get("tail"),
        stands = { hp: 100, speed: 0, dash: false, jump: false },
        angle = WAYS[seen.way];
      let before = 0;
      for (let f = 0; f < 240; f++) {
        const sit = f > 60 && f < 180;
        rig.render({ ...stands, angle, sit }, 0, 0, 5000 + f * 16, 1, false, 0);
        if (f > 30)
          expect(Math.abs(tail.rotation - before), `frame ${f}`).toBeLessThan(
            0.09,
          );
        before = tail.rotation;
      }
    },
  );

  // Voltkit's bulb and Pyranda's flame went in behind the head (1 Jan).
  it.each(["voltkit", "pyranda", "cindrake"] as const)(
    "%s's tail keeps its end clear of the head as it sits, from the front",
    (id) => {
      const { rig } = fakeRig(id),
        tail = (rig as any).images.get("tail"),
        sits = { hp: 100, speed: 0, dash: false, jump: false, sit: true };
      let turns = 0;
      for (let f = 1; f <= 400; f++) {
        rig.render({ ...sits, angle: WAYS.down }, 0, 0, f * 16, 1, false, 0);
        if (f > SAT_DOWN) turns += tail.rotation / (400 - SAT_DOWN);
      }
      // Its own sway alone, to both sides alike.
      expect(turns).toBeGreaterThan(-0.02);
    },
  );

  it("is not pulled to the ground in the air", () => {
    const seen: Seen = { id: "pyranda", way: "left" };
    const turn = (does: Parameters<typeof tailHeights>[1]) =>
      Math.min(...tailHeights(seen, does, 2.2));
    // Standing it lies there; let go, it sways up from it.
    expect(turn({})).toBeGreaterThan(-FAR_SOLE);
    expect(turn({ jump: true, lift: 60 })).toBeLessThan(-FAR_SOLE);
  });

  it.each(["cindrake", "voltkit", "pyranda", "coilemur"] as const)(
    "%s's lies between its two soles from the side",
    (id) => {
      for (const way of ["left", "right"] as const)
        for (const height of tailHeights({ id, way })) {
          expect(height).toBeLessThan(0);
          expect(height).toBeGreaterThan(-FAR_SOLE);
        }
    },
  );

  // Its root is cut blunt, and came out under its shell in every step. (How
  // much of it the body covers: tests/visual/champion-animation.spec.ts.)
  it("Terradon's short tail keeps its root in the body, from the side", () => {
    const joint = rigAssets("terradon").find(
        ({ key }) => key === rigKey("terradon", "left", "tail"),
      )!,
      stands = (way: Way): number => {
        const { rig } = fakeRig("terradon"),
          angle = WAYS[way],
          pose = { hp: 100, speed: 0, angle, dash: false, jump: false };
        rig.render(pose, 0, 0, 5000, 1, false, 0);
        return (rig as any).images.get("tail").x;
      };
    expect(stands("left")).toBeLessThan(joint.x - 2);
    expect(stands("right")).toBeCloseTo(-stands("left"), 6);
  });

  it.each(ON_FOOT)("%s: far leg, tail, near leg", (id) => {
    for (const way of ["left", "right"] as const) {
      const order = profilePartOrder(way, id),
        at = (part: (typeof order)[number]) => order.indexOf(part);
      expect(at("legL")).toBeLessThan(at("tail"));
      expect(at("tail")).toBeLessThan(at("legR"));
    }
  });
});
