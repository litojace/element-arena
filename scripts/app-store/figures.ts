/**
 * The champions and pets round the App Store screenshots
 * (docs/app-store-screenshots.md), drawn the way the v8 key art draws them
 * (docs/store/creative-assets.md): the game's own art with its own 0.8 line
 * (creatureSvg, petSvgById), no sticker edge and no shadow stuck to the
 * figure. Each one acts: a pose turned round the match rig's joints
 * (store-art/pose.ts), a mood, a lean or a jump. A figure that stands on the
 * strip's floor casts its shadow on it (store-art/v8/shadows.ts); one in
 * the air casts none.
 */
import type { CharacterId } from "../../packages/shared/src/index";
import {
  creatureSvg,
  type AnyMood,
  type SkinLook,
} from "../../apps/client/src/creature-design";
import { petSvgById } from "../../apps/client/src/pets/pet-art";
import type { Pose } from "../store-art/pose";
import { INK, fig, px } from "../store-art/v7/kit";
import { both, groupSpan, noGroundShadow } from "../store-art/v8/perform";
import { castShadows, figureShadows, type Cast } from "../store-art/v8/shadows";
import { inThisBody, staysHeld } from "./arms";
import type { Ctx } from "./compose";
import { ROAD_WIDTH, SIGHT, roadY } from "./road";

/**
 * Where the strip's floor starts, as a share of the canvas height: its
 * horizon. Every figure that stands stands below it.
 */
export const floorTop = (c: Pick<Ctx, "ipad">) => (c.ipad ? 0.68 : 0.78);

/**
 * The strip's one light: high, in front and to the left of the camera, so
 * every shadow falls back across the floor and a little to the right
 * (shadows.ts leans a shadow left for a positive lean).
 */
export const LIGHT: Cast = { lean: -0.42, length: 0.22, dark: 0.42 };
/** A spotlight right overhead (the Shop's line-up): a short shadow straight back. */
export const SPOTLIT: Cast = { lean: 0, length: 0.12, dark: 0.5 };

/**
 * An arm lifted out to its own side, in degrees from hanging down. How a
 * champion's own arm, wing or fin gets there is arms.ts's job.
 */
const up = (arm: "armL" | "armR", turn: number) =>
  arm === "armL" ? turn : -turn;

