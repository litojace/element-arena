import { smoothstep } from "../../animation/fade-curves";
import { easeOut, hash, mix, span } from "../fx-timing";
import { branches, type EmberTone } from "../signature/embers";
import {
  cutStar,
  disc,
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
 * willow of gold. Each branch ends in a cherry blossom.
 *
 * Seconds: the shell climbs from 0, opens at 0.24, hangs whole by 0.95; the
 * blossoms are the last to go, by 1.9.
 */
const LENGTH = 1.9;
const OPENS = 0.24;

const GOLD: EmberTone = { ink: 0x6b3a08, base: 0xffbe45, lit: 0xfff3c0 };
const SAKURA = { ink: 0x8a2f55, base: 0xffb3cb, heart: 0xe8527f };

/** Where it opens, and how far each way its branches are thrown. */
const HEART: Pt = { x: 0, y: -78 };
const WIDE = 80,
  LIFT = 27;

/** One branch, `q` (0 to 1) along: out in an arch, over, and down. */
function branch(i: number, n: number) {
  // Seen from the side, an umbrella's ribs crowd toward its edges.
  const v = -Math.cos((Math.PI * (i + 0.5)) / n),
    // Every third is thrown shorter: an inner tier.
    tier = i % 3 === 1 ? 0.72 : 1,
    far = WIDE * tier * (0.9 + 0.1 * hash(i)),
    lift = LIFT * (0.8 + 0.2 * tier) * Math.sqrt(1 - 0.7 * v * v),
    drop = -HEART.y - 8 - 34 * hash(i * 1.7 + 3);
  return (q: number): Pt => ({
    x: HEART.x + v * far * (1 - (1 - q) ** 2.4),
    y:
      HEART.y -
      lift * Math.sin(Math.min(1, q * 1.7) * Math.PI) * (q < 0.6 ? 1 : 0) +
      drop * q ** 2.3,
  });
}

/** A cherry blossom, five notched petals round a red heart. */
function blossom(g: G, at: Pt, r: number, turn: number, a: number) {
  const petals = (grow: number, tone: number) => {
    g.fillStyle(tone, a);
    for (let i = 0; i < 5; i++) {
      const b = turn + (i * TAU) / 5;
      disc(
        g,
        at.x + Math.cos(b) * r * 0.55,
        at.y + Math.sin(b) * r * 0.55,
        r * 0.46 * grow,
      );
    }
  };
  petals(1.4, SAKURA.ink);
  petals(1, SAKURA.base);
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

function hanabi(g: G, s: Stage, t: number, plain: boolean) {
  const k = span(t, OPENS, 0.95);
  if (k <= 0) return;
  const n = 20,
    grown = easeOut(k) * 0.55 + k * 0.45,
    // The gold burns out from the root while the blossoms still hang.
    root = grown * mix(0.04, 0.8, smoothstep(1, 1.75, t)),
    gold = smoothstep(0, 0.08, k) * (1 - smoothstep(1.25, 1.75, t)),
    pink = smoothstep(0.45, 0.8, k) * (1 - smoothstep(1.5, LENGTH, t)),
    ways = Array.from({ length: n }, (_, i) => branch(i, n));
  if (gold > 0)
    branches(
      g,
      s,
      ways.map((on) =>
        Array.from({ length: 10 }, (_, f) => on(mix(root, grown, f / 9))),
      ),
      GOLD,
      gold,
      plain,
    );
  // Embers still alight along the branches, each winking in its own time.
  if (!plain && gold > 0)
    ways.forEach((on, i) => {
      const p = s.at(on(mix(root, grown, 0.35 + 0.5 * hash(i + 21)))),
        wink = Math.sin(t * 6 + i * 2.4) * 0.5 + 0.5;
      cutStar(
        g,
        p.x,
        p.y,
        (2.6 + 3.2 * wink) * s.u,
        { ink: GOLD.ink, lit: 0xffffff, shade: GOLD.lit },
        gold * smoothstep(0.4, 0.8, k) * (0.4 + 0.6 * wink),
      );
    });
  const drift = 6 * span(t, 0.95, LENGTH) ** 2;
  if (pink > 0)
    ways.forEach((on, i) => {
      if (i % 2) return;
      const p = on(grown),
        sway = 2 * Math.sin(t * 5 + i * 2);
      blossom(
        g,
        s.at({ x: p.x + sway * k, y: p.y + drift }),
        (5.2 + 1.8 * hash(i + 11)) * s.u,
        i + t * 1.2,
        pink,
      );
    });
}

export const WILLOW_RAIN: DrawnVictory = {
  length: LENGTH,
  still: 1,
  reach: { w: 184, h: 124, feet: 0.78 },
  draw(under, x, y, sc, t, _flat, plain = false) {
    const s = stageAt(x, y, sc);
    climb(under, s, t);
    hanabi(under, s, t, plain);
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
