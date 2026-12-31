/**
 * What "Gray Is a Color" paints on the Sun Atrium (docs/story/chapter-5.md
 * on claude/story-design, section 8): the court goes pale in Prismell's
 * light, the sunburst window stands dark beside it, the light you hold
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
import { groundHeight } from "../../../../../packages/shared/src/world-art";
import { smoothstep } from "../../animation/fade-curves";
import type { Fx } from "../../fx-engine";
import { rigGroundDrop } from "../../ground";
import { fxGroundY } from "../../skins/fx-ground";
import { storyShine } from "./prismell";
import { SEVEN_GRAYS, drawWindow } from "./prismell-window";

const TAU = Math.PI * 2;
/** How long a pane takes to light or go dark, and the window to come in (s). */
export const GLASS_FADE = 0.4;
const WINDOW_IN = 0.9;
/** The rainbow spreads over the floor this long (s). */
const RAINBOW = 2;

const LEAD = 0x231d33;
const GOLD = 0xd9ae5c;
const LIGHT = 0xfffdf4;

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
  drawWindow(fx, m.panes, a, smoothstep(0, RAINBOW, won));
  const rings = a * (1 - smoothstep(0, 0.6, won));
  if (rings > 0)
    drawRings(fx, state.players, rings, !!glass?.held, clock, low, reduced);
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

/** How wide an ally's ring of light is: just outside the ring every fighter
 *  has round its feet (arena-scene.ts, 72). */
const ALLY_RING = 84;
/** How big a fighter is drawn on a court (arena-scene.ts). */
const FIGHTER_SCALE = 0.7;
/** An ally stops within 14 px of its spot (ally-moves.ts). The ring is all
 *  round it from there, and waits on the spot for one this far off. */
const SETTLED = 14;
const AWAY = 60;
type Link = keyof typeof G.links;

/**
 * The ring of light for `who`, on the court's plane: round its spot's ground
 * point while it is away, round its own as it comes to hold the light there.
 */
export function allyRing(who: Link, players: Snapshot["players"]) {
  const spot = G.links[who];
  const off = (p: { x: number; y: number }) =>
    Math.hypot(p.x - spot.x, p.y - spot.y);
  const [ally] = players
    .filter((p) => p.character === who && p.hp > 0)
    .sort((a, b) => off(a) - off(b));
  const here = ally ? 1 - smoothstep(SETTLED, AWAY, off(ally)) : 0;
  return {
    x: spot.x + (ally ? ally.x - spot.x : 0) * here,
    y: fxGroundY({
      y: spot.y + (ally ? ally.y - spot.y : 0) * here,
      sc: FIGHTER_SCALE,
      drop: rigGroundDrop(who),
    }),
    width: ALLY_RING,
    height: groundHeight(ALLY_RING),
  };
}

/** Your ring, and the two the allies hold the light at. */
function drawRings(
  fx: Fx,
  players: Snapshot["players"],
  alpha: number,
  held: boolean,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const { ring } = G;
  for (const who of Object.keys(G.links) as Link[]) {
    const { x, y, width, height } = allyRing(who, players);
    fx.floorSolid
      .lineStyle(3, 0xffffff, 0.55 * alpha)
      .strokeEllipse(x, y, width, height);
  }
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