/** The acts, as poses round the match rig's joints (front view unless named). */
export const ACTS = {
  /** Both paws up, head back. */
  cheer: { armL: up("armL", 105), armR: up("armR", 105), head: -6 },
  /** A paw up and out, head tipped towards it. */
  wave: { armR: up("armR", 100), head: 8 },
  /** A paw straight out to our right (mirror the figure for our left). */
  point: { armR: up("armR", 88), head: 5 },
  /** Fists up, feet apart: ready for it. */
  guard: {
    armL: up("armL", 70),
    armR: up("armR", 70),
    legL: 14,
    legR: -14,
  },
  /** In profile: a fist thrown forward, the back foot pushing off. */
  punch: { armL: -70, armR: 40, legL: -25, legR: 20, head: -4 },
  /** In profile: a front kick, the tail swung for balance. */
  kick: { legL: -55, armL: -40, armR: 50, tail: 15 },
  /** Arms out wide for balance, a foot up: mid-leap. */
  leap: {
    armL: up("armL", 80),
    armR: up("armR", 95),
    legL: -22,
    legR: 18,
    head: -5,
  },
  /** Head tipped, a paw out: "huh?" */
  shrug: { armL: up("armL", 60), armR: up("armR", 60), head: 12 },
  /** Swaying on its feet: a paw out to our left, head tipped over the other way. */
  sway: { armL: up("armL", 62), legL: 14, legR: 10, head: -13 },
  /** Standing easy, paws where they rest, head tipped a little: nothing bothers it. */
  chill: { legL: 6, legR: -6, head: -7 },
  /** A paw up high to our right, for a neighbour's (mirror the neighbour). */
  highFive: { armR: up("armR", 100), armL: up("armL", 25), head: 10 },
  /** Knees tucked, paws up: a jump for joy. */
  tuck: {
    armL: up("armL", 95),
    armR: up("armR", 95),
    legL: -35,
    legR: 35,
    head: -8,
  },
  /**
   * Three-quarter view, leaning into a leap to our right: the near paw
   * reaching out, the legs and tail trailing (looked at against profile
   * views, 16 Dec: from the side these champions' limbs hide under the head).
   */
  reach: {
    armR: up("armR", 95),
    armL: up("armL", 50),
    legL: 40,
    legR: 10,
    tail: -30,
    head: 10,
  },
  /**
   * Three-quarter view, charging to our right: the near paw out ahead, the
   * other held low (and holding on, for a champion with a prop in it).
   */
  charge: {
    armR: up("armR", 95),
    armL: { r: 15 },
    legL: 40,
    legR: 10,
    tail: -30,
    head: 10,
  },
  /** A paw to the brow: "reporting for duty". */
  salute: { armR: up("armR", 105), head: -4 },
  /** One paw up, the other held out, feet apart: "come on, then". */
  dare: {
    armL: up("armL", 62),
    armR: up("armR", 105),
    legL: 12,
    legR: -12,
    head: 8,
  },
  /** A dance move: one paw up, the other out, a foot kicked up. */
  dance: {
    armR: up("armR", 100),
    armL: up("armL", 35),
    legL: -30,
    legR: 8,
    head: 14,
  },
  /** A little bow, head down, paws at the sides. */
  bow: {
    head: { r: 0, dy: 10 },
    armL: { r: -20 },
    armR: { r: 20 },
    body: { dy: 4 },
  },
  /** A big stretch, both paws up, head back. */
  stretch: {
    armL: up("armL", 100),
    armR: up("armR", 100),
    head: -14,
    legL: 10,
    legR: -10,
  },
  /** A foot stamped up, paws out: "let's go". */
  stomp: { legL: -40, armL: up("armL", 60), armR: up("armR", 80), head: -6 },
  /** In profile: tiptoeing, paws forward, head low. */
  sneak: { armL: -60, armR: -40, legL: -20, legR: 25, head: 10 },
  /** In profile: walking, mid-step. */
  walk: { legL: -18, legR: 14, armL: 20, head: -6 },
  /** A paw half out, head tipped: thinking it over. */
  think: { armR: up("armR", 60), head: 12 },
  /**
   * A hop with one paw up, knees tucked, the other paw low and holding on
   * (to a prop, for a champion that carries one).
   */
  hop: {
    armL: up("armL", 100),
    armR: { r: 15 },
    legL: -35,
    legR: 35,
    head: -6,
  },
  /** Paws up, flinching back. */
  scared: {
    armL: up("armL", 90),
    armR: up("armR", 90),
    legL: 10,
    legR: -10,
    head: -10,
  },
} satisfies Record<string, Pose>;

/** Each act's name, for the checks below and their messages. */
const ACT_NAME = new Map<Pose, string>(
  Object.entries(ACTS).map(([name, pose]) => [pose as Pose, name]),
);
const MIRRORED = new Map<Pose, Pose>();
/**
 * An act done with the other side (left arm for right, left leg for
 * right): the same act, so it counts as one in the repeat check. With
 * `flip` it looks the same way round, its other paw doing the work, for a
 * champion whose prop is in the paw the act would raise.
 */
export function mirrored(pose: Pose): Pose {
  const done = MIRRORED.get(pose);
  if (done) return done;
  const turn = (v: Pose[keyof Pose]) =>
    v === undefined
      ? undefined
      : typeof v === "number"
        ? -v
        : {
            ...v,
            r: v.r === undefined ? undefined : -v.r,
            dx: v.dx === undefined ? undefined : -v.dx,
          };
  const swap: Record<string, string> = {
    armL: "armR",
    armR: "armL",
    legL: "legR",
    legR: "legL",
  };
  const out: Pose = {};
  for (const [part, v] of Object.entries(pose) as [
    keyof Pose,
    Pose[keyof Pose],
  ][])
    out[(swap[part] ?? part) as keyof Pose] = swap[part]
      ? turn(v)
      : (v as never);
  MIRRORED.set(pose, out);
  ACT_NAME.set(out, actName(pose));
  return out;
}

/**
 * The part a champion holds its prop in (`data-held` in its art: Astrabun's
 * mallet in the right paw, Pyranda's chestnut in both, Duskveil's lantern on
 * its tail), or none: the prop turns with that part.
 */
