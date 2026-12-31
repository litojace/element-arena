// What makes Link Beam the twins' great one, on High and Medium: the rope
// whips up from both of them as it starts, light runs along it, copper sparks
// come off the floor under it, and it cracks where it snaps.
import { clamp, easeOut, hash, mix, smooth, TAU } from "../kit/motion";
import type { Stage } from "../kit/stage";
import { thrownRound } from "../kit/thrown";
import { drawSparks, drawStar, type Node } from "./current";
import { STORM } from "./palette";
import { between, type Point } from "./twins";

/** The whip: up from both ends, met in the middle by now (s), and down again. */
const MEETS = 0.24,
  DOWN = 0.16;
/** How high each end's wave is, lower between two crooks to stay under their cloths, and how long (px). */
const WAVE = { held: 16, tied: 46 },
  LONG = 62;
/** Light runs from one twin to the other so often, and takes so long (s). */
const EVERY = 0.7,
  RUNS = 0.42,
  FIRST = 0.42;
/** How much of the rope is lit behind it (px). */
const TAIL = 120;
/** A brush with the floor so often, and how long its sparks are seen (s). */
const BRUSH = 0.14,
  SPARKS = 0.34;

/** How far along it each node is, and all of it (px). */
function lengths(nodes: readonly Node[]) {
  const far = [0];
  for (let i = 1; i < nodes.length; i++)
    far.push(
      far[i - 1] +
        Math.hypot(nodes[i].x - nodes[i - 1].x, nodes[i].y - nodes[i - 1].y),
    );
  return far;
}
/** The place `at` px along it. */
function along(nodes: readonly Node[], far: readonly number[], at: number) {
  let i = 1;
  while (i < nodes.length - 1 && at > far[i]) i++;
  const k = clamp((at - far[i - 1]) / (far[i] - far[i - 1] || 1));
  return {
    ...between(nodes[i - 1], nodes[i], k),
    up: mix(nodes[i - 1].up, nodes[i].up, k),
  };
}
/** The rope with its whip in it, `age` seconds after it pulled taut. */
export function whipped(nodes: Node[], age: number, held: boolean): Node[] {
  if (age >= MEETS + DOWN) return nodes;
  const far = lengths(nodes),
    all = far.at(-1)!,
    front = (all / 2) * clamp(age / MEETS),
    // Its two ends stay where the twins hold them.
    high =
      (held ? WAVE.held : WAVE.tied) *
      smooth(age / 0.08) *
      (1 - smooth((age - MEETS) / DOWN)),
    wave = (at: number) => Math.exp(-(((at - front) / LONG) ** 2));
  return nodes.map((n, i) => ({
    ...n,
    up:
      n.up +
      high *
        (wave(far[i]) + wave(all - far[i])) *
        smooth(Math.min(far[i], all - far[i]) / 60),
  }));
}
/** Light running along it to the other twin, a bright head and its tail. */
function drawPulse(stage: Stage, nodes: readonly Node[], age: number) {
  const since = age - FIRST,
    turn = Math.floor(since / EVERY),
    k = (since - turn * EVERY) / RUNS;
  if (since < 0 || k >= 1.35) return;
  const far = lengths(nodes),
    all = far.at(-1)!,
    back = turn % 2 > 0,
    at = (px: number) => along(nodes, far, back ? all - px : px),
    head = Math.min(1, k) * all,
    show = smooth(k * 6) * (1 - smooth((k - 1) / 0.35)),
    bits = 6;
  for (let i = 0; i < bits; i++) {
    const [from, to] = [
      head - (TAIL * i) / bits,
      head - (TAIL * (i + 1)) / bits,
    ];
    if (from <= 0) break;
    const a = at(from),
      b = at(Math.max(0, to)),
      lit = show * (1 - i / bits);
    stage.stand(Math.max(a.y, b.y) + 16, (g) => {
      g.lineStyle(15 - 1.6 * i, STORM.gold[3], 0.5 * lit);
      g.lineBetween(a.x, a.y - a.up, b.x, b.y - b.up);
      g.lineStyle(7 - 0.9 * i, STORM.spark, 0.95 * lit);
      g.lineBetween(a.x, a.y - a.up, b.x, b.y - b.up);
    });
  }
  const p = at(head);
  stage.glow(p.x, p.y - p.up, 62, STORM.gold[2], 0.6 * show);
}
/** Copper sparks where it brushed the floor, a few at a time. */
function drawBrushes(stage: Stage, nodes: readonly Node[], age: number) {
  const far = lengths(nodes),
    now = Math.floor(age / BRUSH);
  for (let i = now; i >= 0 && age - i * BRUSH < SPARKS; i--) {
    if (i * BRUSH < MEETS + DOWN) break;
    const p = along(nodes, far, (0.12 + 0.76 * hash(i * 17)) * far.at(-1)!);
    drawSparks(
      stage,
      thrownRound(p.x, p.y, 5, 4, [60, 170], [70, 170], i * 29),
      age - i * BRUSH,
      SPARKS,
      "copper",
    );
  }
}
/** The two waves meet: a crack of light, and the whole rope slaps the floor. */
function drawCrack(stage: Stage, nodes: readonly Node[], age: number) {
  const since = age - MEETS;
  if (since < 0) return;
  const far = lengths(nodes),
    p = along(nodes, far, far.at(-1)! / 2),
    show = 1 - smooth((since - 0.04) / 0.2);
  if (show > 0.01) {
    flash(stage, { x: p.x, y: p.y - p.up }, since, show, 1);
  }
  const slap = age - MEETS - DOWN * 0.7;
  for (let i = 1; i < nodes.length - 1; i++)
    drawSparks(
      stage,
      thrownRound(nodes[i].x, nodes[i].y, 8, 3, [70, 190], [90, 210], i * 37),
      slap,
      0.42,
      "copper",
    );
}
function flash(
  stage: Stage,
  { x, y }: Point,
  since: number,
  show: number,
  size: number,
) {
  stage.glow(x, y, 135 * size, STORM.gold[2], 0.7 * show);
  drawStar(
    stage.fx.solid,
    x,
    y,
    mix(18, 52, easeOut(since / 0.12)) * size,
    show,
    TAU / 16,
  );
}
/** All of it, over the rope as it lies. */
export function drawRopeShow(
  stage: Stage,
  nodes: readonly Node[],
  age: number,
) {
  drawCrack(stage, nodes, age);
  drawPulse(stage, nodes, age);
  drawBrushes(stage, nodes, age);
}
/** The crack of it snapping, at (x, y) on screen. */
export function drawSnap(stage: Stage, at: Point, age: number) {
  const show = 1 - smooth((age - 0.04) / 0.2);
  if (show > 0.01) flash(stage, at, age, show, 1.15);
}
