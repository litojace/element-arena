import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { fxGroundY } from "../../apps/client/src/skins/fx-ground";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  MENU_GROUND_FLAT,
  groundDrop,
  rigGroundDrop,
} from "../../apps/client/src/ground";

/**
 * A skin's floor effects (the Mythical Awakening rings, rune ticks and
 * seals) lie on the champion's own shadow, wherever the skin shows (owner,
 * 6 Dec: Shadopus's Mythical rings floated over its shadow, on its
 * tentacles). Its shadow sits at its ground point (ground.ts): the feet line,
 * lower by its drop. The rings used the bare feet line, so every champion
 * with a drop had them float, Shadopus the most (12 art units).
 */
const SRC = join(__dirname, "../../apps/client/src");
const read = (file: string) => readFileSync(join(SRC, file), "utf8");

/** Records each path's points, per layer. */
function graphics() {
  const paths: { x: number; y: number }[][] = [];
  let path: { x: number; y: number }[] = [];
  const g: any = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...args: number[]) => {
          if (method === "beginPath") paths.push((path = []));
          if (method === "moveTo" || method === "lineTo")
            path.push({ x: args[0], y: args[1] });
          return g;
        },
    },
  );
  return { g, paths };
}

const context = (
  front: any,
  back: any,
  drop: number,
  flat?: number,
): FxContext => ({
  g: front,
  under: back,
  emit: () => {},
  chance: () => false,
  x: 200,
  y: 154,
  headX: 200,
  headY: 110,
  sc: 2.1,
  now: 1234,
  dt: 0.016,
  angle: Math.PI / 2,
  moving: false,
  dashing: false,
  hurt: false,
  defeated: false,
  greeting: false,
  celebrating: false,
  knockedOut: false,
  ultimate: false,
  ambient: true,
  flat,
  drop,
});

describe("a skin's floor effects lie on the champion's shadow", () => {
  it("measure the drop in rig units, half the art's", () => {
    for (const id of FIGHTER_IDS)
      expect(rigGroundDrop(id) * 2).toBe(groundDrop(id));
    // Shadopus reaches lowest: its rings were furthest off.
    expect(groundDrop("shadopus")).toBeGreaterThan(0);
  });

  const mythicals = CHAMPION_SKINS.filter(
    (s) => s.rarity === "mythical" && SKIN_ART[s.id]?.mythic,
  );
  it("cover every champion's Mythical", () => {
    expect(new Set(mythicals.map((s) => s.champion))).toEqual(
      new Set(FIGHTER_IDS),
    );
  });

  for (const flat of [undefined, MENU_GROUND_FLAT])
    for (const skin of mythicals)
      it(`${skin.id}: the Awakening rings centre on the shadow (flat ${flat ?? "arena"})`, () => {
        const front = graphics(),
          back = graphics();
        const ctx = context(
          front.g,
          back.g,
          rigGroundDrop(skin.champion),
          flat,
        );
        drawSkinFx(ctx, SKIN_ART[skin.id], 3);
        // The shadow's centre: the same point the Shop's floor, the battle's
        // shadow and the Plaza's draw at (ground.ts).
        const shadowY =
          ctx.y +
          (WORLD_ART.fighterFeet + groundDrop(skin.champion) / 2) * ctx.sc;
        expect(fxGroundY(ctx)).toBeCloseTo(shadowY, 9);
        // Each ring is a near half (front) and a far half (behind), split at
        // its side points, which lie on the shadow's centre line.
        const rings = front.paths.filter((p) => p.length === 35);
        expect(rings.length, "rings drawn").toBeGreaterThan(0);
        for (const near of rings) {
          expect(near[0].y).toBeCloseTo(shadowY, 6);
          expect(near.at(-1)!.y).toBeCloseTo(shadowY, 6);
          // The near half bows toward the camera, below the centre.
          expect(Math.max(...near.map((p) => p.y))).toBeGreaterThan(shadowY);
        }
      });

  it("is given the champion's drop wherever a worn skin draws", () => {
    // The rig (Shop, Wardrobe, Lobby, Fighters page, battle, raids, Spire).
    const rig = read("animation/rig.ts");
    expect(rig).toContain("rigGroundDrop(this.character)");
    expect(rig).toMatch(/flat: this\.groundFlat,\s*drop: this\.drop,/);
    // Its own floor rings (ultimate ready) and entrance and victory floors.
    expect(rig).not.toMatch(/y \+ FEET \* sc/);
    // The Plaza draws worn skins itself.
    const plaza = read("plaza/plaza-cosmetics.ts");
    // On the shadow's own ground point, which the breath and jump never
    // move (plaza-ground-pinned.test.ts).
    expect(plaza).toMatch(/ground = plazaGroundY\(b\)/);
    expect(plaza).toMatch(/flat: PLAZA_AURA_FLAT,\s*groundY: ground,/);
    // Skin effects read the ground through fx-ground.ts, never the bare
    // feet line.
    for (const file of ["skins/skin-fx.ts", "skins/epic-signature-fx.ts"]) {
      const src = read(file);
      expect(src, file).toContain("fxGroundY");
      expect(src, file).not.toMatch(/ctx\.y \+ WORLD_ART\.fighterFeet/);
    }
  });
});
