/**
 * The box comes down: a thing thrown so high falls faster and faster, right
 * into slow time, which stops it like a net. Then it sinks as it likes.
 * (The owner, 29 December: it was slow before the skill began.)
 */
import { clamp, ease, mix } from "../../engine/time";
import { FLIES_S, TURNED_IN_THE_NET } from "./the-flight";
import { CAUGHT, LANDING } from "./the-road";
import { SLOTH } from "./sloth-time";
import { SPINS, THE_FLIGHT } from "./the-trip";

/** As it is caught, in the place's units a second. */
const FALLS = THE_FLIGHT.pace(FLIES_S);
/** It comes into the picture about so long before it is caught. */
const IN_SIGHT = 0.4;

/** What is left of the fall `t` seconds in. */
export const left = (t: number) => Math.max(0, SLOTH.bubble - t);
/** How far it is down on slow time's own way, 0 to 1. */
const sunk = (t: number) =>
  clamp((t - SLOTH.bubble) / (SLOTH.lands - SLOTH.bubble));
export const settledAt = (t: number) => ease(sunk(t), 0, 1);
/** Stopped within four frames: it goes on so far into the net, and the net
 *  gives it back. */
const NET = { gives: 0.105 } as const;
export function givesAt(t: number) {
  const since = Math.max(0, t - SLOTH.bubble);
  return (
    FALLS.y * since * Math.exp(-since / NET.gives) * (1 - ease(since, 0.3, 0.7))
  );
}
/** Its own way in slow time, without the net's give. */
function floats(t: number) {
  const k = sunk(t);
  return {
    x: mix(CAUGHT.x, LANDING.x, settledAt(t)),
    y: mix(CAUGHT.y, LANDING.y, mix(k, settledAt(t), 0.5)),
  };
}
export function fallsAt(t: number) {
  if (left(t) > 0) return THE_FLIGHT.at(FLIES_S - left(t));
  const { x, y } = floats(t);
  return { x, y: y + givesAt(t) };
}
export function turnAt(t: number) {
  if (left(t) > 0) return TURNED_IN_THE_NET - SPINS * left(t);
  const k = sunk(t),
    since = t - SLOTH.bubble;
  // (It goes on round a little in the net.)
  const goesOn =
    SPINS * 0.5 * since * Math.exp(-since / NET.gives) +
    0.03 * Math.sin((t - SLOTH.bubble) * 2) * (1 - k);
  return TURNED_IN_THE_NET * (1 - ease(k, 0.1, 0.95)) + goesOn;
}
/** Slow time opens under it a moment before, where it will be caught, and
 *  hangs there like a net: down with it only in part. */
const OPENS = { from: SLOTH.bubble - 0.14, to: SLOTH.bubble + 0.03 } as const;
const MIDDLE = 34,
  ROUND = 86;
export function bubbleAt(t: number) {
  const { x, y } = floats(t),
    gives = givesAt(t);
  return {
    ...{ x, y: y - MIDDLE + 0.5 * gives, round: ROUND },
    /** So much taller than wide while it holds the fall. */
    long: 1 + 0.5 * (gives / ROUND),
    /** (It closes round what falls in.) */
    grown: mix(1.35, 1, ease(t, OPENS.from, OPENS.to)),
    shown:
      ease(t, OPENS.from, OPENS.to - 0.02) *
      (1 - ease(t, SLOTH.lands - 0.22, SLOTH.lands + 0.02)),
  };
}

/** Two short lines of air behind it as it falls. */
const LINES = [
  { across: -25, long: 46, up: 92 },
  { across: 22, long: 34, up: 100 },
] as const;
export function drawFallsLines(c: CanvasRenderingContext2D, t: number) {
  const shown =
    ease(t, SLOTH.bubble - IN_SIGHT, SLOTH.bubble - 0.3) *
    (1 - ease(t, SLOTH.bubble - 0.02, SLOTH.bubble + 0.08));
  if (shown <= 0) return;
  const { x, y } = fallsAt(Math.min(t, SLOTH.bubble)),
    leans = FALLS.x / FALLS.y;
  c.save();
  for (const { across, long, up } of LINES) {
    const foot = { x: x + across - leans * up, y: y - up },
      head = { x: foot.x - leans * long, y: foot.y - long };
    const g = c.createLinearGradient(foot.x, foot.y, head.x, head.y);
    g.addColorStop(0, `rgba(255,250,232,${0.75 * shown})`);
    g.addColorStop(1, "rgba(255,250,232,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(foot.x - 1.7, foot.y);
    c.quadraticCurveTo(foot.x, foot.y + 3, foot.x + 1.7, foot.y);
    c.lineTo(head.x, head.y);
    c.closePath();
    c.fill();
  }
  c.restore();
}
