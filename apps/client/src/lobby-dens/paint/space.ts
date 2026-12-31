/**
 * Space Deck, painted (docs/lobby-dens.md, "Painted layers"): what the
 * portholes look out on (owner, 8 Dec: paint every den's scenery like the
 * Clubhouse's). Deep space with soft nebulae, a dusting of stars and a
 * far galaxy in each; the ocean world as a lit sphere (seas, green and
 * sandy land, ice at its poles, its night side and a thin blue air); the
 * ringed giant's banded body. Its clouds, its rings, the moon, the comet
 * and the streaming stars stay drawn and moving over them.
 */
import { PORTS, RINGED, SKIES, WORLD } from "../dens/space";
import { ceilingRect } from "../ceilings/geometry";
import { spaceCeiling } from "../ceilings/space";
import type { DenPaint, DenLayer } from "../paint-kit";
import {
  blob,
  fbm,
  hex,
  inCircle,
  rng,
  texture,
  type Ctx,
  loopNoise,
} from "../scenery";

const NEBULA: Record<string, [string, string]> = {
  p1: ["#ff6fb1", "#6a5cff"],
  p2: ["#4fd6c8", "#7a4cff"],
  p3: ["#ffb35c", "#4f7dff"],
};

function deepSpace(id: keyof typeof PORTS): DenLayer {
  const [cx, cy, rad] = PORTS[id];
  const [a, b] = NEBULA[id];
  return {
    x: cx - rad,
    y: cy - rad,
    w: rad * 2,
    h: rad * 2,
    dense: 2,
    paint: (c: Ctx) =>
      inCircle(c, cx, cy, rad, () => {
        c.fillStyle = "#070818";
        c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
        // Nebulae: two soft clouds of colour, wisped by noise.
        texture(c, cx - rad, cy - rad, rad * 2, rad * 2, 1.5, (x, y) => {
          const n1 = fbm(x / 40, y / 40, 3 + cx, 4),
            n2 = fbm(x / 26, y / 30, 9 + cy, 4);
          const ca = hex(a),
            cb = hex(b);
          const wa = Math.max(0, n1 - 0.48) * 2.2,
            wb = Math.max(0, n2 - 0.52) * 2;
          const al = Math.min(1, wa + wb);
          if (al <= 0) return [0, 0, 0, 0];
          const t = wb / (wa + wb + 1e-6);
          return [
            ca[0] * (1 - t) + cb[0] * t,
            ca[1] * (1 - t) + cb[1] * t,
            ca[2] * (1 - t) + cb[2] * t,
            al * 120,
          ];
        });
        const r = rng(cx);
        // A far galaxy: a tilted glow with a bright core.
        c.save();
        c.translate(cx + rad * 0.35, cy - rad * 0.4);
        c.rotate(-0.5);
        blob(c, 0, 0, rad * 0.28, rad * 0.08, hex("#dcd6ff"), 0.6);
        blob(c, 0, 0, rad * 0.07, rad * 0.04, [255, 255, 255], 0.9);
        c.restore();
        for (let i = 0; i < 90; i++) {
          const sx = cx - rad + r() * rad * 2,
            sy = cy - rad + r() * rad * 2,
            big = r() < 0.08;
          c.fillStyle = `rgba(255,255,255,${(0.35 + r() * 0.65).toFixed(2)})`;
          c.fillRect(sx, sy, big ? 1.6 : 0.8, big ? 1.6 : 0.8);
          if (big) blob(c, sx + 0.8, sy + 0.8, 4, 4, [220, 230, 255], 0.35);
        }
      }),
  };
}

/** Light on a sphere from the upper left: lit rim, night side, air. */
function sphereShade(c: Ctx, cx: number, cy: number, r: number, air: string) {
  const lit = c.createRadialGradient(
    cx - r * 0.4,
    cy - r * 0.45,
    r * 0.1,
    cx,
    cy,
    r * 1.05,
  );
  lit.addColorStop(0, "rgba(255,255,255,.28)");
  lit.addColorStop(0.45, "rgba(255,255,255,0)");
  lit.addColorStop(0.75, "rgba(4,6,20,.25)");
  lit.addColorStop(1, "rgba(4,6,20,.75)");
  c.fillStyle = lit;
  c.fillRect(cx - r, cy - r, r * 2, r * 2);
  c.beginPath();
  c.arc(cx, cy, r - 1, 0, Math.PI * 2);
  c.strokeStyle = air;
  c.lineWidth = 2.5;
  c.stroke();
}

