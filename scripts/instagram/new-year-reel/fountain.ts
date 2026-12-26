/**
 * The Plaza's own painted fountain (plaza/painted), graded to night, with
 * snow on its rims and its water catching the fireworks' light.
 */
import { canvas, glow, picture, snowOn, type G } from "../christmas-reel/kit";
import { PLAZA_FOUNTAIN } from "../../../packages/shared/src/plaza";
import { drawFountainLive } from "../../../apps/client/src/plaza/plaza-fountain-water";
import { waterOf } from "../../../apps/client/src/plaza/plaza-fountain-art";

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
export const FOUNTAIN = { x: 540, y: 1240, w: 580 };
/** The Plaza's fountain, scaled up as one piece (basin, tiers, water). */
const BASIN = { w: 308, h: 224, ax: 150, ay: 92 };
const TIERS = { w: 150, h: 150, ax: 75, ay: 132 };
const S = FOUNTAIN.w / BASIN.w;
/** The fountain's own centre (the Plaza's anchor) on the film. */
export const ANCHOR = {
  x: FOUNTAIN.x - (BASIN.w / 2 - BASIN.ax) * S,
  y: FOUNTAIN.y - (BASIN.h / 2 - BASIN.ay) * S,
};
const WATER = waterOf(PLAZA_FOUNTAIN);
/** The water's surface in the basin, for who stands in it. */
export const WATER_Y = ANCHOR.y + WATER.dy * S;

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

export type Glow = { rgb: string; k: number };

export async function makeFountain() {
  const basin = await night("basin", BASIN.w * S);
  const tiers = await night("tiers", TIERS.w * S);
  /** The water's ellipse, for the fireworks' colours to lie on. */
  const pool = (g: G) => {
    g.beginPath();
    g.ellipse(ANCHOR.x, WATER_Y, WATER.rx * S, WATER.ry * S, 0, 0, 7);
  };
  return {
    /** The basin's stone. */
    back(g: G) {
      g.drawImage(
        basin.c,
        ANCHOR.x - BASIN.ax * S,
        ANCHOR.y - BASIN.ay * S,
        basin.w,
        basin.h,
      );
    },
    /**
     * The water as the Plaza draws it (swell, rings, the falls over each
     * bowl, the jet and the gem), round the tiers, at night: dimmed a little
     * so the white streams don't glare, and each burst's colour on the pool.
     */
    live(g: G, t: number, lights: Glow[]) {
      g.save();
      g.globalAlpha = 0.78;
      g.translate(ANCHOR.x, ANCHOR.y);
      g.scale(S, S);
      drawFountainLive(
        g as CanvasRenderingContext2D,
        0,
        0,
        PLAZA_FOUNTAIN,
        t,
        { low: false, reduced: false, glints: false },
        () => {
          g.save();
          g.globalAlpha = 1;
          g.drawImage(tiers.c, -TIERS.ax, -TIERS.ay, TIERS.w, TIERS.h);
          g.restore();
        },
      );
      g.restore();
      // The fireworks mirrored in the pool: each burst's colour, eased in and
      // out with its light, kept on the water.
      g.save();
      pool(g);
      g.clip();
      for (const l of lights) {
        if (l.k <= 0) continue;
        glow(g, ANCHOR.x, WATER_Y - 10, WATER.rx * S * 1.1, l.rgb, 0.3 * l.k);
      }
      g.restore();
    },
  };
}
