/**
 * A banner post on the road to the Coliseum (owner, 21 Dec: the lone
 * column with a ring round it read as "kì cục"): a squared stone plinth, a
 * wooden pole with a crossbar and a gold finial, and a long banner in the
 * Coliseum's blue or gold hanging from it, swallow-tailed, the same
 * banners its rim flies (coliseum.ts). Lit from the west, standing on its
 * foot (x, y) at `k` times its size (trail-props.ts: 44 × 200).
 */
import {
  css,
  hazed,
  ink,
  tone,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { VALE } from "../../../../comic/scenery/paint/palette";
import type { Stand } from "../stand";
import { BANNERS } from "./coliseum";
import { stoneFace } from "./materials";

export function bannerPost(c: Ctx, s: Stand) {
  const { x, y: foot, k, seed, haze } = s;
  const colour = BANNERS[seed % BANNERS.length];
  const tint = (col: readonly [number, number, number]) =>
    css(hazed([...col] as [number, number, number], haze, VALE.haze));

  // The plinth: a stepped stone block.
  const pw = 34 * k,
    ph = 18 * k;
  stoneFace(
    c,
    [
      [x - pw / 2, foot],
      [x - pw / 2, foot - ph],
      [x + pw / 2, foot - ph],
      [x + pw / 2, foot],
    ],
    { seed, lit: 0.6, course: 9 * k, haze },
  );
  stoneFace(
    c,
    [
      [x - pw * 0.36, foot - ph],
      [x - pw * 0.36, foot - ph - 8 * k],
      [x + pw * 0.36, foot - ph - 8 * k],
      [x + pw * 0.36, foot - ph],
    ],
    { seed: seed + 1, lit: 0.66, course: 8 * k, haze },
  );

  // The pole: lit on its west side.
  const base = foot - ph - 8 * k;
  const top = foot - 190 * k;
  const r = 3.4 * k;
  trace(c, [
    [x - r, base],
    [x - r, top],
    [x + r, top],
    [x + r, base],
  ]);
  c.fillStyle = tint(VALE.woodShade);
  c.fill();
  c.fillStyle = tint(VALE.woodLit);
  c.fillRect(x - r, top, r, base - top);
  trace(c, [
    [x - r, base],
    [x - r, top],
    [x + r, top],
    [x + r, base],
  ]);
  ink(c, 1.6, 0.8);

  // The crossbar, and the banner hanging from it.
  const bar = top + 10 * k;
  const bw = 34 * k,
    bh = 92 * k,
    notch = 14 * k;
  const left = x - bw / 2;
  const cloth = [
    [left, bar],
    [left + bw, bar],
    [left + bw, bar + bh],
    [x, bar + bh - notch],
    [left, bar + bh],
  ] as const;
  trace(c, cloth);
  c.fillStyle = tint(colour);
  c.fill();
  // Its east half in the shade of its own folds.
  c.save();
  trace(c, cloth);
  c.clip();
  c.fillStyle = tint(tone([...colour] as [number, number, number], -0.28));
  for (const f of [0.55, 0.85]) c.fillRect(left + bw * f, bar, bw * 0.12, bh);
  c.fillStyle = tint(tone([...colour] as [number, number, number], -0.4));
  c.fillRect(left + bw * 0.72, bar, bw * 0.28, bh);
  c.restore();
  trace(c, cloth);
  ink(c, 1.6, 0.8);
  // A gold band across its head.
  trace(c, [
    [left, bar],
    [left + bw, bar],
    [left + bw, bar + 7 * k],
    [left, bar + 7 * k],
  ]);
  c.fillStyle = tint([255, 214, 91]);
  c.fill();
  ink(c, 1.2, 0.7);
  trace(c, [
    [left - 5 * k, bar - 3 * k],
    [left + bw + 5 * k, bar - 3 * k],
    [left + bw + 5 * k, bar + 1.5 * k],
    [left - 5 * k, bar + 1.5 * k],
  ]);
  c.fillStyle = tint(VALE.woodShade);
  c.fill();
  ink(c, 1.2, 0.8);

  // The finial: a gold ball on the pole's head.
  c.beginPath();
  c.arc(x, top - 4 * k, 5 * k, 0, Math.PI * 2);
  c.fillStyle = tint([255, 214, 91]);
  c.fill();
  c.beginPath();
  c.arc(x + 1.4 * k, top - 3 * k, 3 * k, 0, Math.PI * 2);
  c.fillStyle = tint(tone([255, 214, 91], -0.3));
  c.fill();
  c.beginPath();
  c.arc(x, top - 4 * k, 5 * k, 0, Math.PI * 2);
  ink(c, 1.2, 0.8);
}
