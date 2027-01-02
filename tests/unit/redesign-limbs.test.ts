import { describe, expect, it } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import {
  keepLow,
  meetRestingPaw,
  nudgeFlap,
  RAISED_AT,
  reachLimbs,
  settleTail,
  sewOn,
  swingLimbs,
  strikeOutOf,
  type RaisedArms,
} from "../../apps/client/src/champion-redesign/rig-limbs";
import {
  type Redesign,
  redesignOf,
  useRedesign,
} from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";

const design = {
  armReach: { slide: 4, length: 1.5 },
} as Redesign;
const DOWN: RaisedArms = { armL: false, armR: false };
const BOTH = { drawn: { armL: true, armR: true } };
/** Both arms turned outward by `turn`, from the front. */
const arms = (turn: number) => ({
  armL: { x: 0, rotation: turn, scaleY: 1 },
  armR: { x: 0, rotation: -turn, scaleY: 1 },
});

describe("a redesigned champion's raised arms", () => {
  it("rest at small turns and are raised at large ones", () => {
    expect(reachLimbs(design, arms(0.2), "down", DOWN, BOTH)).toEqual(DOWN);
    expect(reachLimbs(design, arms(1.2), "down", DOWN, BOTH)).toEqual({
      armL: true,
      armR: true,
    });
  });

  it("don't flicker between the two drawings at one angle", () => {
    const up = reachLimbs(design, arms(0.7), "down", DOWN, BOTH);
    expect(reachLimbs(design, arms(0.55), "down", up, BOTH).armL).toBe(true);
    expect(reachLimbs(design, arms(0.55), "down", DOWN, BOTH).armL).toBe(false);
  });

  it("turned inward, across the belly, are not raised", () => {
    expect(reachLimbs(design, arms(-1.2), "down", DOWN, BOTH)).toEqual(DOWN);
  });

  it("leave an arm that holds something as it is", () => {
    const held = arms(1.2);
    expect(
      reachLimbs(design, held, "down", DOWN, { ...BOTH, still: "armR" }).armR,
    ).toBe(false);
    expect(held.armR).toEqual({ x: 0, rotation: -1.2, scaleY: 1 });
  });

  it("keep low what holds something up, whatever the pose asks", () => {
    // Side on, a strike would lift it in front of the face: it keeps lower.
    for (const [dir, most] of [
      ["down", 0.25],
      ["up", 0.25],
      ["left", 0.11],
      ["right", 0.11],
    ] as const)
      for (const asked of [-2.45, -1.2, 1.2, 2.45]) {
        const arm = { rotation: asked };
        keepLow(arm, dir);
        const turn = `${dir}, asked for ${asked}`;
        expect(Math.abs(arm.rotation), turn).toBeLessThan(most);
        expect(Math.sign(arm.rotation), turn).toBe(Math.sign(asked));
      }
  });

  it("keep the resting drawing, at its own length, where a skin wears something", () => {
    const one = { drawn: { armL: true, armR: false } };
    const turned = arms(1.2);
    expect(reachLimbs(design, turned, "down", DOWN, one)).toEqual({
      armL: true,
      armR: false,
    });
    expect(turned.armR.scaleY).toBeGreaterThan(1);
  });
});

