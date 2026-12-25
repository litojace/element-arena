/**
 * The Plaza's own painted fountain (plaza/painted), graded to night, with
 * snow on its rims and its water catching the fireworks' light.
 */
import { canvas, glow, picture, snowOn, type G } from "../christmas-reel/kit";

const FILES = import.meta.glob(
  "../../../apps/client/src/plaza/painted/plaza-fountain-*.webp",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const url = (name: string) => {
  const hit = Object.entries(FILES).find(([k]) => k.includes(name));
  if (!hit) throw new Error(`no painted fountain picture ${name}`);
  return hit[1];
};

/** Where it stands: the basin's middle and its width on the film. */
export const FOUNTAIN = { x: 540, y: 1235, w: 720 };
/** The water's surface in the basin, for who stands in it. */
export const WATER_Y = FOUNTAIN.y - 6;

async function night(name: string, w: number) {
  const im = await picture(url(name));
  const h = (im.height / im.width) * w;
  const { c, g } = canvas(w * 2, h * 2);
  g.scale(2, 2);
  g.drawImage(im, 0, 0, w, h);
  g.globalCompositeOperation = "source-atop";
  const f = g.createLinearGradient(0, 0, 0, h);
  f.addColorStop(0, "rgba(24,32,82,.46)");
  f.addColorStop(1, "rgba(38,46,98,.42)");
  g.fillStyle = f;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-over";
  const caps = snowOn(c, 12, { once: true, salt: 5 });
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = 0.9;
  g.drawImage(caps, 0, 0);
  return { c, w, h };
}

export async function makeFountain() {
  const basin = await night("basin", FOUNTAIN.w);
  const tiers = await night("tiers", FOUNTAIN.w * 0.5);
  const bx = FOUNTAIN.x - basin.w / 2,
    by = FOUNTAIN.y - basin.h * 0.5;
  const tx = FOUNTAIN.x - tiers.w / 2,
    ty = FOUNTAIN.y - tiers.h * 0.95;
  return {
    /** The basin and its water, behind whoever is in it. */
    back(g: G) {
      g.drawImage(basin.c, bx, by, basin.w, basin.h);
    },
    /** The tiers standing in the middle. */
    tiers(g: G, light: number, rgb: string) {
      g.drawImage(tiers.c, tx, ty, tiers.w, tiers.h);
      glow(g, FOUNTAIN.x, ty + tiers.h * 0.3, 170, rgb, 0.18 * light);
    },
    /** The water's sheen, lit by the sky. */
    water(g: G, light: number, rgb: string) {
      glow(g, FOUNTAIN.x, WATER_Y, 260, rgb, 0.16 * light);
    },
  };
}
