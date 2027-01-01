// Polarity: every raider holds half a battery. Two halves that differ snap
// into a whole one; alone, there is a dock with the other half.
import { STORM_TWINS as S } from "../../../../../packages/shared/src/raid";
import {
  ringLine,
  SAFE_RING,
} from "../../../../../packages/shared/src/raid-safe-place";
import { POLARITY_BESIDE } from "../../raid-storm-twins-art";
import { clamp, easeOut, smooth } from "../kit/motion";
import { LYING, type Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import type { Gone, Thing } from "../kit/vanished";
import {
  countdown,
  DONE,
  drawBattery,
  drawCheck,
  HALF,
  HALF_OFF,
  halfOf,
  signColor,
} from "./battery";
import { drawSparks } from "./current";
import { OVER_ALL, type Point, raiderAt } from "./twins";

/** How long a half that is gone is still seen: snapped, or gone off (s). */
export const HALF_GONE = 0.6;
/** The dock as painted, from its middle to its rim (px). */
const DOCK = 58;
/** The line round the dock: how wide, and where it runs, so that its outer edge
 * is as far as the dock takes a charge away (px). */
const LINE = 3,
  LINE_AT = S.polarity.padRadius + ringLine(SAFE_RING.polarityPad, LINE);
/** A half and the ring round it (px). */
const SIZE = 1.15,
  RING = 34;

export interface Held extends Thing {
  playerId: string;
  sign: number;
}
/** How low a half swings on its way to a raider's other side (px). */
const UNDER = 84;
/**
 * Beside its raider, on the right. Pairs stand close, so it swings under their
 * feet to the left when another raider is there, and never covers them.
 */
export function markAt(stage: Stage, p: Point & { id: string }): Point {
  const swings = stage.state.players
      .filter((o) => o.id !== p.id && !o.raidBoss && o.hp > 0)
      .map(
        (o) =>
          smooth((o.x - p.x - 24) / 28) *
          smooth((160 - Math.hypot(o.x - p.x, o.y - p.y)) / 40),
      ),
    turn = Math.max(0, ...swings) * Math.PI;
  return {
    x: p.x + POLARITY_BESIDE.x * Math.cos(turn),
    y: p.y + POLARITY_BESIDE.y + UNDER * Math.sin(turn),
  };
}
/** The halves still looking for their other. */
export const halvesNow = (stage: Stage): Held[] =>
  (stage.state.raid!.polarities ?? []).flatMap((m) => {
    const p = raiderAt(stage, m.playerId);
    return p && !m.cancelled
      ? [
          {
            key: `half-${m.playerId}`,
            kind: "half",
            ...markAt(stage, p),
            radius: RING,
            playerId: m.playerId,
            sign: m.sign,
          },
        ]
      : [];
  });

export function drawPolarity(stage: Stage, gone: readonly Gone[]) {
  const r = stage.state.raid!;
  for (const pad of docksNow(stage)) drawDock(stage, pad, 1);
  for (const m of r.polarities ?? []) {
    const p = raiderAt(stage, m.playerId);
    if (!p) continue;
    const { x, y } = markAt(stage, p),
      left = (m.until - stage.state.time) / S.polarity.seconds,
      age = (1 - left) * S.polarity.seconds;
    if (!m.cancelled) {
      drawBattery(stage, halfOf(m.sign), x, y, { scale: SIZE, age });
      countdown(stage, x, y, RING, left, signColor(m.sign));
      continue;
    }
    const snapped = gone.find((g) => g.key === `half-${m.playerId}`)?.age ?? 9,
      joins = stage.calm ? 1 : clamp(snapped / 0.13);
    if (joins < 1) {
      // The other half comes in to it, and in it clicks.
      const off = HALF_OFF * SIZE + 13 * (1 - joins ** 2);
      drawBattery(stage, HALF.plus, x, y - off, { scale: SIZE });
      drawBattery(stage, HALF.minus, x, y + off, { scale: SIZE });
    } else {
      const click = stage.calm ? 0 : 1 - easeOut((snapped - 0.13) / 0.2);
      drawBattery(stage, HALF.whole, x, y, {
        scale: SIZE * (1 + 0.22 * click),
      });
      stage.fx.solid
        .lineStyle(3 + 3 * click, DONE, 0.95)
        .strokeCircle(x, y, RING + 5 + 7 * click);
      drawCheck(stage, x + 24, y + 24, 0.9);
    }
  }
}
export interface Dock extends Thing {
  sign: number;
  until: number;
}
/** The dock on the floor, if there is one. */
export const docksNow = (stage: Stage): Dock[] => {
  const pad = stage.state.raid!.polarityPad;
  return pad
    ? [{ ...pad, key: "dock", kind: "dock", radius: S.polarity.padRadius }]
    : [];
};
/** How long it takes to go (s). */
export const DOCK_GONE = 0.3;
export const drawDockGone = (stage: Stage, g: Gone & Dock) =>
  drawDock(stage, g, 1 - smooth(g.age / DOCK_GONE));
function drawDock(stage: Stage, pad: Dock, left: number) {
  const age = S.polarity.seconds - (pad.until - stage.time),
    pulse = 0.7 + 0.3 * Math.sin(stage.sway * 5);
  stage.put(pad.sign > 0 ? "dock-0" : "dock-1", pad.x, pad.y, 0, {
    scale: S.polarity.padRadius / DOCK,
    alpha: smooth(age / 0.2) * left,
    depth: LYING + 0.003,
  });
  stage.fx.essential(() =>
    stage.fx.floorSolid
      .lineStyle(LINE, signColor(pad.sign), pulse * left)
      .strokeCircle(pad.x, pad.y, LINE_AT),
  );
  // The half that is waiting there, over its spring.
  stage.put(halfOf(pad.sign), pad.x, pad.y, 34 + 5 * Math.sin(stage.sway * 3), {
    scale: 1.1,
    alpha: smooth(age / 0.3) * left,
    clear: true,
  });
}
/** Left without its other when time ran out: it goes off in the hand. */
export function drawHalfGone(stage: Stage, g: Gone & Held) {
  const marks = stage.state.raid!.polarities ?? [];
  if (marks.some((m) => m.playerId === g.playerId)) return;
  const k = clamp(g.age / HALF_GONE);
  stage.put(halfOf(g.sign), g.x, g.y + 30 * k * k, 0, {
    scale: SIZE,
    turn: stage.calm ? 0 : 0.9 * k,
    alpha: 1 - smooth((k - 0.35) / 0.65),
    tint: 0x66708a,
    depth: OVER_ALL,
    clear: true,
  });
  if (!stage.calm)
    drawSparks(
      stage,
      thrownRound(g.x, g.y, 8, stage.low ? 4 : 8, [70, 200], [60, 190], g.seed),
      g.age,
      HALF_GONE,
      g.sign < 0,
    );
}
