/**
 * The lantern of "Lights On" on the court (docs/story/chapter-3.md, section
 * 8): in someone's hands, on the ground with its time running out, or hung on
 * a post, with the light it throws; and the empty posts, there from the
 * fight's first second. Drawn with the Lantern Yard (raid-gloomshade-art.ts,
 * drawLanternYard) on its layers, from the snapshot (`raid.story.lantern`).
 *
 * The light's edge is the server's own radius; past the real one it spills
 * on, so the shadow that tells it apart (drawTell) falls on lit floor. The lantern never jumps: when
 * it changes hands, is knocked loose or is hung, it crosses over in a moment;
 * its light fades in as it is lit and out as it dies.
 */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import { GLOOMSHADE } from "../../../../../packages/shared/src/raid";
import {
  LANTERN_POSTS,
  type StoryLantern,
} from "../../../../../packages/shared/src/story/lantern";
import { smoothstep } from "../../animation/fade-curves";
import type { LayerAt } from "../../raid-layers";
import { pieceAtlas, stageOn } from "../../raid-piece-stage";
import { poolFlicker } from "../../raid-yard-pieces";
import { keeperHolding } from "../keeper-phase";
import { sinceWon, stepped, steppedTo } from "./inkpurr-ending";
import { FLOOR, SHADOW, TELL_IN, shadowFall } from "./inkpurr";
import { HOOK, LAMP_HEIGHT, lanternPieces } from "./inkpurr-lantern-pieces";

type G = Phaser.GameObjects.Graphics;
type Point = { x: number; y: number };

/** Crossing from one place to the next (s), and how high it hops. */
const CROSS = 0.28;
const HOP = 34;
/** Its light coming up, and dying (s). */
const LIT_IN = 0.4;
const OUT = 0.5;
/** The light it falls in: how far behind the real one, and how bright. */
const SPILL = { behind: 110, alpha: 0.95 };
/** How it is held: this far to the side, its ring this far over the feet. */
const HAND = { x: 32, y: 40 };

/** The night over the yard once its lanterns are out, and how long it takes (s). */
const NIGHT = 0x04061a;
const DARK = 0.58;
const DARK_IN = 1.2;
/** When it fell over the yard `g` draws, and when it began to lift. */
const nights = new WeakMap<G, { fell: number; lifts?: number }>();
/** How much of that night is over the yard `g` draws (0 to 1). */
export function nightOver(g: G, clock: number) {
  const night = nights.get(g);
  if (!night) return 0;
  const { fell, lifts } = night,
    risen = (until: number) => smoothstep(0, DARK_IN, until - fell);
  return lifts === undefined
    ? risen(clock)
    : risen(lifts) * (1 - smoothstep(0, DARK_IN, clock - lifts));
}
/**
 * The same night past the floor: the whole of what a camera can show round
 * it, each strip (x, y, width, height) and its share of the dark. The paper
 * screens stay lit (raid_lantern_yard/plan.py, SCREENS and HOUSE).
 */
const SCREENS = { top: -122, foot: -48 };
/** Its pale gravel and walls take more of the dark than the slate does. */
const OUTSIDE = 1.35;
const PAPER = 0.5;
const ROUND_THE_FLOOR: readonly (readonly [
  ...box: [number, number, number, number],
  share: number,
])[] = [
  [-1000, -700, 3600, 700 + SCREENS.top, OUTSIDE],
  [-1000, SCREENS.top, 938, SCREENS.foot - SCREENS.top, OUTSIDE],
  [-62, SCREENS.top, 732, SCREENS.foot - SCREENS.top, PAPER],
  [670, SCREENS.top, 260, SCREENS.foot - SCREENS.top, OUTSIDE],
  [930, SCREENS.top, 732, SCREENS.foot - SCREENS.top, PAPER],
  [1662, SCREENS.top, 938, SCREENS.foot - SCREENS.top, OUTSIDE],
  [-1000, SCREENS.foot, 3600, -SCREENS.foot, OUTSIDE],
  [-1000, 0, 1000, 900, OUTSIDE],
  [1600, 0, 1000, 900, OUTSIDE],
  [-1000, 900, 3600, 700, OUTSIDE],
];

