/**
 * What chapter 7's phase, "One Beat", paints over the Ring (docs/story/
 * chapter-7.md on claude/story-design, section 8), every frame from the
 * snapshot alone (`raid.story.beat`, packages/shared/src/story/one-beat.ts),
 * through the effects engine:
 *
 * - the ribbon from Fizz (gold) to Crackle (blue): taut, brightening to the
 *   beat, sweeping between beats, slack at the end;
 * - a ring that closes on Fizz as the ribbon brightens, and meets it on the
 *   beat; and Coilemur gathering its strike on Crackle;
 * - the band the ribbon is about to sweep;
 * - three pips over Fizz, one lit for each strike in sync (the design has
 *   them over the ribbon, which on a phone lay under the touch controls
 *   whenever Crackle was to the right; Fizz is always beside the player);
 * - the snap when a go is lost, and both twins' ring when it is won.
 *
 * Everything ramps in and out (CLAUDE.md, "Effects fade in and out"). Reduce
 * motion: the ring round Fizz stays still and only thickens on the beat, no
 * shake, and the rings at the end are still ones that fade.
 */
import type { Snapshot } from "@arena/shared";
import type { StormPoint } from "../../../../../packages/shared/src/raid";
import {
  ONE_BEAT,
  ribbonGlow,
  ribbonPoints,
  ribbonSag,
  type OneBeatState,
  type RibbonSwing,
} from "../../../../../packages/shared/src/story/one-beat";
import type { Fx } from "../../fx-engine";

/** The drawing's numbers (world px, s). */
export const RIBBON_ART = {
  /** The twins' chests, above where they stand: the ribbon's ends, every ring's middle. */
  lift: 64,
  /** How low it hangs once it is slack. */
  slack: 90,
  /** The ring round Fizz: where it starts, and its body's edge, where it lands. */
  closes: { from: 230, to: 92 },
  /** Clear above Fizz's bow. */
  pips: { lift: 205, r: 17, apart: 48, pops: 0.25 },
  /** The snapped halves spring back over this long. */
  snap: 0.7,
  /** Both twins' ring at the end: how far out, and how long. */
  ring: { reach: 330, lasts: 1.6 },
};
/** The ribbon's own colors, in the fight and in the comics. */
export const RIBBON_COLORS = {
  fizz: 0xffd45e,
  crackle: 0x6fd2ff,
  ink: 0x0c1b32,
};
const { fizz: FIZZ, crackle: CRACKLE, ink: INK } = RIBBON_COLORS;
/** A pip's lamp: its steel rim, its glass dark, and that glass lit from below. */
const LAMP = {
  rimLit: 0xc9d6ea,
  rimShade: 0x5b6b88,
  glass: 0x35486a,
  glassFoot: 0x23314e,
  litFoot: 0xe09a2c,
  core: 0xfffbe0,
};
const CREAM = 0xfff3d6;
/** The Link Beam's own warning (raid-storm-twins-art.ts). */
const WARNING = 0xff7799;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const lifted = (p: StormPoint) => ({ x: p.x, y: p.y - RIBBON_ART.lift });

export function drawOneBeat(
  fx: Fx,
  state: Snapshot,
  _clock: number,
  low: boolean,
  reduced: boolean,
) {
  const beat = state.raid?.story?.beat;
  if (!beat) return;
  const twin = (id: string) => state.players.find((p) => p.id === id);
  const fizz = twin(beat.fizz),
    crackle = twin(beat.crackle);
  if (!fizz || !crackle) return;
  const now = state.time;
  if (beat.swing && beat.rangAt === undefined)
    sweepBand(fx, fizz, crackle, beat.swing, now);
  const glow = ribbonGlow(beat, now);
  const points = ribbonAt(beat, fizz, crackle, now);
  if (beat.snappedAt !== undefined)
    snapped(fx, points, clamp((now - beat.snappedAt) / RIBBON_ART.snap));
  else {
    ribbon(fx, points, glow);
    // The beat to come: it belongs to whoever strikes, so not once it is spent.
    if (beat.rangAt === undefined && glow > 0) {
      closingRing(fx, fizz, beat, now, glow, reduced);
      const coilemur = state.players.find(
        (p) => p.character === "coilemur" && p.id.startsWith("story-ally"),
      );
      if (coilemur && now < beat.at)
        fx.glow(coilemur.x, coilemur.y - 26, 26 + 34 * glow, CRACKLE, glow);
    }
  }
  if (beat.rangAt !== undefined)
    ring(fx, fizz, crackle, now - beat.rangAt, low, reduced);
  // Last: the three lit lamps stay whole over the ring that passes them.
  pips(fx, fizz, beat, now);
}

