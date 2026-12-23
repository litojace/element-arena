import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { inBackOf, inFrontOf } from "../../apps/client/src/fx-bits/around";
import { fxFor } from "../../apps/client/src/fx-engine";
import { CHESTNUT_STORM } from "../../apps/client/src/ultimate-fx/chestnut-storm";
import { THUNDERSTORM } from "../../apps/client/src/ultimate-fx/thunderstorm";
import { WRAITH_HUNT } from "../../apps/client/src/ultimate-fx/wraith-hunt";
import { fakeScene } from "./ultimate-scene";

/** A fighter's middle at every height within one step of the floor's layers. */
const HEIGHTS = Array.from({ length: 16 }, (_, i) => 300 + i);
const storm = CHARACTERS.pyranda.skills[ULT_SLOT];

/** Every piece stood on the floor while `draw` ran: its depth and its lines. */
function stoodPieces(draw: (scene: any) => void) {
  const { scene, lines } = fakeScene(),
    fx = fxFor(scene),
    pieces: { depth: number; from: number }[] = [],
    stand = fx.stand.bind(fx);
  vi.spyOn(fx, "stand").mockImplementation((y) => {
    pieces.push({ depth: fx.standDepth(y), from: lines.length });
    return stand(y);
  });
  draw(scene);
  return pieces.map(({ depth, from }, i) => ({
    depth,
    lines: lines.slice(from, pieces[i + 1]?.from),
  }));
}

describe("what goes behind a fighter does so wherever they stand", () => {
  it("each side of a fighter is that side at every height", () => {
    const fx = fxFor(fakeScene().scene);
    for (const y of HEIGHTS) {
      expect(fx.standDepth(inBackOf(y))).toBeLessThan(fighterDepth(y));
      expect(fx.standDepth(inFrontOf(y))).toBeGreaterThan(fighterDepth(y));
    }
  });

  it.each(HEIGHTS)("Pyranda's burrs go up behind her head, at %i", (y) => {
    const pieces = stoodPieces((scene) =>
      CHESTNUT_STORM.cast(
        scene,
        storm,
        400,
        y,
        -Math.PI / 2,
        0xff8800,
        (_ms, draw) => [0.2, 0.4, 0.6].forEach(draw),
      ),
    );
    expect(pieces.length).toBeGreaterThan(0);
    for (const { depth } of pieces) expect(depth).toBeLessThan(fighterDepth(y));
  });

  it.each(HEIGHTS)("a burr falls behind whoever it falls on, at %i", (y) => {
    const z = {
      id: 4,
      owner: "me",
      ability: storm,
      color: 0xff8800,
      x: 400,
      y,
      radius: storm.explosion ?? 105,
      born: 0,
      until: 1,
    } as unknown as Zone;
    const pieces = stoodPieces((scene) =>
      CHESTNUT_STORM.zone({ scene } as any, z, 0.5, 500),
    );
    expect(pieces.length).toBeGreaterThan(0);
    for (const { depth } of pieces) expect(depth).toBeLessThan(fighterDepth(y));
  });
});

describe("a caster's face stays clear while the ultimate is called", () => {
  const at = { x: 400, y: 300 },
    windup = (kit: typeof THUNDERSTORM, scene: any, k: number, now: number) =>
      kit.windup(
        { scene } as any,
        CHARACTERS.voltkit.skills[ULT_SLOT],
        at.x,
        at.y,
        -Math.PI / 2,
        at.x,
        at.y - 200,
        0xffdd55,
        k,
        now,
      );

  it("Voltkit's static runs up behind it", () => {
    const pieces = stoodPieces((scene) => {
      for (let now = 0; now < 4000; now += 130)
        windup(THUNDERSTORM, scene, 1, now);
    }).filter(({ lines }) => lines.length);
    expect(pieces.length).toBeGreaterThan(20);
    for (const { depth } of pieces)
      expect(depth).toBeLessThan(fighterDepth(at.y));
  });

  it("the light of Duskveil's tear lies on the floor", () => {
    const { scene } = fakeScene(),
      glow = vi.spyOn(fxFor(scene), "glow");
    windup(WRAITH_HUNT, scene, 1, 500);
    WRAITH_HUNT.cast(
      scene,
      CHARACTERS.duskveil.skills[ULT_SLOT],
      at.x,
      at.y,
      0,
      0x8866ff,
      (_ms, draw) => [0, 0.5].forEach(draw),
    );
    expect(glow).toHaveBeenCalled();
    for (const [, , , , , onFloor] of glow.mock.calls)
      expect(onFloor).toBe(true);
  });
});
