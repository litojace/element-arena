import { afterEach, describe, expect, it, vi } from "vitest";
import {
  drawSkinFx,
  type FxContext,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

const RIGHT = 0,
  LEFT = Math.PI;

/** Any drawing call is taken, and drawn nowhere. */
const nowhere = () => {
  const g: any = new Proxy({}, { get: () => () => g });
  return g;
};

/** How fast a skin's trail flies across, on average, over 2 s of a dash. */
function drift(skin: string, way: { angle: number; moveAngle?: number }) {
  let s = 7;
  vi.spyOn(Math, "random").mockImplementation(
    () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
  );
  const shed: FxParticle[] = [];
  for (let now = 3000; now < 5000; now += 16)
    drawSkinFx(
      {
        g: nowhere(),
        under: nowhere(),
        emit: (p) => shed.push(p),
        chance: () => true,
        x: 0,
        y: 0,
        headX: 0,
        headY: -48,
        sc: 1,
        now,
        dt: 0.016,
        moving: true,
        dashing: true,
        hurt: false,
        defeated: false,
        greeting: false,
        celebrating: false,
        knockedOut: false,
        ultimate: false,
        ambient: false,
        ...way,
      } as FxContext,
      SKIN_ART[skin]!,
      1,
    );
  expect(shed.length, skin).toBeGreaterThan(50);
  return shed.reduce((sum, p) => sum + p.vx, 0) / shed.length;
}

afterEach(() => vi.restoreAllMocks());

describe("a skin's trail", () => {
  const trailed = Object.keys(SKIN_ART).filter((id) => SKIN_ART[id]!.trail);

  it("lies behind the way its wearer goes, for every skin that has one", () => {
    expect(trailed.length).toBeGreaterThan(300);
    for (const skin of trailed) {
      // Walking left: the trail flies right, whichever way the eyes look.
      expect(drift(skin, { angle: LEFT }), skin).toBeGreaterThan(5);
      expect(
        drift(skin, { angle: RIGHT, moveAngle: LEFT }),
        `${skin}, walking backwards`,
      ).toBeGreaterThan(5);
    }
  });
});
