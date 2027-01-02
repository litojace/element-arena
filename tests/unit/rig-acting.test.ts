// What a comic's figure acts lies over its pose (rig.ts, acting.ts): it never
// adds up from frame to frame, whatever the frame rate, and its feet stay.
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  armsOf,
  type Acting,
  type ActedArm,
} from "../../apps/client/src/animation/acting";
import { FIGHTER_IDS, type CharacterId } from "../../packages/shared/src/index";
import { BentArms } from "../../apps/client/src/animation/bent-arms";
import { actingAt } from "../../apps/client/src/story/comic/acting/acts";
import {
  GESTURES,
  gestureOf,
  type GestureName,
} from "../../apps/client/src/story/comic/acting/gestures";
import { fakeRig } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
afterEach(() => vi.restoreAllMocks());

const STILL: Acting = {
  lean: 0,
  shoulders: 0,
  sink: 0,
  nod: 0,
  tuck: 0,
  ears: 0,
  tail: 0,
};
const ARM: ActedArm = { upper: 1, fore: 1, came: { upper: 1, fore: 1 } };

/** Where its parts are after 4 s at so many ms a frame. */
function posed(
  acting: Acting | undefined,
  step: number,
  who: CharacterId = "tidefin",
  angle = Math.PI,
) {
  vi.spyOn(Math, "random").mockReturnValue(0.5);
  const r = fakeRig(who);
  for (let now = step; now <= 4000; now += step)
    r.frame(now, { angle, easesFace: true, acting });
  const at = (part: string) => {
    const { x, y, rotation } = r.part(new RegExp(`-${part}$`));
    return { x, y, rotation };
  };
  return { head: at("head"), leg: at("legL"), body: at("body"), at };
}

describe("what a figure acts", () => {
  it.each([10, 20, 40])("turns its head just so far at %i ms a frame", (ms) => {
    const nods = { ...STILL, nod: 0.2 },
      turned = posed(nods, ms).head.rotation - posed(STILL, ms).head.rotation;
    // Facing left, a face goes down anticlockwise.
    expect(turned).toBeCloseTo(-0.2, 2);
  });
  it("leans the body and leaves the feet", () => {
    const leans = posed({ ...STILL, lean: 0.1, sink: 1 }, 20),
      plain = posed(STILL, 20);
    expect(leans.body.rotation - plain.body.rotation).toBeCloseTo(-0.1, 2);
    expect(leans.leg).toEqual(plain.leg);
  });
  it("is nothing at all when every part of it is 0", () => {
    const [none, still] = [posed(undefined, 20), posed(STILL, 20)];
    for (const part of ["head", "body", "legL", "tail"])
      expect(still.at(part), part).toEqual(none.at(part));
  });
  // Pyranda, proud, hung its tail 12 px under its own soles (31 Dec 2026).
  // Each view, and which way its tail turns on the screen to go up.
  it.each([
    ["left", Math.PI, -1],
    ["right", 0, 1],
    ["down", Math.PI / 2, -1],
  ] as const)("lets no tail on the ground into it, facing %s", (_, way, up) => {
    const plain = posed(STILL, 20, "pyranda", way).at("tail"),
      tail = (acting: Partial<Acting>) => {
        const is = posed({ ...STILL, ...acting }, 20, "pyranda", way).at(
          "tail",
        );
        return { up: up * (is.rotation - plain.rotation), y: is.y - plain.y };
      };
    expect(tail({ tail: 0.3 }).up).toBeCloseTo(0.3, 2);
    const sulks = tail({ tail: -0.3, lean: -0.1, sink: 2 });
    expect(sulks.up).toBeGreaterThan(-1e-6);
    expect(sulks.y).toBeLessThan(1e-6);
    // (Every gesture against the soles: on-ground.test.ts.)
  });
});

describe("a paw that holds something", () => {
  const acting: Acting = { ...STILL, lead: ARM };
  it("stays as it is, and the other acts for it", () => {
    expect(armsOf(acting, "down", (a) => a === "armR")).toEqual({
      armL: ARM,
      armR: undefined,
    });
    expect(armsOf({ ...acting, nearFull: true }, "down", () => false)).toEqual({
      armL: ARM,
      armR: undefined,
    });
  });
  it("leaves no arm to act if both hold", () => {
    const arms = armsOf({ ...acting, other: ARM }, "left", () => true);
    expect(arms).toEqual({ armL: undefined, armR: undefined });
  });
  it("from the side, the far paw reaches, or the near one for it", () => {
    const reaches: Acting = { ...STILL, reach: ARM };
    expect(armsOf(reaches, "left", () => false).armL).toBe(ARM);
    expect(armsOf(reaches, "left", (a) => a === "armL").armR).toEqual(ARM);
  });
  it("holds the near paw out under the head, never up behind it", () => {
    const up = { upper: 1.8, fore: 2.5, came: ARM.came },
      far = (arm: string) => arm === "armL",
      { armR } = armsOf({ ...acting, reach: up }, "left", far);
    expect(armR!.upper).toBeLessThan(1.2);
    expect(armR!.fore).toBeLessThan(1.7);
    expect(armsOf({ ...acting, reach: up }, "left", () => false).armL).toBe(up);
  });
});

describe("what lies on the shoulder", () => {
  // Terradon's mossy stones lay under its arm in the comics alone.
  const stones = (raised: boolean) => {
    vi.spyOn(BentArms.prototype, "anyRaised", "get").mockReturnValue(raised);
    const r = fakeRig("terradon");
    r.frame(20, { angle: Math.PI / 2, acting: STILL });
    return r.part(/-shoulder$/).visible;
  };
  it("is there over an arm that bends out of the raised drawing", () => {
    expect(stones(true)).toBe(true);
  });
  it("is the torso's own picture otherwise", () => {
    expect(stones(false)).toBe(false);
  });
});

