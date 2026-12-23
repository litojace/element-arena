import { NOTE_COLOURS } from "../../story/octave/note-colours";
import { lerpColor, mix } from "../fx-timing";
import { leafNote, LEAF_NOTE } from "../leaf-note";
import {
  cutAt,
  floorShade,
  flatRing,
  glow,
  layerAt,
  line,
  nearness,
  PASSER,
  passing,
  spot,
  spread,
  strip,
  swing,
  TAU,
  turnAt,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead, corners } from "./round";
import { still } from "./still-part";
import { turning, type Sheet } from "./turning-part";

/**
 * Eighth Note (Mythical, the story's finale): a wreath of root lies round the
 * fighter and a scale grows out of it. Seven buds in the Keepers' colors,
 * each on a taller stem than the last, sing one after another; the eighth is
 * a note with a leaf for a flag, and its green runs out along the root.
 */
const ROOT = {
  ink: 0x2c1a10,
  deep: 0x6b4326,
  base: 0x94623a,
  lit: 0xc99560,
  moss: 0x6fae4e,
};
const RING = { in: 45, out: 59, h: 6 };
const MIDDLE = (RING.in + RING.out) / 2;
/** The scale: seven buds and the note, evenly round the root. */
const NOTES = 8;
/** One of them sings every `BEAT_MS`, and the whole scale rests a while. */
const BEAT_MS = 620;
const BAR_MS = BEAT_MS * (NOTES + 3);

/** The root's round sides: what shows below its top. */
const sides = still((g, s) => {
  const { h } = RING,
    edge = (r: number, up: number, from: number, to: number) =>
      line((a) => spot(s, a, r, up), from, to, corners(g, 14)),
    front = (r: number, up: number) => edge(r, up, -0.05, Math.PI + 0.05),
    back = (r: number, up: number) => edge(r, up, Math.PI, TAU);
  strip(g, front(RING.out + 1.4, h), front(RING.out - 2, -1.4), ROOT.ink);
  strip(g, front(RING.out, h), front(RING.out - 3, 0), ROOT.deep);
  strip(g, back(RING.in - 1.4, h), back(RING.in + 2, -1), ROOT.ink);
  strip(g, back(RING.in, h), back(RING.in + 2, 0.4), ROOT.deep);
});

/** Its top: two strands wound round each other. */
function top(finer: number): Sheet[] {
  const { h } = RING,
    /** How often the strands cross on the way round. */
    winds = 9,
    round = (r: (a: number) => number, from = 0, to = TAU, n = 26 * finer) =>
      line((a) => cutAt(a, r(a)), from, to, n),
    lump = (a: number) => 1.1 * Math.cos(winds * a),
    outer = (a: number) => RING.out + lump(a),
    inner = (a: number) => RING.in - lump(a),
    /** A groove across the root, from one crossing over to the next. */
    groove = (i: number, wide: number, shift: number) => {
      const from = (i / winds) * TAU + shift,
        long = (TAU / winds) * 1.15,
        r = (a: number) =>
          mix(RING.out - 0.6, RING.in + 0.6, (a - from) / long),
        w = (a: number) => wide * Math.sin(((a - from) / long) * Math.PI);
      return [
        round((a) => r(a) + w(a), from, from + long, 3 * finer),
        round((a) => r(a) - w(a), from, from + long, 3 * finer),
      ] as const;
    },
    all = (wide: number, shift: number, only = (_: number) => true) =>
      Array.from({ length: winds }, (_, i) => i)
        .filter(only)
        .map((i) => groove(i, wide, shift));
  return [
    {
      h,
      color: ROOT.ink,
      bands: [
        [round((a) => outer(a) + 1.3), round((a) => outer(a) - 0.4)],
        [round((a) => inner(a) + 0.4), round((a) => inner(a) - 1.3)],
      ],
    },
    { h, color: ROOT.base, bands: [[round(outer), round(inner)]] },
    { h, color: ROOT.lit, bands: all(1.7, 0.09) },
    { h, color: ROOT.ink, bands: all(0.95, 0) },
    // Moss has settled in some of the grooves.
    { h, color: ROOT.moss, bands: all(1.9, 0.2, (i) => i % 4 === 1) },
  ];
}
const strands = turning(top(1), top(2));

/** How strongly the `i`th of the scale sings: up fast, away slowly. */
function sings(s: AuraStage, i: number) {
  const since = (((s.t - i * BEAT_MS) % BAR_MS) + BAR_MS) % BAR_MS,
    away = i === NOTES - 1 ? 2.6 : 1.5;
  if (since < 420) return Math.sin((since / 420) * (Math.PI / 2));
  return Math.max(0, 1 - (since - 420) / (BEAT_MS * away)) ** 1.6;
}

