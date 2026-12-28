import { smoothstep } from "../../animation/fade-curves";
import { NOTE_COLOURS } from "../../story/octave/note-colours";
import { lerpColor, mix } from "../fx-timing";
import { leafNote, LEAF_NOTE } from "../leaf-note";
import {
  blend,
  drawsTriangles,
  floorShade,
  glow,
  layerAt,
  line,
  nearness,
  PASSER,
  spot,
  strip,
  swing,
  TAU,
  type AuraStage,
  type G,
  type Pt,
} from "./aura-kit";
import { bar } from "./critter";
import { bead } from "./round";
import { still } from "./still-part";

/**
 * Eighth Note (Mythical, the story's finale): two young roots twine loosely
 * round the fighter, bare floor between them, and a scale grows out of them.
 * Seven buds in the Keepers' colors sing one after another round the wreath;
 * the eighth is a great note with a leaf for a flag, and as it rings, both
 * roots light up green from inside and great leaves open along them, then
 * fold again. The wreath lies still, so the note is always in sight, in front
 * on the right: only the song goes round.
 */
const ROOT = {
  ink: 0x24190e,
  wood: 0xc78a4a,
  moss: 0x6fbf3d,
  lit: 0xd6f78c,
};
/** The same, alight. */
const ALIGHT: Record<number, number> = {
  [ROOT.ink]: 0x175226,
  [ROOT.wood]: 0x3f9e35,
  [ROOT.moss]: 0x86e03c,
  [ROOT.lit]: 0xf2ffb4,
};
/** The two roots wind round this line: how far out and up from it, and how
 *  often on the way round. */
const WREATH = { r: 55, out: 4.4, h: 7, up: 5, winds: 3 };

/** Where root `way` (1 or -1) runs at angle `a`. */
const rootAt = (s: AuraStage, a: number, way: number): Pt => {
  const w = a * WREATH.winds;
  return spot(
    s,
    a,
    WREATH.r + way * WREATH.out * Math.sin(w),
    WREATH.h + way * WREATH.up * Math.cos(w),
  );
};
/** Half its thickness there: slimmer in front, where the feet are. */
const thick = (a: number) => mix(3.4, 2.9, (nearness(a) + 1) / 2);

/** Which way root `way` runs on the screen at angle `a`: one unit long. */
function runs(s: AuraStage, a: number, way: number): Pt {
  const q = rootAt(s, a + 0.02, way),
    o = rootAt(s, a - 0.02, way),
    long = Math.hypot(q.x - o.x, q.y - o.y);
  return { x: (q.x - o.x) / long, y: (q.y - o.y) / long };
}

/** Root `way` between two angles as a cord: its two edges, `k` of its half
 *  thickness and `more` off its middle, all of it `up` the screen. */
function cord(
  s: AuraStage,
  way: number,
  [from, to]: readonly [number, number],
  n: number,
  { k = 1, more = 0, up = 0 },
): [Pt[], Pt[]] {
  const edge = (side: number) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = mix(from, to, i / n),
        p = rootAt(s, a, way),
        t = runs(s, a, way),
        off = side * (thick(a) * k + more);
      return { x: p.x - t.y * off, y: p.y + t.x * off - up };
    });
  return [edge(1), edge(-1)];
}

/** The angles where the two roots cross on the screen: how flat a floor lies
 *  moves them. */
function crossings(s: AuraStage): number[] {
  const STEPS = 720,
    /** How far one root is to the left of the other as it runs. */
    apart = (i: number) => {
      const a = (i / STEPS) * TAU,
        [p, q, t] = [rootAt(s, a, 1), rootAt(s, a, -1), runs(s, a, 1)];
      return (p.x - q.x) * t.y - (p.y - q.y) * t.x;
    };
  return Array.from({ length: STEPS }, (_, i) => i)
    .filter((i) => apart(i) > 0 !== apart(i + 1) > 0)
    .map((i) => ((i + 0.5) / STEPS) * TAU);
}

/** The twined roots, cut between the crossings, where they are apart: at each
 *  the other one lies on top. Moss grows along the upper side of the wood, and
 *  the light falls on it. */
