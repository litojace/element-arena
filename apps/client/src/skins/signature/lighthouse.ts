import { lerpColor, mix } from "../fx-timing";
import { arc, type Pen, type Pt } from "./shapes";

/**
 * The Spire as a lighthouse, seven stories and a lamp room (summit.ts): round
 * walls striped cream and violet, a gold ledge under every story, light from
 * the upper left. Each story's windows light on their own.
 */
export const STORIES = 7;
const STORY = 19.5;
/** Where the first story starts, over the rock it stands on. */
const FOOT = 12;
/** The lamp's middle, up the tower. */
export const LAMP_UP = FOOT + STORIES * STORY + 14;
/** The very tip of it. */
export const TOWER_TALL = LAMP_UP + 32;

interface Tone {
  ink: number;
  base: number;
  lit: number;
  shade: number;
  deep: number;
}
const INK = 0x2a1740;
const CREAM: Tone = {
  ink: INK,
  base: 0xf0dcc2,
  lit: 0xfffaec,
  shade: 0xc9a5a0,
  deep: 0x9a7590,
};
const VIOLET: Tone = {
  ink: INK,
  base: 0x8252d6,
  lit: 0xb394f6,
  shade: 0x5b33a8,
  deep: 0x422383,
};
const GOLD: Tone = {
  ink: 0x5a320c,
  base: 0xf0b13c,
  lit: 0xffe79c,
  shade: 0xb9761f,
  deep: 0x8c5413,
};
const DUSK = 0x2c1c5a;
const PANE = { off: 0x2b1b52, low: 0xffb73e, top: 0xfff3b8 };
const CRYSTAL = {
  ink: 0x3a1560,
  lit: 0xffe6ff,
  base: 0xe58bff,
  shade: 0x9b45e0,
};

/** A place on the tower: `x` from its middle, `up` over its foot. */
type Place = (x: number, up: number) => Pt;
export interface Tower {
  pen: Pen;
  at: Place;
  u: number;
  plain: boolean;
  /** How far each story's windows are lit, 0 to 1. */
  lit: (story: number) => number;
  /** The lamp, 0 to 1. */
  lamp: number;
}

const half = (up: number) => mix(30, 17, (up - FOOT) / (STORIES * STORY));

/** A stretch of a round wall between two shares of its width (-1 to 1). */
function wall(
  { at }: Tower,
  [k0, k1]: [number, number],
  [low, high]: [number, number],
  [wLow, wHigh]: [number, number],
  bow = 0.16,
): Pt[] {
  const n = Math.max(1, Math.round((k1 - k0) * 5)),
    edge = (up: number, w: number) =>
      Array.from({ length: n + 1 }, (_, i) => {
        const k = mix(k0, k1, i / n);
        return at(k * w, up - w * bow * Math.sqrt(Math.max(0, 1 - k * k)));
      });
  return [...edge(low, wLow), ...edge(high, wHigh).reverse()];
}
/** A round piece, shaded across as light from the upper left falls on it. */
function drum(
  tower: Tower,
  ups: [number, number],
  wide: [number, number],
  tone: Tone,
  dusk = 0,
) {
  const { pen, u } = tower,
    dim = (c: number) => (dusk > 0 ? lerpColor(c, DUSK, dusk) : c);
  pen.solid(wall(tower, [-1, 1], ups, wide), dim(tone.base), tone.ink, 1.7 * u);
  pen.fill(wall(tower, [-0.86, -0.42], ups, wide), dim(tone.lit));
  pen.fill(wall(tower, [0.34, 1], ups, wide), dim(tone.shade));
  pen.fill(wall(tower, [0.76, 1], ups, wide), dim(tone.deep));
}

/** An arched window at a share `k` of the wall's width, narrower to the side. */
function pane(
  tower: Tower,
  k: number,
  low: number,
  w: number,
  size: [number, number],
  on: number,
) {
  const { pen, at, u } = tower,
    turn = Math.sqrt(1 - k * k),
    hw = size[0] * (0.35 + 0.65 * turn),
    x = k * w,
    y = low - w * 0.16 * turn,
    arch = (grow: number, from = 0) => [
      at(x - hw - grow, y - grow * 0.6 + from),
      ...arc({ x: 0, y: 0 }, hw + grow, hw + grow, Math.PI, 0, 5).map((p) =>
        at(x + p.x, y + size[1] - hw + p.y),
      ),
      at(x + hw + grow, y - grow * 0.6 + from),
    ];
  pen.fill(arch(2.3), GOLD.ink);
  pen.fill(arch(1.4), lerpColor(GOLD.shade, GOLD.lit, on));
  pen.fill(arch(0), lerpColor(PANE.off, PANE.low, on));
  if (on > 0.05)
    pen.fill(arch(0, size[1] * 0.42), lerpColor(PANE.off, PANE.top, on));
  if (!tower.plain) pen.line([at(x, y), at(x, y + size[1])], 0.9 * u, GOLD.ink);
}

