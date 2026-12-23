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
import { bead, corners } from "./round";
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
const WREATH = { r: 55, out: 4.4, h: 7, up: 6, winds: 3 };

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

/** Root `way` between two angles as a cord: its two edges, `to` and `from` of
 *  its half thickness off its middle, seen from the camera. */
function cord(
  s: AuraStage,
  way: number,
  [from, to]: readonly [number, number],
  n: number,
  [low, high]: readonly [number, number],
  more = 0,
): [Pt[], Pt[]] {
  const one: Pt[] = [],
    other: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const a = mix(from, to, i / n),
      p = rootAt(s, a, way),
      q = rootAt(s, a + 0.02, way),
      o = rootAt(s, a - 0.02, way),
      long = Math.hypot(q.x - o.x, q.y - o.y),
      // Across it, up the picture.
      flip = q.x < o.x ? -1 : 1,
      nx = (flip * (q.y - o.y)) / long,
      ny = (flip * (o.x - q.x)) / long,
      at = (k: number): Pt => {
        const off = thick(a) * k + Math.sign(k) * more;
        return { x: p.x + nx * off, y: p.y + ny * off };
      };
    one.push(at(high));
    other.push(at(low));
  }
  return [one, other];
}

/** The twined roots: at every crossing the other one lies on top. */
const roots = still((g, s) => {
  const parts = WREATH.winds * 2,
    long = TAU / parts,
    n = corners(g, 4);
  // The farthest crossings first.
  const crossings = Array.from({ length: parts }, (_, j) => j).sort(
    (i, j) => nearness(i * long) - nearness(j * long),
  );
  for (const j of crossings) {
    const mid = j * long,
      span = [mid - long / 2 - 0.02, mid + long / 2 + 0.02] as const;
    for (const way of j % 2 ? [1, -1] : [-1, 1]) {
      strip(g, ...cord(s, way, span, n, [-1, 1], 1.2), ROOT.ink);
      strip(g, ...cord(s, way, span, n, [-1, 1]), ROOT.base);
      // Behind the fighter a match shows one color: too small to see more.
      if (drawsTriangles(g) && nearness(mid) < -0.2) continue;
      strip(g, ...cord(s, way, span, n, [-1, -0.1]), ROOT.deep);
      strip(
        g,
        ...cord(s, way, [mid - long * 0.3, mid + long * 0.3], 1, [0.35, 0.8]),
        ROOT.lit,
      );
    }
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
    strip(s.back, edge(half), edge(0), LEAF_NOTE.base);
    strip(s.back, edge(0), edge(-half), LEAF_NOTE.lit);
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
