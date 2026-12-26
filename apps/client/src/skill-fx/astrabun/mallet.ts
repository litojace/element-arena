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
 * Where the rabbit holds it. From the side its paws are together: between
 * them, a little up its belly. From the front and from behind they hang at its
 * sides: in the one that holds the small mallet, never on its bare belly.
 * `body` stands in when the rabbit isn't drawn.
 */
export function grip(at: Follow | undefined, body: Pt, way: number): Pt {
  const left = landmark(at, "astrabun", "pawL"),
    right = landmark(at, "astrabun", "pawR");
  if (!left || !right) return toward({ x: body.x, y: body.y + 9 }, way);
  const looks = at?.looks?.();
  if (looks === "up" || looks === "down") return toward(right, way);
  const between = {
    x: (left.x + right.x) / 2,
    y: (left.y + right.y) / 2 - 3,
  };
  return toward(between, way);
}
const toward = (from: Pt, way: number): Pt => ({
  x: from.x + Math.cos(way) * 3,
  y: from.y + Math.sin(way) * 2,
});

/** How far the handle goes on past the paw, to a round end (px). */
const BUTT = 5;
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
  const out = Math.hypot(head.x - hand.x, head.y - hand.y) || 1,
    end = {
      x: hand.x - ((head.x - hand.x) / out) * BUTT,
      y: hand.y - ((head.y - hand.y) / out) * BUTT,
    };
  g.fillStyle(MOONLIT.ink, alpha).fillCircle(end.x, end.y, 5.4);
  g.lineStyle(8.4, MOONLIT.ink, alpha).lineBetween(
    end.x,
    end.y,
    head.x,
    head.y,
  );
  g.fillStyle(WOOD, alpha).fillCircle(end.x, end.y, 3.6);
  g.lineStyle(4.8, WOOD, alpha).lineBetween(end.x, end.y, head.x, head.y);
  g.lineStyle(1.6, LIT, alpha).lineBetween(
    end.x - 0.8,
    end.y - 1.2,
    head.x - 0.8,
    head.y - 1.2,
  );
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
