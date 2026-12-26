import { describe, expect, it, vi } from "vitest";
vi.mock("phaser", () => ({ default: {} }));
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { drawCollectionAura } from "../../apps/client/src/skins/collection-fx";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";

/**
 * No ring on the ground is drawn whole over a champion (owner, 16 Dec: "coi
 * vòng nào còn đè tướng thì sửa nốt"). A floor ring lies behind the fighter,
 * or draws its back arc behind and only its front arc in front (fx-ground.ts
 * strokeGroundRing). So no skin effect and no Aura may draw a full ellipse
 * at the feet on the layer in front of the fighter. (The rig's own
 * ultimate-ready ring, animation/rig.ts, is outside these layers.)
 */
const GROUND = 300;
type Hit = { who: string; layer: "front" | "behind"; call: string };
function layer(which: Hit["layer"], who: string, hits: Hit[]) {
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, call: string) =>
        (...a: number[]) => {
          // A floor ellipse: centred on the ground, wider than a mote.
          if (
            (call === "strokeEllipse" || call === "fillEllipse") &&
            Math.abs(a[1] - GROUND) < 8 &&
            a[2] >= 30
          )
            hits.push({ who, layer: which, call });
          return g;
        },
    },
  );
  return g;
}

const champions = Object.keys(CHARACTERS) as CharacterId[];

describe("a whole floor ellipse in front of the champion", () => {
  // A test for each champion: all in one took 6.8 of its 10 s on a slow
  // runner (25 Dec), and grows with every scene.
  it.each(champions)("no skin effect of %s does", (champion) => {
    const hits: Hit[] = [];
    for (const skin of CHAMPION_SKINS) {
      if (skin.champion !== champion) continue;
      const art = SKIN_ART[skin.id];
      if (!art) continue;
      const front = layer("front", skin.id, hits),
        behind = layer("behind", skin.id, hits);
      // Eight seconds at Stage III: idle, greeting, victory, knockout and
      // ultimate moments.
      for (let f = 0; f < 160; f++)
        drawSkinFx(
          {
            g: front,
            under: behind,
            emit: () => {},
            chance: () => false,
            x: 200,
            y: 250,
            groundY: GROUND,
            headX: 200,
            headY: 200,
            sc: 1,
            now: 10_000 + f * 50,
            dt: 0.05,
            angle: Math.PI / 2,
            moving: false,
            dashing: false,
            hurt: false,
            defeated: false,
            greeting: f === 0,
            celebrating: f === 50,
            knockedOut: f === 100,
            ultimate: f === 120,
            ambient: true,
          } as FxContext,
          art,
          3,
        );
    }
    // The audit sees floor rings (behind), and none in front.
    expect(hits.filter((h) => h.layer === "behind").length).toBeGreaterThan(
      200,
    );
    expect(hits.filter((h) => h.layer === "front")).toEqual([]);
  });

  it("no Aura draws one", () => {
    const hits: Hit[] = [],
      frames = 90;
    const auras = [...LOOK_ITEMS, ...REWARD_ITEMS].filter(
      (i) => i.slot === "aura",
    );
    expect(auras.length).toBeGreaterThan(10);
    for (const aura of auras) {
      const behind = layer("behind", aura.id, hits),
        front = layer("front", aura.id, hits);
      for (let f = 0; f < frames; f++)
        drawCollectionAura(behind, aura.id, 200, GROUND, f * 100, false, front);
    }
    // The audit sees the whole ones that are left: a dark disc under an aura
    // in every frame. The rest are drawn in pieces, and shop-auras.test.ts
    // holds that none of those hides the feet.
    expect(
      hits.filter((h) => h.layer === "behind").length,
    ).toBeGreaterThanOrEqual(frames);
    expect(hits.filter((h) => h.layer === "front")).toEqual([]);
  });
});