/** Both their arms hang at rest: a small swing would leave the paw at the hip. */
const HANG = [
  "wombolder",
  "cindrake",
  "coilemur",
  "pangrove",
  "voltkit",
  "lumoth",
  "auralynx",
  "terradon",
] as const;
/** The rig draws its parts at half their size. */
const SIZE = 0.5;
/** Where the paw is from the front, its arm turned outward by `turn`. */
const pawOf = (design: Redesign, turn: number, drawing: "rest" | "raised") => {
  const [x0, y0] = design.pivots!.down!.armR!;
  const arm = { x: 0, rotation: -turn, scaleY: SIZE };
  if (drawing === "raised") meetRestingPaw(design, arm, "down", 1, SIZE);
  const [px, py] = design.armSeat!.down![drawing],
    // The seats are in the finished picture's units (FRAME).
    x = 100 + (px - 100) / 0.86 - x0,
    y = (172 - (172 - py) / 0.86 - y0) * (arm.scaleY / SIZE),
    [sin, cos] = [Math.sin(arm.rotation), Math.cos(arm.rotation)];
  return [x0 + x * cos - y * sin, y0 + x * sin + y * cos] as const;
};
// What Pyranda and Sunbara hug goes with the paw: a jump of one is the other's.
it.each([...HANG, "tidefin", "pyranda", "sunbara"] as const)(
  "%s's paw stays where it was as the raised drawing takes over",
  (id) => {
    const design = redesignOf(id)!,
      [x, y] = pawOf(design, RAISED_AT, "raised"),
      [wasX, wasY] = pawOf(design, RAISED_AT, "rest");
    expect(Math.hypot(x - wasX, y - wasY)).toBeLessThan(4);
  },
);
describe.each([...HANG, "tidefin"] as const)(
  "%s's arm, from under the torso",
  (id) => {
    const design = POLISHED[id]!;
    const paw = (turn: number, drawing: "rest" | "raised") =>
      pawOf(design, turn, drawing);
    it("never hides its paw behind the belly on the way up", () => {
      const BELLY = 130;
      for (let turn = 0; turn <= 1.6; turn += 0.1)
        expect(
          paw(turn, turn > RAISED_AT ? "raised" : "rest")[0],
          `turned ${turn.toFixed(1)}`,
        ).toBeGreaterThan(BELLY - 1);
    });
  },
);
describe.each(HANG)("%s, whose arms hang at rest", (id) => {
  const { limbSwing, raisedArms } = POLISHED[id]!;
  const inProfile = (turn: number, casting: boolean) =>
    limbSwing!(turn, { up: 1, casting, lateral: true });

  it("reaches toward the target all through a cast, whatever the pose", () => {
    expect(raisedArms).toContain("left");
    // The pose of a zone comes back to 0 halfway; a wind-up turns back.
    for (const turn of [-2.3, -1.4, -0.3, 0, 0.3, 0.9, 1.6])
      expect(-inProfile(turn, true), `turn ${turn}`).toBeGreaterThan(
        RAISED_AT + 0.2,
      );
  });

  it("raises its near paw forward, side on, in a greeting or a victory", () => {
    // Raised from the front: the left arm turns up with +, the right with -.
    const raised = (turn: number) => {
      const arms = {
        armL: { x: 0, rotation: turn, scaleY: 1 },
        armR: { x: 0, rotation: -turn, scaleY: 1 },
      };
      swingLimbs(POLISHED[id]!, arms, "left", {
        casting: false,
        acting: true,
        lean: 0,
        fallen: 0,
      });
      return arms;
    };
    for (const turn of [1.2, 1.5, 2.4]) {
      const { armL, armR } = raised(turn);
      expect(armR.rotation, `near, ${turn}`).toBeLessThan(-RAISED_AT);
      expect(armL.rotation, `far, ${turn}`).toBeLessThan(-RAISED_AT);
    }
    expect(Math.abs(raised(0).armR.rotation)).toBe(0);
    // Drawn in over the belly from the front is in front of it side on.
    for (const { rotation } of Object.values(raised(-0.6))) {
      expect(rotation).toBeLessThan(-0.2);
      expect(rotation).toBeGreaterThan(-RAISED_AT);
    }
  });

  it("only strolls when it walks", () => {
    for (const turn of [-0.6, 0.6])
      expect(Math.abs(inProfile(turn, false))).toBeLessThan(RAISED_AT);
  });
});

describe.each(["voltkit", "lumoth", "auralynx"] as const)(
  "%s, whose ruff or scarf hides the shoulder",
  (id) => {
    const moved = (rotation: number, dir: "left" | "right" | "down") => {
      const arm = { x: 0, y: 0, rotation };
      strikeOutOf(POLISHED[id]!, arm, dir);
      return arm;
    };
    // A shoulder comes forward with a reach, but stays on the body: 7 units
    // had it on the chest's front edge (the owner, 1 Jan).
    it("strikes out from under it, the way it faces, a little", () => {
      expect(moved(1, "left").x).toBeLessThan(-4);
      expect(moved(1, "left").x).toBeGreaterThan(-6);
      expect(moved(-1, "right").x).toBeGreaterThan(4);
      expect(moved(1, "left").y).toBeGreaterThan(3);
    });
    // Auralynx's greeting ends in a guard, a fist drawn hard across the chest:
    // side on the ruff hid all of it, and only the face changed (the lead).
    it("holds a guard out in front, side on", () => {
      const near = (rotation: number) => {
        const armR = { x: 0, rotation, scaleY: 1 };
        swingLimbs(
          POLISHED[id]!,
          { armL: { x: 0, rotation: 0, scaleY: 1 }, armR },
          "left",
          { casting: false, acting: true, lean: 0, fallen: 0 },
        );
        return -armR.rotation;
      };
      expect(near(1)).toBeGreaterThan(RAISED_AT + 0.2);
      // Paws together before the chest stay low, and the way there is smooth.
      expect(near(0.5)).toBeLessThan(RAISED_AT);
      for (let turn = 0; turn < 1.4; turn += 0.05)
        expect(Math.abs(near(turn + 0.05) - near(turn))).toBeLessThan(0.16);
    });
    it("runs its underside back to the shoulder, on the body", () => {
      useRedesign(id, POLISHED[id]!);
      const arm = creatureSvgRenderer(
        id,
        "left",
        "normal",
        null,
        false,
        "raised",
      )("armR");
      useRedesign(id, null);
      // In the arm's own space, from its shoulder at (0, 0) down to its toes.
      const inked = arm.match(
        new RegExp(
          `<path d="[^"]*"[^>]*fill="${POLISHED[id]!.palette!.dark}"`,
          "g",
        ),
      )!;
      const under = inked
        .flatMap((path) => [...path.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)])
        .filter(([, x]) => Number(x) > 3)
        .map(([, , y]) => Number(y));
      // It began at the chest's front edge (9 and more): a paw with no arm.
      expect(Math.min(...under)).toBeLessThan(-3);
    });
    it("keeps the shoulder in place on a walk and from the front", () => {
      expect(moved(0.4, "left")).toMatchObject({ x: 0, y: 0 });
      expect(moved(1, "down")).toMatchObject({ x: 0, y: 0 });
    });
  },
);

