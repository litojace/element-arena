/**
 * What "Gray Is a Color" paints on the Sun Atrium (docs/story/chapter-5.md
 * on claude/story-design, section 8): the court goes pale in Prismell's
 * light, the sunburst window stands dark behind it, the light you hold
 * fills its seven panes one by one, and once the last is lit the window
 * throws its rainbow over the floor, in seven grays. Your ring glows on the
 * floor, and so do the two spots its allies hold the light at. Drawn every
 * frame through the effects engine (fx-engine.ts) from the snapshot and the
 * scene's clock.
 *
 * Everything fades (CLAUDE.md, "Effects fade in and out"): the window comes
 * in with the phase, a pane fills as its light does, and the lit panes of a
 * lost go go dark together over GLASS_FADE. Reduce motion: the same fades,
 * a still ring, and the rainbow whole at once behind its fade.
 */
import type { Snapshot } from "@arena/shared";
import { GRAY_IS_A_COLOR as G } from "../../../../../packages/shared/src/story/gray-is-a-color";
import { smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";
import { storyShine } from "./prismell";

const TAU = Math.PI * 2;
/** How long a pane takes to light or go dark, and the window to come in (s). */
export const GLASS_FADE = 0.4;
const WINDOW_IN = 0.9;
/** The rainbow spreads over the floor this long (s). */
const RAINBOW = 2;

/** The rainbow's seven bands: every gray has its own name (chapter-5.md). */
export const SEVEN_GRAYS = [
  0xf4f1ea, // pearl
  0xd3d8df, // silver
  0x8d99a8, // slate
  0xa3a29d, // pewter
  0x767a84, // smoke
  0xbdb9b6, // dove
  0x8f8a82, // stone
] as const;
const LEAD = 0x231d33;
const DARK_GLASS = 0x3a3450;
const GOLD = 0xd9ae5c;
const LIGHT = 0xfffdf4;
/** The window: a half-sunburst of panes round a small dark sun. */
const FAN = { inner: 58, outer: 140, rise: 1.1 } as const;

interface Memo {
  clock: number;
  /** How far the phase's look is in (0–1). */
  shown: number;
  /** Each pane's light (0–1), moved toward what the go has filled. */
  panes: number[];
}
const memos = new WeakMap<Fx, Memo>();
const toward = (from: number, to: number, by: number) =>
  from < to ? Math.min(to, from + by) : Math.max(to, from - by);

/** This frame's fades, moved on by the clock. */
function memoOf(fx: Fx, clock: number): Memo {
  let m = memos.get(fx);
  if (!m || clock < m.clock)
    memos.set(
      fx,
      (m = { clock, shown: 0, panes: Array<number>(G.panes).fill(0) }),
    );
  return m;
}

export function drawGrayIsAColor(
  fx: Fx,
  state: Snapshot,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const raid = state.raid!;
  const shine = storyShine(raid);
  if (!shine) {
    memos.delete(fx);
    return;
  }
  const m = memoOf(fx, clock);
  const dt = Math.min(0.1, clock - m.clock);
  m.clock = clock;
  m.shown = toward(m.shown, 1, dt / WINDOW_IN);
  const { done = 0, glass } = raid.story!;
  m.panes = m.panes.map((lit, i) =>
    toward(lit, Math.min(1, Math.max(0, done - i)), dt / GLASS_FADE),
  );
  const a = smoothstep(0, 1, m.shown);
  const won =
    glass?.wonAt === undefined ? 0 : Math.max(0, state.time - glass.wonAt);
  paleCourt(fx, a * (1 - smoothstep(0, RAINBOW, won)));
  if (won > 0) grayRainbow(fx, won, reduced);
  drawWindow(fx, m.panes, a);
  const rings = a * (1 - smoothstep(0, 0.6, won));
  if (rings > 0) drawRings(fx, rings, !!glass?.held, clock, low, reduced);
}

/** The bleached floor starts below the callout's row, softly, so its words keep their contrast. */
const PALE = { top: 90, soft: 90, steps: 9, alpha: 0.3 } as const;
/** The Glare all the way up: the floor bleached. */
function paleCourt(fx: Fx, alpha: number) {
  if (alpha <= 0) return;
  const { top, soft, steps } = PALE,
    tall = soft / steps;
  for (let i = 0; i < steps; i++)
    fx.floorSolid
      .fillStyle(0xfff8ea, (PALE.alpha * alpha * (i + 1)) / (steps + 1))
      .fillRect(0, top + i * tall, 1600, tall);
  fx.floorSolid
    .fillStyle(0xfff8ea, PALE.alpha * alpha)
    .fillRect(0, top + soft, 1600, 900 - top - soft);
}

/** The angles of pane `i`'s sides, left to right round the half circle. */
const paneSides = (i: number) => {
  const step = Math.PI / G.panes;
  return [Math.PI + i * step, Math.PI + (i + 1) * step] as const;
};
const onFan = (angle: number, r: number) => ({
  x: G.glass.x + Math.cos(angle) * r,
  y: G.glass.y + Math.sin(angle) * r * FAN.rise,
});

/** A pane's outline: a wedge with its two arcs. */
function panePoints(i: number, inner: number, outer: number) {
  const [from, to] = paneSides(i),
    n = 6;
  const arc = (r: number) =>
    Array.from({ length: n + 1 }, (_, k) =>
      onFan(from + ((to - from) * k) / n, r),
    );
  return [...arc(outer), ...arc(inner).reverse()];
}

/** The sunburst window, each pane as light as it is lit. */
function drawWindow(fx: Fx, panes: readonly number[], alpha: number) {
  const { inner, outer } = FAN;
  // It stands on the floor behind Prismell: under every fighter.
  const g = fx.floorSolid;
  const half = (r: number) =>
    Array.from({ length: 33 }, (_, k) =>
      onFan(Math.PI + (k / 32) * Math.PI, r),
    );
  g.fillStyle(0x120d1f, 0.3 * alpha).fillEllipse(
    G.glass.x,
    G.glass.y + 9,
    outer * 2.25,
    30,
  );
  g.fillStyle(LEAD, alpha).fillPoints(half(outer + 13), true);
  g.lineStyle(4, GOLD, alpha).strokePoints(half(outer + 8), false);
  panes.forEach((lit, i) => {
    const points = panePoints(i, inner, outer);
    g.fillStyle(DARK_GLASS, alpha).fillPoints(points, true);
    if (lit > 0) {
      // Filled from the hub out, plain white.
      g.fillStyle(LIGHT, alpha * Math.min(1, lit * 4)).fillPoints(
        panePoints(i, inner, inner + (outer - inner) * lit),
        true,
      );
      const [from, to] = paneSides(i);
      const mid = onFan((from + to) / 2, outer * 0.68);
      fx.glow(mid.x, mid.y, 44, LIGHT, 0.3 * lit * alpha, true);
    }
    g.lineStyle(4, LEAD, alpha).strokePoints(points, true);
  });
  // The hub, a small sun, and the sill it all stands on.
  g.fillStyle(LEAD, alpha).fillPoints(half(inner), true);
  g.lineStyle(3, GOLD, alpha).strokePoints(half(inner - 8), false);
  g.fillStyle(LEAD, alpha).fillRoundedRect(
    G.glass.x - outer - 20,
    G.glass.y - 4,
    (outer + 20) * 2,
    14,
    5,
  );
  g.fillStyle(GOLD, alpha).fillRect(
    G.glass.x - outer - 14,
    G.glass.y - 1,
    (outer + 14) * 2,
    3,
  );
}

/** Your ring, and the two the allies hold the light at. */
function drawRings(
  fx: Fx,
  alpha: number,
  held: boolean,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const { ring, links } = G;
  for (const { x, y } of Object.values(links))
    fx.floorSolid
      .lineStyle(3, 0xffffff, 0.55 * alpha)
      .strokeEllipse(x, y + 4, 68, 50);
  // Yours: a true circle, as wide as the server counts it.
  const breath = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 2.4);
  const g = fx.floorSolid;
  g.fillStyle(LIGHT, (held ? 0.34 : 0.2 + 0.14 * breath) * alpha).fillCircle(
    ring.x,
    ring.y,
    ring.radius,
  );
  g.lineStyle(9, LEAD, 0.5 * alpha).strokeCircle(ring.x, ring.y, ring.radius);
  g.lineStyle(5, held ? LIGHT : GOLD, alpha).strokeCircle(
    ring.x,
    ring.y,
    ring.radius,
  );
  for (let i = 0; i < 8; i++) {
    const at = (i / 8) * TAU;
    g.lineStyle(4, GOLD, 0.9 * alpha).lineBetween(
      ring.x + Math.cos(at) * (ring.radius + 7),
      ring.y + Math.sin(at) * (ring.radius + 7),
      ring.x + Math.cos(at) * (ring.radius + 15),
      ring.y + Math.sin(at) * (ring.radius + 15),
    );
  }
  if (!low)
    fx.glow(
      ring.x,
      ring.y,
      ring.radius * 1.25,
      0xffe9b0,
      (held ? 0.3 : 0.12 + 0.1 * breath) * alpha,
      true,
    );
}

