/**
 * Paint every placed prop (trail-placement.ts) the way its kind is drawn:
 * the comic's Vale props where it has them (pines, bushes, rocks, the
 * signpost, cottages, the well, the windmill, sheep, Terradon's boulder),
 * the trail's own built things and rock (props/) for the rest. Farthest
 * first, so nearer things stand in front; every one with a contact shadow
 * where it meets the ground, all cast in one soft shadow layer (never
 * stacked darker), falling east from the low western sun and longer
 * farther off.
 */
import { castShade, css, type Ctx } from "../../../comic/scenery/paint/brush";
import { VALE } from "../../../comic/scenery/paint/palette";
import {
  BOULDER_SIZE,
  boulder as boulderPicture,
} from "../../../comic/scenery/paint/vale-boulder";
import {
  bush,
  cottage,
  pineTree,
  rock,
  sheep,
  signpost,
  well,
  windmill,
} from "../../../comic/scenery/paint/vale-props";
import { hazeAt } from "./trail-camera";
import type { Placement } from "./trail-placement";
import { PROP_SHAPES, type PropKind } from "./trail-props";
import {
  cart,
  column,
  drum,
  dummy,
  fence,
  gateWall,
  tent,
  tunnel,
  type Stand,
} from "./props/built";
import { bannerPost } from "./props/banner-post";
import { coliseum } from "./props/coliseum";
import { amber } from "./props/materials";
import { cliff, scree } from "./props/rocks";

/** A few small flowers: five petals round a gold heart. */
function flowers(c: Ctx, s: Stand) {
  for (let i = 0; i < 3; i++) {
    const fx = s.x + (i - 1) * 8 * s.k;
    const fy = s.y - (i % 2) * 4 * s.k;
    const col = VALE.flowers[(s.seed + i) % VALE.flowers.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      c.fillStyle = css(col);
      c.beginPath();
      c.arc(
        fx + Math.cos(a) * 2.4 * s.k,
        fy + Math.sin(a) * 1.8 * s.k,
        1.8 * s.k,
        0,
        Math.PI * 2,
      );
      c.fill();
    }
    c.fillStyle = css(VALE.amber);
    c.beginPath();
    c.arc(fx, fy, 1.2 * s.k, 0, Math.PI * 2);
    c.fill();
  }
}

/**
 * Terradon asleep: the comic's boulder picture, painted at its own size
 * and then drawn down to this one with smoothing. Painted straight at a
 * quarter of its size, its thin rim broke into dots.
 */
function boulder(c: Ctx, s: Stand) {
  const k = (s.k * PROP_SHAPES.boulder.w) / BOULDER_SIZE.w;
  const full = document.createElement("canvas");
  full.width = BOULDER_SIZE.w;
  full.height = BOULDER_SIZE.h;
  const f = full.getContext("2d");
  if (!f) throw new Error("trail boulder: no 2D context to paint it in");
  boulderPicture(f);
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.drawImage(
    full,
    s.x - (BOULDER_SIZE.w * k) / 2,
    s.y - BOULDER_SIZE.h * k,
    BOULDER_SIZE.w * k,
    BOULDER_SIZE.h * k,
  );
  c.restore();
  full.width = full.height = 0;
}

const DRAW: Readonly<Record<PropKind, (c: Ctx, s: Stand) => void>> = {
  pine: (c, s) =>
    pineTree(c, s.x, s.y, PROP_SHAPES.pine.h * s.k, s.seed, s.haze),
  bush: (c, s) => bush(c, s.x, s.y, 20 * s.k, s.seed, s.haze),
  rock: (c, s) => rock(c, s.x, s.y, 18 * s.k, s.seed, s.haze),
  scree,
  flowers,
  signpost: (c, s) => signpost(c, s.x, s.y, PROP_SHAPES.signpost.h * s.k),
  boulder,
  cottage: (c, s) => cottage(c, s.x, s.y, 64 * s.k, s.seed, s.haze),
  well: (c, s) => well(c, s.x, s.y, 90 * s.k),
  windmill: (c, s) =>
    windmill(c, s.x, s.y, PROP_SHAPES.windmill.h * s.k, s.haze),
  sheep: (c, s) =>
    sheep(c, s.x, s.y, 28 * s.k, s.seed, s.flip ? -1 : 1, true, s.haze),
  tunnel,
  cart,
  amber: (c, s) => amber(c, s.x, s.y, 16 * s.k, s.seed, s.haze),
  column: (c, s) => column(c, s, false),
  brokenColumn: (c, s) => column(c, s, true),
  drum,
  tent,
  dummy,
  fence,
  cliff,
  gateWall,
  bannerPost,
  coliseum,
};

const stand = (p: Placement): Stand => ({
  x: p.x,
  y: p.y,
  k: p.k,
  seed: p.seed,
  haze: hazeAt(p.y),
  flip: p.flip,
});

/** Every prop's contact shadow, east of its foot, in one soft layer. */
export function contactShadows(c: Ctx, placements: readonly Placement[]) {
  castShade(c, (s) => {
    for (const p of placements) {
      const w = (p.box.x1 - p.box.x0) / 2;
      // Longer the farther off: the sun is low, the ground recedes.
      const reach = 1 + hazeAt(p.y) * 1.5;
      // A building with a footprint (the Coliseum) shades round its own.
      const depth = (PROP_SHAPES[p.kind].footDepth ?? 0) * p.k;
      s.beginPath();
      s.ellipse(
        p.x + w * 0.3 * reach,
        p.y + 1 - depth,
        w * 0.85 * reach,
        Math.max(3, w * 0.16, depth * 1.1),
        0,
        0,
        Math.PI * 2,
      );
      s.fill();
    }
  });
}

/** Every prop, farthest first. */
export function paintProps(c: Ctx, placements: readonly Placement[]) {
  for (const p of [...placements].sort((a, b) => a.y - b.y))
    DRAW[p.kind](c, stand(p));
}