/** How tall the `i`th bud's stem is. */
const stemOf = (i: number) => 3.6 + i * 1.6;
const BUDS = NOTE_COLOURS.map((base) => ({
  base,
  ink: lerpColor(base, 0x1a1020, 0.72),
  deep: lerpColor(base, 0x2a1430, 0.34),
  lit: lerpColor(base, 0xffffff, 0.62),
}));

/** A bud on its stem, two leaves at its foot. It swells as it sings. */
function bud(g: G, s: AuraStage, p: Pt, i: number, k: number, sung: number) {
  const tone = BUDS[i],
    r = 5.4 * k * (1 + 0.24 * sung),
    lean = 0.9 * swing(s, 2600, i / 7) * k,
    head = { x: p.x + lean, y: p.y - (stemOf(i) + 4 + 2.2 * sung) * k },
    leaf = (side: number, grow: number, color: number) =>
      bar(
        g,
        p,
        { x: p.x + side * 6 * k, y: p.y - 4.2 * k },
        [(1.9 + grow) * k, (0.5 + grow) * k],
        color,
        grow * k,
      );
  if (s.lavish && sung > 0.02) glow(g, head, r * 2.5, tone.base, 0.6 * sung);
  for (const side of [-1, 1]) leaf(side, 1.1, LEAF_NOTE.ink);
  bar(g, p, head, [2.3 * k, 2.1 * k], LEAF_NOTE.ink);
  bead(g, head, r + 1.2 * k, tone.ink, { few: 10 });
  for (const side of [-1, 1])
    leaf(side, 0, side < 0 ? LEAF_NOTE.base : LEAF_NOTE.deep);
  bar(g, p, { x: head.x, y: head.y + r }, [1.2 * k, k], LEAF_NOTE.deep);
  bead(g, head, r, tone.deep, { few: 10 });
  bead(
    g,
    { x: head.x - r * 0.14, y: head.y - r * 0.16 },
    r * 0.8,
    lerpColor(tone.base, tone.lit, 0.55 * sung),
    { few: 8 },
  );
  bead(g, { x: head.x - r * 0.34, y: head.y - r * 0.4 }, r * 0.3, tone.lit);
}

/** The eighth's green, running both ways round the root from where it grows. */
function greenRuns(s: AuraStage, from: number) {
  const since = (((s.t - (NOTES - 1) * BEAT_MS) % BAR_MS) + BAR_MS) % BAR_MS,
    way = since / 1500;
  if (way >= 1) return;
  const bits = 7,
    long = Math.PI / bits;
  for (let i = 0; i < bits; i++) {
    const lit =
      passing((i + 0.5) / bits / 2 - way * 0.79 + 0.17, 0.17) *
      (1 - way) ** 0.5;
    if (lit < 0.02) continue;
    for (const side of [-1, 1])
      flatRing(
        s.back,
        s,
        [MIDDLE - 3.4, MIDDLE + 3.4],
        RING.h,
        lerpColor(LEAF_NOTE.base, LEAF_NOTE.lit, 0.4),
        {
          from: from + side * i * long,
          to: from + side * (i + 1) * long,
          n: 2,
          alpha: 0.7 * lit,
        },
      );
  }
}

export function drawEighthNote(s: AuraStage) {
  const turn = turnAt(s),
    placed = spread(NOTES, turn),
    note = placed.find(({ i }) => i === NOTES - 1)!;
  floorShade(s, RING.out - 1, 0.45);
  sides(s.back, s);
  strands(s.back, s, turn);
  if (s.lavish) greenRuns(s, note.a);
  for (const { i, a } of placed) {
    const g = layerAt(s, a),
      p = spot(s, a, MIDDLE, RING.h),
      k = PASSER * mix(0.94, 1.02, (nearness(a) + 1) / 2),
      sung = sings(s, i);
    if (i < NOTES - 1) {
      bud(g, s, p, i, k * 1.04, sung);
      continue;
    }
    const r = 7 * k * (1 + 0.06 * sung),
      // Its middle over the root, not its head's.
      head = { x: p.x - r * 0.8, y: p.y - 5 * k - 1.2 * sung };
    if (s.lavish && sung > 0.02)
      glow(
        g,
        { x: head.x + r, y: head.y - r * 1.4 },
        r * 3,
        LEAF_NOTE.lit,
        0.36 * sung,
      );
    leafNote(g, head.x, head.y, r, 1, { sway: 0.05 * swing(s, 2400) });
  }
}
