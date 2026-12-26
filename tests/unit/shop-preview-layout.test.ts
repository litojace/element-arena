import { describe, expect, it } from "vitest";
import {
  PREVIEW_FX_TOP,
  SHOP_PREVIEW,
  previewCanvas,
  previewTextureScale,
  previewViewBox,
  shopPreviewCamera,
  shopPreviewZoom,
  stageSideRoom,
  stageSideZoom,
} from "../../apps/client/src/shop-preview-layout";
import { DRAWN_ENTRANCES } from "../../apps/client/src/skins/collection-fx";
import { WORLD_ART } from "../../packages/shared/src/world-art";

/**
 * The Shop's preview camera (shop-preview-layout.ts shopPreviewCamera).
 * Owner, 26 Nov: a victory (Trophy victory) was cut off in a straight line
 * near the stage's top on a phone, and its trophy rose out of the frame.
 */
const { y, scale, cameraY } = SHOP_PREVIEW;
/** Where a world y lands on the canvas, in viewport units from its top. */
const onCanvas = (worldY: number, height: number, action: string, top = 0) => {
  const { zoom, centerY } = shopPreviewCamera(action, height, top);
  return height / 2 + (worldY - centerY) * zoom;
};

describe("the Shop's preview camera", () => {
  it("draws a fighter at rest exactly where it stood below the phone's band", () => {
    for (const height of [260, 300, 320, 363, 420])
      for (const top of [0, 20, 41.5]) {
        const below = height - top;
        const was = below / 2 + (y - cameraY) * shopPreviewZoom("idle", below);
        expect(shopPreviewCamera("idle", height, top).zoom).toBeCloseTo(
          shopPreviewZoom("idle", below),
          9,
        );
        expect(onCanvas(y, height, "idle", top)).toBeCloseTo(top + was, 6);
      }
  });

  it("keeps the old framing when there is no band", () => {
    for (const action of ["idle", "victory"])
      for (const height of [260, 320, 400]) {
        const zoom = shopPreviewZoom(action, height);
        const artScale = scale * 0.5 * zoom;
        const screenY = height / 2 + (y - cameraY) * zoom;
        if (action === "idle")
          expect(previewViewBox(action, height)).toBe(
            [
              100 - SHOP_PREVIEW.x / artScale,
              130 - screenY / artScale,
              SHOP_PREVIEW.width / artScale,
              height / artScale,
            ].join(" "),
          );
      }
  });

  it("fits a whole entrance, victory or ultimate, top to floor, in any stage", () => {
    const from = y - PREVIEW_FX_TOP * scale,
      to = y + (WORLD_ART.fighterFeet + 13) * scale;
    for (const action of ["entrance", "victory", "ultimate"])
      for (const height of [200, 240, 260, 300, 320, 363, 420, 600])
        for (const top of [0, 41.5]) {
          expect(onCanvas(from, height, action, top)).toBeGreaterThanOrEqual(0);
          expect(onCanvas(to, height, action, top)).toBeLessThanOrEqual(height);
        }
  });

  it("doesn't shrink the fighter when the stage has room for the finale", () => {
    // A tall stage: the usual 0.78, the camera only moves.
    expect(shopPreviewCamera("victory", 600).zoom).toBeCloseTo(0.78, 9);
    // A phone at 852x393: as tall as before, moved down a little.
    const phone = shopPreviewCamera("victory", 363, 41.5);
    expect(phone.zoom).toBeCloseTo(shopPreviewZoom("victory", 363 - 41.5), 9);
    // A short stage: smaller, so all of it fits.
    expect(shopPreviewCamera("victory", 240).zoom).toBeLessThan(
      shopPreviewZoom("victory", 240),
    );
  });

  it("fits a scene taller than the usual finale (Skyfall's drapes)", () => {
    const { h, feet } = DRAWN_ENTRANCES["borealis-entrance"].reach,
      sceneTop = h * feet;
    expect(sceneTop).toBeGreaterThan(PREVIEW_FX_TOP);
    for (const height of [240, 320, 363, 600]) {
      const cam = shopPreviewCamera("entrance", height, 0, Infinity, sceneTop),
        at = (worldY: number) => height / 2 + (worldY - cam.centerY) * cam.zoom;
      expect(at(y - sceneTop * scale), `${height}`).toBeGreaterThanOrEqual(0);
      expect(at(y + WORLD_ART.fighterFeet * scale)).toBeLessThanOrEqual(height);
    }
  });

  it("fits a drawn entrance's width on a phone's narrow stage (Rainbow's arch)", () => {
    // 667×375 (measured 4 Dec 2026): 314 px of canvas in a 210 px stage,
    // the fighter at the stage's middle.
    const el = (left: number, width: number) =>
      ({
        getBoundingClientRect: () => ({ left, width, right: left + width }),
      }) as unknown as Element;
    const room = stageSideRoom(el(38, 314), el(90, 210));
    expect(room).toBeCloseTo((105 * 400) / 314, 1);
    expect(stageSideRoom(el(38, 314), null)).toBe(Infinity);
    const half = DRAWN_ENTRANCES["rainbow-entrance"].reach.w / 2;
    const limit = stageSideZoom(room, half);
    const height = 363,
      top = 41.5;
    const cam = shopPreviewCamera("entrance", height, top, limit);
    // The arch's reach, to either side of the fighter, inside the stage.
    expect(half * scale * cam.zoom).toBeLessThanOrEqual(room + 1e-9);
    expect(cam.zoom).toBeLessThan(
      shopPreviewCamera("entrance", height, top).zoom,
    );
    // Still all of it from top to floor, the fighter's feet a little
    // higher than before but on the stage.
    const at = (worldY: number) =>
      height / 2 + (worldY - cam.centerY) * cam.zoom;
    expect(at(y - PREVIEW_FX_TOP * scale)).toBeGreaterThanOrEqual(0);
    expect(at(y + WORLD_ART.fighterFeet * scale)).toBeLessThanOrEqual(height);
    // Nothing changes without a drawn entrance, or where the stage is wide.
    expect(stageSideZoom(room, 0)).toBe(Infinity);
    expect(shopPreviewCamera("entrance", height, top, Infinity)).toEqual(
      shopPreviewCamera("entrance", height, top),
    );
    expect(shopPreviewCamera("entrance", height, top, 5)).toEqual(
      shopPreviewCamera("entrance", height, top),
    );
  });
});

