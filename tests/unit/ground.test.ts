import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { groundHeight } from "../../packages/shared/src/world-art";
import {
  BATTLE_SHADOW_FLAT,
  fighterShadow,
  SHADOW_HALF,
  shadowShade,
} from "../../apps/client/src/battle/fighter-shadow";
import { creatureSvg } from "../../apps/client/src/creature-design";
import {
  liftedViewBox,
  menuShadow,
  stageLift,
  withSoftGround,
} from "../../apps/client/src/fighter-art";
import {
  RIG_FRAME,
  fighterStageArt,
} from "../../apps/client/src/fighter-selection";
import {
  BATTLE_GROUND_FLAT,
  FOOTPRINT,
  MENU_GROUND_FLAT,
  MENU_GROUND_WIDE,
  footprint,
  footprintScale,
  LOBBY_FLOOR_Y,
  lobbyGround,
  STAGE_FLOOR_Y,
  groundDrop,
  menuFootprint,
  menuFootprintScale,
} from "../../apps/client/src/ground";
import {
  SELECTION_PREVIEW,
  stageGroundPoint,
} from "../../apps/client/src/shop-preview-layout";
import { PLAZA_AURA_FLAT } from "../../apps/client/src/plaza/plaza-cosmetics";
import { mainSourceText } from "./source-files";

/**
 * One ground rule for every view (ground.ts; owner, 27 and 28 Nov 2026): a
 * champion's shadow and aura are one ellipse under its body, the same shape
 * for every champion, floaters included, sized by its footprint and placed
 * at its ground point. Its shape comes from two sets of numbers in
 * ground.ts: the battle's (PvP, raids, the Spire, and the Plaza, also seen
 * from above) and a flatter one for the menus' stages (owner, 29 Nov 2026:
 * "option A, 0.2, the same for the Lobby, Shop and Wardrobe; keep PvP and
 * the Plaza at 0.375").
 */
const SRC = join(__dirname, "../../apps/client/src");
const read = (file: string) => readFileSync(join(SRC, file), "utf8");

