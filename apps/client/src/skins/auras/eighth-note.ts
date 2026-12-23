import { smoothstep } from "../../animation/fade-curves";
import { NOTE_COLOURS } from "../../story/octave/note-colours";
import { clamp01, lerpColor, mix } from "../fx-timing";
import { leafNote, LEAF_NOTE } from "../leaf-note";
import {
  drawsTriangles,
  floorShade,
  glow,
  layerAt,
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
 * the eighth is a great note with a leaf for a flag, and as it rings, leaves
 * open along the root both ways and fold again. The wreath lies still, so
 * the note is always in sight, in front on the right: only the song goes
 * round.
 */
const ROOT = {
  ink: 0x2c1a10,
  deep: 0xa8703c,
  base: 0xdba262,
  lit: 0xffdfa6,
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
 *  the other one lies on top. Light falls from above, so each cord is its
 *  shade, and its color and its shine a little higher up. */
const roots = still((g, s) => {
  const at = crossings(s),
    n = drawsTriangles(g) ? 4 : 14,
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
      const far = drawsTriangles(g) && nearness(mid) < -0.2;
      if (!far) draw(ROOT.deep, {});
      draw(ROOT.base, far ? {} : { k: 0.72, up: 0.8 });
      if (!far) draw(ROOT.lit, { k: 0.2, up: 1.6 });
    }
});

/** The scale: where each of the seven buds stands, from the front round by
 *  the back, and the note at the end of it. None is behind the body. */
const BUDS_AT = [1.95, 2.62, 3.2, 3.82, 5.42, 5.98, 6.52];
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
  return clamp01(1 - (ms - 420) / (BEAT_MS * away)) ** 1.6;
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
    leaf = (side: number, grow: number, color: number) =>
      bar(
        g,
        p,
        { x: p.x + side * 7 * k, y: p.y - 4.6 * k },
        [(2.1 + grow) * k, (0.5 + grow) * k],
        color,
        grow * k,
      );
  if (s.lavish && sung > 0.02) glow(g, head, r * 1.9, tone.base, 0.6 * sung);
  for (const side of [-1, 1]) leaf(side, 1.1, LEAF_NOTE.ink);
  bar(g, p, head, [2.5 * k, 2.3 * k], LEAF_NOTE.ink);
  bead(g, head, r + 1.3 * k, tone.ink, { few: 8 });
  for (const side of [-1, 1])
    leaf(side, 0, side < 0 ? LEAF_NOTE.base : LEAF_NOTE.deep);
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

/** From one leaf to the next: along the wreath, and in time. */
const LEAF_GAP = 0.68,
  LEAF_MS = 480;
/** The leaves that open as the eighth's ringing passes: how far from the note
 *  along the wreath, either way, and which root each grows on. */
const LEAVES = [1, -1].flatMap((side) =>
  Array.from({ length: 4 }, (_, i) => ({
    side,
    i,
    a: NOTE_AT + side * (0.42 + i * LEAF_GAP),
    way: i % 2 ? 1 : -1,
  })),
);
const LEAF_LIT = lerpColor(LEAF_NOTE.base, LEAF_NOTE.lit, 0.4);
const OPENS_MS = 640,
  OPEN_MS = 1300;
function leaves(s: AuraStage) {
  const ms = since(s, NOTES - 1);
  // A green light runs along the root ahead of them.
  const far = ms / LEAF_MS,
    bright = smoothstep(0, 1.6, far) * (1 - smoothstep(3.2, 4.4, far));
  if (bright > 0.02)
    for (const side of [1, -1])
      glow(
        s.back,
        spot(s, NOTE_AT + side * far * LEAF_GAP, WREATH.r, WREATH.h),
        15,
        LEAF_NOTE.lit,
        0.35 * bright,
      );
  for (const { side, i, a, way } of LEAVES) {
    const own = ms - 120 - i * LEAF_MS - (side < 0 ? LEAF_MS / 2 : 0);
    if (own <= 0 || own >= OPEN_MS) continue;
    // Its size to a side: how much of it shows then changes evenly.
    const open = Math.sqrt(
        smoothstep(0, OPENS_MS, own) *
          (1 - smoothstep(OPEN_MS - OPENS_MS, OPEN_MS, own)),
      ),
      foot = rootAt(s, a, way),
      long = 18 * open,
      // Up and away from the note.
      out = Math.cos(a) * 0.45 - side * Math.sin(a) * 0.65,
      tip = { x: foot.x + out * long, y: foot.y - long * 0.86 },
      half = 4.4 * open,
      edge = (off: number): Pt[] =>
        [0, 0.36, 0.72, 1].map((q) => {
          const w = Math.sin(Math.PI * Math.min(1, q * 0.96 + 0.04)) * off;
          return {
            x: mix(foot.x, tip.x, q) + 0.86 * w,
            y: mix(foot.y, tip.y, q) + out * w,
          };
        }),
      ink = 1.3 * open;
    strip(s.back, edge(half + ink), edge(-half - ink), LEAF_NOTE.ink);
    strip(s.back, edge(half), edge(0), LEAF_NOTE.deep);
    strip(s.back, edge(0), edge(-half), LEAF_LIT);
  }
}

/** The foot of one of the scale: on the wreath's middle line. */
const footOf = (s: AuraStage, a: number) => spot(s, a, WREATH.r, WREATH.h);

export function drawEighthNote(s: AuraStage) {
  floorShade(s, WREATH.r + 3, 0.4);
  roots(s.back, s);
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
      r * 2.6,
      LEAF_NOTE.lit,
      0.34 * sung,
    );
  leafNote(g, head.x, head.y, r, 1, { sway: 0.05 * swing(s, 2400) });
}