describe("a costume's pieces on the swinging scarf layer", () => {
  it("give a little with the wearer but never slide off its back", () => {
    for (const swing of [-0.55, -0.25, 0.3, 0.8]) {
      const cape = { rotation: swing };
      sewOn(cape);
      expect(Math.sign(cape.rotation)).toBe(Math.sign(swing));
      expect(Math.abs(cape.rotation)).toBeLessThan(0.08);
    }
  });

  it("move as freely as before in small sways", () => {
    const cape = { rotation: 0.02 };
    sewOn(cape);
    expect(cape.rotation).toBeCloseTo(0.02, 2);
  });
});

/**
 * Facing left and from the front a tail stands up on the viewer's right: it
 * goes down toward the floor by turning clockwise. Facing right and from
 * behind it is on the other side, and turns the other way.
 */
describe("a redesigned champion's tail", () => {
  const LOW = { tailDrop: 0.07 } as Redesign,
    TUCKED = { tailDrop: 0.07, tailLift: 0.065 } as Redesign;
  const settled = (
    tail: Redesign,
    asked: number,
    dir: "down" | "left" | "right" | "up",
  ) => {
    const image = { rotation: asked };
    settleTail(tail, image, dir);
    return image.rotation;
  };

  // The film of a match, 26 Dec: Duskveil's lantern hit the floor on every
  // run to the right, and never on one to the left.
  it.each([
    ["down", 1],
    ["left", 1],
    ["right", -1],
    ["up", -1],
  ] as const)("goes down only as far as the floor, seen %s", (dir, down) => {
    expect(Math.abs(settled(LOW, 0.55 * down, dir))).toBeLessThan(0.0701);
    expect(settled(LOW, -0.4 * down, dir)).toBe(-0.4 * down);
    expect(Math.abs(settled(TUCKED, -0.4 * down, dir))).toBeLessThan(0.0651);
  });
});

describe("a flap over a tail's root", () => {
  const frame = 1 / 60;
  const swung = (turn: number, frames: number) => {
    let was = 0;
    for (let i = 0; i < frames; i++)
      was = nudgeFlap(
        { x: 0, y: 0, rotation: 0 },
        { rotation: turn },
        was,
        frame,
      );
    return was;
  };
  it("gives a few degrees, late, and never turns with the tail", () => {
    expect(Math.abs(swung(0.5, 1))).toBeLessThan(0.006);
    expect(swung(0.5, 120)).toBeGreaterThan(0.03);
    expect(swung(0.5, 120)).toBeLessThan(0.0451);
    expect(swung(-0.5, 120)).toBeCloseTo(-swung(0.5, 120));
  });
  it("hangs still with less motion", () => {
    const flap = { x: 3, y: 4, rotation: 0 };
    expect(nudgeFlap(flap, { rotation: 0.5 }, 0, 0)).toBe(0);
    expect(flap).toEqual({ x: 3, y: 4, rotation: 0 });
  });
  it("stays on the belt it hangs from", () => {
    const flap = { x: 0, y: 0, rotation: 0 },
      turn = nudgeFlap(flap, { rotation: 0.5 }, 0.04, frame);
    // The belt, 12 under the layer's pivot, where the flap's drawing has it.
    expect(flap.x - 12 * Math.sin(turn)).toBeCloseTo(0);
    expect(flap.y + 12 * Math.cos(turn)).toBeCloseTo(12);
  });
});
