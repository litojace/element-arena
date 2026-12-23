import { mix } from "../fx-timing";
import {
  layerAt,
  nearness,
  SHADE,
  shape,
  spot,
  swing,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar, faceOf, mark, toward } from "./critter";
import { posed } from "./posed";
import { bead } from "./round";
import { standAt, type Corner3 } from "./solid";

/**
 * Ember Festival (Epic, a season's): a paper festival dragon dances round the
 * fighter on its poles, its long body rolling up and down.
 */
const PAPER = {
  ink: 0x6a2410,
  base: 0xffb03a,
  lit: 0xffe59a,
  belly: 0xfff3d0,
  frill: 0xff7f2e,
};
const POLE = { ink: 0x5a3517, base: 0xe2b070 };
const EYE = { white: 0xffffff, black: 0x3a1a10 };
const R = 52;
/** Its body behind the head: how many balls, and how far apart round the
 *  ring. */
const LINKS = 11,
  STEP = 0.27;

interface Link {
  g: G;
  /** Its middle, its foot on the floor, and how large it is. */
  p: Pt;
  foot: Pt;
  r: number;
  a: number;
  n: number;
}
/** Where each link is: they follow the head's way up and down. */
function links(s: AuraStage, head: number): Link[] {
  return Array.from({ length: LINKS }, (_, i) => {
    const n = i + 1,
      a = head - 0.02 - n * STEP,
      near = (nearness(a) + 1) / 2,
      k = mix(0.57, 0.64, near),
      up = (mix(12.4, 9.2, near) + 2.2 * swing(s, 2600, -n * 0.17)) * k;
    return {
      g: layerAt(s, a),
      p: spot(s, a, R, up),
      foot: spot(s, a, R),
      r: 11.2 * k * (1 - (0.42 * n) / LINKS),
      a,
      n,
    };
  });
}

/** The head: `u` the way it goes, its neck at 0. */
const SKULL: Corner3 = [2, 0, 2],
  SNOUT: Corner3 = [9.4, 0, -1.4],
  HORNS = [-1, 1].map((side) => [
    [-0.6, side * 4, 7.6] as Corner3,
    [-5.4, side * 7, 13] as Corner3,
  ]);
const dragon = posed((g, s, a, k) => {
  const on = standAt(s, a, k, { short: 0.66, wide: 1 }),
    skull = on.at(SKULL),
    snout = on.at(SNOUT),
    /** Its mane: points of paper all round its head. */
    mane = (out: number, color: number) => {
      const N = 11;
      for (let i = 0; i < N; i++) {
        const b = (i / N) * Math.PI * 2 + 0.2,
          c = { x: skull.x + Math.sin(a) * 2 * k, y: skull.y },
          to = (angle: number, r: number): Pt => ({
            x: c.x + Math.cos(angle) * r * k,
            y: c.y + Math.sin(angle) * r * 0.94 * k,
          });
        shape(g, [to(b - 0.36, 7), to(b, out), to(b + 0.36, 7)], color);
      }
    },
    horns = (wide: number, color: number, past: number) => {
      for (const [root, tip] of HORNS)
        bar(
          g,
          on.at(root),
          on.at(tip),
          [wide * k, wide * 0.6 * k],
          color,
          past * k,
        );
    },
    // Its muzzle turns out of sight behind its head as it goes away.
    muzzle = k * Math.min(1, Math.max(0, (Math.cos(a) + 0.75) / 0.4));
  mane(15.4, PAPER.ink);
  horns(2.6, PAPER.ink, 1);
  mane(12.8, PAPER.frill);
  bead(g, skull, 9.6 * k, PAPER.ink, { few: 12, high: 8.8 * k });
  bead(g, skull, 8.4 * k, PAPER.base, { few: 12, high: 7.6 * k });
  bead(g, { x: skull.x - 1.4 * k, y: skull.y - 3 * k }, 5 * k, PAPER.lit, {
    few: 8,
    high: 3 * k,
  });
  horns(1.5, PAPER.belly, 0);
  if (muzzle > 0.05 * k) {
    bead(g, snout, 5.4 * muzzle, PAPER.ink, { few: 9, high: 4.3 * muzzle });
    bead(g, snout, 4.3 * muzzle, PAPER.lit, { few: 9, high: 3.2 * muzzle });
    for (const side of [-1, 1])
      mark(
        g,
        {
          x: snout.x - Math.sin(a) * 1.4 * k + side * 1.5 * k,
          y: snout.y - 1 * k,
        },
        0.7 * k,
        PAPER.ink,
        toward(a, 1, 0) + 0.45,
      );
  }
  const { at, seen } = faceOf(skull, 8.4 * k, a);
  for (const side of [-1, 1]) {
    const eye = at(side * 0.46, -0.16);
    mark(g, eye, 2.7 * k, EYE.white, seen);
    mark(
      g,
      { x: eye.x - Math.sin(a) * 0.7 * k, y: eye.y + 0.3 * k },
      1.5 * k,
      EYE.black,
      seen,
    );
  }
  // Its bushy brows.
  const bold = Math.min(1, Math.max(0, seen * 1.6)) * k;
  if (bold > 0.05)
    for (const side of [-1, 1])
      bar(
        g,
        at(side * 0.14, -0.58),
        at(side * 0.84, -0.62),
        [1.1 * bold, 1.9 * bold],
        PAPER.frill,
      );
});