/** The rainbow's floor: inside the court's frame. */
const FLOOR = { left: 30, right: 1570, bottom: 872 } as const;
/** Its first band's distance from the window, each band's width, and its light. */
const BOW = {
  from: 190,
  band: 74,
  alpha: 0.72,
  slices: 40,
  ends: 0.8,
} as const;

const mixed = (a: number, b: number) =>
  [16, 8, 0].reduce(
    (sum, s) =>
      sum + (Math.round((((a >> s) & 255) + ((b >> s) & 255)) / 2) << s),
    0,
  );
/** Pearl outermost, stone innermost, a step between each two so they melt together. */
const BANDS = SEVEN_GRAYS.flatMap((gray, i) => {
  const next = SEVEN_GRAYS[i + 1];
  return next === undefined ? [gray] : [gray, mixed(gray, next)];
}).reverse();

/**
 * The last pane lit: a rainbow in seven grays thrown from the window over
 * the floor, spreading out, its two ends fading before they reach the wall.
 */
function grayRainbow(fx: Fx, age: number, reduced: boolean) {
  const spread = reduced ? 1 : smoothstep(0, 1, age / RAINBOW);
  const alpha = smoothstep(0, reduced ? RAINBOW : 0.6, age) * BOW.alpha;
  const wide = ((BOW.band * SEVEN_GRAYS.length) / BANDS.length) * spread;
  const at = (angle: number, r: number) => ({
    x: Math.min(
      FLOOR.right,
      Math.max(FLOOR.left, G.glass.x + Math.cos(angle) * r),
    ),
    y: Math.min(FLOOR.bottom, G.glass.y + Math.sin(angle) * r),
  });
  for (let k = 0; k < BOW.slices; k++) {
    const from = (k / BOW.slices) * Math.PI,
      to = ((k + 1) / BOW.slices) * Math.PI,
      mid = (from + to) / 2;
    const end = smoothstep(0.08, BOW.ends, Math.min(mid, Math.PI - mid));
    if (end <= 0) continue;
    BANDS.forEach((gray, i) => {
      const near = BOW.from + wide * i;
      fx.floorSolid
        .fillStyle(gray, alpha * end)
        .fillPoints(
          [
            at(from, near),
            at(to, near),
            at(to, near + wide),
            at(from, near + wide),
          ],
          true,
        );
    });
  }
}
