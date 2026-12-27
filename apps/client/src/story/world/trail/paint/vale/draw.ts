/**
 * How each of the Vale's kinds (shapes.ts) is drawn: the comic's Vale props
 * where it has them (pines, bushes, rocks, the signpost, cottages, the well,
 * the windmill, sheep, Terradon's boulder), the trail's own built things and
 * rock for the rest.
 */
import { css, type Ctx } from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import {
  BOULDER_SIZE,
  boulder as boulderPicture,
} from "../../../../comic/scenery/paint/vale-boulder";
import {
  bush,
  cottage,
  pineTree,
  rock,
  sheep,
  signpost,
  well,
  windmill,
} from "../../../../comic/scenery/paint/vale-props";
import type { Stand } from "../stand";
import { cart, column, drum, dummy, fence, tent, tunnel } from "./built";
import { bannerPost } from "./banner-post";
import { coliseum } from "./coliseum";
import { amber } from "./materials";
import { cliff, scree } from "./rocks";
import { VALE_SHAPES, type ValeKind } from "./shapes";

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
  const k = (s.k * VALE_SHAPES.boulder.w) / BOULDER_SIZE.w;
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

export const VALE_DRAW: Readonly<Record<ValeKind, (c: Ctx, s: Stand) => void>> =
  {
    pine: (c, s) =>
      pineTree(c, s.x, s.y, VALE_SHAPES.pine.h * s.k, s.seed, s.haze),
    bush: (c, s) => bush(c, s.x, s.y, 20 * s.k, s.seed, s.haze),
    rock: (c, s) => rock(c, s.x, s.y, 18 * s.k, s.seed, s.haze),
    scree,
    flowers,
    signpost: (c, s) => signpost(c, s.x, s.y, VALE_SHAPES.signpost.h * s.k),
    boulder,
    cottage: (c, s) => cottage(c, s.x, s.y, 64 * s.k, s.seed, s.haze),
    well: (c, s) => well(c, s.x, s.y, 90 * s.k),
    windmill: (c, s) =>
      windmill(c, s.x, s.y, VALE_SHAPES.windmill.h * s.k, s.haze),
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
    bannerPost,
    coliseum,
  };
