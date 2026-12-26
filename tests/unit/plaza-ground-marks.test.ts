import { describe, expect, it } from "vitest";
import { CHARACTERS } from "@arena/shared";
import {
  AURA_RING_ROOM,
  BUFF_RING_R,
  drawGroundMarks,
  SHADOW_R,
  shadowAt,
  YOU_RING_R,
} from "../../apps/client/src/plaza/plaza-ground-marks";
import {
  PLAZA_AURA_SCALE,
  plazaGround,
  plazaGroundY,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { EARNED_AURAS, SHOP_AURAS } from "../../apps/client/src/skins/auras";
import { BATTLE_GROUND_FLAT } from "../../apps/client/src/ground";
import { PlazaGifts } from "../../apps/client/src/plaza/plaza-gifts";
import { GIFT_RING_R } from "../../apps/client/src/plaza/plaza-ground-marks";

/** A 2D context that records its ellipses, where they land. */
function recorder() {
  const ellipses: { x: number; y: number; rx: number; ry: number }[] = [];
  let at = { x: 0, y: 0, sx: 1, sy: 1 };
  const kept: (typeof at)[] = [];
  const does: Record<string, (...a: number[]) => unknown> = {
    save: () => kept.push(at),
    restore: () => (at = kept.pop()!),
    translate: (x, y) =>
      (at = { ...at, x: at.x + x * at.sx, y: at.y + y * at.sy }),
    scale: (x, y) => (at = { ...at, sx: at.sx * x, sy: at.sy * y }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    ellipse: (x, y, rx, ry) =>
      ellipses.push({
        x: at.x + x * at.sx,
        y: at.y + y * at.sy,
        rx: rx * at.sx,
        ry: ry * at.sy,
      }),
  };
  const g = new Proxy(
    {},
    { get: (_t, key: string) => does[key] ?? (() => {}), set: () => true },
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
        expect(shadow.rx).toBeCloseTo(SHADOW_R * wide * shadowAt(z).size, 9);
      }
    },
  );

  // Two shadows each: one stayed, empty, where the player stood while the
  // body stepped to its partner (25 Dec).
  it("the shadow goes with a body its pose moves off the ground point", () => {
    const b = { x: 300, y: 200, z: 0, character: "voltkit" };
    const r = recorder();
    const mine = { me: true, buff: 0, time: 0 };
    drawGroundMarks(r.g, b, mine, { aside: 22, hop: 10 });
    drawGroundMarks(r.g, b, mine);
    const [moved, ring, still] = r.ellipses;
    expect(r.ellipses).toHaveLength(4);
    expect(moved.x).toBe(322);
    expect(moved.y).toBe(still.y);
    expect(moved.rx).toBeLessThan(still.rx);
    expect(ring.x).toBe(300);
  });

  it("the shadow shrinks and lightens with height, and never goes", () => {
    let last = shadowAt(0);
    expect(last).toEqual({ size: 1, strength: 1 });
    for (let height = 5; height <= 60; height += 5) {
      const now = shadowAt(height);
      expect(now.size).toBeLessThan(last.size);
      expect(now.strength).toBeLessThan(last.strength);
      last = now;
    }
    expect(shadowAt(500).size).toBeCloseTo(0.4);
    // (A crouch or a breath below the line changes nothing.)
    expect(shadowAt(-3)).toEqual(shadowAt(0));
  });

  it("your rings lie further out while you wear an aura, and only then", () => {
    const at = { x: 0, y: 0, z: 0, character: "voltkit" };
    const rings = (aura: string | null) => {
      const r = recorder();
      drawGroundMarks(r.g, { ...at, aura }, { me: true, buff: 1, time: 0 });
      return r.ellipses.map((e) => e.rx);
    };
    const wide = plazaGround("voltkit").wide;
    const [shadow, ring, buff] = rings(null);
    expect(ring).toBeCloseTo(YOU_RING_R * wide, 9);
    expect(buff).toBeCloseTo(BUFF_RING_R * wide, 9);
    const worn = rings("halo-aura");
    expect(worn[0]).toBe(shadow);
    expect(worn[1]).toBeCloseTo((YOU_RING_R + AURA_RING_ROOM) * wide, 9);
    expect(worn[2]).toBeCloseTo((BUFF_RING_R + AURA_RING_ROOM) * wide, 9);
  });

  it("your gold ring lies outside every aura's edge", () => {
    const ring = YOU_RING_R + AURA_RING_ROOM;
    const over = Object.entries({ ...SHOP_AURAS, ...EARNED_AURAS })
      .map(([id, { card }]) => [id, card.side * PLAZA_AURA_SCALE] as const)
      .filter(([, edge]) => edge >= ring);
    expect(over).toEqual([]);
  });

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
