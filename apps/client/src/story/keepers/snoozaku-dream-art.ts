/**
 * Snoozaku's own dream on the Cloud Deck ("Its Dream", snoozaku.ts): the
 * marble goes to night, the gold seams to starlight, the pads glow, the
 * moon lying on the deck wanes with the clock, and Astrabun's mortar stands
 * in the middle with a round of mochi on it. Drawn into the deck's own
 * layers (drawCloudDeck) from the snapshot and the clock.
 *
 * Everything fades (CLAUDE.md, "Effects fade in and out"): a lost dream
 * folds back to marble and the next one comes in over ITS_DREAM.fade.
 * Reduce motion: the same cross-fade, a moon that wanes in steps, still
 * stars.
 */
import type { Snapshot } from "@arena/shared";
import { SOMNARA } from "../../../../../packages/shared/src/raid";
import { ITS_DREAM } from "../../../../../packages/shared/src/story/its-dream";
import { smoothstep } from "../../animation/fade-curves";
import { CONSTELLATION } from "../../raid-cloud-deck-pieces";
import type { MapLayers } from "../../raid-map-atlas";
import { padAt, storySleep } from "./snoozaku";
import { MOON_RADIUS } from "./snoozaku-dream-pieces";

const TAU = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Reduce motion: the moon's steps from full to dark. */
const MOON_STEPS = 6;
/** The dark part of the moon, as deep as the night round it. */
const MOON_DARK = 0x1c1748;
/** The squish: how long the mochi takes to give under a foot and come back (s). */
const SQUISH = 0.7;

/** Stars where the deck's gold seams run: rings round the middle, out to its corners. */
const STARS = Array.from({ length: 34 }, (_, i) => {
  const ring = i % 3,
    a = i * 2.399 + ring;
  return {
    x: 800 + Math.cos(a) * [330, 520, 700][ring],
    y: 450 + Math.sin(a) * [235, 330, 400][ring],
    s: 0.7 + ((i * 37) % 10) / 14,
    beat: 0.5 + ((i * 53) % 10) / 14,
  };
}).filter((s) =>
  SOMNARA.pads.every((p) => Math.hypot(p.x - s.x, p.y - s.y) > 85),
);

interface Memo {
  clock: number;
  /** How far the dream is in: 0 the deck by day, 1 the dream. */
  night: number;
  /** The moon's light last seen (0–1), kept while the dream fades out. */
  moon: number;
  /** When the mochi was stepped on. */
  squishedAt?: number;
}
const memos = new WeakMap<MapLayers, Memo>();

/** How far the dream is in this frame, moved on by the clock. */
function memoOf(layers: MapLayers, state: Snapshot, clock: number): Memo {
  let m = memos.get(layers);
  if (!m || clock < m.clock)
    memos.set(layers, (m = { clock, night: 0, moon: 1 }));
  const dt = Math.min(0.1, clock - m.clock);
  m.clock = clock;
  const raid = state.raid!,
    dream = raid.dream;
  const goal = storySleep(raid) === "asleep" && dream ? 1 : 0;
  const step = dt / ITS_DREAM.fade;
  m.night = clamp(m.night + (goal ? step : -step));
  if (goal && dream)
    m.moon = clamp(
      (dream.until - state.time) / (dream.until - dream.startedAt),
    );
  if (storySleep(raid) === "awake") m.squishedAt ??= clock;
  else m.squishedAt = undefined;
  return m;
}

/**
 * The dream's floor, under the pads: call before they are drawn. Returns
 * how far the dream is in, for what is drawn over them.
 */
