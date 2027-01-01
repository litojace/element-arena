import { describe, expect, it } from "vitest";
import {
  artTop,
  withinStage,
} from "../../apps/client/src/screens/pet-stage-room";

const GROUND = 92;
/** How high its top reaches, in art units (smaller is higher). */
const reach = (top: number, hover: number, up: { lift: number; sy: number }) =>
  GROUND - hover - up.lift - up.sy * (GROUND - top);

describe("a pet's spring on the Shop's stage", () => {
  const spring = { lift: 11, sy: 1.16 };

  it("never takes a tall pet past the stage's edge", () => {
    for (const top of [-20, -12, 0, 12])
      for (const lift of [4, 11, 30, 60]) {
        const at = { edge: -45, top, hover: 15 };
        const up = withinStage(at, { ...spring, lift });
        expect(reach(top, 15, up), `top ${top}, lift ${lift}`).toBeGreaterThan(
          at.edge,
        );
      }
  });

  it("still springs up, and a short pet's spring is nearly whole", () => {
    const tall = withinStage({ edge: -45, top: -12, hover: 15 }, spring);
    expect(tall.lift).toBeGreaterThan(2);
    const short = withinStage({ edge: -80, top: 25, hover: 0 }, spring);
    expect(short.lift).toBeGreaterThan(spring.lift * 0.9);
  });

  it("leaves a pet that crouches, or has no room, as it stands", () => {
    const crouch = { lift: 0, sy: 0.74 };
    expect(withinStage({ edge: -45, top: -12, hover: 15 }, crouch)).toEqual(
      crouch,
    );
    const none = withinStage({ edge: 0, top: -12, hover: 15 }, spring);
    expect(none.lift).toBe(0);
    expect(none.sy).toBe(1);
  });

  it("reads where the drawing begins from the parts shown at rest", () => {
    expect(
      artTop([
        { layer: "body", y: 30 },
        { layer: "accTop", y: -12 },
        { layer: "coatTop", y: -30 },
      ]),
    ).toBe(-12);
  });
});
