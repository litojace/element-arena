/**
 * Rain on a pane, seen from inside: beads that sit, and now and then one
 * grown too heavy, which runs down in fits and leaves its wet track. A drop
 * is a small lens: the sky is at its bottom, and the dark ground on top.
 */
import { rng } from "../../../apps/client/src/story/comic/scenery/paint/brush";
import { WINDOW } from "../engine/set-treehouse";
import { clamp, ease } from "../engine/time";

const luck = rng(907);
const across = () => WINDOW.x + (luck() * 2 - 1) * WINDOW.r;

const BEADS = Array.from({ length: 150 }, () => ({
  x: across(),
  y: WINDOW.y + (luck() * 2 - 1) * WINDOW.r,
  r: 0.35 + 1.5 * luck() ** 3,
}));
/** Drops that run: from where, how far, how long it takes one, and how long
 *  until the next one runs there. */
const RUNNERS = Array.from({ length: 11 }, (_, i) => {
  const runs = 2.6 + luck() * 2.6;
  return {
    x: WINDOW.x + ((i + 0.5 + (luck() - 0.5) * 0.7) / 5.5 - 1) * WINDOW.r,
    y: WINDOW.y - WINDOW.r * (0.2 + luck() * 0.7),
    r: 1.7 + luck() * 1,
    runs,
    every: runs + 1.6 + luck() * 2,
    from: luck() * 9,
    bends: luck() * 7,
    stops: 2 + Math.floor(luck() * 2),
  };
});
type Runner = (typeof RUNNERS)[number];
const FAR = WINDOW.r * 1.9;
/** Seconds its track takes to dry. */
const DRIES = 1.4;

const trackX = ({ x, bends }: Runner, y: number) =>
  x + 1.7 * Math.sin(y * 0.07 + bends) + 0.7 * Math.sin(y * 0.19 + bends * 2);
/** It slows almost to a stop, then lets go again. */
function runsTo({ y, stops }: Runner, k: number) {
  const turns = Math.PI * 2 * stops;
  return y + FAR * k ** 1.3 - (FAR * 0.9 * Math.sin(turns * k)) / turns / 2;
}

/** One drop, `long` times as tall as it is wide. */
function drop(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  long: number,
  flash: number,
) {
  const tall = r * long;
  const path = new Path2D();
  path.moveTo(x, y - tall);
  path.bezierCurveTo(x + r * 0.9, y - tall, x + r, y - tall * 0.1, x + r, y);
  path.bezierCurveTo(x + r, y + r * 1.25, x - r, y + r * 1.25, x - r, y);
  path.bezierCurveTo(x - r, y - tall * 0.1, x - r * 0.9, y - tall, x, y - tall);
  const lens = c.createLinearGradient(0, y - tall, 0, y + r);
  lens.addColorStop(0, "rgba(9,15,34,.72)");
  lens.addColorStop(0.5, "rgba(70,98,158,.5)");
  lens.addColorStop(1, `rgba(214,228,255,${0.86 + 0.14 * flash})`);
  c.fillStyle = lens;
  c.fill(path);
  c.lineWidth = Math.min(0.22, r * 0.16);
  c.strokeStyle = "rgba(8,13,30,.5)";
  c.stroke(path);
  if (r < 0.6) return;
  c.fillStyle = "rgba(255,255,255,.92)";
  c.beginPath();
  c.ellipse(x - r * 0.36, y - tall * 0.42, r * 0.17, r * 0.28, 0.4, 0, 7);
  c.fill();
}
function track(
  c: CanvasRenderingContext2D,
  runner: Runner,
  to: number,
  wet: number,
) {
  const path = new Path2D();
  for (let y = runner.y; y <= to; y += 1.5) path.lineTo(trackX(runner, y), y);
  const fades = (rgb: string, k: number) => {
    const g = c.createLinearGradient(0, runner.y, 0, to);
    g.addColorStop(0, `rgba(${rgb},0)`);
    g.addColorStop(1, `rgba(${rgb},${k * wet})`);
    return g;
  };
  c.lineCap = "round";
  c.lineWidth = runner.r * 1.25;
  c.strokeStyle = fades("12,20,44", 0.42);
  c.stroke(path);
  c.lineWidth = runner.r * 0.78;
  c.strokeStyle = fades("150,178,232", 0.5);
  c.stroke(path);
}
/** The bits it leaves behind on its way, smaller and smaller. */
const LEFT_EVERY = 9;

export function drawGlassDrops(
  c: CanvasRenderingContext2D,
  t: number,
  flash: number,
) {
  for (const { x, y, r } of BEADS) drop(c, x, y, r, 1.15, flash);
  for (const runner of RUNNERS) {
    const { every, from, runs, r, y } = runner;
    const age = (((t + from) % every) + every) % every;
    const k = clamp(age / runs);
    const to = runsTo(runner, ease(k, 0.12, 1));
    const wet = 1 - clamp((age - runs) / DRIES);
    if (to > y + 2 && wet > 0) track(c, runner, to, wet);
    for (let left = y + LEFT_EVERY; left < to - 6; left += LEFT_EVERY)
      drop(c, trackX(runner, left), left, r * 0.34 * wet, 1.1, flash);
    if (k >= 1) continue;
    const swells = ease(age, 0, 0.12 * runs);
    drop(c, trackX(runner, to), to, r * swells, 1.35 + 0.5 * k, flash);
  }
}
