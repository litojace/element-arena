import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { risingArms } from "../../apps/client/src/animation/assets";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  redesignOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import {
  isArm,
  plazaArms,
  plazaDesign,
  plazaProp,
  wingArms,
  type Arm,
  type ArmPose,
} from "../../apps/client/src/plaza/plaza-arms";
import {
  EMOTE_MOVES,
  emotePose,
  restPose,
} from "../../apps/client/src/plaza/plaza-emote-moves";
import type { PlazaView } from "../../apps/client/src/plaza/plaza-view";

// A 2.0 champion's arms are short and its head is wide: turned by the emote's
// pose alone, the waving paw stayed behind the head for the whole wave.
const IDS = Object.keys(POLISHED) as CharacterId[];
const STEP = 1 / 60;
/** A move's arms, frame by frame, as a fighter that plays it for `seconds`. */
function play(id: CharacterId, key: string, view: PlazaView = "down") {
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
    mirrored: false,
  };
  const frames: Record<Arm, ArmPose>[] = [];
  for (let age = 0; age <= seconds; age += STEP)
    frames.push(
      plazaArms(
        of,
        emotePose(EMOTE_MOVES[key], age, seconds - age, false, prop, pose),
      ),
    );
  return frames;
}
/** Where the free (left) paw is, out from its shoulder at rest and down
 *  (art units); out is positive. */
function freePaw(id: CharacterId, arm: ArmPose) {
  const d = redesignOf(id)!,
    paw = d.castHand?.down.at ?? d.armSeat!.down!.rest,
    shoulder = d.pivots!.down!.armR!;
  // The resting paw from its shoulder; the raised drawing hangs straight down.
  const [out, down] = arm.raised
    ? [0, 30]
    : [paw[0] - shoulder[0], paw[1] - shoulder[1]];
  const y = down * arm.scaleY,
    cos = Math.cos(arm.rotation),
    sin = Math.sin(arm.rotation);
  return { out: out * cos + y * sin - arm.x * 2, down: y * cos - out * sin };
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
    for (const id of rising)
      for (const key of Object.keys(EMOTE_MOVES)) {
        const arms = play(id, key).map((f) => f.armL);
        for (let i = 1; i < arms.length; i++) {
          if (arms[i].raised === arms[i - 1].raised) continue;
          const a = freePaw(id, arms[i - 1]),
            b = freePaw(id, arms[i]);
          expect(
            Math.hypot(a.out - b.out, a.down - b.down),
            `${id} ${key}, frame ${i}`,
          ).toBeLessThan(16);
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

  it.each(["astrabun", "tidefin", "duskveil"] as const)(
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

  it("Duskveil's sleeve and Mystowl's wing stop beside the head, still waving", () => {
    for (const id of ["duskveil", "mystowl"] as const) {
      const turns = play(id, "👋")
        .slice(20, 90)
        .map((f) => f.armL.rotation);
      expect(Math.max(...turns)).toBeLessThan(1.45);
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