/** Where the ribbon hangs now: taut, out to the side in a swing, or slack. */
function ribbonAt(
  beat: OneBeatState,
  fizz: StormPoint,
  crackle: StormPoint,
  now: number,
) {
  const sag = ribbonSag(beat.swing, now);
  const drop =
    beat.rangAt === undefined
      ? 0
      : RIBBON_ART.slack * smooth((now - beat.rangAt) / ONE_BEAT.rings);
  const points = ribbonPoints(fizz, crackle, sag);
  return points.map((p, i) => {
    const u = i / (points.length - 1);
    return { x: p.x, y: lifted(p).y + 4 * u * (1 - u) * drop };
  });
}

/** The ribbon: an ink edge, its two halves' colours, and its light on the beat. */
function ribbon(fx: Fx, points: StormPoint[], glow: number) {
  const middle = Math.floor(points.length / 2);
  const halves = [
    { part: points.slice(0, middle + 1), color: FIZZ },
    { part: points.slice(middle), color: CRACKLE },
  ];
  fx.solid.lineStyle(11, INK, 0.75).strokePoints(points, false);
  for (const { part, color } of halves)
    fx.solid.lineStyle(6, color, 0.55 + 0.45 * glow).strokePoints(part, false);
  if (glow <= 0) return;
  fx.essential(() => {
    for (const { part, color } of halves) {
      fx.g.lineStyle(10 + 26 * glow, color, 0.3 * glow);
      fx.g.strokePoints(part, false);
      fx.g.lineStyle(3 + 5 * glow, 0xffffff, 0.85 * glow);
      fx.g.strokePoints(part, false);
    }
    // Every other point, so the light runs the whole length.
    points.forEach((p, i) => {
      if (i % 2)
        fx.glow(
          p.x,
          p.y,
          34 + 30 * glow,
          i < middle ? FIZZ : CRACKLE,
          0.4 * glow,
        );
    });
  });
}

/**
 * The ring that closes on Fizz and meets its body on the beat: how big it
 * is, and how much it is the strike's moment (0 to 1). Its size and its
 * weight say when to strike without the ribbon, a color or a sound: on a
 * phone the ribbon is often under the buttons. Reduce motion: it waits at
 * Fizz's body and only thickens.
 */
export function beatRing(beat: OneBeatState, now: number, reduced: boolean) {
  const { from, to } = RIBBON_ART.closes;
  const left = clamp((beat.at - now) / (beat.at - beat.from));
  // It thickens just before a strike counts, and thins as it stops counting.
  const inTime = smooth((beat.window + 0.1 - Math.abs(now - beat.at)) / 0.2);
  return {
    r: reduced ? to : to + (from - to) * left,
    width: 4 + 5 * inTime,
    inTime,
  };
}

function closingRing(
  fx: Fx,
  fizz: StormPoint,
  beat: OneBeatState,
  now: number,
  glow: number,
  reduced: boolean,
) {
  const { r, width, inTime } = beatRing(beat, now, reduced);
  const at = lifted(fizz);
  fx.essential(() => {
    fx.solid.lineStyle(width + 5, INK, 0.5 * glow).strokeCircle(at.x, at.y, r);
    fx.solid.lineStyle(width, FIZZ, glow).strokeCircle(at.x, at.y, r);
    if (inTime > 0)
      fx.solid
        .lineStyle(width, CREAM, glow * inTime)
        .strokeCircle(at.x, at.y, r);
  });
}

/** The ground the ribbon will pass over, before and while it sweeps. */
function sweepBand(
  fx: Fx,
  fizz: StormPoint,
  crackle: StormPoint,
  swing: RibbonSwing,
  now: number,
) {
  const { winds, settles } = ONE_BEAT.swing;
  const since = now - swing.from;
  const end = winds + swing.sweeps;
  const shown = smooth(since / winds) * (1 - smooth((since - end) / settles));
  if (shown <= 0) return;
  const reach = swing.reach + ONE_BEAT.width;
  const area = [
    ...ribbonPoints(fizz, crackle, reach),
    ...ribbonPoints(fizz, crackle, -reach).reverse(),
  ];
  fx.essential(() => {
    fx.floorSolid.fillStyle(WARNING, 0.22 * shown).fillPoints(area, true);
    fx.floorSolid.lineStyle(3, WARNING, 0.8 * shown).strokePoints(area, true);
  });
}

/** Three pips over Fizz's head; a lit one pops in. */
function pips(fx: Fx, fizz: StormPoint, beat: OneBeatState, now: number) {
  const { lift, r, apart, pops } = RIBBON_ART.pips;
  const shown =
    beat.snappedAt === undefined
      ? 1
      : 1 - smooth((now - beat.snappedAt) / RIBBON_ART.snap);
  if (shown <= 0) return;
  const g = fx.solid;
  for (let i = 0; i < ONE_BEAT.beats; i++) {
    const x = fizz.x + (i - (ONE_BEAT.beats - 1) / 2) * apart,
      y = fizz.y - lift;
    const lit =
      beat.lit[i] === undefined ? 0 : smooth((now - beat.lit[i]) / pops);
    lamp(g, x, y, r, shown, lit);
    if (lit > 0) fx.glow(x, y, 32 * lit, FIZZ, 0.6 * lit * shown);
  }
}