const roots = still((g, s) => {
  const at = crossings(s),
    n = drawsTriangles(g) ? 3 : 14,
    pieces = at.map((mid, j) => ({
      mid,
      over: j % 2 ? 1 : -1,
      from: mix(j ? at[j - 1] : at[at.length - 1] - TAU, mid, 0.5) - 0.02,
      to: mix(mid, at[j + 1] ?? at[0] + TAU, 0.5) + 0.02,
    }));
  // The farthest first.
  pieces.sort((p, q) => nearness(p.mid) - nearness(q.mid));
  for (const { mid, over, from, to } of pieces)
    for (const way of [-over, over]) {
      const draw = (color: number, how: Parameters<typeof cord>[4]) =>
        strip(g, ...cord(s, way, [from, to], n, how), color);
      draw(ROOT.ink, { more: 1.2 });
      // Behind the fighter a match shows two colors: too small to see more.
      const far = drawsTriangles(g) && nearness(mid) < 0.1;
      if (!far) draw(ROOT.wood, {});
      draw(ROOT.moss, far ? {} : { k: 0.64, up: 1.1 });
      if (nearness(mid) > 0) draw(ROOT.lit, { k: 0.2, up: 2 });
    }
});

/** The scale: where each of the seven buds stands, from the front round by
 *  the back, and the note at the end of it. None is behind the body, nor
 *  sticks out from behind a snout (shop-auras.test). */
const BUDS_AT = [1.95, 2.62, 3.2, 3.82, 5.62, 6.1, 6.58];
const NOTE_AT = 0.86;
const NOTES = 8;
/** One of them sings every `BEAT_MS`, and the whole scale rests a while. */
const BEAT_MS = 620;
const BAR_MS = BEAT_MS * (NOTES + 3);
/** The clock starts as the eighth rings and the first leaves are open: that is
 *  the picture Reduce motion and a card keep. */
const START_MS = (NOTES - 1) * BEAT_MS + 900;

/** How long ago the `i`th of the scale began to sing. */
const since = (s: AuraStage, i: number) =>
  (((s.t + START_MS - i * BEAT_MS) % BAR_MS) + BAR_MS) % BAR_MS;
/** How strongly it sings: up fast, away slowly. */
function sings(s: AuraStage, i: number) {
  const ms = since(s, i),
    away = i === NOTES - 1 ? 2.8 : 1.5;
  if (ms < 420) return Math.sin((ms / 420) * (Math.PI / 2));
  return 1 - smoothstep(420, 420 + BEAT_MS * away, ms);
}

/** How tall the `i`th bud's stem is. */
const stemOf = (i: number) => 4.5 + i * 1.5;
const BUDS = NOTE_COLOURS.map((base) => ({
  base,
  ink: lerpColor(base, 0x1a1020, 0.72),
  deep: lerpColor(base, 0x2a1430, 0.34),
  lit: lerpColor(base, 0xffffff, 0.62),
}));

/** A bud on its stem, two leaves at its foot. It swells as it sings. */
function bud(g: G, s: AuraStage, p: Pt, i: number, k: number, sung: number) {
  const tone = BUDS[i],
    r = 8 * k * (1 + 0.2 * sung),
    lean = 0.9 * swing(s, 2600, i / 7) * k,
    head = { x: p.x + lean, y: p.y - (stemOf(i) + 5 + 2.2 * sung) * k },
    leaf = (side: number, color: number) =>
      bar(
        g,
        p,
        { x: p.x + side * 7 * k, y: p.y - 4.6 * k },
        [2.6 * k, 0.8 * k],
        color,
      );
  if (s.lavish && sung > 0.02) glow(g, head, r * 1.9, tone.base, 0.6 * sung);
  bar(g, p, head, [2.5 * k, 2.3 * k], LEAF_NOTE.ink);
  bead(g, head, r + 1.3 * k, tone.ink, { few: 8 });
  for (const side of [-1, 1])
    leaf(side, side < 0 ? LEAF_NOTE.base : LEAF_NOTE.deep);
  bar(g, p, { x: head.x, y: head.y + r }, [1.3 * k, 1.1 * k], LEAF_NOTE.deep);
  bead(g, head, r, tone.deep, { few: 10 });
  bead(
    g,
    { x: head.x - r * 0.14, y: head.y - r * 0.16 },
    r * 0.8,
    lerpColor(tone.base, tone.lit, 0.55 * sung),
    { few: 7 },
  );
  bead(g, { x: head.x - r * 0.34, y: head.y - r * 0.4 }, r * 0.3, tone.lit, {
    few: 5,
  });
}

