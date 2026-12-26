import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, pop, span } from "../fx-timing";
import { branches, type EmberTone } from "../signature/embers";
import {
  cutStar,
  disc,
  limb,
  stageAt,
  TAU,
  type G,
  type Pt,
  type Stage,
} from "../signature/shapes";
import type { DrawnVictory } from "../signature/victory";

/**
 * Wa no Kokoro's victory: a hanabi that opens behind the winner's head, under
 * the name and the health bar, and hangs round them to the floor, a weeping
 * willow of gold. Then it flowers: from the crown out, blossoms open all down
 * its branches, the gold cools to twigs, and the firework has become a weeping
 * cherry, whose petals a breeze takes off to one side.
 *
 * Seconds: the shell climbs from 0, opens at 0.24, hangs whole by 0.9; it
 * flowers 0.95 to 1.5, the petals fly from 1.45, and all of it is gone by 2.6.
 */
const LENGTH = 2.6;
const OPENS = 0.24;
/** When the flowering starts at the crown, and when it is at the tips. */
const FLOWERS = [0.95, 1.5] as const;
/** When the tree begins to fade. */
const GOES = 2.05;

const GOLD: EmberTone = { ink: 0x6b3a08, base: 0xffbe45, lit: 0xfff3c0 };
/** The gold gone out: a cherry's young twigs. */
const TWIG: EmberTone = { ink: 0x4d2436, base: 0xa35a6e, lit: 0xe8a7b4 };
const SAKURA = { ink: 0x8a2f55, base: 0xffb3cb, heart: 0xe8527f };

/** Where it opens, and how far each way its branches are thrown. */
const HEART: Pt = { x: 0, y: -78 };
const WIDE = 128,
  LIFT = 33;

/** One branch, `q` (0 to 1) along: out in an arch, over, and down. */
function branch(i: number, n: number) {
  // Seen from the side, an umbrella's ribs crowd toward its edges.
  const v = -Math.cos((Math.PI * (i + 0.5)) / n),
    // Every third is thrown shorter: an inner tier.
    tier = i % 3 === 1 ? 0.72 : 1,
    far = WIDE * tier * (0.9 + 0.1 * hash(i)),
    // Highest in the middle: the crown is a dome, not a flat top.
    lift = LIFT * (0.8 + 0.2 * tier) * (1 - 0.74 * Math.abs(v) ** 1.4),
    drop = -HEART.y - 5 - 24 * hash(i * 1.7 + 3);
  return (q: number): Pt => ({
    x: HEART.x + v * far * (1 - (1 - q) ** 2.4),
    y:
      HEART.y -
      lift * Math.sin(Math.min(1, q * 1.7) * Math.PI) * (q < 0.6 ? 1 : 0) +
      drop * q ** 2.3,
  });
}

/** A cherry blossom: five petals round a red heart, in one outline. */
const PETALS: Pt[] = Array.from({ length: 30 }, (_, i) => {
  const b = (i * TAU) / 30,
    // Round at each petal's middle, drawn in between two.
    r = 0.62 + 0.42 * Math.abs(Math.cos(2.5 * b)) ** 0.6;
  return { x: Math.cos(b) * r, y: Math.sin(b) * r };
});
function blossom(g: G, at: Pt, r: number, turn: number, a: number) {
  const cos = Math.cos(turn),
    sin = Math.sin(turn);
  for (const [grow, tone] of [
    [r * 1.24, SAKURA.ink],
    [r, SAKURA.base],
  ])
    g.fillStyle(tone, a).fillPoints(
      PETALS.map((p) => ({
        x: at.x + (p.x * cos - p.y * sin) * grow,
        y: at.y + (p.x * sin + p.y * cos) * grow,
      })),
      true,
    );
  g.fillStyle(SAKURA.heart, a);
  disc(g, at.x, at.y, r * 0.26);
}

/** The shell on its way up behind the winner. */
function climb(g: G, s: Stage, t: number) {
  const k = span(t, 0, OPENS);
  if (k <= 0 || k >= 1) return;
  const y = (q: number) => mix(-20, HEART.y, easeOut(Math.max(0, q)));
  branches(
    g,
    s,
    [[1, 0.5, 0].map((q) => ({ x: 0, y: y(k - 0.3 * q) }))],
    GOLD,
    smoothstep(0, 0.2, k),
    true,
  );
}

const BRANCHES = 17;
const WAYS = Array.from({ length: BRANCHES }, (_, i) => branch(i, BRANCHES));

