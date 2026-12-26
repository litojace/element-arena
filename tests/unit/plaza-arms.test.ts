import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { risingArms } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  freePaw,
  gestureWithOtherPaw,
  isArm,
  plazaArms,
  plazaDesign,
  plazaProp,
  rodRaise,
  standsTurned,
  wingArms,
  type Arm,
  type ArmPose,
} from "../../apps/client/src/plaza/plaza-arms";
import { frontPartOrder } from "../../apps/client/src/art/creature-part-order";
import {
  EMOTE_MOVES,
  emotePose,
  restPose,
} from "../../apps/client/src/plaza/plaza-emote-moves";
import { frontOrder } from "../../apps/client/src/plaza/plaza-rig-paint";
import { gaitPose } from "../../apps/client/src/plaza/plaza-gait";
import { rodHand } from "../../apps/client/src/plaza/plaza-rod-hand";
import { RAIN } from "../../apps/client/src/skins/modern-rain";
import type { PlazaView } from "../../apps/client/src/plaza/plaza-view";

// A 2.0 champion's arms are short and its head is wide: turned by the emote's
// pose alone, the waving paw stayed behind the head for the whole wave.
const IDS = Object.keys(POLISHED) as CharacterId[];
const STEP = 1 / 60;
/** Champions that hold something up in Rainy Day. */
const KEEPS_DRY = (Object.keys(RAIN) as CharacterId[]).filter((id) =>
  ["umbrella", "leaf", "toadstool"].includes(RAIN[id].keep),
);
const NOTHING_UP = { armL: false, armR: false };
/** What an umbrella in the free paw does to a rig. */
const UMBRELLA = { armL: true, armR: false };
/** A move's arms, frame by frame, as a fighter that plays it for `seconds`. */
function play(
  id: CharacterId,
  key: string,
  view: PlazaView = "down",
  low = NOTHING_UP,
) {
  const redesign = plazaDesign(id),
    prop = plazaProp(id, redesign),
    rising = risingArms(id, view),
    pose = restPose(),
    seconds = 2;
  const of = {
    view,
    redesign,
    drawn: { armL: rising.includes("armL"), armR: rising.includes("armR") },
    holds: !!prop,
    low,
    mirrored: false,
  };
  const frames: Record<Arm, ArmPose>[] = [];
  for (let age = 0; age <= seconds; age += STEP)
    frames.push(
      plazaArms(
        of,
        gestureWithOtherPaw(
          EMOTE_MOVES[key],
          emotePose(EMOTE_MOVES[key], age, seconds - age, false, prop, pose),
          { id, low, prop },
          standsTurned(EMOTE_MOVES[key], { low }, -1),
        ),
      ),
    );
  return frames;
}
describe("a 2.0 champion's arms in a Plaza emote", () => {
  beforeEach(() => {
    for (const id of IDS) useRedesign(id, POLISHED[id]!);
  });
  afterEach(() => {
    for (const id of IDS) useRedesign(id, null);
  });

  it("covers the whole cast", () => expect(IDS).toHaveLength(18));

  it.each(IDS)("%s waves with its raised drawing, if it has one", (id) => {
    const top = play(id, "👋")[45].armL;
    expect(top.raised).toBe(risingArms(id, "down").includes("armL"));
    expect(top.rotation).toBeGreaterThan(0.3);
  });

  it("the paw never jumps as the drawings change over", () => {
    // (The designs are on only inside a test, so the list is made here.)
    const rising = IDS.filter((id) => risingArms(id, "down").includes("armL"));
    expect(rising.length).toBeGreaterThan(10);
    for (const id of rising) {
      const redesign = plazaDesign(id)!;
      for (const key of Object.keys(EMOTE_MOVES)) {
        const arms = play(id, key).map((f) => f.armL);
        for (let i = 1; i < arms.length; i++) {
          if (arms[i].raised === arms[i - 1].raised) continue;
          const a = freePaw(id, redesign, arms[i - 1])!,
            b = freePaw(id, redesign, arms[i])!;
          expect(
            Math.hypot(a.x - b.x, a.y - b.y),
            `${id} ${key}, frame ${i}`,
          ).toBeLessThan(16);
        }
      }
    }
  });

  it.each(IDS)("%s: the drawings never flicker", (id) => {
    for (const key of Object.keys(EMOTE_MOVES))
      for (const side of ["armL", "armR"] as const) {
        const raised = play(id, key).map((f) => f[side].raised);
        let since = Infinity;
        for (let i = 1; i < raised.length; i++) {
          since++;
          if (raised[i] === raised[i - 1]) continue;
          expect(since, `${key} ${side}, frame ${i}`).toBeGreaterThan(3);
          since = 0;
        }
      }
  });

  it("an arm that hovers where the drawings change over keeps one", () => {
    const pose = restPose(),
      raised = [0.8, 0.55, 0.6, 0.55, 0.65, 0.5, 0.3, 0.5, 0.55].map((armL) => {
        pose.armL = armL;
        return plazaArms(
          {
            view: "down",
            redesign: plazaDesign("voltkit"),
            drawn: { armL: true, armR: true },
            holds: false,
            mirrored: false,
          },
          pose,
        ).armL.raised;
      });
    expect(raised).toEqual([...Array(6).fill(true), false, false, false]);
  });

  it.each(["astrabun", "duskveil"] as const)(
    "%s keeps what it holds in sight, out from behind its head",
    (id) => {
      for (const key of Object.keys(EMOTE_MOVES))
        for (const { armR } of play(id, key)) {
          expect(armR.raised).toBe(false);
          expect(armR.x).toBeCloseTo(0);
          expect(-armR.rotation).toBeLessThanOrEqual(0.25);
        }
    },
  );

  // It turned with the wave, over behind the head and out the other side.
  it.each(IDS)("%s keeps an umbrella up in every emote", (id) => {
    for (const key of Object.keys(EMOTE_MOVES))
      for (const { armL } of play(id, key, "down", UMBRELLA)) {
        expect(armL.raised, key).toBe(false);
        expect(Math.abs(armL.rotation), key).toBeLessThan(0.25);
      }
  });

  it("the other paw waves for the one with the umbrella, if it is free", () => {
    const wave = (id: CharacterId, low: typeof UMBRELLA) =>
      play(id, "👋", "down", low).map((f) => f.armR.rotation);
    for (const id of KEEPS_DRY) {
      const highest = -Math.min(...wave(id, UMBRELLA));
      // (Duskveil's other paw is on its lantern's pole.)
      if (id === "duskveil" || plazaProp(id, plazaDesign(id)))
        expect(wave(id, UMBRELLA), id).toEqual(wave(id, NOTHING_UP));
      else expect(highest, id).toBeGreaterThan(0.6);
    }
  });

  // Raised as high as the free paw, it went behind Tidefin's lower gill and
  // lay on its pale tail.
  it("the other paw waves out beside the head, clear of the tail", () => {
    const poses = (key: string, low = UMBRELLA, id: CharacterId = "tidefin") =>
      Array.from({ length: 60 }, (_, i) =>
        gestureWithOtherPaw(
          EMOTE_MOVES[key],
          emotePose(EMOTE_MOVES[key], 0.5 + i * STEP, 1),
          { id, low },
          false,
        ),
      );
    for (const key of ["👋", "❤️"])
      for (const { armR, tail } of poses(key)) {
        // About level, where a paw reaches furthest out.
        expect(-armR, key).toBeGreaterThan(1.4);
        expect(-armR, key).toBeLessThan(1.9);
        expect(tail, key).toBeCloseTo(0.35);
      }
    // One paw waves: the body leans away from it, whichever it is. Moves for
    // both paws keep their lean.
    const leans = (key: string, low?: typeof UMBRELLA) =>
      poses(key, low).map(({ tilt, head, body }) => [tilt, head, body]);
    for (const key of ["👋", "GG"]) {
      const free = leans(key, NOTHING_UP).flat();
      for (const [i, lean] of leans(key).flat().entries())
        expect(lean, key).toBeCloseTo(-free[i]);
    }
    for (const key of ["❤️", "🔥", "💃", "👏"])
      expect(leans(key), key).toEqual(leans(key, NOTHING_UP));
    // A clap swings both paws down each time: the tail stays out of it.
    for (const { tail } of poses("👏")) expect(tail).toBe(0);
    // Duskveil's other paw is on its lantern's pole (drawn as its tail).
    expect(poses("👋", UMBRELLA, "duskveil")).toEqual(poses("👋", NOTHING_UP));
    // Neither needs the free paw up.
    for (const key of ["😂", "😎"])
      expect(poses(key), key).toEqual(poses(key, NOTHING_UP));
  });

  // The umbrella's paw is the one by the partner: the high five missed, and
  // a hug had the umbrella over the partner's face.
  it("with a partner the umbrella turns outside, the other paw to them", () => {
    for (const id of KEEPS_DRY)
      for (const kind of ["highfive", "hug", "dance"]) {
        const move = EMOTE_MOVES[kind];
        for (const face of [-1, 1]) {
          expect(standsTurned(move, { low: UMBRELLA }, face)).toBe(true);
          expect(standsTurned(move, { low: NOTHING_UP }, face)).toBe(false);
        }
        const pose = () => emotePose(move, 0.7, 1.3),
          own = pose(),
          turned = gestureWithOtherPaw(
            move,
            pose(),
            { id, low: UMBRELLA },
            true,
          );
        // Drawn turned, so what leans to the partner leans the other way.
        for (const lean of ["x", "tilt", "head", "body"] as const)
          expect(turned[lean], `${id} ${kind} ${lean}`).toBeCloseTo(-own[lean]);
      }
    for (const key of ["👋", "❤️", "💃"])
      expect(standsTurned(EMOTE_MOVES[key], { low: UMBRELLA }, 1), key).toBe(
        false,
      );
  });

  it("an umbrella swings no further than that on a walk, from every side", () => {
    for (const id of IDS)
      for (const view of ["down", "left", "up"] as const)
        for (const arm of ["armL", "armR"] as const)
          for (let time = 0; time < 1; time += STEP) {
            const pose = gaitPose({
              time,
              phase: 0,
              walk: 1,
              ground: 1,
              view,
              id,
            });
            const arms = plazaArms(
              {
                view,
                redesign: plazaDesign(id),
                drawn: { armL: true, armR: true },
                holds: false,
                low: { ...NOTHING_UP, [arm]: true },
                mirrored: false,
              },
              pose,
            );
            expect(Math.abs(arms[arm].rotation), `${id} ${view}`).toBeLessThan(
              0.22,
            );
          }
  });

  it("a champion that wears its weapon on its back moves both paws", () => {
    const worn = IDS.filter((id) => POLISHED[id]!.backWeapon);
    expect(worn).toContain("tidefin");
    for (const id of worn) {
      expect(plazaProp(id, plazaDesign(id)), id).toBeUndefined();
      // Two paws up: the right one as high as the left.
      const highest = (side: Arm) =>
        Math.max(...play(id, "🔥").map((f) => Math.abs(f[side].rotation)));
      expect(highest("armR"), id).toBeGreaterThan(1);
      expect(highest("armR") / highest("armL"), id).toBeCloseTo(1, 1);
    }
  });

  it("Duskveil's sleeve and the two birds' wings stop beside the head, still waving", () => {
    for (const id of ["duskveil", "mystowl", "halcyra"] as const) {
      const turns = play(id, "👋")
        .slice(20, 90)
        .map((f) => f.armL.rotation);
      expect(Math.max(...turns), id).toBeLessThan(1.45);
      expect(Math.max(...turns) - Math.min(...turns)).toBeGreaterThan(0.15);
    }
  });

  it("cuts Mystowl's front wings into one piece for each arm", () => {
    const box = [40, 110, 120, 66];
    const cut = (id: CharacterId, view: PlazaView) =>
      wingArms({ id, view, redesign: plazaDesign(id) }, box);
    expect(cut("mystowl", "down")).toEqual([
      { arm: "armL", box: [40, 110, 60, 66], joint: [81, 122] },
      { arm: "armR", box: [100, 110, 60, 66], joint: [119, 122] },
    ]);
    expect(cut("mystowl", "up")).toBeNull();
    expect(cut("lumoth", "down")).toBeNull();
  });

  it("draws a champion's parts in the game's own order, the scarf last", () => {
    for (const id of IDS) {
      const order = frontOrder(id),
        own = frontPartOrder(id);
      expect(order.at(-1), id).toBe("scarf");
      expect(order.slice(0, -1), id).toEqual(own.filter((p) => p !== "scarf"));
    }
    // Mystowl's cape hangs behind the wings that are its arms.
    const mystowl = frontOrder("mystowl");
    expect(mystowl.indexOf("backpiece")).toBeLessThan(mystowl.indexOf("wings"));
  });

  it("holds the fishing rod in the free paw, clear of the head", () => {
    for (const id of IDS) {
      const hand = rodHand(id)!,
        pose = gaitPose({
          time: 0,
          phase: 0,
          walk: 0,
          ground: 1,
          view: "down",
          id,
          rod: "armL",
        });
      // Out past the cheek (about 20 px from the middle) and under it.
      expect(hand.x, id).toBeGreaterThan(20);
      expect(hand.x, id).toBeLessThan(36);
      expect(hand.y, id).toBeGreaterThan(8);
      expect(hand.y, id).toBeLessThan(26);
      expect(pose.armL, id).toBe(rodRaise(id));
    }
  });

  it("starts the rod in the paw where an umbrella keeps it low", () => {
    for (const id of KEEPS_DRY) {
      const up = rodHand(id)!,
        low = rodHand(id, UMBRELLA)!;
      expect(low.y, id).toBeLessThan(up.y - 2);
      expect(low.x, id).toBeGreaterThan(8);
      expect(low.y, id).toBeGreaterThan(4);
    }
  });

  it("the left view, which faces the other way, reaches the way it faces", () => {
    const pose = { ...restPose(), armR: 0.6 };
    const { armR } = plazaArms(
      {
        view: "left",
        redesign: plazaDesign("voltkit"),
        drawn: { armL: false, armR: false },
        holds: false,
        mirrored: false,
      },
      pose,
    );
    expect(armR.rotation).toBeGreaterThan(0);
  });
});

it("a champion that isn't redesigned turns its arms by the pose alone", () => {
  expect(plazaDesign("mystowl")).toBeUndefined();
  expect(rodHand("voltkit")).toBeNull();
  for (const key of Object.keys(EMOTE_MOVES)) {
    const pose = emotePose(EMOTE_MOVES[key], 0.75, 1),
      arms = plazaArms(
        {
          view: "down",
          drawn: { armL: false, armR: false },
          holds: false,
          mirrored: false,
        },
        pose,
      );
    for (const arm of Object.keys(arms).filter(isArm))
      expect(arms[arm]).toEqual({
        x: 0,
        rotation: pose[arm],
        scaleY: 1,
        raised: false,
      });
  }
});