export function drawDreamFloor(
  layers: MapLayers,
  state: Snapshot,
  clock: number,
  low: boolean,
  reduced: boolean,
) {
  const m = memoOf(layers, state, clock);
  if (m.night <= 0) return;
  const a = smoothstep(0, 1, m.night);
  const { under } = layers;
  under.stretch("dreamNight", 0, 0, 1600, 900, { a });
  const t = reduced ? 0 : clock;
  STARS.forEach((s, i) => {
    if (low && i % 2) return;
    // A slow breath, never a blink.
    const lit = reduced ? 0.7 : 0.62 + 0.38 * Math.sin(t * s.beat * 1.6 + i);
    under.put("dreamStar", s.x, s.y, { a: a * lit, s: s.s });
  });
  const { x, y } = CONSTELLATION;
  under.put("dreamMoon", x, y, { a });
  // The pads' own light, up in the dark.
  for (const pad of SOMNARA.pads)
    under.put(`floor-${pad.rune}`, pad.x, pad.y, {
      add: true,
      a: a * (0.5 + 0.12 * Math.sin(t * 1.3 + pad.x)),
    });
}

/** What stands or shines over the pads and under the fighters: call after the pads. */
export function drawDreamPieces(
  layers: MapLayers,
  state: Snapshot,
  clock: number,
  reduced: boolean,
) {
  const m = memos.get(layers);
  const raid = state.raid!;
  if (!m) return;
  const a = smoothstep(0, 1, m.night);
  if (a > 0) {
    waneMoon(layers, m.moon, a, reduced);
    for (const { rune, x, y } of SOMNARA.pads)
      layers.over.put(`glyphGlow-${rune}`, x, y, { add: true, a: a * 0.6 });
    drawStood(layers, state, a);
  }
  // The mortar comes with the first dream and stays: it is really there.
  const there = storySleep(raid) ? 1 : a;
  if (there > 0)
    drawMortar(layers, m, clock, m.squishedAt === undefined ? a : 1);
}

/** The dark over the moon, from its right edge, as its light runs out. */
function waneMoon(
  layers: MapLayers,
  left: number,
  alpha: number,
  reduced: boolean,
) {
  const light = reduced ? Math.ceil(left * MOON_STEPS) / MOON_STEPS : left;
  if (light >= 0.995) return;
  const { x, y } = CONSTELLATION,
    R = MOON_RADIUS;
  // The line between light and dark: an ellipse, from the right edge (1) to the left (-1).
  const edge = 2 * light - 1;
  const points: { x: number; y: number }[] = [];
  const n = 28;
  for (let i = 0; i <= n; i++) {
    const at = -Math.PI / 2 + (i / n) * Math.PI;
    points.push({ x: x + Math.cos(at) * R, y: y + Math.sin(at) * R });
  }
  for (let i = n; i >= 0; i--) {
    const at = -Math.PI / 2 + (i / n) * Math.PI;
    points.push({ x: x + Math.cos(at) * R * edge, y: y + Math.sin(at) * R });
  }
  layers.lines.fillStyle(MOON_DARK, 0.86 * alpha).fillPoints(points, true);
}

/** Three pips by the pad the player leads over: who of the three has stood on it. */
function drawStood(layers: MapLayers, state: Snapshot, alpha: number) {
  const raid = state.raid!,
    dream = raid.dream,
    view = state.raidDream;
  const stood = dream?.stood;
  // Nothing before the player has found the pad themselves.
  if (!dream || !stood?.includes(dream.dreamerId) || view?.id !== dream.id)
    return;
  const runes = view.backwards ? [...view.runes].reverse() : view.runes;
  const pad = padAt(runes[dream.step]);
  if (!pad) return;
  for (let i = 0; i < 3; i++)
    layers.over.put(
      i < stood.length ? "stoodOn" : "stoodOff",
      pad.x + (i - 1) * 24,
      pad.y + SOMNARA.padRadius + 20,
      { a: alpha },
    );
}

/** Astrabun's mortar and its mochi, which gives under a foot and springs back. */
function drawMortar(layers: MapLayers, m: Memo, clock: number, alpha: number) {
  const { x, y } = ITS_DREAM.mortar;
  layers.over.put("dreamMortar", x, y, { a: alpha });
  const u = m.squishedAt === undefined ? 1 : (clock - m.squishedAt) / SQUISH;
  const give = u >= 1 ? 0 : Math.sin(clamp(u) * TAU * 1.25) * (1 - u) * 0.42;
  layers.over.put("dreamMochi", x, y + 3, {
    a: alpha,
    sx: 1 + give * 0.5,
    sy: 1 - give,
  });
}
