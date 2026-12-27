import { mixColour } from "../../animation/colour-cycle";
import { landmark } from "../../fx-bits/landmarks";
import type { Follow, G } from "../../fx-kits";
import { MOONLIT } from "../../ultimate-fx/full-moon";
import type { Pt } from "../../ultimate-fx/solids";

/**
 * Astrabun's mochi mallet, the one in its paws grown for a blow: a barrel of
 * pale wood on a long handle, a cloth band at each end.
 */
const WOOD = 0xc48a58,
  LIT = 0xe9bd88,
  DARK = 0x8a5638;
/** The rabbit's paws: the white its fur ends in, whatever costume it wears. */
export const PAW_FUR = 0xfffdff;
/** How far the dark line shows past the paw, and past the handle (px). */
const LINE = { paw: 0.9, handle: 1.2 };

/** Half of the barrel's length, and of its width (px). */
export const BARREL = { long: 19, wide: 12 };

/**
 * The flour the barrel leaves hanging where it swung, `from` to `to`: a
 * crescent, thin where the swing began. `on` is the spot at an angle of the
 * swing and a distance (px) from the hands; the barrel's middle is at `r`.
 */
export function flourTrail(
  g: G,
  on: (way: number, far: number) => Pt,
  from: number,
  to: number,
  r: number,
  alpha: number,
) {
  if (alpha <= 0.02 || Math.abs(to - from) < 0.06) return;
  const n = 16,
    side = (s: number, grow: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const u = i / n;
        return on(
          from + (to - from) * u,
          r + s * (BARREL.wide * 0.62 * u * alpha + grow),
        );
      }),
    crescent = (grow: number) => [
      ...side(1, grow),
      ...side(-1, grow).reverse(),
    ];
  g.fillStyle(MOONLIT.ink, 0.5 * alpha).fillPoints(crescent(1.4), true);
  g.fillStyle(0xfffaf2, 0.92 * alpha).fillPoints(crescent(0), true);
}

/**
 * Where the rabbit holds it: the paw that has the small mallet, from every
 * side. `body` stands in when the rabbit isn't drawn.
 */
export const grip = (at: Follow | undefined, body: Pt): Pt =>
  landmark(at, "astrabun", "pawR") ?? { x: body.x, y: body.y + 9 };

/** How far the handle goes on past the paw, to a round end (px). */
const BUTT = 9;
/** Half of its width, and the round end's (px). */
const WIDE = { handle: 2.4, end: 3.6 };
/** The paw closed round the handle: half of it along the wood, and across. */
const FIST = { along: 3.7, across: 4.9 };
/** The rabbit's paw at `hand`, closed over a handle that runs along `way`. */
function fist(g: G, hand: Pt, way: number, alpha: number) {
  const [ux, uy] = [Math.cos(way), Math.sin(way)],
    at = (along: number, across: number): Pt => ({
      x: hand.x + ux * along - uy * across,
      y: hand.y + uy * along + ux * across,
    }),
    round = (grow: number) =>
      Array.from({ length: 14 }, (_, i) => {
        const turn = (i / 14) * Math.PI * 2;
        return at(
          Math.cos(turn) * (FIST.along + grow),
          Math.sin(turn) * (FIST.across + grow),
        );
      });
  g.fillStyle(MOONLIT.ink, alpha).fillPoints(round(LINE.paw), true);
  g.fillStyle(PAW_FUR, alpha).fillPoints(round(0), true);
  // Between its toes, where they come round the wood.
  g.lineStyle(0.8, MOONLIT.ink, 0.6 * alpha);
  for (const along of [-1.3, 1.3]) {
    const [from, to] = [at(along, 1.2), at(along, FIST.across - 1)];
    g.lineBetween(from.x, from.y, to.x, to.y);
  }
}