const HELD = new Map<string, string | null>();
function heldPart(
  id: CharacterId,
  dir: "down" | "left" | "up",
  look?: SkinLook,
) {
  const key = `${id}|${dir}|${look?.skin ?? ""}`;
  if (HELD.has(key)) return HELD.get(key)!;
  const svg = creatureSvg(id, dir, undefined, undefined, "happy", look ?? null);
  let found: string | null = null;
  for (const part of ["armR", "armL", "tail"]) {
    if (!svg.includes(`<g class="fighter-${part}"`)) continue;
    const g = groupSpan(svg, `fighter-${part}`);
    if (svg.slice(g.start, g.end).includes('data-held="1"')) found = part;
  }
  HELD.set(key, found);
  return found;
}
/**
 * Physics for a prop in a paw: turned further than this (degrees) from
 * where the champion holds it, it swings behind the head, which is drawn
 * over the arms, and reads as stuck to the head (owner, 16 Dec, Astrabun's
 * mallet). A pose that needs that paw up uses the other one (mirrored).
 */
const PROP_SWING = 45;
const actName = (pose: Pose | undefined) =>
  (pose && ACT_NAME.get(pose)) ?? JSON.stringify(pose ?? {});

/**
 * Every figure in a set acts its own way (owner, 16 Dec: "biểu cảm và hành
 * động ... đa dạng và unique, đừng bị lặp lại"): no two champions on one
 * device's ten shots share an act and a mood. Keyed by the canvas size,
 * so the iPhone and iPad sets are checked apart; a shot laid out again
 * (startShot) clears its own entries first.
 */
const CAST = new Map<string, Map<string, string>>();
/**
 * Where every figure of a set was laid, per canvas size, for the cast sheet
 * (cast-sheet.ts): its shot, name, act and mood, and its box in px.
 */
export const CAST_LOG = new Map<
  string,
  {
    shot: number;
    id: string;
    act: string;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  }[]
>();
function logCast(
  c: Ctx,
  id: string,
  act: string,
  x: number,
  y: number,
  h: number,
) {
  const device = `${c.width}x${c.height}`;
  const log = CAST_LOG.get(device) ?? [];
  CAST_LOG.set(device, log);
  log.push({
    shot: c.index + 1,
    id,
    act,
    x0: x - h * 0.62,
    x1: x + h * 0.62,
    y0: y - h * 1.08,
    y1: y + h * 0.08,
  });
}
export function startShot(c: Ctx) {
  const log = CAST_LOG.get(`${c.width}x${c.height}`);
  if (log)
    CAST_LOG.set(
      `${c.width}x${c.height}`,
      log.filter((e) => e.shot !== c.index + 1),
    );
  PROPS.delete(`${c.width}x${c.height}#${c.index}`);
  SCREENS.delete(`${c.width}x${c.height}#${c.index}`);
  LABELS.delete(`${c.width}x${c.height}#${c.index}`);
  FIGURES.delete(`${c.width}x${c.height}#${c.index}`);
  const set = CAST.get(`${c.width}x${c.height}`);
  if (!set) return;
  for (const [key, where] of set)
    if (where.startsWith(`shot ${c.index + 1}:`)) set.delete(key);
}
function castOnce(c: Ctx, id: string, pose: Pose | undefined, mood: AnyMood) {
  const device = `${c.width}x${c.height}`;
  const set = CAST.get(device) ?? new Map<string, string>();
  CAST.set(device, set);
  const key = `${actName(pose)} / ${mood}`;
  const here = `shot ${c.index + 1}: ${id}`;
  const before = set.get(key);
  if (before)
    throw new Error(
      `app store shots (${device}): ${here} repeats "${key}", already ${before}; give it an act or mood of its own`,
    );
  set.set(key, here);
}
/** Props in this shot no figure may touch (keepClear), in px. */
const PROPS = new Map<
  string,
  { name: string; x0: number; y0: number; x1: number; y1: number }[]
>();
/**
 * A prop (a sticker, a speech bubble) that figures keep
 * clear of by at least 2 u (about 24 px on the iPhone): a figure touching
 * it would look as if it held it up or hid behind it. finishShot checks.
 */
export function keepClear(
  c: Ctx,
  name: string,
  r: { x0: number; y0: number; x1: number; y1: number },
) {
  const key = `${c.width}x${c.height}#${c.index}`;
  PROPS.set(key, [...(PROPS.get(key) ?? []), { name, ...r }]);
}
/**
 * The real game screens in this shot (their playfield, inside the bezel)
 * and the words laid over the shot (stickers), to keep the words off the
 * game: a sticker may sit on a screen's edge or corner, not over its play.
 */