describe("a stage's canvas and the parts on it, at the screen's pixels", () => {
  /** The Lobby's framing, with room for a tapped fighter's moves. */
  const lobby = { width: 650, height: 825 };
  it("holds exactly the pixels of the box it shows in", () => {
    // An iPad Pro 13", an iPhone 17 Pro Max and an iPhone SE.
    for (const [box, density] of [
      [{ width: 910, height: 1144 }, 2],
      [{ width: 427, height: 537 }, 3],
      [{ width: 322, height: 404 }, 2],
    ] as const) {
      const c = previewCanvas(lobby, box, density);
      expect([c.width, c.height]).toEqual([
        box.width * density,
        box.height * density,
      ]);
      // The whole framing fits in it.
      expect(lobby.width * c.resolution).toBeLessThanOrEqual(c.width);
      expect(lobby.height * c.resolution).toBeLessThanOrEqual(c.height + 1e-6);
    }
  });
  it("keeps the framing's shape in a box of another, and stays in its budget", () => {
    const square = previewCanvas(lobby, { width: 600, height: 600 }, 1);
    expect(square).toMatchObject({ height: 600, width: 473 });
    // A 4K desktop's stage: fewer pixels, the same shape.
    const big = previewCanvas(lobby, { width: 1820, height: 2310 }, 2);
    expect(big.width * big.height).toBeLessThanOrEqual(4_510_000);
    expect(big.width / big.height).toBeCloseTo(1820 / 2310, 3);
  });
  it("asks for parts at least as fine as they are drawn", () => {
    for (const rig of [2.3, 3.9, 6.4, 7.8, 11.1]) {
      expect(previewTextureScale(rig)).toBeGreaterThanOrEqual(rig / 2);
      expect(previewTextureScale(rig) - rig / 2).toBeLessThan(0.25);
    }
    // The Shop's 1.05 isn't worth more memory.
    expect(previewTextureScale(2.1)).toBe(1);
  });
});
