// Short Circuit (Ascendant): the twins' link is a cable as broad as a cart,
// lying on the court, its rubber torn open in the middle. Stand on it and
// share the shock; with nobody on it, it jumps to everyone.
import type { RaidWarning } from "../../../../../packages/shared/src/raid";
import {
  onShortCircuit,
  pips,
  shortCount,
} from "../../ascendant-storm-twins-art";
import type { Landing } from "../kit/landings";
import { blend, easeOut, mix, smooth } from "../kit/motion";
import { LYING, type Put, type Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { drawJump, drawSparks, drawStar } from "./current";
import { STORM } from "./palette";
import { between, feetOf, type Point, raiderAt } from "./twins";
import { struckEdge } from "../../ultimate-fx/floor-edge";

export const SHORT_LIFE = 1.2;
/** A length of it as painted, its torn middle, and how far each way (px). */
const PIECE = 48,
  TORN = 144,
  HALF = 40;
type Line = Pick<RaidWarning, "x" | "y" | "tx" | "ty" | "radius">;

/** Lays it end to end; `out` 0 to 1 from both ends to its middle. */
export function layCable(
  stage: Stage,
  line: Line,
  tear: number,
  look: Put,
  out = 1,
) {
  // Always laid from left to right, so that the light falls on it as it does.
  const back = line.tx < line.x,
    a = back ? { x: line.tx, y: line.ty } : { x: line.x, y: line.y },
    b = back ? { x: line.x, y: line.y } : { x: line.tx, y: line.ty },
    long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
    turn = Math.atan2(b.y - a.y, b.x - a.x),
    side = Math.max(0, (long - TORN) / 2),
    count = Math.max(1, Math.round(side / PIECE)),
    stretch = side / count / PIECE,
    thick = line.radius / HALF;
  const piece = (name: string, far: number, scale: number) => {
    const p = between(a, b, far / long);
    if (stage.sees(p.x, p.y, 90))
      stage.put(name, p.x, p.y, 0, {
        turn,
        depth: LYING + 0.002,
        clear: true,
        ...look,
        scale,
        tall: thick / scale,
      });
  };
  const ends = back ? ["cable-2", "cable-0"] : ["cable-0", "cable-2"],
    laid = (far: number) => far <= (long / 2) * out * 1.05;
  if (side > 1)
    for (let i = 0; i < count; i++) {
      const far = (i + 0.5) * PIECE * stretch;
      if (!laid(far)) break;
      piece(i ? "cable-1" : ends[0], far, stretch);
      piece(i ? "cable-1" : ends[1], long - far, stretch);
    }
  const middle = Math.min(1, long / TORN);
  if (out >= 1) return piece(`tear-${tear}`, long / 2, middle * thick);
  // Whole until it is all laid; then it tears.
  for (const i of [-1, 0, 1]) {
    const off = i * PIECE * middle;
    if (laid(long / 2 - Math.abs(off)))
      piece("cable-1", long / 2 + off, middle);
  }
}
/** Its two long edges, at just the reach that counts. */
function edges(stage: Stage, w: Line, color: number, alpha: number) {
  const g = stage.fx.floorSolid,
    long = Math.hypot(w.tx - w.x, w.ty - w.y) || 1,
    nx = (-(w.ty - w.y) / long) * w.radius,
    ny = ((w.tx - w.x) / long) * w.radius;
  for (const side of [-1, 1])
    for (const [width, ink] of [
      [8, STORM.line],
      [4, color],
    ])
      g.lineStyle(width, ink, alpha).lineBetween(
        w.x + nx * side,
        w.y + ny * side,
        w.tx + nx * side,
        w.ty + ny * side,
      );
}
export function shortWarning(stage: Stage, w: RaidWarning) {
  const k = stage.progress(w),
    middle = between(w, { x: w.tx, y: w.ty }, 0.5),
    out = stage.calm ? 1 : easeOut(k / 0.2);
  stage.fx.essential(() => {
    layCable(
      stage,
      w,
      Math.min(2, Math.floor(k * 3)),
      { alpha: smooth(k * 12) },
      out,
    );
    edges(stage, w, STORM.gold[2], 1);
    stage.glow(middle.x, middle.y, 74, STORM.copper[2], 0.12 + 0.2 * k, true);
  });
  // It spits from the tear, more and more.
  if (!stage.calm) {
    const beat = Math.floor(stage.time * 4);
    drawSparks(
      stage,
      thrownRound(
        middle.x,
        middle.y,
        22,
        (stage.low ? 2 : 4) + Math.round(3 * k),
        [40, 130],
        [70, 190],
        beat * 11,
      ),
      stage.time - beat / 4,
      0.25,
      "both",
    );
  }
  counted(stage, w);
}
/** Under its middle: a pip for each raider, gold once they stand on it. */
function counted(stage: Stage, w: RaidWarning) {
  const up = stage.state.players.filter(
      (p) => !p.raidBoss && !p.echo && p.hp > 0 && !p.out,
    ),
    { x, y } = shortCount(w),
    g = stage.fx.solid;
  g.fillStyle(STORM.line, 0.85).fillRoundedRect(
    x - up.length * 7.5 - 9,
    y - 12,
    up.length * 15 + 18,
    24,
    10,
  );
  pips(g, x, y, up.length, up.filter((p) => onShortCircuit(w, p)).length);
}
export function drawShort(
  stage: Stage,
  hit: Landing<{ to: Point[]; shared: boolean }>,
) {
  const { cast: c, age, kept } = hit,
    short = stage.state.raid!.stormShort,
    middle = between(c, { x: c.tx, y: c.ty }, 0.5),
    hot = 1 - smooth(age / 0.4),
    left = 1 - smooth((age - 0.6) / 0.5);
  if (!kept.to && short) {
    kept.shared = short.sharers.length > 0;
    kept.to = (
      kept.shared
        ? short.sharers.flatMap((id) => raiderAt(stage, id) ?? [])
        : stage.state.players.filter((p) => !p.raidBoss && !p.echo && p.hp > 0)
    ).map(feetOf);
  }
  layCable(stage, c, 2, {
    alpha: left,
    tint: blend(0xffffff, 0x56607a, smooth((age - 0.15) / 0.35)),
  });
  edges(
    stage,
    c,
    kept.shared === false ? STORM.blue[2] : STORM.gold[2],
    struckEdge(age),
  );
  // To each who shares it, or to everyone.
  const beat = stage.calm ? 1 : Math.floor(age / 0.09),
    reach = stage.calm ? 1 : easeOut(age / 0.08);
  if (hot > 0.02)
    for (const [i, p] of (kept.to ?? []).entries())
      drawJump(
        stage.fx.floorSolid,
        middle,
        between(middle, p, reach),
        i % 2 > 0,
        c.id + beat + i * 9,
        hot,
        kept.shared ? 5 : 8,
      );
  drawStar(
    stage.fx.floorSolid,
    middle.x,
    middle.y,
    mix(30, 66, easeOut(age / 0.12)),
    1 - smooth((age - 0.05) / 0.28),
  );
  if (!stage.calm)
    drawSparks(
      stage,
      thrownRound(
        middle.x,
        middle.y,
        30,
        stage.low ? 7 : 16,
        [110, 320],
        [110, 300],
        c.id,
      ),
      age,
      0.8,
      "both",
    );
}