const SCREENS = new Map<
  string,
  { x0: number; y0: number; x1: number; y1: number }[]
>();
const LABELS = new Map<
  string,
  { name: string; x0: number; y0: number; x1: number; y1: number }[]
>();
export function gameScreen(
  c: Ctx,
  r: { x0: number; y0: number; x1: number; y1: number },
) {
  const key = `${c.width}x${c.height}#${c.index}`;
  SCREENS.set(key, [...(SCREENS.get(key) ?? []), r]);
}
export function label(
  c: Ctx,
  name: string,
  r: { x0: number; y0: number; x1: number; y1: number },
) {
  const key = `${c.width}x${c.height}#${c.index}`;
  LABELS.set(key, [...(LABELS.get(key) ?? []), { name, ...r }]);
}
/** How far into a game screen a sticker may reach (its frame and corner), in u. */
const ON_SCREEN_EDGE = 2.5;
/** The figures laid in this shot, to check against its props once it is whole. */
const FIGURES = new Map<
  string,
  { id: string; x: number; y: number; h: number }[]
>();
function placed(c: Ctx, id: string, x: number, y: number, h: number) {
  const key = `${c.width}x${c.height}#${c.index}`;
  FIGURES.set(key, [...(FIGURES.get(key) ?? []), { id, x, y, h }]);
}
/**
 * Once a shot is laid out (compose.ts page): throws when a figure touches
 * one of its props (a sticker, a bubble, a heart) with
 * less than 2 u of air between them. A figure's box: 0.45 of its height
 * either side of its feet, its height up.
 */
export function finishShot(c: Ctx) {
  const key = `${c.width}x${c.height}#${c.index}`;
  const edge = ON_SCREEN_EDGE * c.u;
  for (const l of LABELS.get(key) ?? [])
    for (const g of SCREENS.get(key) ?? [])
      if (
        l.x1 > g.x0 + edge &&
        l.x0 < g.x1 - edge &&
        l.y1 > g.y0 + edge &&
        l.y0 < g.y1 - edge
      )
        throw new Error(
          `app store shot ${c.index + 1} (${c.width}x${c.height}): the ${l.name} covers the game screen's play; keep it on the frame's edge at most`,
        );
  const m = 2 * c.u;
  for (const f of FIGURES.get(key) ?? [])
    for (const p of PROPS.get(key) ?? [])
      if (
        f.x + f.h * 0.45 > p.x0 - m &&
        f.x - f.h * 0.45 < p.x1 + m &&
        f.y > p.y0 - m &&
        f.y - f.h < p.y1 + m
      )
        throw new Error(
          `app store shot ${c.index + 1} (${c.width}x${c.height}): ${f.id} touches the ${p.name}; keep ${(m / c.u).toFixed(0)} u of air round it`,
        );
  roadInSight(c, [
    ...(PROPS.get(key) ?? []),
    ...(SCREENS.get(key) ?? []).map((g) => ({ name: "game screen", ...g })),
  ]);
}
/**
 * Throws when a prop or a screen of this shot covers the gold road beside a seam
 * (road.ts), where it must join the next picture's in plain sight. (A figure's box is
 * much wider than its art: seams.spec.ts checks those in the picture.)
 */
function roadInSight(c: Ctx, over: (Box & { name: string })[]) {
  const W = c.width;
  const half = (ROAD_WIDTH.ink / 2) * c.u;
  const run = SIGHT * c.u;
  const edges = [
    ...(c.index > 0 ? [{ seam: c.index, x0: 0, x1: run }] : []),
    ...(c.index < c.count - 1
      ? [{ seam: c.index + 1, x0: W - run, x1: W }]
      : []),
  ];
  for (const e of edges) {
    const y = roadY(c, e.seam * W);
    if (y === null)
      throw new Error(`app store shots: no road across seam ${e.seam}`);
    for (const o of over)
      if (o.x1 > e.x0 && o.x0 < e.x1 && o.y1 > y - half && o.y0 < y + half)
        throw new Error(
          `app store shot ${c.index + 1} (${W}x${c.height}): ${o.name} covers the road at seam ${e.seam}; keep its ${SIGHT} u beside the seam clear`,
        );
  }
}
/**
 * Physics: a figure standing on the floor leans no more than this (degrees)
 * or it would topple; one in the air may turn as it likes.
 */