describe("the ground a champion stands on", () => {
  it("is the court's own in a fight, 48 wide to 18 high on the Plaza, 0.2 on the menus", () => {
    // The rings round every fighter's feet lie on the same plane.
    expect(BATTLE_SHADOW_FLAT).toBe(groundHeight(1));
    expect(BATTLE_GROUND_FLAT).toBe(18 / 48);
    expect(MENU_GROUND_FLAT).toBe(0.2);
    expect(MENU_GROUND_WIDE).toBeGreaterThan(0);
    expect(MENU_GROUND_WIDE).toBeLessThanOrEqual(1);
    for (const id of FIGHTER_IDS) {
      expect(menuFootprint(id)).toBeCloseTo(
        footprint(id) * MENU_GROUND_WIDE,
        9,
      );
      expect(menuFootprintScale(id)).toBeCloseTo(
        footprintScale(id) * MENU_GROUND_WIDE,
        9,
      );
    }
  });
  // owner, 22 Dec 2026: "Sao shadow của tướng lại được vẽ hình bầu dục dẹp và
  // rộng hơn aura và vòng tròn mục tiêu"; of three sizes shown, the third.
  it("is a shadow inside the fighter's ring and aura in a fight, on their plane", () => {
    expect(2 * SHADOW_HALF).toBe(36);
    for (const id of FIGHTER_IDS) {
      const { w, h } = fighterShadow(footprintScale(id), 0);
      expect(w).toBeCloseTo(36 * footprintScale(id), 9);
      expect(h / w).toBeCloseTo(groundHeight(1), 9);
      // The ring round every fighter's feet is 72 wide.
      expect(w).toBeLessThan(72 * 0.65);
    }
  });
  it("shrinks as a fighter leaves the ground, and keeps its shape", () => {
    const down = fighterShadow(1, 0),
      up = fighterShadow(1, 45);
    expect(up.w / down.w).toBeCloseTo(39 / 48, 2);
    expect(up.h / up.w).toBeCloseTo(down.h / down.w, 9);
  });
  it("is as dark as chosen under the feet and fades out over its outer third", () => {
    for (const r of [0, 0.3, 0.6, 2 / 3]) expect(shadowShade(r)).toBe(1);
    expect(shadowShade(1)).toBe(0);
    expect(shadowShade(5 / 6)).toBeCloseTo(0.5, 9);
    // No step the eye can catch, at the start of the fade or at its end.
    let last = 1;
    for (let r = 0.66; r <= 1; r += 0.01) {
      const now = shadowShade(r);
      expect(now).toBeLessThanOrEqual(last);
      expect(last - now).toBeLessThan(0.05);
      last = now;
    }
  });
  it("is the same shape for every champion, floaters and standers alike", () => {
    const shapes = new Set(
      FIGHTER_IDS.map((id) => {
        const s = menuShadow(id);
        expect(s.cx).toBe(100);
        expect(s.rx).toBe(menuFootprint(id));
        return (s.ry / s.rx).toFixed(6);
      }),
    );
    expect([...shapes]).toEqual([MENU_GROUND_FLAT.toFixed(6)]);
  });
  it("is the menu art's own shadow too (cards, VS screen, results, the runner)", () => {
    for (const id of FIGHTER_IDS)
      for (const dir of ["down", "right"] as const) {
        const svg = creatureSvg(id, dir);
        const m = svg.match(
          /<ellipse class="fighter-shadow" cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"/,
        );
        expect(m, `${id} ${dir}`).not.toBeNull();
        const [, , cy, rx, ry] = m!.map(Number);
        expect(ry / rx).toBeCloseTo(MENU_GROUND_FLAT, 6);
        expect(rx).toBeCloseTo(menuFootprint(id), 6);
        expect(cy).toBeCloseTo(menuShadow(id).cy, 6);
      }
  });
  it("sits on one feet line, lower only by a champion's own drop", () => {
    const lines = FIGHTER_IDS.map((id) => menuShadow(id).cy - groundDrop(id));
    expect(Math.max(...lines) - Math.min(...lines)).toBeLessThan(2.5);
  });
  it("has no limit on how low a champion's ground lies, and the stage has room for it", () => {
    // owner, 6 Dec: "mở rộng clearance ra không được có limit gì cả". The
    // drops are measured (tests/visual/feet-on-shadow.spec.ts), never capped;
    // the stage's frame shows every champion's whole shadow.
    const [, y, , h] = RIG_FRAME.split(" ").map(Number);
    for (const id of FIGHTER_IDS) {
      expect(Number.isFinite(groundDrop(id))).toBe(true);
      const s = menuShadow(id);
      expect(s.cy + s.ry, id).toBeLessThanOrEqual(y + h);
    }
    const src = read("ground.ts");
    expect(src).not.toMatch(/Math\.(min|max)\(|clamp/);
  });
  it("keeps each stage's floor still and raises the champion onto it", () => {
    // owner, 6 Dec: "lấy bóng của MỜI làm chuẩn"; the Shop's rings with
    // Voltkit the measure. The art moves by stageLift, the floor never.
    expect(LOBBY_FLOOR_Y).toBeCloseTo(0.9307 * 202 - 12, 6);
    for (const id of FIGHTER_IDS)
      for (const line of [LOBBY_FLOOR_Y, STAGE_FLOOR_Y]) {
        const lift = stageLift(id, line);
        expect(menuShadow(id).cy - lift, id).toBeCloseTo(line, 2);
        const art = fighterStageArt(id, "t", null, {}, line);
        const box = art.match(/viewBox="([^"]+)"/)![1];
        expect(box, id).toBe(liftedViewBox(RIG_FRAME, lift));
      }
    // The stage light's rings lie on the stage's floor line.
    expect(read("stage-light.ts")).toContain("y: STAGE_FLOOR_Y");
    // The Lobby's floor is the same for every fighter: no per-fighter shift.
    for (const css of ["lobby.css", "themes/poster/lobby-party.css"])
      expect(read(css)).not.toContain("--ground-shift");
  });
  it("gives the results' stage the aura's own ground point and the shadow round it", () => {
    // owner, 25 Dec: on the podium the shadow, the feet and the aura each had
    // a middle of their own. The Lobby's box shows 202 art units from y -12.
    for (const id of FIGHTER_IDS) {
      const { line, wide, deep } = lobbyGround(id),
        aura = stageGroundPoint(
          SELECTION_PREVIEW,
          id,
          stageLift(id, LOBBY_FLOOR_Y),
          true,
        );
      expect(line * 202 - 12, id).toBeCloseTo(aura.y / 2 - 40, 2);
      expect((wide * 202) / 2, id).toBeCloseTo(menuShadow(id).rx, 6);
      expect((deep * 202) / 2, id).toBeCloseTo(menuShadow(id).ry, 6);
    }
    const css = read("themes/poster/results.css");
    expect(css).toContain("transform-origin: 50% calc(var(--ground) * 100%)");
    expect(css).not.toMatch(/88%;|\* 0\.12\)/);
  });
  it("is one shadow under the feet on the stage art: no spots beside it", () => {
    for (const id of FIGHTER_IDS) {
      const svg = withSoftGround(creatureSvg(id, "down"), id);
      const group = svg.match(
        /<g class="home-contact-shadow"[^>]*>([\s\S]*?)<\/g>/,
      );
      expect(group, id).not.toBeNull();
      expect(group![1].match(/<ellipse/g), id).toHaveLength(1);
    }
    // Shadopus's ink drips on the floor read as two dots beside its shadow.
    expect(read("creature-design.ts")).not.toContain(
      "e(160, 170, 7, 4, p.accent",
    );
  });
  it("is never narrower than the standard footprint, nor much wider", () => {
    for (const id of FIGHTER_IDS) {
      expect(footprint(id)).toBeGreaterThanOrEqual(FOOTPRINT);
      expect(footprintScale(id)).toBeLessThanOrEqual(1.25);
    }
  });
  it("keeps its own flatness in the Plaza, and the Shop's own shadow is the champion's ellipse", () => {
    expect(PLAZA_AURA_FLAT).toBe(BATTLE_GROUND_FLAT);
    const preview = read("shop-preview.ts");
    const floor = preview.slice(
      preview.indexOf("paintFloor() {"),
      preview.indexOf("update(_time"),
    );
    expect(floor).toContain("menuFootprint(champion)");
    expect(floor).toContain("width * MENU_GROUND_FLAT");
  });
  it("is read from ground.ts by every view, never from a champion's name or a number of its own", () => {
    const views = [
      "shop-preview.ts",
      "shop-preview-layout.ts",
      "fighter-art.ts",
      "creature-design.ts",
      "cosmetic-fx-preview.ts",
    ];
    for (const file of views) {
      const src = read(file);
      // The menus' stages: the menus' ground, never the battle's
      // (fighter-art.ts takes it whole, through menuShadow).
      if (file !== "fighter-art.ts")
        expect(src, file).toContain("MENU_GROUND_FLAT");
      expect(src, file).not.toContain("BATTLE_GROUND_FLAT");
      // No view keeps a flatness or a width of its own for a champion's ground.
      expect(src, file).not.toMatch(/\b18 \/ 48\b|\b26 \/ 128\b/);
      expect(src, file).not.toMatch(/SHOP_GROUND_FLAT|SHADOW_FLAT/);
      expect(src, file).not.toMatch(/\bfootprint(Scale)?\(/);
    }
    const preview = read("shop-preview.ts");
    expect(preview).toContain("flat = MENU_GROUND_FLAT");
    expect(preview).toContain("menuFootprintScale(champion)");
    expect(preview).not.toMatch(/flat = shadow\.ry \/ shadow\.rx/);
    // The stages' one ground point (shadow, aura and rig) takes its drop
    // from ground.ts.
    expect(read("shop-preview-layout.ts")).toContain("groundDrop(champion)");
    expect(preview).toContain("stageGroundPoint(");
    // main.ts and the folders its code moves to (source-files.ts).
    const battle = mainSourceText();
    expect(battle).toContain("groundDrop(p.character)");
    expect(battle).toContain("footprintScale(p.character)");
    // Battle (PvP, raids, the Spire): the fighter's shadow, its equipped
    // aura and the ice under it lie on the court's plane.
    expect(battle).toContain("this.shadows.place(x, feetY, wide, jump, shown)");
    expect(battle).toMatch(/rig\.front,\s*BATTLE_SHADOW_FLAT/);
    expect(battle).toContain("52 * BATTLE_SHADOW_FLAT");
    expect(battle).toContain("44 * BATTLE_SHADOW_FLAT");
    // Nothing on the ground hangs at a fixed height under the fighter
    // (Mossloth's moss and the ice glint did, 10 px off its shadow).
    expect(battle).not.toMatch(/Ellipse\(\s*x[^,;]*,\s*y [+-] \d/);
    expect(battle).not.toMatch(/MENU_GROUND|menuFootprint/);
    expect(battle).not.toMatch(/\b18 \/ 48\b/);
    // The Plaza keeps its own, flatter ground.
    // Its shadow and your rings come from one module (plaza-ground-marks.ts).
    expect(read("plaza/plaza-scene.ts")).toContain("drawGroundMarks(");
    const plaza = read("plaza/plaza-ground-marks.ts");
    expect(plaza).toContain("plazaGround(b.character)");
    expect(plaza).toContain("r * BATTLE_GROUND_FLAT");
    const worn = read("plaza/plaza-cosmetics.ts");
    expect(worn).toContain("plazaGround(b.character)");
    expect(worn).toContain("PLAZA_AURA_FLAT = BATTLE_GROUND_FLAT");
    expect(worn).toContain("footprintScale(known)");
    for (const src of [plaza, worn])
      expect(src).not.toMatch(/MENU_GROUND|menuFootprint|\b18 \/ 48\b/);
    // The menu art's shadow has no floater branch.
    const art = read("fighter-art.ts");
    const shadow = art.slice(
      art.indexOf("export function menuShadow"),
      art.indexOf("export function withSoftGround"),
    );
    expect(shadow).not.toContain("HOVERING");
  });
});