function story(tower: Tower, i: number) {
  const low = FOOT + i * STORY,
    high = low + STORY,
    w: [number, number] = [half(low), half(high)],
    on = tower.lit(i),
    dusk = 0.34 * (1 - on);
  drum(tower, [low, high], w, i % 2 ? VIOLET : CREAM, dusk);
  // The ledge it stands on.
  drum(tower, [low - 1.6, low + 1.8], [w[0] + 2.6, w[0] + 2.6], GOLD, dusk);
  const mid = (w[0] + w[1]) / 2;
  if (i === 0) {
    pane(tower, 0, low + 2.4, mid, [5.6, 14.6], on);
    for (const k of [-0.66, 0.66])
      pane(tower, k, low + 5.4, mid, [3.4, 9.6], on);
    return;
  }
  for (const k of i % 2 ? [-0.42, 0.42] : [-0.7, 0, 0.7])
    pane(tower, k, low + 5.2, mid, [3.4, 10], on);
}

/** The gallery, the lamp behind its glass, the dome, the Spire's crystal. */
function lampRoom(tower: Tower) {
  const { pen, at, u, lamp, plain } = tower,
    deck = FOOT + STORIES * STORY,
    foot = deck + 5,
    head = foot + 18;
  drum(tower, [deck - 2, deck + 4], [18, 24], CREAM);
  drum(tower, [deck + 3, deck + 6], [25, 25], GOLD);
  // Glass, and the lamp in it.
  pen.solid(
    wall(tower, [-1, 1], [foot, head], [14, 14]),
    lerpColor(PANE.off, 0xffcf5a, lamp),
    INK,
    1.7 * u,
  );
  if (lamp > 0) {
    pen.spot(at(0, LAMP_UP), 11 * u, 0xffeb9a, lamp);
    pen.spot(at(0, LAMP_UP), 6.6 * u, 0xfffef2, lamp);
  }
  for (const k of [-0.96, -0.5, 0.5, 0.96])
    pen.fill(
      wall(tower, [k - 0.06, k + 0.06], [foot, head], [14, 14]),
      GOLD.ink,
    );
  // The rail round the gallery, in front of it.
  const rail = (up: number) =>
    wall(tower, [-1, 1], [up, up], [25, 25]).slice(0, 11);
  if (!plain)
    for (const k of [-1, -0.8, -0.45, 0, 0.45, 0.8, 1]) {
      const up = -25 * 0.16 * Math.sqrt(1 - k * k);
      pen.line(
        [at(k * 25, deck + 5 + up), at(k * 25, deck + 11.5 + up)],
        1.5 * u,
        GOLD.ink,
      );
    }
  pen.line(rail(deck + 11.5), 3.2 * u, GOLD.ink);
  pen.line(rail(deck + 11.8), 1.7 * u, GOLD.lit);
  // The dome.
  drum(tower, [head - 1, head + 2.4], [18, 18], GOLD);
  const dome = (k0: number, k1: number) => [
    ...wall(tower, [k0, k1], [head + 3, head + 3], [16, 16]).slice(
      0,
      Math.max(1, Math.round((k1 - k0) * 5)) + 1,
    ),
    ...[0.55, 0.85, 1].map((h) =>
      at(16 * k1 * Math.sqrt(1 - h * h), head + 3 + 11 * h),
    ),
    ...[0.85, 0.55].map((h) =>
      at(16 * k0 * Math.sqrt(1 - h * h), head + 3 + 11 * h),
    ),
  ];
  pen.solid(dome(-1, 1), VIOLET.base, INK, 1.7 * u);
  pen.fill(dome(-0.84, -0.3), VIOLET.lit);
  pen.fill(dome(0.4, 1), VIOLET.shade);
  // The crystal.
  const top = head + 13;
  pen.solid(
    [at(0, top - 2), at(-4, top + 4), at(0, top + 13), at(4, top + 4)],
    CRYSTAL.base,
    CRYSTAL.ink,
    1.4 * u,
  );
  pen.fill(
    [at(0, top - 2), at(-4, top + 4), at(0, top + 13), at(-0.6, top + 4)],
    CRYSTAL.lit,
  );
  pen.fill(
    [at(0, top - 2), at(4, top + 4), at(0, top + 13), at(1.4, top + 4)],
    CRYSTAL.shade,
  );
}

export function lighthouse(tower: Tower) {
  for (let i = 0; i < STORIES; i++) story(tower, i);
  lampRoom(tower);
}