function world(c: Ctx) {
  const cx = WORLD.x + 76,
    cy = WORLD.y + 76,
    r = 73;
  inCircle(c, cx, cy, r, () => {
    texture(c, cx - r, cy - r, r * 2, r * 2, 0.5, (x, y) => {
      // On the sphere: noise in its own space, squashed toward the rim.
      const dx = (x - cx) / r,
        dy = (y - cy) / r;
      const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
      const u = dx / (z + 0.6),
        v = dy / (z + 0.6);
      const land = fbm(u * 2.4 + 5, v * 2.4 + 3, 71, 5);
      const pole = Math.abs(dy);
      if (pole > 0.86 - (land - 0.5) * 0.3) return [240, 248, 255];
      if (land > 0.56) {
        const t = Math.min(1, (land - 0.56) * 6);
        return land > 0.68
          ? [196, 178, 120]
          : [Math.round(92 - t * 20), Math.round(164 - t * 20), 80];
      }
      const deep = Math.min(1, (0.56 - land) * 4);
      return [
        Math.round(58 - deep * 30),
        Math.round(150 - deep * 50),
        Math.round(214 - deep * 40),
      ];
    });
    sphereShade(c, cx, cy, r, "rgba(150,210,255,.7)");
  });
}

function ringed(c: Ctx) {
  const cx = RINGED.x + 56,
    cy = RINGED.y + 56,
    r = 55;
  inCircle(c, cx, cy, r, () => {
    texture(c, cx - r, cy - r, r * 2, r * 2, 1, (x, y) => {
      const t = (y - cy) / r + ((x - cx) * 0.12) / r;
      const swirl = fbm(x / 24, y / 6, 81, 4) * 0.5;
      const band = Math.sin((t + swirl * 0.4) * 11);
      const a = hex("#f6c84e"),
        b = hex("#c98a34"),
        cream = hex("#fbe7b0");
      const k = band * 0.5 + 0.5;
      const mix = band > 0.75 ? cream : a;
      return [
        Math.round(mix[0] * k + b[0] * (1 - k)),
        Math.round(mix[1] * k + b[1] * (1 - k)),
        Math.round(mix[2] * k + b[2] * (1 - k)),
      ];
    });
    blob(c, cx + 18, cy + 14, 9, 5, hex("#b5602a"), 0.6);
    sphereShade(c, cx, cy, r, "rgba(255,230,170,.5)");
  });
}

/**
 * The ocean world's clouds: soft wisps in two belts, repeating every 148
 * so the strip loops as it turns (dens/space.ts), shaded like the sphere.
 */
function skies(c: Ctx) {
  const cx = WORLD.x + 76,
    cy = WORLD.y + 76;
  texture(c, SKIES.x, SKIES.y, SKIES.w, SKIES.h, 1, (x, y) => {
    const belt =
      Math.exp(-(((y - (cy - 22)) / 14) ** 2)) +
      Math.exp(-(((y - (cy + 18)) / 11) ** 2)) * 0.8 +
      Math.exp(-(((y - (cy - 52)) / 8) ** 2)) * 0.5;
    const n = loopNoise(x, y / 6, 148, 2.2, 91, 4);
    const a = Math.max(0, n - 0.5) * 3 * belt;
    // Darker toward the night side (lower right).
    const dark = Math.max(0, (x - cx + (y - cy)) / 140);
    const v = Math.round(250 - dark * 120);
    return [v, v + 2, Math.min(255, v + 6), Math.min(235, a * 255)];
  });
}

const SPACE: DenPaint = {
  ceiling: { ...ceilingRect("space"), dense: 1.25, paint: spaceCeiling },
  "space-p1": deepSpace("p1"),
  "space-p2": deepSpace("p2"),
  "space-p3": deepSpace("p3"),
  world: { ...WORLD, dense: 2, paint: world },
  ringed: { ...RINGED, dense: 2, paint: ringed },
  skies: { ...SKIES, dense: 2, paint: skies },
};
export default SPACE;
