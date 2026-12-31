/**
 * The Reel's camera, for each frame of a take. Through the rescue it holds
 * the two friends close and lets in the Echoes beside them; when the climb is
 * won it pushes in slowly on the friends and the High Five. It knows the
 * whole take, so it moves before the fight does, and never turns sharply.
 */
import type { Spot } from "../../app-store/preview/battle-sim";

/** Centre in world units; z multiplies the court-wide view (1600 units). */
export type Cam = { x: number; y: number; z: number };

const COURT = 1600;
/** The painted court and its wall, top to bottom: past it there is nothing. */
const TOP = 0,
  BOTTOM = 1040;
/** The frame's height for its width (1080 x 1920). */
const TALL = 1920 / 1080;
const FPS = 30;
/** World units across the frame: at its closest in the fight, its widest,
 * and at the end of the push in on the High Five. */
const CLOSE = 350;
const WIDEST = 700;
const PUSHED = 300;
/** Seconds the push in takes. */
const PUSH = 1.6;
/** World units a second the frame keeps closing by after a move, so the
 * picture never stands while the friends hold their last pose. */
const DRIFT = 4;
/** World units across under the end card: the friends cheer in the top third,
 * clear of it. And the seconds the camera takes to ease out there. */
const CARD = 535;
const OUT = 1.4;
/** The widest an Echo is let in for: past it, the friends come first. */
const FOES = 520;
/** Room each side of a fighter for its body, name and health bar. */
const SIDE = 62;
/** From the winner to the far edge of the High Five (its paws meet a step
 * out from it, skins/signature/high-five.ts). */
const PAWS = 125;
/** Seconds the camera averages over, each way. */
const SMOOTH = 0.7;
const FRIENDS = ["me", "p2"];

function smooth(list: number[]) {
  const n = Math.round(SMOOTH * FPS);
  return list.map((_, i) => {
    let sum = 0,
      weight = 0;
    for (let k = -n; k <= n; k++) {
      const j = Math.max(0, Math.min(list.length - 1, i + k));
      const w = 1 + Math.cos((Math.PI * k) / (n + 1));
      sum += list[j] * w;
      weight += w;
    }
    return sum / weight;
  });
}

/** A blow to show whole: from and to (frames), every Echo in the picture. */
export type Blow = { from: number; to: number };

/** Keeps the picture's top edge below `top` (world units) until `frame`. */
export type Below = { top: number; frame: number };

const ease = (t: number) => {
  const k = Math.max(0, Math.min(1, t));
  return k * k * (3 - 2 * k);
};

/** `won`: the frame the climb is won on; the winners' victory plays from it.
 * `card`: the frame the end card starts on.
 * `blow`: the one that finishes the fight.
 * `below`: what the opening looks under (old scorch marks on the court). */
export function camera(
  frames: Spot[][],
  won: number,
  card: number,
  blow: Blow,
  below?: Below,
): Cam[] {
  const raw = frames.map((spots, i) => {
    const friends = spots.filter((s) => FRIENDS.includes(s.id));
    const me = friends.find((s) => s.id === "me")!;
    let x0 = Math.min(...friends.map((s) => s.x)) - SIDE,
      x1 = Math.max(...friends.map((s) => s.x)) + SIDE;
    const y = friends.reduce((n, s) => n + s.y, 0) / friends.length;
    if (i >= won) {
      x1 = Math.max(x1, me.x + PAWS);
      const w =
        CLOSE +
        (PUSHED - CLOSE) * ease((i - won) / (PUSH * FPS)) +
        (CARD - PUSHED) * ease((i - card) / (OUT * FPS)) -
        DRIFT * ((i - won) / FPS);
      return { x: (x0 + x1) / 2, y, w: Math.max(w, x1 - x0) };
    }
    const mid = (x0 + x1) / 2;
    const foes = spots
      .filter((s) => !FRIENDS.includes(s.id) && s.alive)
      .sort((a, b) => Math.abs(a.x - mid) - Math.abs(b.x - mid));
    for (const f of foes) {
      const [a, b] = [Math.min(x0, f.x - SIDE), Math.max(x1, f.x + SIDE)];
      if (b - a <= (i >= blow.from && i <= blow.to ? WIDEST : FOES))
        [x0, x1] = [a, b];
    }
    const w = Math.max(CLOSE, Math.min(WIDEST, x1 - x0));
    const under = below && i < below.frame ? below.top + (w * TALL) / 2 : 0;
    return { x: (x0 + x1) / 2, y: Math.max(y, under), w };
  });
  const x = smooth(raw.map((r) => r.x));
  const y = smooth(raw.map((r) => r.y));
  const w = smooth(raw.map((r) => r.w));
  return raw.map((_, i) => {
    const half = (w[i] * TALL) / 2;
    return {
      x: x[i],
      y: Math.max(TOP + half, Math.min(BOTTOM - half, y[i])),
      z: COURT / w[i],
    };
  });
}

/** For each frame, the fighters an edge of the picture cuts through. */
export function cutThrough(frames: Spot[][], cams: Cam[]) {
  const BODY = 30;
  return frames.map((spots, i) => {
    const half = COURT / cams[i].z / 2;
    return spots
      .filter((s) => {
        const past = Math.abs(s.x - cams[i].x) + BODY - half;
        const inView = Math.abs(s.y - cams[i].y) < half * TALL;
        // The friends may never leave; an Echo may be wholly out.
        return (
          s.alive !== false &&
          inView &&
          past > 0 &&
          (past < 2 * BODY || FRIENDS.includes(s.id))
        );
      })
      .map((s) => s.id);
  });
}
