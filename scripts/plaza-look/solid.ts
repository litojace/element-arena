// Lays the game's own shapes over the Plaza's picture, to prove a repaint
// stands where today's did: red, where a player's feet can't be (asked of
// plazaCollide point by point); blue rings, where a tap or Interact acts.
import type { Page } from "@playwright/test";
import { PLAZA_SPOTS, plazaCollide } from "../../packages/shared/src/plaza";

const STEP = 3; // world px between two points asked

export async function drawSolid(page: Page) {
  const view = await page.evaluate(() => (window as any).__plaza.view());
  const solid: [number, number][] = [];
  for (let y = view.y0; y < view.y1; y += STEP)
    for (let x = view.x0; x < view.x1; x += STEP) {
      const at = plazaCollide({ x, y });
      if (Math.hypot(at.x - x, at.y - y) > 0.01) solid.push([x, y]);
    }
  await page.evaluate(
    ({ solid, spots, step }) => {
      const at = (window as any).__plaza.worldClient,
        c = document.createElement("canvas"),
        size = step * (at(100, 0).x - at(99, 0).x);
      c.width = innerWidth;
      c.height = innerHeight;
      c.style.cssText = "position:fixed;inset:0;z-index:99999";
      document.body.append(c);
      const g = c.getContext("2d")!;
      g.fillStyle = "rgb(230 0 40 / 45%)";
      for (const [x, y] of solid) {
        const p = at(x, y);
        g.fillRect(p.x - size / 2, p.y - size / 2, size, size);
      }
      g.strokeStyle = "#0a6cff";
      g.lineWidth = 3;
      for (const s of spots) {
        const p = at(s.x, s.y);
        g.beginPath();
        g.arc(p.x, p.y, (s.r * size) / step, 0, Math.PI * 2);
        g.stroke();
      }
    },
    {
      solid,
      spots: PLAZA_SPOTS.map(({ x, y, r }) => ({ x, y, r })),
      step: STEP,
    },
  );
}
