/**
 * How Inkpurr and its copies look while "Lights On" holds (docs/story/
 * chapter-3.md, section 8), over the raid's own drawing of them
 * (raid-gloomshade-art.ts, drawGloomshade):
 *
 * - a copy comes and goes by its own fade, faces the way it walks, and the
 *   one winding up a swipe hugs itself toward its prey; one that stands in
 *   front of the player or the lantern thins, so neither is ever lost;
 * - the real one is small, curled up and still, a smudge in the dark until
 *   light falls on it, and opens its eyes once the copies are home. Nothing
 *   marks it but its shadow: its moon doesn't flicker here.
 */
import type { Snapshot } from "@arena/shared";
import type { InkpurrLook } from "../../boss-inkpurr-rig";
import type { StoryLantern } from "../../../../../packages/shared/src/story/lantern";
import { keeperHolding } from "../keeper-phase";
import { HOOK } from "./inkpurr-lantern-pieces";

export interface HidingBody {
  id: number;
  x: number;
  y: number;
  real: boolean;
  fade?: number;
  home?: true;
}
type Look = Partial<InkpurrLook>;

const CURLED: Look = {
  scale: 0.72,
  pose: {
    h: 72,
    sx: 1.1,
    sy: 0.86,
    al: "wrap",
    ar: "wrap",
    look: "closed",
    mouth: "flat",
    lean: 0,
    tail: 0,
  },
};
const AWAKE: Look = {
  ...CURLED,
  pose: { ...CURLED.pose, look: "wide", mouth: "smirk", h: 80, sy: 0.94 },
};
/** How much of the real one shows in the dark, and how near its light has to come (px past the edge). */
const IN_THE_DARK = 0.12;
const NEARS = 90;
/** Reduce motion: a copy going home fades where it stood, over this long (s). */
const FADES = 0.5;

/** A copy in front of the player or the lantern shows this much, over this long (s). */
const THIN = 0.45;
const THINS = 0.16;

interface Seen {
  x: number;
  y: number;
  angle: number;
  /** How far it has thinned (0–1). */
  thin: number;
  homeAt?: number;
  frame: number;
}
interface Memo {
  seen: Map<number, Seen>;
  frame: number;
  clock: number;
}
const memos = new WeakMap<object, Memo>();

type Point = { x: number; y: number };
/** What a body covers on screen from where it stands: half its width, up, down. */
interface Extent {
  half: number;
  up: number;
  down: number;
}
const COPY: Extent = { half: 48, up: 112, down: 14 };
const PLAYER: Extent = { half: 22, up: 50, down: 16 };
const LANTERN: Extent = { half: 14, up: 40, down: 4 };
const HUNG: Extent = { half: 14, up: 0, down: 40 };

/** Whether a copy at `c` is drawn over someone (or something) at `p`. */
const covers = (c: Point, p: Point, { half, up, down }: Extent) =>
  Math.abs(c.x - p.x) < COPY.half + half &&
  c.y - COPY.up < p.y + down &&
  c.y + COPY.down > p.y - up;

/** What no copy may hide: the player, and the lantern where it hangs or lies. */
function mustSee(state: Snapshot, me?: Point) {
  const lantern = state.raid!.story?.lantern;
  const at = lantern && lanternAt(lantern);
  return (c: Point) =>
    (!!me && c.y > me.y - 8 && covers(c, me, PLAYER)) ||
    (!!at && c.y > at.ground && covers(c, at, lantern.hung ? HUNG : LANTERN));
}
/** Where the lantern shows while nobody holds it, and the floor it stands on. */
const lanternAt = (l: StoryLantern) =>
  l.held !== undefined
    ? undefined
    : l.hung
      ? { x: l.x + HOOK.x, y: l.y + HOOK.y, ground: l.y }
      : { x: l.x, y: l.y, ground: l.y };

/** The phase's looks for this frame's bodies, by id; none while nothing holds. */
export function hidingLooks(
  key: object,
  state: Snapshot,
  bodies: readonly HidingBody[],
  clock: number,
  reduced: boolean,
  /** Where the player's own fighter is drawn. */
  me?: Point,
): Map<number, Look> | undefined {
  const r = state.raid!;
  if (!keeperHolding(r)) {
    memos.delete(key);
    return undefined;
  }
  let memo = memos.get(key);
  if (!memo) memos.set(key, (memo = { seen: new Map(), frame: 0, clock }));
  memo.frame++;
  const thins = Math.max(0, clock - memo.clock) / THINS;
  memo.clock = clock;
  const inTheWay = mustSee(state, me);
  const looks = new Map<number, Look>();
  for (const b of bodies) {
    if (b.real) {
      looks.set(b.id, realLook(state, b));
      continue;
    }
    const last = memo.seen.get(b.id) ?? {
      x: b.x,
      y: b.y,
      angle: Math.PI / 2,
      thin: 0,
      frame: 0,
    };
    const swipe = r.warnings.find(
      (w) => w.kind === "lunge" && Math.hypot(w.x - b.x, w.y - b.y) < 2,
    );
    if (swipe) last.angle = Math.atan2(swipe.ty - b.y, swipe.tx - b.x);
    else if (Math.hypot(b.x - last.x, b.y - last.y) > 0.5)
      last.angle = Math.atan2(b.y - last.y, b.x - last.x);
    const look: Look = {
      angle: last.angle,
      alpha: b.fade ?? 1,
      windKind: swipe?.kind,
      windup: swipe
        ? Math.min(
            1,
            (state.time - (swipe.startedAt ?? 0)) /
              (swipe.at - (swipe.startedAt ?? 0)),
          )
        : 0,
      castKind: undefined,
    };
    if (reduced && b.home) {
      last.homeAt ??= clock;
      Object.assign(look, {
        x: last.x,
        y: last.y,
        alpha: Math.max(0, 1 - (clock - last.homeAt) / FADES),
      });
    } else {
      last.homeAt = undefined;
      last.x = b.x;
      last.y = b.y;
    }
    last.thin = inTheWay(b)
      ? Math.min(1, last.thin + thins)
      : Math.max(0, last.thin - thins);
    look.alpha! *= 1 - (1 - THIN) * last.thin;
    last.frame = memo.frame;
    memo.seen.set(b.id, last);
    looks.set(b.id, look);
  }
  for (const [id, s] of memo.seen)
    if (s.frame !== memo.frame) memo.seen.delete(id);
  return looks;
}

function realLook(state: Snapshot, b: HidingBody): Look {
  const r = state.raid!;
  const edge = Math.min(
    ...(r.lights ?? []).map((l) => Math.hypot(l.x - b.x, l.y - b.y) - l.radius),
    Infinity,
  );
  const near = Math.min(1, Math.max(0, 1 - edge / NEARS));
  // The court's snuffed lanterns are still burning in the phase's first second.
  const dark = (r.lanterns ?? []).some((l) => l.lit) ? 1 : near;
  const alone = r.story!.lantern?.hung && !r.decoys?.length;
  return {
    ...(alone ? AWAKE : CURLED),
    // Its shadow here is the lantern's to draw (inkpurr-lantern-art.ts).
    shadow: undefined,
    alpha: IN_THE_DARK + (1 - IN_THE_DARK) * dark,
    angle: Math.PI / 2,
    flicker: false,
    windup: 0,
    windKind: undefined,
    castKind: undefined,
  };
}
