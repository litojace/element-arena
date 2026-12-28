// Which twin is which, and where a raider's or a twin's current is held.
import { bossAnchors } from "../../boss-anchors/boss-anchors";
import { TWIN_A } from "../../boss-vector-twins";
import { TWINS_SCALE } from "../../boss-vector-twins-rig";
import type { Stage } from "../kit/stage";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { currentOf } from "./palette";

export interface Point {
  x: number;
  y: number;
}
/** How far over its ground today's twin holds its current: its chest, and the middle of its bell (px). */
const CHEST = 64,
  BELL = 112;
/** From the middle of Crackle's outlet up to its rim (px). */
const OUTLET = 26;
/** What is tied to a plug ends this far under its tips, behind it (px). */
const TUCKED = 24;
/** A swung ring's front hangs this far under its middle (px). */
export const SWING = 17;
/** A twin's ground under its middle (px). */
export const TWIN_FEET = 13;
/** Over every raider and twin, under their numbers. */
export const OVER_ALL = 2.95;

/** Crackle, the blue one, comes second. */
export const isBlue = (stage: Stage, id = stage.boss.id) =>
  (stage.state.raid!.twins ?? []).findIndex((t) => t.id === id) === 1;
/** How far over its ground a part of a twin is, on the body as it is drawn (px). */
function heightOf(stage: Stage, part: "core" | "head" | "plug", id: string) {
  const seat = isBlue(stage, id) ? 1 : 0,
    at = bossAnchors(stage.fx.scene, "storm-twins", seat)?.[part],
    twin = stage.state.players.find((p) => p.id === id);
  return at && twin ? twin.y + TWIN_FEET - at.y : undefined;
}
export const chestOf = (stage: Stage, id = stage.boss.id) =>
  heightOf(stage, "core", id) ?? CHEST;
/** Where its current leaves it: Fizz's prongs and Crackle's outlet, or its chest. */
export function plugOf(stage: Stage, id = stage.boss.id) {
  const plug = heightOf(stage, "plug", id);
  return plug === undefined ? chestOf(stage, id) : plug - TUCKED;
}
/** Its rim, if it has one to swing a chain round: how high, and half its width (px). */
export function rimOf(stage: Stage, id = stage.boss.id) {
  const seat = isBlue(stage, id) ? 1 : 0,
    rim = bossAnchors(stage.fx.scene, "storm-twins", seat)?.rim,
    twin = stage.state.players.find((p) => p.id === id);
  return rim && twin
    ? { up: twin.y + TWIN_FEET - rim.y, wide: rim.wide }
    : undefined;
}
/** Where it swings its current round it: over its plug or outlet, clear of both faces, or at its chest. */
export function swingOf(stage: Stage, id = stage.boss.id) {
  const plug = heightOf(stage, "plug", id);
  return plug === undefined
    ? chestOf(stage, id)
    : plug + SWING + (isBlue(stage, id) ? OUTLET : 0);
}
/** The middle of its bell, where its face is. */
export const bellOf = (stage: Stage, id = stage.boss.id) =>
  heightOf(stage, "head", id) ?? BELL;
/** How far out a rope tied this high runs before it drops: past the bell, if tied over it (px). */
export const clearOf = (tie: number) => (tie > BELL ? 0.75 * BELL_HALF : 0);
/** Half its bell (px). */
export const BELL_HALF = TWIN_A * TWINS_SCALE;
/** The end of what its current leaves it by, if it says. */
export const tipOf = (stage: Stage) =>
  bossAnchors(stage.fx.scene, "storm-twins", isBlue(stage) ? 1 : 0)?.plug;
/** Where a rope is tied to a twin: how high, and how far to a side of it (px). */
export interface Tie {
  up: number;
  off: number;
  /** Held low by its crook, the current leaves it up here. */
  tip?: Point;
}
/** Both of those, Fizz's first: at their crooks, or down from their plugs or chests. */
export const tiesOf = (stage: Stage) =>
  [0, 1].map((i): Tie => {
    const id = stage.state.raid!.twins?.[i]?.id,
      at = bossAnchors(stage.fx.scene, "storm-twins", i),
      twin = stage.state.players.find((p) => p.id === id);
    return at?.crook && twin
      ? {
          up: Math.max(0, twin.y - at.crook.y),
          off: at.crook.x - twin.x,
          tip: at.plug,
        }
      : { up: plugOf(stage, id), off: 0 };
  }) as [Tie, Tie];
/** What both share (the beam, the fields, a mark) is drawn with the first. */
export const isFirst = (stage: Stage) => !isBlue(stage);
export const ownColors = (stage: Stage) => currentOf(isBlue(stage));

export const raiderAt = (stage: Stage, id: string) =>
  stage.state.players.find((p) => p.id === id && !p.raidBoss && p.hp > 0);
export const twinAt = (stage: Stage, id: string) =>
  stage.state.players.find((p) => p.id === id && p.raidBoss && p.hp > 0);
/** Where someone stands, from its middle. */
export const feetOf = (p: Point): Point => ({
  x: p.x,
  y: p.y + WORLD_ART.fighterFeet,
});
export const between = (a: Point, b: Point, k: number): Point => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});
