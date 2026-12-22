import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import {
  BUFF_RING_R,
  drawGroundMarks,
  SHADOW_R,
  YOU_RING_R,
} from "../../apps/client/src/plaza/plaza-ground-marks";
import {
  plazaGround,
  plazaGroundY,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { BATTLE_GROUND_FLAT } from "../../apps/client/src/ground";
import { PlazaGifts } from "../../apps/client/src/plaza/plaza-gifts";
import { GIFT_RING_R } from "../../apps/client/src/plaza/plaza-ground-marks";

/** A 2D context that records its ellipses. */
function recorder() {
  const ellipses: { x: number; y: number; rx: number; ry: number }[] = [];
  const g: any = new Proxy(
    {},
    {
      get: (_t, key: string) =>
        key === "ellipse"
          ? (x: number, y: number, rx: number, ry: number) =>
              ellipses.push({ x, y, rx, ry })
          : () => {},
      set: () => true,
    },
  );
  return { g: g as CanvasRenderingContext2D, ellipses };
}

describe("a Plaza fighter's ground marks", () => {
  // owner, 16 Dec: the gold ring under your fighter sat above its shadow
  // and its Aura on champions whose ground lies below the feet line
  // (Shadopus by 6 px). The shadow, your ring and the Aura (plaza-cosmetics
  // `aura`, at plazaGroundY) share one ground point and footprint.
  it.each(Object.keys(CHARACTERS))(
    "%s: your ring is centred on the shadow and the Aura's ground",
    (character) => {
      for (const z of [0, 40]) {
        const b = { x: 300, y: 200, z, character };
        const r = recorder();
        drawGroundMarks(r.g, b, { me: true, buff: 1, time: 0 });
        const [shadow, ring, outer] = r.ellipses;
        const wide = plazaGround(character).wide;
        for (const e of [shadow, ring, outer]) {
          expect(e.x).toBe(300);
          expect(e.y).toBeCloseTo(plazaGroundY(b), 9);
          expect(e.ry / e.rx).toBeCloseTo(BATTLE_GROUND_FLAT, 9);
        }
        expect(ring.rx).toBeCloseTo(YOU_RING_R * wide, 9);
        expect(outer.rx).toBeCloseTo(BUFF_RING_R * wide, 9);
        expect(shadow.rx).toBeCloseTo(
          SHADOW_R * wide * (1 - Math.min(0.6, z / 220)),
          9,
        );
      }
    },
  );

  it("draws only the shadow for someone else, or in a photo", () => {
    const r = recorder();
    drawGroundMarks(
      r.g,
      { x: 0, y: 0, z: 0, character: "shadopus" },
      {
        me: false,
        buff: 1,
        time: 0,
      },
    );
    expect(r.ellipses).toHaveLength(1);
  });

  it.each(Object.keys(CHARACTERS))(
    "%s: a rainbow gift's ring lies on the same ground",
    (character) => {
      // Lit by a rainbow box (plaza-gifts.ts): its arcs share the shadow's
      // ground point and footprint, as your ring does.
      const at = { x: 300, y: 200 };
      const gifts = new PlazaGifts({
        fx: [],
        me: () => 1,
        now: () => 0,
        low: () => false,
        reduced: () => true,
        caught: () => {},
        posOf: () => ({ ...at, character }),
        bodies: () => [],
      } as any);
      (gifts as any).auras.set(7, 60_000);
      const r = recorder();
      gifts.shadows(r.g);
      expect(r.ellipses.length).toBeGreaterThan(0);
      const wide = plazaGround(character).wide;
      for (const e of r.ellipses) {
        expect(e.x).toBe(300);
        expect(e.y).toBeCloseTo(plazaGroundY({ ...at, character }), 9);
        expect(e.rx).toBeCloseTo(GIFT_RING_R * wide, 9);
        expect(e.ry / e.rx).toBeCloseTo(BATTLE_GROUND_FLAT, 9);
      }
    },
  );
});
