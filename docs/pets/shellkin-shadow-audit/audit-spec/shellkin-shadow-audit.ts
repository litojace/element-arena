/**
 * Audit only (owner, 17 Dec: the turtle's shadow everywhere): every
 * Shellkin skin in every view, drawn by the game's own petSvg, with the
 * shadow that picture draws. For each: where its art meets the ground
 * (art units: the box is 100, the ground at y 92) against the shadow.
 */
import { PET_SKINS } from "../../../packages/shared/src/pets";
import {
  PET_VIEWS,
  petShadowSpan,
  petSvg,
} from "../../../apps/client/src/pets/pet-art";

const K = 4; // px a unit

async function draw(svg: string, g: CanvasRenderingContext2D) {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  g.clearRect(0, 0, 100 * K, 100 * K);
  g.drawImage(img, 0, 0, 100 * K, 100 * K);
  return g.getImageData(0, 0, 100 * K, 100 * K).data;
}

export async function shellkinShadowAudit(species = "shellkin") {
  const c = document.createElement("canvas");
  c.width = c.height = 100 * K;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  const rows: Record<string, unknown>[] = [];
  for (const s of PET_SKINS.filter((s) => s.species === species))
    for (const view of PET_VIEWS) {
      const d = await draw(
        petSvg(s, { scope: `aud${rows.length}`, view }),
        g,
      );
      const N = 100 * K;
      const at = (x: number, y: number) => d[(y * N + x) * 4 + 3] > 128;
      let low = -1;
      for (let y = N - 1; y >= 0 && low < 0; y--)
        for (let x = 0; x < N; x++)
          if (at(x, y)) {
            low = y;
            break;
          }
      // Its foot on the ground: what it draws in the 8 units over its
      // lowest point (shell rim and feet), and its widest anywhere.
      const span = (y0: number, y1: number) => {
        let x0 = N,
          x1 = -1;
        for (let y = Math.max(0, y0); y <= y1; y++)
          for (let x = 0; x < N; x++)
            if (at(x, y)) {
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
            }
        return [x0 / K, (x1 + 1) / K];
      };
      const foot = span(low - 8 * K, low);
      const whole = span(0, N - 1);
      const sh = petShadowSpan(s, view);
      const rx = sh?.rx ?? 24;
      const ry = sh ? sh.ry : 4.5;
      const cy = sh ? 92 + sh.front - ry : 93;
      const cx = 50 + (sh?.cx ?? 0);
      rows.push({
        skin: s.id,
        rarity: s.rarity,
        view,
        feet: (low + 1) / K,
        foot,
        whole,
        shadow: { x0: cx - rx, x1: cx + rx, cy, y0: cy - ry, y1: cy + ry },
        // How far the shadow reaches past its foot on each side (units).
        pastL: +(foot[0] - (cx - rx)).toFixed(2),
        pastR: +(cx + rx - foot[1]).toFixed(2),
        pastWholeL: +(whole[0] - (cx - rx)).toFixed(2),
        pastWholeR: +(cx + rx - whole[1]).toFixed(2),
      });
    }
  return rows;
}