const STANDING_LEAN = 10;

export type Actor = {
  /** Centre of its feet (or, in the air, of the floor under it), as fractions of the canvas. */
  x: number;
  y: number;
  /** Height in u. */
  h: number;
  dir?: "down" | "left" | "up";
  /** Mirror (a "left" profile then faces right). */
  flip?: boolean;
  mood?: AnyMood;
  pose?: Pose;
  look?: SkinLook;
  /** Lean, in degrees, round its feet. */
  rot?: number;
  /** Where the floor it stands on begins, in a scene of the shot's own (the strip's floor: floorTop). */
  floor?: number;
  /**
   * How high off the floor, in u. Over the floor its shadow stays on the
   * floor under it, fainter the higher it goes; above the floor's horizon
   * (nothing under it in the picture) it casts none.
   */
  air?: number;
  /** Its shadows (LIGHT unless given; [] for none). */
  casts?: Cast[];
  z?: number;
  /** A last change to its drawing. */
  tweak?: (svg: string) => string;
};

/** A champion acting: its own art, posed, with its shadow on the floor under it. */
export function actor(c: Ctx, id: CharacterId, o: Actor) {
  const h = o.h * c.u;
  const x = o.x * c.width;
  const ground = o.y * c.height;
  const lift = (o.air ?? 0) * c.u;
  const z = o.z ?? 5;
  clearOfSeams(c, id, figureBox(x, ground - lift, h));
  inPicture(c, id, x, h);
  const floor = o.floor ?? floorTop(c);
  const overFloor = o.y >= floor;
  if (overFloor) shadowOnFloor(c, id, { x, ground, h, lift }, floor);
  castOnce(c, id, o.pose, o.mood ?? "happy");
  const held = heldPart(id, o.dir ?? "down", o.look);
  const turnOf = (v: Pose[keyof Pose]) =>
    v === undefined ? 0 : typeof v === "number" ? v : (v.r ?? 0);
  if (
    held &&
    staysHeld(id, held, o.dir ?? "down") &&
    Math.abs(turnOf(o.pose?.[held as keyof Pose])) > PROP_SWING
  )
    throw new Error(
      `app store shot ${c.index + 1}: ${id} holds its prop in ${held}, and "${actName(o.pose)}" turns it ${turnOf(o.pose?.[held as keyof Pose])} degrees: the prop would swing behind its head; use mirrored() with flip, or an act that keeps that paw low`,
    );
  placed(c, id, x, ground - lift, h);
  logCast(
    c,
    id,
    `${actName(o.pose)} / ${o.mood ?? "happy"}`,
    x,
    ground - lift,
    h,
  );
  if (!o.air && Math.abs(o.rot ?? 0) > STANDING_LEAN)
    throw new Error(
      `app store shot ${c.index + 1}: ${id} stands leaning ${o.rot} degrees and would fall (at most ${STANDING_LEAN} on the floor)`,
    );
  const body = inThisBody(id, o.pose ?? {}, o.dir ?? "down");
  const look = {
    x,
    y: ground - lift,
    h,
    dir: o.dir ?? "down",
    flip: o.flip,
    mood: o.mood ?? "happy",
    pose: body.pose,
    arms: body.arms,
    look: o.look,
    rot: o.rot,
    tweak: both(noGroundShadow, ...body.tweaks, ...(o.tweak ? [o.tweak] : [])),
    edge: "none" as const,
    whole: true,
    shadow: false,
  };
  // In the air, the shadow is the figure's own, on the floor under it,
  // fading as it rises.
  const fade = lift ? Math.max(0.5, 1 - lift / (2 * h)) : 1;
  const casts = (o.casts ?? [LIGHT]).map((k) => ({
    ...k,
    dark: k.dark * fade,
  }));
  return (
    (overFloor ? figureShadows(id, { ...look, y: ground }, casts, z - 1) : "") +
    fig(id, { ...look, z })
  );
}

/**
 * The gold medallion on seam k (between shot k and k + 1), in the strip's px:
 * at the top on both sides of the story (seams 0 and 1), then low and high
 * in turn, so each later shot keeps the corners it was laid out for.
 */
