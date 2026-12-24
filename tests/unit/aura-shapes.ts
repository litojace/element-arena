import type { CharacterId } from "../../packages/shared/src";
import { AURA_ART_SCALE } from "../../apps/client/src/aura-size";
import { groundEllipse } from "../../apps/client/src/creature-design";
import { footprintScale } from "../../apps/client/src/ground";
import {
  HEAD_ROW_STEP,
  HEAD_SHAPE,
} from "../../apps/client/src/skins/head-shape";
import {
  TRIANGLES,
  type AuraStage,
} from "../../apps/client/src/skins/auras/aura-kit";
import { drawAura } from "../../apps/client/src/skins/auras";
import { AURA_LIFT } from "../../apps/client/src/skins/collection-fx";
import { drawFounderAura } from "../../apps/client/src/skins/founder-aura-fx";

/** One triangle an aura sends a match, round the middle of the floor. */
export interface Drawn {
  front: boolean;
  /** Its three corners. */
  at: number[];
  /** How strong it is, averaged over its corners. */
  alpha: number;
}
/** The floor's flatness on the menus, on the Plaza, and in a fight. */
export const FLOORS = [0.2, 18 / 48, 0.65];

/** A Graphics that knows only what an aura may call in a match. Anything else
 *  is a line or a shape the renderer has to work out itself. */
export function layer(front: boolean, drawn: Drawn[]) {
  let alpha = 1;
  const g: Record<string, unknown> = {
    ...TRIANGLES,
    fillStyle: (_color: number, a = 1) => ((alpha = a), g),
    fillGradientStyle: (...tones: number[]) => (
      (alpha = (tones[4] + tones[5] + tones[6]) / 3),
      g
    ),
    fillTriangle: (...at: number[]) => (drawn.push({ front, at, alpha }), g),
    fillEllipse(x: number, y: number, w: number, h: number, n = 32) {
      const corner = (i: number) => {
        const a = (i / n) * Math.PI * 2;
        return [x + (Math.cos(a) * w) / 2, y + (Math.sin(a) * h) / 2];
      };
      for (let i = 2; i < n; i++)
        drawn.push({
          front,
          at: [...corner(0), ...corner(i - 1), ...corner(i)],
          alpha,
        });
      return g;
    },
  };
  return g as unknown as AuraStage["back"];
}

/** Everything an aura draws at `t` ms. */
export function drawnBy(id: string, on: Partial<AuraStage> = {}): Drawn[] {
  const drawn: Drawn[] = [];
  drawAura(id, {
    back: layer(false, drawn),
    front: layer(true, drawn),
    x: 0,
    y: 0,
    t: 0,
    reduced: false,
    flat: 18 / 48,
    lavish: true,
    ...on,
  });
  return drawn;
}

/** What the Founder aura draws at `t` ms (founder-aura-fx.ts), its rings and
 *  circles as triangles too. Its thin lines of light are left out. */
export function founderDrawnBy({ t, flat }: { t: number; flat: number }) {
  const drawn: Drawn[] = [];
  const pen = (front: boolean) => {
    const g = layer(front, drawn) as unknown as Record<string, unknown>,
      fill = g.fillTriangle as (...at: number[]) => unknown;
    let wide = 1;
    return Object.assign(g, {
      lineStyle: (w: number, color: number, alpha = 1) => (
        (wide = w),
        (g.fillStyle as (...args: number[]) => unknown)(color, alpha)
      ),
      lineBetween: () => g,
      fillCircle: (x: number, y: number, r: number) =>
        (g.fillEllipse as (...at: number[]) => unknown)(x, y, r * 2, r * 2, 12),
      strokeEllipse(x: number, y: number, w: number, h: number) {
        const at = (i: number, by: number) => {
          const a = (i / 48) * Math.PI * 2;
          return [
            x + Math.cos(a) * (w / 2 + by),
            y + Math.sin(a) * (h / 2 + by),
          ];
        };
        for (let i = 0; i < 48; i++) {
          const [out, inside] = [wide / 2, -wide / 2];
          fill(...at(i, out), ...at(i + 1, out), ...at(i, inside));
          fill(...at(i + 1, out), ...at(i + 1, inside), ...at(i, inside));
        }
        return g;
      },
    }) as unknown as AuraStage["back"];
  };
  const [g, front] = [pen(false), pen(true)];
  drawFounderAura(
    { g, front, x: 0, y: 0, t, reduced: false, flat, lift: AURA_LIFT },
    t,
    true,
  );
  return drawn;
}

export const area = ({ at: [ax, ay, bx, by, cx, cy] }: Drawn) =>
  Math.abs((bx - ax) * (cy - ay) - (cx - ax) * (by - ay)) / 2;

/** How far it all reaches from the floor's middle. */
export function reach(drawn: Drawn[]) {
  const out = { side: 0, up: 0, down: 0 };
  for (const { at, alpha } of drawn) {
    if (alpha < 0.02) continue;
    for (let i = 0; i < 6; i += 2) {
      out.side = Math.max(out.side, Math.abs(at[i]));
      out.up = Math.max(out.up, -at[i + 1]);
      out.down = Math.max(out.down, at[i + 1]);
    }
  }
  return out;
}

