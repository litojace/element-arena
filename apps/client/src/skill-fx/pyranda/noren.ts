import { mixColour } from "../../animation/colour-cycle";
import { hash, type G } from "../../fx-kits";
import { type FireTones } from "../../fire/tones";
import { flameTongue } from "../../ultimate-fx/flames";
import type { Pt } from "../../ultimate-fx/solids";

/**
 * The split curtain that hangs in a shop's door (a noren), for Ember Curtain:
 * a strip of dyed cloth on a bamboo rod, its hem on fire. Tools only.
 */
const BAMBOO = { ink: 0x33200d, body: 0xcaa455, lit: 0xf6e3a4 };

export interface Cloth {
  /** Where it hangs from the rod, left and right as seen. */
  from: Pt;
  to: Pt;
  /** From the rod to its hem, as seen. */
  drop: Pt;
  /** How far the hem has swung along the rod's own way on screen. */
  sway: Pt;
  seed: number;
}
/** Points along the hem, burnt unevenly. */
const HEM = 6;

/** One strip: cloth, folds and band; then the hem that burns it away. */
export function norenStrip(
  g: G,
  { from, to, drop, sway, seed }: Cloth,
  /** The clock of its flames (radians). */
  beat: number,
  tones: FireTones,
  /** The cloth fades before a fighter behind it; its fire doesn't. */
  cloth: number,
  alpha: number,
) {
  if (alpha <= 0 || Math.hypot(drop.x, drop.y) < 3) return;
  const body = mixColour(tones.deep, tones.ink, 0.34),
    at = (u: number, v: number): Pt => ({
      x: from.x + (to.x - from.x) * u + drop.x * v + sway.x * v * v,
      y: from.y + (to.y - from.y) * u + drop.y * v + sway.y * v * v,
    }),
    hem = Array.from({ length: HEM + 1 }, (_, i) =>
      at(i / HEM, 0.9 + 0.16 * hash(seed + i * 1.9)),
    ),
    side = [0.33, 0.66],
    shape = [
      at(0, 0),
      at(1, 0),
      ...side.map((v) => at(1, v)),
      ...[...hem].reverse(),
      ...[...side].reverse().map((v) => at(0, v)),
    ],
    shown = alpha * cloth;
  g.lineStyle(3.6, tones.ink, shown).strokePoints(shape, true, true);
  g.fillStyle(body, shown).fillPoints(shape, true);
  const patch = (
    u0: number,
    u1: number,
    v0: number,
    v1: number,
    tone: number,
    k: number,
  ) =>
    g
      .fillStyle(tone, k * shown)
      .fillPoints([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], true);
  // One pale band across it: dyed cloth, and no letters.
  patch(0, 1, 0.24, 0.4, mixColour(tones.pale, 0xffffff, 0.35), 0.95);
  // Folds: the light on the left of each, its shade on the right.
  patch(0.1, 0.24, 0, 0.86, tones.gold, 0.22);
  patch(0.36, 0.52, 0, 0.86, tones.ink, 0.28);
  patch(0.78, 0.94, 0, 0.86, tones.ink, 0.34);
  // The hem: charred, then glowing, then flames that lick up the cloth.
  g.lineStyle(7, tones.ink, 0.85 * alpha).strokePoints(hem, false);
  g.lineStyle(4, tones.body, alpha).strokePoints(hem, false);
  g.lineStyle(1.8, tones.pale, alpha).strokePoints(hem, false);
  for (const [i, u] of [1, 3, 5].entries())
    flameTongue(
      g,
      hem[u].x,
      hem[u].y + 2,
      5.5,
      17 + 9 * hash(seed + i * 5),
      beat + i * 2.3 + seed,
      alpha,
      { tones, seed: seed + i },
    );
}

/** A length of the rod, or a post under its end. */
export function bamboo(g: G, a: Pt, b: Pt, wide: number, alpha: number) {
  if (alpha <= 0) return;
  g.lineStyle(wide + 3, BAMBOO.ink, alpha).lineBetween(a.x, a.y, b.x, b.y);
  g.lineStyle(wide, BAMBOO.body, alpha).lineBetween(a.x, a.y, b.x, b.y);
  const up = Math.abs(b.y - a.y) > Math.abs(b.x - a.x),
    [dx, dy] = up ? [-wide * 0.22, 0] : [0, -wide * 0.22];
  g.lineStyle(wide * 0.3, BAMBOO.lit, alpha).lineBetween(
    a.x + dx,
    a.y + dy,
    b.x + dx,
    b.y + dy,
  );
}