describe("an arm that hugs a costume's thing", () => {
  // The thing is a picture apart from its arm (hugged-thing.ts): bent, that
  // arm left it, and Pyranda's cake was gone for a whole shrug.
  const held = (angle: number, skin?: string) => {
    let holds: string[] = [];
    vi.spyOn(BentArms.prototype, "show").mockImplementation((_, now) => {
      holds = ["armL", "armR"].filter((arm) =>
        now().holds(arm as "armL" | "armR"),
      );
    });
    const look = skin ? { skin, stage: 1 } : undefined;
    fakeRig("pyranda", look).frame(20, {
      angle,
      acting: STILL,
      ...(look ? { skin: look } : {}),
    });
    return holds;
  };
  it("never acts, and the other still may", () => {
    expect(held(Math.PI / 2, "pyranda-neon-campus")).toEqual(["armL"]);
    expect(held(Math.PI, "pyranda-neon-campus")).toContain("armR");
  });
});

describe("a comic figure's own blink", () => {
  const shutAt = (easesFace: boolean) => {
    // Its own blink is due 3 s after it is first seen.
    vi.spyOn(Math, "random").mockReturnValue(0);
    const r = fakeRig("tidefin"),
      shut: number[] = [];
    for (let now = 10; now <= 4400; now += 10) {
      const mood = now < 2800 ? "sad" : "gentle";
      r.frame(now, { angle: Math.PI, easesFace, mood });
      if (r.part(/-eyes/).scaleY < 0.1) shut.push(now);
    }
    return shut;
  };
  it("waits when a change of face has just shut its eyes", () => {
    const shut = shutAt(true);
    expect(Math.min(...shut)).toBeLessThan(2900);
    expect(shut.filter((now) => now > 2950 && now < 4200)).toEqual([]);
  });
  it("comes when it is due in a fight", () => {
    expect(shutAt(false).some((now) => now > 2950 && now < 3200)).toBe(true);
  });
});

describe("a comic figure's lids as it turns", () => {
  it("come down as far as they are told, and laughing eyes stay", () => {
    const r = fakeRig("tidefin");
    const eyesAt = (now: number, pose: object) => {
      r.frame(now, { angle: Math.PI, easesFace: true, ...pose });
      return r.part(/-eyes/).scaleY;
    };
    const open = eyesAt(10, { mood: "gentle" });
    expect(eyesAt(20, { mood: "gentle", lids: 0.5 })).toBeCloseTo(open / 2);
    expect(eyesAt(30, { mood: "gentle", lids: 0 })).toBeLessThan(0.1);
    const laughs = fakeRig("tidefin");
    laughs.frame(10, {
      angle: Math.PI,
      easesFace: true,
      mood: "happy",
      lids: 0,
    });
    expect(laughs.part(/-eyes/).scaleY).toBeCloseTo(open);
  });
});

/**
 * Bottom, thighs and heels lie on one line on the floor (champion-sits.spec.ts
 * measures it as drawn): whatever who sits acts, they stay there.
 */
describe("a champion who sits and acts", () => {
  const VIEWS = {
    down: Math.PI / 2,
    left: Math.PI,
    right: 0,
    up: -Math.PI / 2,
  } as const;
  /** Bent arms are painted from their pictures, which aren't here. */
  const armless = (acting?: Acting) =>
    acting && {
      ...acting,
      lead: undefined,
      other: undefined,
      reach: undefined,
    };
  /** To a millionth: adding in another order is a hair off. */
  const even = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
  /** Body and legs once it is there, on its seat; a part its view lacks is left out. */
  function seated(
    who: (typeof FIGHTER_IDS)[number],
    facing: keyof typeof VIEWS,
    does?: GestureName,
  ) {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    const r = fakeRig(who),
      acts = does && [{ does, at: 200 }];
    for (let now = 100; now <= 1500; now += 100)
      r.frame(now, {
        angle: VIEWS[facing],
        easesFace: true,
        sit: true,
        acting: armless(
          actingAt(acts, { who, facing, sits: true }, now, false),
        ),
      });
    return ["body", "legL", "legR"].map((part) => {
      const at = r.part(new RegExp(`-${part}$`));
      return (
        at && {
          part,
          x: even(at.x),
          y: even(at.y),
          turned: even(at.rotation),
        }
      );
    });
  }
  /** Something drags it over the floor: its heels slide along. */
  const dragged = (does: GestureName) => !!gestureOf(does).passing;
  it.each(FIGHTER_IDS)("%s keeps its seat and its feet on the floor", (who) => {
    for (const facing of ["down", "left", "right", "up"] as const) {
      const plain = seated(who, facing);
      for (const does of Object.keys(GESTURES) as GestureName[])
        if (!dragged(does))
          expect(seated(who, facing, does), `${facing} ${does}`).toEqual(plain);
    }
  });
  it.each(FIGHTER_IDS)("%s tips on its seat as it is dragged", (who) => {
    for (const facing of ["left", "right"] as const) {
      const ahead = facing === "right" ? 1 : -1,
        [plain, ...feet] = seated(who, facing);
      for (const does of (Object.keys(GESTURES) as GestureName[]).filter(
        dragged,
      )) {
        const [body, ...legs] = seated(who, facing, does);
        expect(body!.turned * ahead, does).toBeGreaterThan(0);
        // (Turned about its hips, it comes no lower than that.)
        expect(Math.abs(body!.y - plain!.y), does).toBeLessThan(1.5);
        // (Its heels slide: seated-legs.test.ts.)
        expect(legs, does).toEqual(feet);
      }
    }
  });
});
