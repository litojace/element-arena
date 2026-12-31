import { mixColour } from "../animation/colour-cycle";
import { hash, type G } from "../fx-kits";
import { fillBetween, type Edge } from "../graphics-list/band-shape";
import { fluff } from "./fluff";

/** What water is made of, from its ink to its foam. */
export const WATER = {
  ink: 0x083048,
  deep: 0x0b5f86,
  /** Light through the thin water under the lip. */
  glass: 0x7ff0dc,
  foam: 0xe9fbff,
  white: 0xffffff,
};

/** One splash of water standing up from the floor: fingers off a crown. */
export function crown(
  g: G,
  x: number,
  y: number,
  wide: number,
  high: number,
  color: number,
  alpha: number,
) {
  const n = 48,
    fingers = 4.5,
    edge = Array.from({ length: n + 1 }, (_, i) => {
      const u = (i / n) * 2 - 1,
        // Round heads of water with thin webs between them.
        head = Math.abs(Math.cos(u * fingers * Math.PI * 0.5)) ** 0.7,
        own = 0.8 + 0.3 * hash(Math.round((u * fingers) / 2) + 9);
      return {
        x: x + u * wide * (0.72 + 0.42 * head),
        y: y - high * (1 - 0.5 * u * u) * own * (0.4 + 0.6 * head),
      };
    }),
    // Its foot goes round toward the camera, as a ring on the floor does.
    foot = Array.from({ length: 11 }, (_, i) => {
      const a = (i / 10) * Math.PI;
      return {
        x: x + Math.cos(a) * wide * 0.6,
        y: y + Math.sin(a) * Math.min(wide * 0.3, high * 0.45),
      };
    }),
    pts = [...edge, ...foot];
  g.lineStyle(4.5, WATER.ink, alpha).strokePoints(pts, true, true);
  g.fillStyle(mixColour(color, WATER.deep, 0.2), alpha).fillPoints(pts, true);
  g.fillStyle(mixColour(color, WATER.foam, 0.55), alpha).fillPoints(
    pts.map((p) => ({ x: x + (p.x - x) * 0.66, y: y - (y - p.y) * 0.62 })),
    true,
  );
  g.lineStyle(3, WATER.foam, alpha).strokePoints(edge, false);
}

/** A spot along a body of water, and how thick it is there. */
export interface Stretch {
  x: number;
  y: number;
  /** Half its thickness. */
  w: number;
}
/** For a rope drawn in lengths, one behind something and the next before it. */
interface Length {
  /** It goes on from the length before: no ink closes its near end. */
  runsOn?: boolean;
  /** The whole rope, so its lengths are lit from one side. */
  litAs?: Stretch[];
}
/**
 * A body of water drawn out along a line (a squirt, a hose): inked, deep on
 * its under side, clear where the light comes from (the upper left).
 */
export function waterRope(
  g: G,
  line: Stretch[],
  color: number,
  alpha = 1,
  { runsOn = false, litAs = line }: Length = {},
) {
  if (line.length < 2 || alpha <= 0) return;
  const first = litAs[0],
    last = litAs[litAs.length - 1],
    // Its sunny side, the same all along so the light never flips over.
    sunny = (last.y - first.y) * 0.6 - (last.x - first.x) * 0.8 < 0 ? 1 : -1,
    // `share` of the way out from its middle line, + toward the sun.
    side = (share: number) =>
      line.map((p, i) => {
        const a = line[Math.max(0, i - 1)],
          b = line[Math.min(line.length - 1, i + 1)],
          long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          out = p.w * share * sunny;
        return {
          x: p.x + ((b.y - a.y) / long) * out,
          y: p.y - ((b.x - a.x) / long) * out,
        };
      }),
    top = side(1),
    foot = side(-1),
    along = (tone: number, share: number, one: Edge, other: Edge) =>
      fillBetween(g.fillStyle(tone, share * alpha), one, other);
  g.lineStyle(3.4, WATER.ink, alpha).strokePoints(
    [...top, ...[...foot].reverse()],
    !runsOn,
    !runsOn,
  );
  along(mixColour(color, WATER.deep, 0.35), 1, top, foot);
  along(mixColour(color, WATER.glass, 0.55), 1, side(0.92), side(-0.05));
  along(WATER.foam, 0.9, side(0.72), side(0.38));
}

/** A bead of water on its own, with its glint. */
export function bead(
  g: G,
  x: number,
  y: number,
  r: number,
  color: number,
  alpha = 1,
) {
  if (r < 0.4 || alpha <= 0) return;
  g.fillStyle(WATER.ink, alpha).fillCircle(x, y, r + 1.3);
  g.fillStyle(mixColour(color, WATER.glass, 0.35), alpha).fillCircle(x, y, r);
  g.fillStyle(WATER.white, alpha).fillCircle(
    x - r * 0.3,
    y - r * 0.35,
    r * 0.4,
  );
}

const FOAM = {
  ink: WATER.ink,
  shade: mixColour(WATER.foam, WATER.glass, 0.45),
  top: WATER.white,
};
/** Heads of foam in one bank. */
export const foamBank = (
  g: G,
  heads: { x: number; y: number; r: number }[],
  alpha = 1,
) => fluff(g, heads, FOAM, alpha);
