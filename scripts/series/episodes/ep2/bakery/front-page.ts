/** In the page: the bakery from outside, lit for the evening. */
import type { Light } from "../../../engine/light";
import { createLighting } from "../../../engine/light";
import { FRAME } from "../../../engine/camera";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { newCanvas } from "../../../engine/paint";
import { DOOR_LAMP, paintBakeryFront, PANE, STREET } from "./front";

const WHOLE = {
  x: STREET.wide / 2,
  y: STREET.tall / 2,
  zoom: FRAME.width / STREET.wide,
} as const;
const WARM = [1, 0.74, 0.42] as const;

export async function drawBakeryFront(fonts: FontUrls) {
  await loadFonts(fonts);
  const art = await paintBakeryFront(WHOLE.zoom);
  const { canvas, c } = newCanvas(FRAME.width, FRAME.height);
  c.drawImage(art, 0, 0, FRAME.width, FRAME.height);
  const middle = { x: PANE.x + PANE.w / 2, y: PANE.y + PANE.h / 2 };
  const lights: Light[] = [
    { ...middle, reach: 150, color: WARM, power: 0.95, flat: 0.8 },
    { x: middle.x, y: 838, reach: 170, color: WARM, power: 0.6, flat: 0.42 },
    { ...DOOR_LAMP, reach: 130, color: WARM, power: 0.75 },
    { x: 190, y: 822, reach: 130, color: WARM, power: 0.42, flat: 0.4 },
    // The sky keeps its own light, down to the roofs.
    { x: 270, y: 180, reach: 560, color: [0.5, 0.44, 0.48], power: 1 },
  ];
  const lighting = createLighting();
  lighting.lay(c, WHOLE, [0.6, 0.53, 0.66], lights);
  c.setTransform(WHOLE.zoom, 0, 0, WHOLE.zoom, 0, 0);
  lighting.glow(c, { ...middle, reach: 120, color: WARM, power: 0.34 }, 1);
  lighting.glow(c, { ...DOOR_LAMP, reach: 46, color: WARM, power: 0.7 }, 1);
  return canvas.toDataURL("image/jpeg", 0.94);
}
