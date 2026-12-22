/**
 * How Inkpurr and its copies look while "Lights On" holds (docs/story/
 * chapter-3.md, section 8), over the raid's own drawing of them
 * (raid-gloomshade-art.ts, drawGloomshade):
 *
 * - a copy comes and goes by its own fade, faces the way it walks, and the
 *   one winding up a swipe hugs itself toward its prey;
 * - the real one is small, curled up and still, a smudge in the dark until
 *   light falls on it, and opens its eyes once the copies are home. Nothing
 *   marks it but its shadow: its moon doesn't flicker here.
 */
import type { Snapshot } from "@arena/shared";
import type { InkpurrLook } from "../../boss-inkpurr-rig";
import { keeperHolding } from "../keeper-phase";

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

interface Memo {
  seen: Map<
    number,
    { x: number; y: number; angle: number; homeAt?: number; frame: number }
  >;
  frame: number;
}
const memos = new WeakMap<object, Memo>();

/** The phase's looks for this frame's bodies, by id; none while nothing holds. */
export function hidingLooks(
  key: object,
  state: Snapshot,
  bodies: readonly HidingBody[],
  clock: number,
  reduced: boolean,
): Map<number, Look> | undefined {
  const r = state.raid!;
  if (!keeperHolding(r)) {
    memos.delete(key);
    return undefined;
  }
  let memo = memos.get(key);
  if (!memo) memos.set(key, (memo = { seen: new Map(), frame: 0 }));
  memo.frame++;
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
