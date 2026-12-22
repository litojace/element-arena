// What a gilded Lumiwick wears over its paper: gold ribs from crown to band, a
// chain draped between them, and a band of gold with windows on the red one.
// It lies over the paper of every chapter, so the fire can burn behind it.
import type { Ctx } from "../kit/brush";
import { clamp, rgb, smooth, type Paint } from "../kit/color";
import { paintLathe, type Wall } from "../kit/lathe";
import { tones } from "../kit/solid";
import { L_BOT, lanternR } from "../../boss-lumiwick-shape";
import { goldwork } from "./lantern";
import type { Materials } from "./palette";
import { BAND, LANTERN_VIEWS, PAPER, SEAM, STUDS } from "./shape";

/** Half a rib's width, and how far down the one over its face comes. */
const RIB = 2.3,
  BROW = 66;
/** The gold cap under its crown, and the chain from rib to rib below it. */
const CAP = 86,
  CHAIN = { y: 74, sag: 15, half: 1.7, drop: 4.4 };
/** A window round each stud, on the red band. */
const WINDOW = { x: 11.5, y: 5.6 };

const CLEAR: Paint = [0, 0, 0, 0];
/** A round wire's brightness this far across it, -1 to 1. */
const wire = (across: number) => 0.3 - 0.5 * across * Math.abs(across);

export function giltOf(m: Materials) {
  const gold = tones(m.gold),
    ink = rgb(m.line);
  const metal = ({ light, seen }: Wall, bright: number): Paint =>
    gold(
      clamp(0.2 + 0.55 * light * (0.6 + 0.4 * clamp(seen.z)) + bright, 0, 1),
    );

  /** A round gold drop, this far from its middle. */
  const drop = (at: Wall, away: number) =>
    metal(at, 0.34 - 0.5 * (away / CHAIN.drop) ** 3);

  function onBand(at: Wall): Paint {
    const { p, around } = at,
      stud = Math.round(around / STUDS.every - 0.5) + 0.5,
      x = Math.abs(around - stud * STUDS.every) * lanternR(p.y),
      inside = 1 - x / WINDOW.x - Math.abs(p.y - STUDS.y) / WINDOW.y;
    if (inside > 0.14) return CLEAR;
    if (inside > 0) return [ink[0], ink[1], ink[2], 0.85];
    // Each window has a raised lip; the rest is chased.
    const lip = smooth(-0.26, -0.04, inside),
      chased = Math.sin(around * 46) * Math.sin(p.y * 1.7);
    return metal(at, 0.12 + 0.24 * lip + 0.1 * chased * (1 - lip));
  }
  function onPaper(at: Wall): Paint {
    const { p, around } = at,
      r = lanternR(p.y),
      nearest = Math.round(around / SEAM),
      off = (around - nearest * SEAM) * r,
      ribbed = nearest !== 0 || p.y > BROW;
    if (p.y > CAP) return metal(at, 0.16 + 0.12 * Math.cos(around * 24));
    // The one over its face ends in a drop, as the chain does.
    const tip = nearest ? Infinity : Math.hypot(off, p.y - BROW);
    if (tip < CHAIN.drop) return drop(at, tip);
    if (ribbed && Math.abs(off) < RIB) return metal(at, wire(off / RIB));
    const along = around / SEAM - Math.floor(around / SEAM),
      hangs = CHAIN.y - CHAIN.sag * Math.sin(along * Math.PI),
      away = p.y - hangs,
      bead = Math.hypot((along - 0.5) * SEAM * r, away + CHAIN.drop * 0.7);
    if (bead < CHAIN.drop) return drop(at, bead);
    if (Math.abs(away) < CHAIN.half)
      return metal(at, 0.12 + 0.24 * Math.sin(along * Math.PI * 22));
    return CLEAR;
  }
  return (at: Wall): Paint =>
    // Nor on the very edge of it, where it would only be specks.
    at.within || at.p.y < L_BOT + 1.6 || (at.seen.z < 0.14 && at.p.y < CAP)
      ? CLEAR
      : at.p.y < BAND.top
        ? onBand(at)
        : onPaper(at);
}
/** The gold on it, its crown and the knots of its ribbons with it. */
export function paintGilt(ctx: Ctx, view: number, m: Materials) {
  paintLathe(ctx, PAPER, LANTERN_VIEWS[view], giltOf(m));
  goldwork(ctx, view, m.gold, m);
}

/** How much warmer the fire inside shows through it. */
export const GILT_GLOW = 0.34;
/** Its paper and ribbons turn deeper and warmer: the gold stands out on them. */
const DEEP = 0xf6b082,
  WARM = 0xffefcf;
/** The color a gilded one's piece is seen through. */
export const giltTint = (piece: string) =>
  /^(body|arm)/.test(piece) ? DEEP : WARM;