/** A pole that carries what is at `p`. */
function pole(g: G, foot: Pt, p: Pt) {
  bar(g, foot, p, [1.7, 1.7], POLE.ink);
  bar(g, foot, p, [0.8, 0.8], POLE.base);
}
/** The layer for what stretches from one link to the next. Its length follows
 *  the floor, so it isn't held to one size as what goes by `layerAt` is. */
const half = (s: AuraStage, a: number) => (nearness(a) > 0 ? s.front : s.back);
/** The shade under what is `r` across to each side, light from the left. */
const under = (s: AuraStage, foot: Pt, r: number) =>
  void s.back
    .fillStyle(SHADE, 0.24)
    .fillEllipse(foot.x + 2, foot.y + 1, r * 2.4, r * 2.4 * s.flat, 8);

export function drawSeasonEmber(s: AuraStage) {
  const a = turnAt(s) + 1.2,
    body = links(s, a),
    k = mix(0.78, 0.9, (nearness(a) + 1) / 2),
    neck = layerAt(s, a),
    foot = spot(s, a, R),
    head = spot(
      s,
      a,
      R,
      (mix(12.6, 10.4, (nearness(a) + 1) / 2) + 2.2 * swing(s, 2600)) * k,
    ),
    tail = body[LINKS - 1];
  under(s, foot, 9 * k);
  for (const one of body) under(s, one.foot, one.r);
  for (const { g, foot, p, n } of body) if (n % 3 === 2) pole(g, foot, p);
  pole(neck, foot, head);
  // One long body: all of its ink, then all of its paper.
  const spine = (grow: number, color: number) => {
    let from: { p: Pt; r: number; a: number } = { p: head, r: 7 * k, a };
    for (const to of body) {
      const wide = (r: number) => r * 0.8 + grow;
      // What joins two links lies under both: with the one farther back.
      const back = nearness(from.a) < nearness(to.a) ? from.a : to.a;
      bar(half(s, back), from.p, to.p, [wide(from.r), wide(to.r)], color);
      from = to;
    }
  };
  spine(1.6, PAPER.ink);
  for (const { g, p, r } of body) bead(g, p, r + 1.6, PAPER.ink, { few: 8 });
  // The flame at its tail's end.
  const end = spot(s, tail.a - 0.24, R, tail.foot.y - tail.p.y + 2);
  bar(half(s, tail.a), tail.p, end, [6.4, 1.4], PAPER.ink, 1.4);
  bar(half(s, tail.a), tail.p, end, [4.6, 0.2], PAPER.frill);
  spine(0, PAPER.belly);
  for (const { g, p, r, n } of body)
    bead(g, p, r, n % 2 ? PAPER.base : PAPER.frill, { few: 8 });
  for (const { g, p, r } of body)
    bead(g, { x: p.x - r * 0.14, y: p.y - r * 0.36 }, r * 0.56, PAPER.lit, {
      few: 6,
      high: r * 0.34,
    });
  dragon(neck, s, head, a, k);
}