const ATLAS = "yard-lantern-atlas";
const atlas = (scene: Phaser.Scene) => pieceAtlas(scene, ATLAS, lanternPieces);
/** Paint its atlas now (when a story raid's scene is created). */
export const prewarmLantern = (scene: Phaser.Scene) => void atlas(scene);

/** Where the lantern is drawn: its ring, its light's middle, and what it sorts by. */
interface Spot {
  ring: Point;
  light: Point;
  ground: number;
}
interface Memo {
  /** Whose hands, or which place: a change starts a crossing. */
  place: string;
  from?: Spot;
  crossedAt: number;
  last: Spot;
  litAt: number;
  outAt?: number;
}
const memos = new WeakMap<G, Memo>();

const placeOf = (l: StoryLantern) =>
  l.held !== undefined ? `held:${l.held}` : l.hung ? "hung" : "ground";

function spotOf(
  state: Snapshot,
  l: StoryLantern,
  drawnAt?: (id: string) => Point | undefined,
): Spot {
  const { x, y } = l;
  if (l.held !== undefined) {
    const p = state.players.find((q) => q.id === l.held);
    const at = drawnAt?.(l.held) ?? p ?? l;
    const side = Math.cos(p?.angle ?? 0) < -0.01 ? -1 : 1;
    // Behind its bearer when they face away.
    const away = Math.sin(p?.angle ?? 0) < -0.5;
    return {
      ring: { x: at.x + side * HAND.x, y: at.y - HAND.y },
      light: { x: at.x, y: at.y },
      ground: at.y + (away ? -2 : 2),
    };
  }
  if (l.hung)
    return {
      ring: { x: x + HOOK.x, y: y + HOOK.y },
      light: { x, y },
      ground: y + 31,
    };
  return {
    ring: { x, y: y - LAMP_HEIGHT + 8 },
    light: { x, y },
    ground: y + 8,
  };
}
const between = (a: Point, b: Point, k: number) => ({
  x: a.x + (b.x - a.x) * k,
  y: a.y + (b.y - a.y) * k,
});

/**
 * This frame's posts and lantern. `yard` is the yard's own atlas and the
 * reach its light pieces were painted for; `floor` its floor stage's host.
 */
export function drawStoryLantern(
  g: G,
  state: Snapshot,
  reduced: boolean,
  clock: number,
  yard: { atlas: string; reach: number; low: boolean },
  at?: LayerAt,
  drawnAt?: (id: string) => Point | undefined,
) {
  const raid = state.raid!;
  if (!raid.story) return;
  drawNight(g, keeperHolding(raid), clock);
  const A = atlas(g.scene);
  for (const [i, p] of LANTERN_POSTS.entries()) {
    const key = `story-post-${i}`;
    const post = stageOn(at ? at(key, p.y + 30) : g, `arena-pieces:${key}`);
    post?.put(yard.atlas, "contact", p.x + 2, p.y + 31, { alpha: 0.9 });
    post?.put(A, "hookPost", p.x, p.y);
  }
  const l = raid.story.lantern;
  let m = memos.get(g);
  if (l) {
    const now = spotOf(state, l, drawnAt);
    const place = placeOf(l);
    if (!m || m.outAt !== undefined) {
      m = { place, crossedAt: -1, last: now, litAt: clock };
      memos.set(g, m);
    } else if (m.place !== place)
      Object.assign(m, { place, from: m.last, crossedAt: clock });
    m.last = crossing(m, now, clock, reduced);
  } else if (m) {
    m.outAt ??= clock;
    if (clock - m.outAt > OUT) {
      memos.delete(g);
      return;
    }
  } else return;

  // Its light: up as it is lit, lower as its time on the ground runs out.
  const dying = m.outAt === undefined ? 1 : 1 - (clock - m.outAt) / OUT;
  const left =
    l?.outAt === undefined
      ? 1
      : Math.max(0, (l.outAt - state.time) / (l.lasts ?? 1));
  const lit = smoothstep(0, LIT_IN, clock - m.litAt) * dying;
  const glow = lit * (l ? 0.45 + 0.55 * left : 0.45);
  const { ring, light, ground } = m.last;
  const size = GLOOMSHADE.lightRadius / yard.reach;
  const floor = stageOn(g, "arena-pieces:story-light", g.depth - 0.0005);
  // Twice: the only light in a yard this dark is as bright as four were.
  for (const share of [1, 0.75])
    floor?.put(yard.atlas, `pool${yard.reach}`, light.x, light.y, {
      alpha: share * glow * poolFlicker(clock, 7, reduced),
      sx: size,
      add: true,
    });
  floor?.put(yard.atlas, `rim${yard.reach}`, light.x, light.y, {
    alpha: lit,
    sx: size,
  });
  const real = state.players.find((p) => p.id === raid.bossId);
  const won = sinceWon(g, state, clock) ?? 0;
  if (floor && real)
    drawTell(floor, light, steppedTo(real, stepped(won, reduced)), glow);

  const lamp = stageOn(
    at ? at("story-lantern", ground) : g,
    "arena-pieces:story-lantern",
  );
  if (!lamp) return;
  if (m.place === "ground")
    lamp.put(yard.atlas, "contact", ring.x, light.y + 6, {
      alpha: 0.8 * lit,
      sx: 0.5,
    });
  lamp.put(A, "handLamp", ring.x, ring.y, { alpha: Math.min(1, lit * 1.6) });
  if (!yard.low)
    lamp.put(yard.atlas, "halo", ring.x, ring.y + 23, {
      alpha: 0.8 * glow,
      sx: 0.8,
      add: true,
    });
  // Its time on the ground, round it, as a snuffed lantern's.
  if (l?.outAt !== undefined) {
    const c = { x: ring.x, y: ring.y + LAMP_HEIGHT / 2 };
    lamp.lines.lineStyle(8, 0x0c081a, 0.45).strokeCircle(c.x, c.y, 34);
    lamp.lines
      .lineStyle(5, 0xffd1d6, 0.95)
      .beginPath()
      .arc(c.x, c.y, 34, -Math.PI / 2, -Math.PI / 2 + left * Math.PI * 2, false)
      .strokePath();
  }
}

