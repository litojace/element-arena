/**
 * What carries the road where there is no stone under it: the dock's posts,
 * the rope bridges from stone to stone, and the marble steps up to the
 * Nest's foot. All on the trail's own line, so the dots the game draws lie
 * on them.
 */
import {
  css,
  ink,
  pen,
  texture,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { form, solid } from "../../../../comic/scenery/paint/heights-form";
import {
  DUSK,
  HEIGHTS,
  lit,
} from "../../../../comic/scenery/paint/heights-light";
import { rockFace } from "../../../../comic/scenery/paint/heights-rock";
import { post } from "../../../../comic/scenery/paint/heights-town";
import { roadYAt } from "../../trail-layout";
import { SHOWN_H, TRAIL_H, type TrailFrame } from "../trail-frame";
import { roadHalf } from "../trail-placement";
import { planksAt } from "./road-look";

const lineY = (frame: TrailFrame, x: number) =>
  roadYAt(frame.layout.bends, x / TRAIL_H) * TRAIL_H;

/** The dock's posts, from under its near edge down into the cloud. */
export function dockPosts(c: Ctx, frame: TrailFrame, to: number) {
  for (let x = 24; x < to; x += 104) {
    const y = lineY(frame, x);
    post(c, x, SHOWN_H + 30, SHOWN_H + 30 - y - roadHalf(y), 15, DUSK);
  }
}

/** How high a bridge's ropes hang over its deck, and its ends' posts. */
const ROPE = 24;
const POST = 42;

/** How far its middle hangs under its ends. */
const SAG = 7;

/** A rope bridge along the road from `x0` to `x1`. */
export function bridge(c: Ctx, frame: TrailFrame, x0: number, x1: number) {
  const steps = 24;
  const edge = (side: -1 | 1) =>
    Array.from({ length: steps + 1 }, (_, i): [number, number] => {
      const x = x0 + ((x1 - x0) * i) / steps;
      const y = lineY(frame, x) + SAG * 4 * (i / steps) * (1 - i / steps);
      return [x, y + side * roadHalf(y) * 0.88];
    });
  const back = edge(-1),
    front = edge(1);
  const rail = (at: readonly [number, number][]) => {
    // Hangers first, then the rope over their heads, drooping between posts.
    const droop = (i: number) => ROPE - 4 * 8 * (i / steps) * (1 - i / steps);
    for (let i = 3; i < steps; i += 3) {
      c.beginPath();
      c.moveTo(at[i][0], at[i][1] + 1);
      c.lineTo(at[i][0], at[i][1] - droop(i));
      ink(c, 2.4, 0.6);
      c.lineWidth = pen(1.5);
      c.strokeStyle = css(lit(HEIGHTS.rope, 0, DUSK));
      c.stroke();
    }
    c.beginPath();
    at.forEach(([x, y], i) =>
      i ? c.lineTo(x, y - droop(i)) : c.moveTo(x, y - droop(i)),
    );
    ink(c, 4.6, 0.7);
    c.lineWidth = pen(3);
    c.strokeStyle = css(lit(HEIGHTS.rope, 0.25, DUSK));
    c.stroke();
    for (const [x, y] of [at[0], at[steps]]) post(c, x, y + 3, POST, 9, DUSK);
  };
  rail(back);
  // The deck: its near side's thickness, then its planks.
  const deck = [...back, ...[...front].reverse()];
  const side = [
    ...front,
    ...[...front].reverse().map(([x, y]): [number, number] => [x, y + 7]),
  ];
  solid(c, side, HEIGHTS.woodDeep, DUSK, { line: 1.6, round: 0.3 });
  c.save();
  trace(c, deck);
  c.clip();
  const ys = deck.map(([, y]) => y);
  const top = Math.min(...ys);
  texture(c, x0, top, x1 - x0, Math.max(...ys) - top, 1.5, (x, y) => [
    ...planksAt(x, y),
    255,
  ]);
  c.restore();
  trace(c, deck);
  ink(c, 1.6, 0.6);
  rail(front);
}

/** Marble steps floating one after another from `x0` to `x1`. */
export function marbleSteps(c: Ctx, frame: TrailFrame, x0: number, x1: number) {
  const n = Math.max(2, Math.round((x1 - x0) / 56));
  const w = ((x1 - x0) / n) * 0.9;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    marbleStep(c, x, lineY(frame, x) + (i % 2 ? 3 : -3), w, 31 + i);
  }
}

/** One: a worn slab seen from above, its broken belly under it. */
function marbleStep(c: Ctx, x: number, y: number, w: number, seed: number) {
  const ry = w * 0.33,
    thick = 8;
  const belly: [number, number][] = [[x + w * 0.47, y + 4]];
  const teeth = 6;
  for (let i = 0; i <= teeth; i++) {
    const t = i / teeth;
    const body = Math.sin(Math.PI * (0.12 + t * 0.76));
    belly.push([
      x + w * (0.44 - t * 0.88),
      y + ry * 0.9 * body + thick + body * (i % 2 ? 24 + (seed % 3) * 5 : 11),
    ]);
  }
  belly.push([x - w * 0.47, y + 4]);
  c.save();
  trace(c, belly);
  c.clip();
  rockFace(c, { x: x - w / 2, y, w, h: ry + 44 }, DUSK, { seed, k: 0.5 });
  c.restore();
  trace(c, belly);
  ink(c, 1.6, 0.5);
  const slab = (dy: number, col = HEIGHTS.marble, line = 1.8) =>
    form(
      c,
      (p) => {
        p.beginPath();
        p.ellipse(x, y + dy, w / 2, ry, 0, 0, Math.PI * 2);
      },
      { x: x - w / 2, y: y + dy - ry, w, h: ry * 2 },
      col,
      DUSK,
      { line, seed, grain: 0.5 },
    );
  slab(thick, HEIGHTS.marbleShade);
  slab(0);
}
