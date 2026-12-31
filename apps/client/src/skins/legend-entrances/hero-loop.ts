import { smoothstep } from "../../animation/fade-curves";
import { easeIn, easeOut, hash, life, mix, span } from "../fx-timing";
import type { DrawnEntrance } from "../raid-entrance-fx";
import {
  softPool,
  solidShape,
  stageAt,
  TAU,
  type G,
  type Stage,
} from "../signature/shapes";
import { drawHeroStar, drawPanel, GOLD, LIGHT, type Rail } from "./hard-light";

/**
 * Nova Vanguard's entrance: the fly-by. The hero streaks in out of the sky as
 * a star, laying a track of hard light behind them, loops the loop round the
 * spot and lands in the middle of it, on a star of gold that strikes out over the floor.
 * Light races once round the whole track, and its panels come off one after
 * another and are gone.
 *
 * Seconds: round the loop by 0.56, down at 0.68, the star out by 0.88; the
 * light runs 0.84 to 1.34; the panels go from 1.42 and are gone by 2.2.
 */
const LENGTH = 2.35;
const ROUND = 0.56;
const LANDS = 0.68;
const RACES = [0.84, 1.34] as const;
const GOES = 1.42;

/** The track, from the sky (0) round to its end over the shoulder (1): near
 *  and wide along the floor, far and narrow over the top. */
function rail(k: number): Rail {
  const turn = (q: number) => {
      const a = mix(-0.62, TAU * 0.96, q),
        // It comes in from outside the loop and winds into it.
        r = 1 + 0.08 * (1 - q) ** 2 - 0.2 * q ** 3;
      return { x: 116 * r * Math.cos(a), y: -47 + 50 * r * Math.sin(a) };
    },
    at = turn(k),
    a = turn(k - 0.01),
    b = turn(k + 0.01),
    // Near is low on the screen, as on any floor seen from above.
    near = smoothstep(-95, 8, at.y),
    // The band lies over as it goes round: flat below, on its edge at the side.
    l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  return {
    at,
    wide: mix(5, 10.5, near) * smoothstep(-0.04, 0.12, k),
    across: { x: (-(b.y - a.y) / l) * 0.8, y: (b.x - a.x) / l },
  };
}

/** The panels laid so far; later each is let go, in the order they lie. */
function track(g: G, s: Stage, t: number, plain: boolean) {
  const n = plain ? 16 : 24,
    laid = easeOut(span(t, 0.02, ROUND)) * 0.98,
    race = span(t, ...RACES);
  // The far side first, the near side over it.
  const order = Array.from({ length: n }, (_, i) => i).sort(
    (i, j) => rail((i + 0.5) / n).at.y - rail((j + 0.5) / n).at.y,
  );
  for (const i of order) {
    const k = (i + 0.5) / n,
      off = span(t, GOES + 0.42 * k, GOES + 0.42 * k + 0.34);
    if (k > laid || off >= 1) continue;
    const fresh = 1 - smoothstep(0, 0.16, laid - k),
      lit =
        race > 0 && race < 1
          ? Math.max(0, 1 - Math.abs(race * 1.16 - 0.08 - k) / 0.08)
          : 0,
      gap = mix(0.47, 0.4, smoothstep(LANDS, LANDS + 0.2, t)),
      out = easeIn(off) * 0.16,
      a = rail(k - gap / n),
      b = rail(k + gap / n),
      push = (r: Rail): Rail => ({
        ...r,
        at: { x: r.at.x * (1 + out * 0.4), y: r.at.y - 26 * out },
      });
    drawPanel(
      g,
      s,
      push(a),
      push(b),
      1 - 0.96 * easeIn(off),
      Math.max(fresh * (t < LANDS ? 1 : 0), lit, off > 0 ? 0.6 * (1 - off) : 0),
      plain,
    );
  }
}

/** The touch-down: a short ring of light along the floor, and shards. */
function touchDown(g: G, s: Stage, t: number, flat: number, plain: boolean) {
  const k = span(t, LANDS, LANDS + 0.42);
  if (k <= 0 || k >= 1) return;
  const r = mix(30, 104, easeOut(k)),
    a = (1 - k) * smoothstep(0, 0.12, k),
    c = s.at({ x: 0, y: 2 });
  g.lineStyle(9 * (1 - k) * s.u, LIGHT.base, 0.6 * a).strokeEllipse(
    c.x,
    c.y,
    r * 2 * s.u,
    r * 2 * flat * s.u,
  );
  g.lineStyle(3 * s.u, 0xffffff, a).strokeEllipse(
    c.x,
    c.y,
    r * 2 * s.u,
    r * 2 * flat * s.u,
  );
  for (let i = 0; i < (plain ? 5 : 12); i++) {
    const way = i % 2 ? 1 : -1,
      out = easeOut(k) * mix(40, 84, hash(i)),
      p = {
        x: way * (28 + out),
        y: -4 - 50 * hash(i + 3) * Math.sin(Math.PI * k ** 0.7),
      },
      z = mix(3, 6, hash(i + 5)) * (1 - k * 0.7);
    solidShape(
      g,
      [
        { x: p.x - z, y: p.y },
        { x: p.x, y: p.y - z * 1.6 },
        { x: p.x + z, y: p.y },
        { x: p.x, y: p.y + z },
      ].map(s.at),
      i % 3 ? LIGHT.lit : GOLD.base,
      i % 3 ? LIGHT.ink : GOLD.ink,
      1 * s.u,
      1 - k * k,
    );
  }
}

export const HERO_LOOP: DrawnEntrance = {
  length: LENGTH,
  still: 1.12,
  reach: { w: 292, h: 142, feet: 0.68 },
  draw(under, x, y, sc, t, _front, flat = 0.42, plain = false) {
    if (t <= 0 || t >= LENGTH) return;
    const s = stageAt(x, y, sc),
      flown = easeOut(span(t, 0.02, ROUND)) * 0.98,
      drop = span(t, ROUND - 0.06, LANDS),
      end = rail(flown);
    softPool(
      under,
      s,
      { x: 0, y: 1, w: 226, flat },
      0x58c8ff,
      0.55 * life(t, 0.3, LANDS + 0.1, GOES, 2.2),
      plain ? 5 : 11,
    );
    touchDown(under, s, t, flat, plain);
    track(under, s, t, plain);
    if (t < LANDS) {
      const ahead = rail(Math.min(1, flown + 0.02)),
        // Off the end of the track and down behind their own shoulders.
        at = {
          x: mix(end.at.x, 0, easeIn(drop)),
          y: mix(end.at.y, -26, easeIn(drop)),
        };
      drawHeroStar(
        under,
        s.at(at),
        Math.atan2(ahead.at.y - end.at.y, ahead.at.x - end.at.x) * (1 - drop) +
          (Math.PI / 2) * drop,
        s.u * mix(0.5, 0.95, smoothstep(-95, 8, end.at.y)),
        1,
      );
    }
  },
};