/**
 * A small glass lamp in a steel rim, lit from above. Dark, it is a hollow in
 * its rim; lit, the glass fills to the edge and six short rays stand out
 * past it, so its outline tells it as well as its color.
 */
function lamp(
  g: Fx["solid"],
  x: number,
  y: number,
  r: number,
  shown: number,
  lit: number,
) {
  if (lit > 0) {
    g.fillStyle(CREAM, shown * lit).fillPoints(rays(x, y, r, 14 * lit), true);
    g.fillStyle(INK, shown * lit).fillPoints(rays(x, y, r, 8 * lit), true);
  }
  g.fillStyle(CREAM, shown).fillCircle(x, y, r + 5);
  g.fillStyle(INK, shown).fillCircle(x, y, r + 3);
  g.fillStyle(LAMP.rimShade, shown).fillCircle(x, y, r + 1.5);
  g.fillStyle(LAMP.rimLit, shown).fillCircle(x, y - 1, r);
  g.fillStyle(INK, shown).fillCircle(x, y, r - 2);
  g.fillStyle(LAMP.glassFoot, shown).fillCircle(x, y, r - 3.5);
  g.fillStyle(LAMP.glass, shown).fillCircle(x, y - 1.5, r - 5);
  if (lit > 0) {
    g.fillStyle(LAMP.litFoot, shown * lit).fillCircle(x, y, r + 1.5);
    g.fillStyle(FIZZ, shown * lit).fillCircle(x, y - 1.5, r - 0.5);
    g.fillStyle(LAMP.core, shown * lit).fillCircle(x, y - 3, r * 0.4);
  }
  // The sky caught on the glass.
  g.fillStyle(0xffffff, 0.75 * shown * (1 - lit)).fillEllipse(
    x - r * 0.24,
    y - r * 0.4,
    r * 0.42,
    r * 0.2,
  );
}

/** Where a lit lamp's rays point, degrees from up: none aside, at the next. */
const RAYS = [0, 45, 135, 180, 225, 315];
/** Rays round a lamp `r` wide, `out` past its rim. */
const rays = (x: number, y: number, r: number, out: number): StormPoint[] =>
  RAYS.flatMap((ray) =>
    [-17, 0, 17].map((side) => {
      const a = ((ray + side - 90) * Math.PI) / 180;
      const far = side === 0 ? r + out : r;
      return { x: x + Math.cos(a) * far, y: y + Math.sin(a) * far };
    }),
  );

/** The ribbon gives in the middle: each half springs back to its twin, and fades. */
function snapped(fx: Fx, points: StormPoint[], u: number) {
  if (u >= 1) return;
  const middle = Math.floor(points.length / 2);
  const left = 1 - smooth(u);
  const shrink = (part: StormPoint[], home: StormPoint) =>
    part.map((p) => ({
      x: home.x + (p.x - home.x) * left,
      y: home.y + (p.y - home.y) * left + 50 * u * (1 - left),
    }));
  const halves = [
    { part: shrink(points.slice(0, middle + 1), points[0]), color: FIZZ },
    { part: shrink(points.slice(middle), points.at(-1)!), color: CRACKLE },
  ];
  for (const { part, color } of halves) {
    fx.solid.lineStyle(11, INK, 0.75 * left).strokePoints(part, false);
    fx.solid.lineStyle(6, color, left).strokePoints(part, false);
  }
}

/**
 * The twins' ring, this long after it began: its light, how far out its
 * rings are (0 to 1), and how big its glow is (world px). The glow stops
 * growing as it begins to fade: a phone pays for its whole size, seen or not.
 */
export function ringLight(since: number, reduced: boolean) {
  const fades = 0.45;
  const u = clamp(since / RIBBON_ART.ring.lasts);
  const outAt = (v: number) => (reduced ? 0.6 : smooth(v));
  return {
    light: smooth(u / 0.2) * (1 - smooth((u - fades) / (1 - fades))),
    out: outAt(u),
    glow: 120 + 150 * outAt(Math.min(u, fades)),
  };
}

/** Both twins ring: one note, a wash of both colours that spreads and fades. */
function ring(
  fx: Fx,
  fizz: StormPoint,
  crackle: StormPoint,
  since: number,
  low: boolean,
  reduced: boolean,
) {
  const { light, out, glow } = ringLight(since, reduced);
  if (light <= 0) return;
  for (const [at, color] of [
    [lifted(fizz), FIZZ],
    [lifted(crackle), CRACKLE],
  ] as const) {
    fx.glow(at.x, at.y, glow, color, 0.55 * light);
    const rings = low ? 1 : 3;
    for (let i = 0; i < rings; i++) {
      const r = 60 + RIBBON_ART.ring.reach * out * (1 - i * 0.26);
      // (On the lamps' own layer, so that they can stand in front.)
      fx.solid.lineStyle(7 - i * 2, color, light * (1 - i * 0.25));
      fx.solid.strokeCircle(at.x, at.y, r);
    }
  }
}