/** Which cells of a grid a drawing covers: its silhouette, as a player sees
 *  it from afar. */
const CELL = 4;
const COLUMNS = 144 / CELL;
export function silhouette(drawn: Drawn[]): Set<number> {
  const cells = new Set<number>();
  for (const { at, alpha } of drawn) {
    if (alpha < 0.45) continue;
    const [ax, ay, bx, by, cx, cy] = at,
      side = (
        px: number,
        py: number,
        qx: number,
        qy: number,
        x: number,
        y: number,
      ) => (qx - px) * (y - py) - (qy - py) * (x - px);
    const cell = (v: number) => Math.floor(v / CELL);
    for (
      let i = cell(Math.min(ax, bx, cx));
      i <= cell(Math.max(ax, bx, cx));
      i++
    )
      for (
        let j = cell(Math.min(ay, by, cy));
        j <= cell(Math.max(ay, by, cy));
        j++
      ) {
        const [x, y] = [(i + 0.5) * CELL, (j + 0.5) * CELL],
          turns = [
            side(ax, ay, bx, by, x, y),
            side(bx, by, cx, cy, x, y),
            side(cx, cy, ax, ay, x, y),
          ];
        if (turns.every((v) => v >= 0) || turns.every((v) => v <= 0))
          cells.add(j * COLUMNS * 2 + i);
      }
  }
  return cells;
}
/** How much of the feet's place (28 to each side, from 12 up to 4 down) what
 *  is drawn in front of the fighter hides, 0 to 1. */
export function hidesFeet(drawn: Drawn[]) {
  const hidden = silhouette(drawn.filter((d) => d.front));
  let on = 0,
    all = 0;
  for (let x = -7; x < 7; x++)
    for (let y = -3; y < 1; y++) {
      all++;
      if (hidden.has(y * COLUMNS * 2 + x)) on++;
    }
  return on / all;
}
/** Every champion's head from every side, in aura units round the floor's
 *  middle: how low it hangs at `x`, or Infinity where there is none. */
export const HEADS = Object.entries(HEAD_SHAPE).flatMap(([id, views]) => {
  const champion = id as CharacterId,
    unit = AURA_ART_SCALE * footprintScale(champion),
    ground = groundEllipse(champion).cy;
  return Object.entries(views).map(([view, { top, rows }]) => {
    const spans = rows.split(" ").map((row) => row.split(",").map(Number));
    return {
      who: `${id}, ${view}`,
      lowest(x: number) {
        const art = 100 + x * unit,
          row = spans.findLastIndex(([a, b]) => b > a && art >= a && art <= b);
        return row < 0
          ? Infinity
          : (ground - (top + row * HEAD_ROW_STEP)) / unit;
      },
    };
  });
});

/** Beside which champions' faces something behind them, at `x` and `up` over
 *  the floor's middle, would stick out: past the head's edge, above where the
 *  jaw ends there. Behind the head it is hidden, and lower it is clear. */
export function besideFaces(x: number, up: number) {
  return EDGES.filter(
    ({ lowest, edges }) =>
      lowest(x) === Infinity &&
      edges.some(
        ({ at, jaw }) => x * at > 0 && Math.abs(x) > Math.abs(at) && up > jaw,
      ),
  ).map(({ who }) => who);
}
/** Where each head ends to each side, and how high its jaw is there. */
const EDGES = HEADS.map(({ who, lowest }) => ({
  who,
  lowest,
  edges: [-1, 1].map((side) => {
    let at = 0;
    for (let x = 1; x < 90; x++) if (lowest(side * x) < Infinity) at = side * x;
    return { at, jaw: lowest(at) };
  }),
}));

/** How far in from its tip a head seen from the side is a snout, or its back:
 *  what sticks out from behind it there looks as if it touched it. */
const SNOUT = 12;
/** Nearer the middle than this, what is behind the fighter hides behind its
 *  body. */
const BODY = 26;
/** Both ends of every head seen from the side: how low it hangs at `x`, or
 *  Infinity where it doesn't, or where the body is in front. */
export const SNOUTS = HEADS.filter(({ who }) => /left|right/.test(who)).flatMap(
  ({ who, lowest }) =>
    [-1, 1].map((side) => {
      let tip = 0;
      for (let x = 0; x < 90; x += 0.5)
        if (lowest(side * x) < Infinity) tip = x;
      const from = Math.max(BODY, tip - SNOUT);
      return {
        who,
        lowest: (x: number) => (x * side < from ? Infinity : lowest(x)),
      };
    }),
);

/** How much of two silhouettes is the same: 1 for one and the same. */
export function likeness(a: Set<number>, b: Set<number>) {
  let both = 0;
  for (const cell of a) if (b.has(cell)) both++;
  return both / (a.size + b.size - both);
}