export const seamMedallion = (
  c: Pick<Ctx, "width" | "height" | "u">,
  k: number,
) => ({
  x: (k + 1) * c.width,
  y: k === 0 || k % 2 ? c.height * 0.08 : c.height * 0.9,
  r: 15 * c.u,
});
/** A box in this shot's px. */
export type Box = { x0: number; x1: number; y0: number; y1: number };
/** The box of a figure h tall with its feet at (x, y): the art's width either side, its height up. */
const figureBox = (x: number, y: number, h: number): Box => ({
  x0: x - h * 0.45,
  x1: x + h * 0.45,
  y0: y - h,
  y1: y,
});
/**
 * The box of the floor shadow a figure h tall casts from its feet at
 * (x, y) by LIGHT: the figure flattened to LIGHT.length of its height and
 * leant back by LIGHT.lean (castShadows), plus its soft edge.
 */
const shadowBox = (x: number, y: number, h: number): Box => {
  const rise = h * LIGHT.length * 1.15;
  return {
    x0: x - h * 0.45 + Math.min(0, LIGHT.lean) * rise,
    x1: x + h * 0.45 + Math.max(0, LIGHT.lean) * rise,
    y0: y - rise,
    y1: y + h * 0.03,
  };
};
/**
 * Throws when a figure, its floor shadow, a sticker or a bubble would lie
 * on one of this shot's seam medallions, so the strip joins cleanly and
 * nothing hides under one or covers one (owner's LEAD, 16 Dec).
 */
export function clearOfSeams(c: Ctx, what: string, box: Box) {
  for (const k of [c.index - 1, c.index]) {
    if (k < 0 || k > c.count - 2) continue;
    const m = seamMedallion(c, k);
    const mx = m.x - c.index * c.width;
    const near = {
      x: Math.max(box.x0, Math.min(mx, box.x1)),
      y: Math.max(box.y0, Math.min(m.y, box.y1)),
    };
    if (Math.hypot(near.x - mx, near.y - m.y) < m.r + 1.5 * c.u)
      throw new Error(
        `app store shot ${c.index + 1}: ${what} at x ${(box.x0 / c.width).toFixed(3)}–${(box.x1 / c.width).toFixed(3)}, y ${(box.y0 / c.height).toFixed(3)}–${(box.y1 / c.height).toFixed(3)} overlaps the medallion on seam ${k + 1} (${c.width}x${c.height})`,
      );
  }
}

/** A figure's drawing reaches at least this far either side of its middle, in its own heights. */
const HALF_BODY = 0.3;
/** Throws when a figure h tall at x would be cut by the picture's side: the next picture never carries it on. */
function inPicture(c: Ctx, id: string, x: number, h: number) {
  if (x < HALF_BODY * h || x > c.width - HALF_BODY * h)
    throw new Error(
      `app store shot ${c.index + 1}: ${id} at x ${(x / c.width).toFixed(3)} is cut by the picture's side (${c.width}x${c.height}): bring it in`,
    );
}

/**
 * How high a figure over the floor may be, in its own heights, above the
 * shadow it casts there: higher, the shadow reads as an orphan under a
 * floating figure (owner's LEAD, 16 Dec and 1 Jan: Sunbara and Coilemur on
 * the FFA shot, over shadows that seemed to lie on nothing).
 */
export const MAX_JUMP = 0.6;
/**
 * Throws unless the floor shadow a figure h tall casts from its feet at
 * (x, ground) lies whole on the floor, in sight: below the floor's
 * horizon (never up the wall behind it) and clear of the seam medallions,
 * and the figure `lift` px over it is no more than MAX_JUMP of its height
 * up.
 */
function shadowOnFloor(
  c: Ctx,
  id: string,
  {
    x,
    ground,
    h,
    lift,
  }: { x: number; ground: number; h: number; lift: number },
  floor = floorTop(c),
) {
  if (lift > MAX_JUMP * h)
    throw new Error(
      `app store shot ${c.index + 1}: ${id} is ${(lift / h).toFixed(2)} of its height above its shadow (at most ${MAX_JUMP}, ${c.width}x${c.height}): bring it down, or up above the floor's horizon, where it casts none`,
    );
  const box = shadowBox(x, ground, h);
  if (box.y0 < floor * c.height)
    throw new Error(
      `app store shot ${c.index + 1}: ${id}'s shadow reaches y ${(box.y0 / c.height).toFixed(3)}, above the floor's horizon at ${floor} (${c.width}x${c.height}): stand it nearer`,
    );
  clearOfSeams(c, `${id}'s shadow`, box);
}

