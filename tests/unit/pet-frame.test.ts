import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import { PET_FX_FRAME } from "../../apps/client/src/pets/pet-frame";
import { PET_PART_PAD } from "../../apps/client/src/pets/pet-paint";
import {
  mythicSprites,
  type MythicSprite,
} from "../../apps/client/src/pets/mythic-fx";
import { ENTRANCE_SECONDS } from "../../apps/client/src/pets/mythic-entrance";
import { ringPoint } from "../../apps/client/src/pets/mythic/nebula-rings";
import { VOID_MOON } from "../../apps/client/src/pets/mythic/void-mane";

// Owner, 15 Dec: "như có một hình chữ nhật limit vậy đó. các hiệu ứng đều
// bị cắt lẹm mất chứ ko được unlimited như tướng". A pet's canvas reaches
// past its art box by one frame (pets/pet-frame.ts) and its painted parts
// past it by PET_PART_PAD (pets/pet-paint.ts): nothing it draws is cut.
const mythicals = PET_SKINS.filter((s) => s.mythic);
const read = (p: string) => readFileSync(p, "utf8");

/** A sprite's reach (art units), as the canvases draw it (mythic-fx-canvas.ts). */
function reach(s: MythicSprite) {
  switch (s.kind) {
    case "ray":
      // Its rays from 12 to 88 across, rising up to 19 over its hem (+4).
      return { x0: 10, x1: 90, y0: s.y - 25, y1: s.y + 6 };
    case "sigil":
      return {
        x0: s.x - s.r - 2,
        x1: s.x + s.r + 2,
        y0: s.y - s.r * 0.24 - 2,
        y1: s.y + s.r * 0.24 + 2,
      };
    case "ring":
    case "arc":
      return {
        x0: s.x - s.r - 1,
        x1: s.x + s.r + 1,
        y0: s.y - s.r * s.a - 1,
        y1: s.y + s.r * s.a + 1,
      };
    case "streak": {
      const x2 = s.x + Math.cos(s.a) * s.r,
        y2 = s.y + Math.sin(s.a) * s.r;
      return {
        x0: Math.min(s.x, x2) - 1,
        x1: Math.max(s.x, x2) + 1,
        y0: Math.min(s.y, y2) - 1,
        y1: Math.max(s.y, y2) + 1,
      };
    }
    default: {
      const r = s.r * 2.5 + 1;
      return { x0: s.x - r, x1: s.x + r, y0: s.y - r, y1: s.y + r };
    }
  }
}

describe("a pet's room on its canvas", () => {
  const F = PET_FX_FRAME;
  // Room for the rig lifting it while it draws them: a hop, a Sproutling's
  // hover of 11 units.
  const HOP = 15;

  it("holds every Mythical's sprites: aura, head, signature, idle star-link and entrance, in every view", () => {
    for (const skin of mythicals)
      for (const view of PET_VIEWS)
        for (let t = 0; t < 12; t += 0.1) {
          const runs = [
            { view, moving: false, idle: true },
            { view, moving: true },
            {
              view,
              moving: false,
              trick: skin.mythic!.signature,
              trickP: (t / 2.6) % 1,
            },
            { view, moving: false, entranceT: t % ENTRANCE_SECONDS },
          ];
          for (const o of runs)
            for (const s of mythicSprites(skin, t, o, [])) {
              if (s.alpha <= 0.02) continue;
              const b = reach(s);
              const at = `${skin.id} ${view} t=${t.toFixed(1)} ${s.kind}`;
              expect(b.x0, at).toBeGreaterThanOrEqual(F.x);
              expect(b.x1, at).toBeLessThanOrEqual(F.x + F.size);
              expect(b.y0 - HOP, at).toBeGreaterThanOrEqual(F.y);
              expect(b.y1, at).toBeLessThanOrEqual(F.y + F.size);
            }
        }
  });

  it("holds Nebula Shell's ring and Void Howler's moon, in the frame and in their painted parts", () => {
    for (const view of PET_VIEWS) {
      // The ring's stroke is 5.4 wide.
      for (let a = 0; a < Math.PI * 2; a += 0.1) {
        const [x, y] = ringPoint(view, a);
        expect(x - 3).toBeGreaterThanOrEqual(Math.max(F.x, -PET_PART_PAD));
        expect(x + 3).toBeLessThanOrEqual(
          Math.min(F.x + F.size, 100 + PET_PART_PAD),
        );
        expect(y + 3).toBeLessThanOrEqual(100 + PET_PART_PAD);
      }
      // The moon's glow is 12 round it.
      const [mx, my] = VOID_MOON[view];
      expect(my - 12).toBeGreaterThanOrEqual(-PET_PART_PAD);
      expect(mx + 12).toBeLessThanOrEqual(100 + PET_PART_PAD);
    }
    // Their parts are painted past the art's box (the cut the owner saw).
    expect(PET_PART_PAD).toBeGreaterThan(0);
  });

  it("is the one frame both pet canvases draw in, their CSS boxes set from it", () => {
    const lobby = read("apps/client/src/pets/lobby-pet-rig.ts");
    expect(lobby).toMatch(/const FRAME = PET_FX_FRAME;/);
    expect(lobby).toMatch(/petFrameVars\(canvas\)/);
    const stage = read("apps/client/src/screens/pet-stage-rig.ts");
    expect(stage).toMatch(/PET_FX_FRAME\.size/);
    expect(stage).toMatch(/petFrameVars\(canvas\)/);
    expect(stage).not.toMatch(/RIG_HEADROOM/);
    // Their CSS reads the frame, never numbers of its own.
    const lobbyCss = read("apps/client/src/themes/poster/lobby-pet.css");
    expect(lobbyCss).toMatch(/var\(--pet-fx-size\)/);
    expect(lobbyCss).not.toMatch(/var\(--pet\) \* 1\.3/);
    const stageCss = read("apps/client/src/themes/poster/pets.css");
    const rule = stageCss.slice(
      stageCss.indexOf(".pet-stage-pet > .pet-stage-rig {"),
    );
    expect(rule.slice(0, rule.indexOf("}"))).toMatch(/var\(--pet-fx-size\)/);
    // Its still picture (Low graphics, Reduce motion) too: painted with the
    // same room, and drawn by every place from its box.
    const paintSrc = read("apps/client/src/pets/pet-paint.ts");
    expect(paintSrc).toMatch(/viewBox="\$\{PET_STILL_BOX\.x\}/);
    for (const f of [
      "apps/client/src/pets/lobby-pet-rig.ts",
      "apps/client/src/plaza/plaza-pets.ts",
      "apps/client/src/pets/pet-follow.ts",
    ])
      expect(read(f), f).toMatch(/PET_STILL_BOX\.(x|size)/);
    expect(read("apps/client/src/pets/lobby-pet-rig.ts")).not.toMatch(
      /drawImage\(still, -50, -92, 100, 100\)/,
    );
    // And a pet's parts are painted with room round them.
    const paint = read("apps/client/src/pets/pet-paint.ts");
    expect(paint).not.toMatch(/<rect width="100" height="100"\/>/);
  });
});