/** The handle, from its round end past `hand` as far as `to`, and the paw. */
function handle(g: G, hand: Pt, to: Pt, alpha: number) {
  const way = Math.atan2(to.y - hand.y, to.x - hand.x),
    end = {
      x: hand.x - Math.cos(way) * BUTT,
      y: hand.y - Math.sin(way) * BUTT,
    };
  g.fillStyle(MOONLIT.ink, alpha).fillCircle(
    end.x,
    end.y,
    WIDE.end + LINE.handle,
  );
  g.lineStyle(2 * (WIDE.handle + LINE.handle), MOONLIT.ink, alpha).lineBetween(
    end.x,
    end.y,
    to.x,
    to.y,
  );
  g.fillStyle(WOOD, alpha).fillCircle(end.x, end.y, WIDE.end);
  g.lineStyle(2 * WIDE.handle, WOOD, alpha).lineBetween(
    end.x,
    end.y,
    to.x,
    to.y,
  );
  g.lineStyle(1.6, LIT, alpha).lineBetween(
    end.x - 0.8,
    end.y - 1.2,
    to.x - 0.8,
    to.y - 1.2,
  );
  fist(g, hand, way, alpha);
}

/** How far a handle shows before the rabbit's body, and up it (px). */
const SHOWS = { far: 26, up: 8 };
/**
 * The end of a mallet that is drawn behind the rabbit, for the layer before
 * it: the paw round the wood and the handle past the belly, short of the face.
 */
export function heldEnd(g: G, hand: Pt, head: Pt, alpha: number) {
  if (alpha <= 0) return;
  const [dx, dy] = [head.x - hand.x, head.y - hand.y],
    far = Math.hypot(dx, dy) || 1,
    part = Math.min(1, SHOWS.far / far, dy < 0 ? SHOWS.up / -dy : 1);
  handle(g, hand, { x: hand.x + dx * part, y: hand.y + dy * part }, alpha);
}

/** The mallet, held at `hand`, its barrel round `head` and along `axis`. */
export function mallet(
  g: G,
  hand: Pt,
  head: Pt,
  axis: number,
  color: number,
  alpha: number,
) {
  if (alpha <= 0) return;
  const [ux, uy] = [Math.cos(axis), Math.sin(axis)],
    /** Across the barrel, turned so that `side` -1 faces the light. */
    turn = ux * 0.6 - uy * 0.8 < 0 ? -1 : 1,
    at = (along: number, side: number): Pt => ({
      x: head.x + ux * along - uy * side * turn,
      y: head.y + uy * along + ux * side * turn,
    }),
    { long, wide } = BARREL,
    slab = (from: number, to: number, a: number, b: number) => [
      at(from, a),
      at(to, a),
      at(to, b),
      at(from, b),
    ],
    cut = 3.5,
    barrel = (grow: number) => {
      const [l, w] = [long + grow, wide + grow];
      return [
        at(-l + cut, -w),
        at(l - cut, -w),
        at(l, -w + cut),
        at(l, w - cut),
        at(l - cut, w),
        at(-l + cut, w),
        at(-l, w - cut),
        at(-l, -w + cut),
      ];
    };
  handle(g, hand, head, alpha);
  g.fillStyle(MOONLIT.ink, alpha).fillPoints(barrel(2), true);
  g.fillStyle(WOOD, alpha).fillPoints(barrel(0), true);
  g.fillStyle(LIT, alpha).fillPoints(
    slab(-long + 1.5, long - 1.5, -wide + 1, -wide * 0.25),
    true,
  );
  g.fillStyle(DARK, alpha).fillPoints(
    slab(-long + 1.5, long - 1.5, wide * 0.5, wide - 1),
    true,
  );
  // Its cloth bands, in its own colour.
  for (const end of [-1, 1]) {
    const [from, to] = [end * long * 0.52, end * long * 0.8];
    g.fillStyle(color, alpha).fillPoints(slab(from, to, -wide, wide), true);
    g.fillStyle(mixColour(color, 0xffffff, 0.55), alpha).fillPoints(
      slab(from, to, -wide, -wide * 0.35),
      true,
    );
    g.lineStyle(1.3, MOONLIT.ink, 0.8 * alpha);
    for (const u of [from, to]) {
      const [a, b] = [at(u, -wide), at(u, wide)];
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
  }
}