/**
 * How far in from this shot's left or right edge (a share of its width) a
 * figure h u tall must stand to clear that seam's medallion, if the
 * medallion sits low, by the floor; 0 when it sits at the top.
 */
export function seamRoom(c: Ctx, side: "left" | "right", h: number) {
  const k = side === "left" ? c.index - 1 : c.index;
  if (k < 0 || k > c.count - 2) return 0;
  const m = seamMedallion(c, k);
  if (m.y < c.height / 2) return 0;
  return (m.r + 2 * c.u + 0.45 * h * c.u) / c.width;
}

/**
 * Speed lines behind something moving: n ink strokes trailing from (x, y)
 * (fractions) the opposite way to `angle` (degrees, 0 = to the right, the
 * way it moves), each `len` u long.
 */
export function speedLines(
  c: Ctx,
  o: {
    x: number;
    y: number;
    angle: number;
    len: number;
    n?: number;
    z?: number;
  },
) {
  const a = (o.angle * Math.PI) / 180;
  const [dx, dy] = [Math.cos(a), Math.sin(a)];
  const [nx, ny] = [-dy, dx];
  const n = o.n ?? 4;
  const u = c.u;
  const lines = Array.from({ length: n }, (_, i) => {
    const off = (i - (n - 1) / 2) * 3.2 * u;
    const back = (i % 2) * 2.5 * u;
    const len = o.len * u * (i % 2 ? 0.7 : 1);
    const x0 = o.x * c.width + nx * off - dx * back;
    const y0 = o.y * c.height + ny * off - dy * back;
    return `<line x1="${x0.toFixed(0)}" y1="${y0.toFixed(0)}" x2="${(x0 - dx * len).toFixed(0)}" y2="${(y0 - dy * len).toFixed(0)}" stroke-width="${(0.9 * u).toFixed(1)}"/>`;
  }).join("");
  return `<svg width="${c.width}" height="${c.height}" style="position:absolute;inset:0;overflow:visible;z-index:${o.z ?? 4}"><g stroke="${INK}" stroke-linecap="round" opacity=".75">${lines}</g></svg>`;
}

let scope = 0;
export type PetActor = {
  /** Centre of the ground under it, as fractions of the canvas. */
  x: number;
  y: number;
  /** Height of its box in u. */
  h: number;
  flip?: boolean;
  rot?: number;
  /** How high off the floor, in u (its shadow stays on the floor, fainter); or "off" for a pet on no floor at all (peeking round the screen, clinging to a word): no shadow. */
  air?: number | "off";
  z?: number;
};
/** A pet: its own art (petSvgById), with its shadow on the floor under it. */
export function petActor(c: Ctx, skin: string, o: PetActor) {
  const h = o.h * c.u;
  const lift = typeof o.air === "number" ? o.air * c.u : 0;
  const x = o.x * c.width;
  const ground = o.y * c.height;
  const z = o.z ?? 6;
  clearOfSeams(c, skin, figureBox(x, ground - lift, h * 0.9));
  if (o.air !== "off" && o.y >= floorTop(c))
    shadowOnFloor(c, skin, { x, ground, h: h * 0.8, lift });
  if (o.air !== "off") placed(c, skin, x, ground - lift, h * 0.9);
  logCast(c, skin, o.air === "off" ? "peeking" : "pet", x, ground - lift, h);
  const draw = (fx: number, fy: number, zz: number) => {
    const svg = petSvgById(skin, {
      scope: `as${++scope}`,
      fx: o.glow ?? true,
    });
    if (!svg) throw new Error(`app store shots: no pet skin "${skin}"`);
    // The art's box is 100 x 100 with the ground at y = 92.
    return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" style="position:absolute;left:${px(fx - h / 2)};top:${px(fy - h * 0.92)};width:${px(h)};height:${px(h)};transform:rotate(${o.rot ?? 0}deg)${o.flip ? " scaleX(-1)" : ""};transform-origin:50% 92%;z-index:${zz}">`;
  };
  const onFloor = o.air !== "off" && o.y >= floorTop(c);
  const fade = Math.max(0.3, 1 - lift / h);
  return (
    (onFloor
      ? castShadows(
          (fx, fy) => draw(fx, fy, 0),
          { x, y: ground },
          h * 0.8,
          [{ ...LIGHT, dark: LIGHT.dark * fade }],
          z - 1,
        )
      : "") + draw(x, ground - lift, z)
  );
}