/**
 * The one tell: the real one's long shadow, away from the lantern, on the
 * light that spills past it. (The copies throw none.)
 */
function drawTell(
  floor: NonNullable<ReturnType<typeof stageOn>>,
  light: Point,
  real: Point,
  glow: number,
) {
  const far = Math.hypot(real.x - light.x, real.y - light.y);
  const shown = glow * smoothstep(0, TELL_IN, GLOOMSHADE.lightRadius - far);
  if (shown <= 0) return;
  const fall = shadowFall(light, real),
    long = Math.hypot(fall.x, fall.y);
  floor.put(
    ATLAS,
    "spill",
    real.x + fall.x * SPILL.behind,
    real.y + fall.y * SPILL.behind,
    { alpha: SPILL.alpha * shown, sy: FLOOR + 0.1, sx: 1, add: true },
  );
  floor.put(ATLAS, "longShadow", real.x, real.y + SHADOW.feet, {
    alpha: shown,
    rot: Math.atan2(fall.y, fall.x),
    sx: long,
    sy: FLOOR / long,
  });
}

/** The yard goes dark as its lanterns die: the one light is the one carried. */
function drawNight(g: G, holding: boolean, clock: number) {
  let night = nights.get(g);
  if (holding) {
    if (!night || night.lifts !== undefined)
      nights.set(g, (night = { fell: clock }));
  } else {
    if (!night) return;
    night.lifts ??= clock;
  }
  const over = DARK * nightOver(g, clock);
  if (!holding && over <= 0) {
    nights.delete(g);
    return;
  }
  const dark = stageOn(g, "arena-pieces:story-night", g.depth - 0.0008)?.lines;
  dark?.fillStyle(NIGHT, over).fillRect(0, 0, 1600, 900);
  for (const [x, y, wide, tall, share] of ROUND_THE_FLOOR)
    dark?.fillStyle(NIGHT, over * share).fillRect(x, y, wide, tall);
}

/** Where it is on its way from the last place to this one. */
function crossing(m: Memo, now: Spot, clock: number, reduced: boolean): Spot {
  const u = (clock - m.crossedAt) / CROSS;
  if (!m.from || u >= 1) {
    m.from = undefined;
    return now;
  }
  const k = smoothstep(0, 1, u);
  const ring = between(m.from.ring, now.ring, k);
  if (!reduced) ring.y -= Math.sin(Math.PI * Math.max(0, u)) * HOP;
  return {
    ring,
    light: between(m.from.light, now.light, k),
    ground: Math.max(m.from.ground, now.ground),
  };
}