/** The leaves that open as the eighth's ringing passes: how far from the note
 *  along the wreath, either way, which root each grows on, and when. */
const LEAVES = [
  { a: NOTE_AT + 0.62, way: 1, lean: -0.3, at: 100 },
  { a: NOTE_AT - 0.72, way: -1, lean: 0.4, at: 500 },
  { a: NOTE_AT + 1.52, way: -1, lean: -0.55, at: 1000 },
  { a: NOTE_AT + 2.42, way: 1, lean: -0.15, at: 1500 },
];
const LEAF_LIT = lerpColor(LEAF_NOTE.base, LEAF_NOTE.lit, 0.75);
const OPENS_MS = 1150,
  OPEN_MS = 2450;
/** Half a leaf's width along it: round at its foot, to a point. */
const leafHalf = (q: number) => Math.sin(Math.PI * q ** 0.8);
function leaves(s: AuraStage) {
  const ms = since(s, NOTES - 1),
    steps = drawsTriangles(s.back) ? 4 : 14;
  for (const { a, way, lean, at } of LEAVES) {
    const own = ms - at;
    if (own <= 0 || own >= OPEN_MS) continue;
    // Its size to a side: how much of it shows then changes evenly.
    const open = Math.sqrt(
        smoothstep(0, OPENS_MS, own) *
          (1 - smoothstep(OPEN_MS - OPENS_MS, OPEN_MS, own)),
      ),
      foot = rootAt(s, a, way),
      long = 27 * open,
      up = Math.sqrt(1 - lean * lean),
      edge = (off: number): Pt[] =>
        Array.from({ length: steps + 1 }, (_, i) => {
          const q = i / steps,
            w = leafHalf(q) * off,
            // It bows down to its tip.
            bow = 0.24 * q * q;
          return {
            x: foot.x + (lean * (q + bow) + (up * w) / 27) * long,
            y: foot.y + ((lean * w) / 27 - up * (q - bow * 0.6)) * long,
          };
        }),
      wide = 7;
    strip(s.back, edge(wide + 1.5), edge(-wide - 1.5), LEAF_NOTE.ink);
    strip(s.back, edge(wide), edge(0), LEAF_NOTE.base);
    strip(s.back, edge(0), edge(-wide), LEAF_LIT);
  }
}

/** The foot of one of the scale: on the wreath's middle line. */
const footOf = (s: AuraStage, a: number) => spot(s, a, WREATH.r, WREATH.h);

/** The light the moss throws on the floor round the wreath. */
const mossLight = (s: AuraStage, color: number) => {
  const at = (r: number) => line((a) => spot(s, a, r), 0, TAU, 12);
  blend(s.back, [
    [at(WREATH.r + 2), [color, 0.55]],
    [at(WREATH.r + 14), [color, 0]],
  ]);
};

/** How strongly the roots are alight: as the eighth rings, then slowly out. */
const alight = (s: AuraStage) => {
  const ms = since(s, NOTES - 1);
  return smoothstep(0, 320, ms) * (1 - smoothstep(700, 1900, ms));
};

export function drawEighthNote(s: AuraStage) {
  const light = alight(s);
  floorShade(s, WREATH.r + 3, 0.4);
  const lit = (color: number) =>
    lerpColor(color, ALIGHT[color] ?? color, light);
  if (s.lavish) mossLight(s, lit(ROOT.moss));
  roots(s.back, s, lit);
  if (s.lavish) leaves(s);
  BUDS_AT.map((a, i) => ({ a, i }))
    .sort((p, q) => nearness(p.a) - nearness(q.a))
    .forEach(({ a, i }) =>
      bud(layerAt(s, a), s, footOf(s, a), i, PASSER, sings(s, i)),
    );
  const g = layerAt(s, NOTE_AT),
    p = footOf(s, NOTE_AT),
    sung = sings(s, NOTES - 1),
    r = 12.4 * PASSER * (1 + 0.05 * sung),
    head = { x: p.x, y: p.y - 7 * PASSER - 1.6 * sung };
  if (s.lavish && sung > 0.02)
    glow(
      g,
      { x: head.x + r, y: head.y - r * 1.4 },
      r * 2.4,
      LEAF_NOTE.lit,
      0.34 * sung,
    );
  leafNote(g, head.x, head.y, r, 1, {
    sway: 0.05 * swing(s, 2400),
    shine: light,
    fine: drawsTriangles(g) ? 1 : 2,
  });
}