/** The willow: its branches of gold, burning down to twigs as it flowers. */
function willow(g: G, s: Stage, t: number, plain: boolean) {
  const k = span(t, OPENS, 0.9);
  if (k <= 0) return;
  const grown = easeOut(k) * 0.55 + k * 0.45,
    there = smoothstep(0, 0.08, k) * (1 - smoothstep(GOES, LENGTH - 0.1, t)),
    cooled = smoothstep(FLOWERS[0], FLOWERS[1] + 0.1, t),
    paths = WAYS.map((on) =>
      Array.from({ length: 10 }, (_, f) => on(mix(0.04, grown, f / 9))),
    );
  branches(
    g,
    s,
    paths,
    {
      ink: mixColour(GOLD.ink, TWIG.ink, cooled),
      base: mixColour(GOLD.base, TWIG.base, cooled),
      lit: mixColour(GOLD.lit, TWIG.lit, cooled),
    },
    there,
    plain,
    mix(1.7, 1.4, cooled),
  );
  if (plain || cooled >= 1) return;
  // Embers still alight along the branches, each winking in its own time.
  WAYS.forEach((on, i) => {
    const p = s.at(on(grown * (0.35 + 0.5 * hash(i + 21)))),
      wink = Math.sin(t * 6 + i * 2.4) * 0.5 + 0.5;
    cutStar(
      g,
      p.x,
      p.y,
      (2.6 + 3.2 * wink) * s.u,
      { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
      there * (1 - cooled) * smoothstep(0.4, 0.8, k) * (0.4 + 0.6 * wink),
    );
  });
}

/** Where on a branch its flowers sit, crown to tip, and how big. */
const SPRAY = [
  { q: 0.3, r: 4.4 },
  { q: 0.52, r: 5.2 },
  { q: 0.7, r: 5.8 },
  { q: 0.86, r: 6.4 },
  { q: 1, r: 7.4 },
];
/** The willow in flower: blossoms open down each branch, crown first. */
function flowering(g: G, s: Stage, t: number, plain: boolean) {
  if (t < FLOWERS[0]) return;
  WAYS.forEach((on, i) => {
    SPRAY.forEach(({ q, r }, j) => {
      const tip = j === SPRAY.length - 1;
      // Every tip has one; higher up they take turns, so none hides another.
      if (!tip && (i + j) % (plain ? 3 : 2)) return;
      const opens = mix(...FLOWERS, q) - 0.1 + 0.08 * hash(i * 3 + j),
        open = pop(span(t, opens, opens + 0.22)),
        goes = GOES + 0.3 * hash(i + j * 5),
        a =
          span(t, opens, opens + 0.08) * (1 - smoothstep(goes, goes + 0.24, t));
      if (a <= 0) return;
      const p = on(q),
        sway = (1 + 1.6 * q) * Math.sin(t * 4 + i * 0.5 + q);
      blossom(
        g,
        s.at({ x: p.x + sway, y: p.y }),
        r * (0.88 + 0.24 * hash(i + 11)) * open * s.u,
        i + j + 0.15 * Math.sin(t * 3 + i),
        a,
      );
    });
  });
}

/** Petals the breeze takes: off the branches, away to the right and down. */
function petals(g: G, s: Stage, t: number, plain: boolean) {
  for (let i = 0; i < (plain ? 9 : 20); i++) {
    const off = 1.4 + 0.5 * hash(i + 61),
      k = span(t, off, off + 0.75);
    if (k <= 0 || k >= 1) continue;
    const from = WAYS[(i * 7) % BRANCHES](0.45 + 0.5 * hash(i + 71)),
      at = {
        x: Math.min(130, from.x + 46 * k + 10 * Math.sin(k * 5 + i)),
        y: Math.min(2, from.y + 26 * k * k + 5 * Math.sin(k * 7 + i * 2)),
      },
      turn = i + k * 6,
      // It tumbles: seen broad, then nearly on edge.
      broad = 1.1 + 1.5 * Math.abs(Math.cos(k * 8 + i)),
      a = Math.min(1, k * 6, (1 - k) * 4),
      petal = (grow: number) =>
        limb(
          [-1, 0, 1].map((u) =>
            s.at({
              x: at.x + Math.cos(turn) * u * 4.2 * grow,
              y: at.y + Math.sin(turn) * u * 4.2 * grow,
            }),
          ),
          (q) => broad * grow * Math.sin(Math.PI * q) ** 0.7 * s.u,
          6,
        );
    g.fillStyle(SAKURA.ink, 0.8 * a).fillPoints(petal(1.45), true);
    g.fillStyle(SAKURA.base, a).fillPoints(petal(1), true);
  }
}

export const WILLOW_RAIN: DrawnVictory = {
  length: LENGTH,
  still: 1.62,
  reach: { w: 288, h: 140, feet: 0.78 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc);
    climb(under, s, t);
    willow(under, s, t, plain);
    flowering(under, s, t, plain);
    petals(under, s, t, plain);
    const open = Math.sin(Math.PI * span(t, OPENS - 0.04, OPENS + 0.26)),
      heart = s.at(HEART);
    cutStar(
      under,
      heart.x,
      heart.y,
      26 * open * s.u,
      { ink: GOLD.base, lit: 0xffffff, shade: GOLD.lit },
      open,
      0.4,
    );
  },
};
