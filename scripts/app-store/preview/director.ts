/**
 * The previews' camera director (README.md here): from where every
 * fighter stands each frame (cast.ts), how far the game's own camera zooms
 * in and where it centres, so the fight fills the phone's screen. It only
 * steers the game camera (battles.ts patches the served client to take
 * it); the HUD, the names and the game's own ultimate punch are untouched.
 *
 * For each frame: the fighters that matter (in a duel or a free-for-all
 * the one the camera follows and those near it; in a raid or the Spire
 * the boss or Echoes and the party), over a short look-ahead so a dash
 * stays in, framed with room for their names and health bars above them;
 * eased forward and back (no lag, no jolt), and kept over the court.
 *
 * With `keepClear` (callout-room.ts), while an ultimate's name is up the
 * camera draws back, and moves up or down where it must, so the name keeps
 * clear of the HUD and the edit's overlays; the move is eased in before
 * the name shows and out after it goes.
 */
import type { Spot } from "./battle-sim";
import type { KeepClear } from "./callout-room";
import { CLEARANCE_PX, touches, type Box } from "./clearance";

export type Shot = { x: number; y: number; z: number };
export type DirectorOptions = {
  /** The game camera's view at its own zoom, in world units. */
  view: { width: number; height: number };
  /** The furthest in, as a multiple of the game's zoom. */
  maxZoom: number;
  /** Everyone on the court (a raid, the Spire), not only near "me". */
  wholeParty?: boolean;
  /** The court in world units, and how far past its edge the view may go. */
  court?: { width: number; height: number; beyond: number };
  /** World units kept round the fighters (default MARGIN). */
  margin?: { side: number; top: number; bottom: number };
  /** Where ultimates' names stand, and what they keep clear of. */
  keepClear?: KeepClear | null;
};

const AHEAD = 10; // frames looked ahead
const BEHIND = 4; // frames kept from just before
const MARGIN = { side: 150, top: 160, bottom: 90 }; // names and bars above
const EASE = { centre: 0.1, zoom: 0.07 }; // share of the gap closed a frame

export function direct(frames: Spot[][], o: DirectorOptions): Shot[] {
  const court = o.court ?? { width: 1600, height: 900, beyond: 60 };
  const { width: W, height: H } = o.view;
  const margin = o.margin ?? MARGIN;
  const raw = frames.map((_, f) => {
    const me = frames[f].find((s) => s.id === "me");
    const near = (s: Spot) =>
      o.wholeParty ||
      !me ||
      (Math.abs(s.x - me.x) < W * 0.62 && Math.abs(s.y - me.y) < H * 0.62);
    let x0 = Infinity,
      y0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity;
    for (
      let k = Math.max(0, f - BEHIND);
      k <= Math.min(frames.length - 1, f + AHEAD);
      k++
    )
      for (const s of frames[k]) {
        if (!s.alive || !near(s)) continue;
        x0 = Math.min(x0, s.x);
        x1 = Math.max(x1, s.x);
        y0 = Math.min(y0, s.y);
        y1 = Math.max(y1, s.y);
      }
    if (!isFinite(x0))
      return {
        x: me?.x ?? court.width / 2,
        y: me?.y ?? court.height / 2,
        z: 1,
      };
    const bw = x1 - x0 + 2 * margin.side;
    const bh = y1 - y0 + margin.top + margin.bottom;
    const z = Math.max(1, Math.min(o.maxZoom, W / bw, H / bh));
    return {
      x: (x0 + x1) / 2,
      y: (y0 + y1) / 2 + (margin.bottom - margin.top) / 2,
      z,
    };
  });
  // Eased forward, then backward: zero lag, no jolt.
  const ease = (track: Shot[]) => {
    const out = track.map((s) => ({ ...s }));
    for (const order of [1, -1]) {
      const idx = out.map((_, i) => (order > 0 ? i : out.length - 1 - i));
      for (let n = 1; n < idx.length; n++) {
        const a = out[idx[n - 1]],
          b = out[idx[n]];
        b.x = a.x + (b.x - a.x) * EASE.centre;
        b.y = a.y + (b.y - a.y) * EASE.centre;
        b.z = a.z + (b.z - a.z) * EASE.zoom;
      }
    }
    return out;
  };
  // Kept over the court: the view's half size at this zoom.
  const onCourt = (s: Shot): Shot => {
    const hw = W / s.z / 2,
      hh = H / s.z / 2;
    const clamp = (v: number, lo: number, hi: number) =>
      lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
    return {
      x: clamp(s.x, hw - court.beyond, court.width - hw + court.beyond),
      y: clamp(s.y, hh - court.beyond, court.height - hh + court.beyond),
      z: s.z,
    };
  };
  let track = ease(raw).map(onCourt);
  if (o.keepClear) track = clearCallouts(track, o.keepClear, o.view, onCourt);
  return track.map((s) => ({
    x: +s.x.toFixed(1),
    y: +s.y.toFixed(1),
    z: +s.z.toFixed(4),
  }));
}

const CLEAR = {
  /** Frames the move starts before a name shows and ends after it goes. */
  reach: 12,
  /** Share of the gap the eased move closes a frame. */
  ease: 0.15,
  /** Rounds of correct-and-check before giving up. */
  rounds: 32,
  /** The last easing of the camera's whole move, share of the gap a frame. */
  settle: 0.3,
  /** How far the camera draws back a try, as a share of the game's zoom. */
  step: 0.01,
  /** How far it may move up or down for a name, and by how much a try. */
  pan: 160,
  panStep: 4,
  /**
   * What drawing back by the game's whole zoom would cost, in world units
   * of moving up or down: a 1 % draw back (0.01) costs a hundredth of it,
   * 2.5 units.
   */
  zoomCost: 250,
};

/**
 * A world box on the page (CSS px) under shot `s`: the camera's view fills
 * the battle canvas, wherever that sits on the page.
 */
export function onPage(
  b: Box,
  s: Shot,
  canvas: Box,
  view: DirectorOptions["view"],
): Box {
  const k = (canvas.h / view.height) * s.z;
  const left = s.x - view.width / s.z / 2,
    top = s.y - view.height / s.z / 2;
  return {
    x: canvas.x + (b.x - left) * k,
    y: canvas.y + (b.y - top) * k,
    w: b.w * k,
    h: b.h * k,
  };
}

/** Whether any name on this frame meets a HUD element or an overlay. */
function clashes(
  s: Shot,
  callouts: Box[],
  clear: KeepClear,
  view: DirectorOptions["view"],
) {
  return callouts.some((b) => {
    const c = onPage(b, s, clear.canvas, view);
    return clear.boxes.some((h) => touches(c, h, CLEARANCE_PX));
  });
}

/**
 * The camera's move on this frame that keeps every name clear (none where
 * none meets anything): the cheapest mix of drawing back and moving up or
 * down that does it. Drawing back moves every name toward the middle at
 * once, away from the HUD at the top and the captions at the bottom, so
 * it is the cheaper of the two; a move up or down finishes the job where
 * the court's edge stops the camera drawing back further.
 */
function neededMove(
  s: Shot,
  callouts: Box[],
  clear: KeepClear,
  view: DirectorOptions["view"],
  onCourt: (s: Shot) => Shot,
) {
  if (!clashes(s, callouts, clear, view)) return { dy: 0, dz: 0 };
  let best: { dy: number; dz: number; cost: number } | null = null;
  for (let z = s.z; z >= 1 - 1e-9; z -= CLEAR.step)
    for (let n = 0; n <= CLEAR.pan / CLEAR.panStep; n++)
      for (const sign of n ? [-1, 1] : [1]) {
        const dz = z - s.z,
          dy = sign * n * CLEAR.panStep;
        const cost = -dz * CLEAR.zoomCost + Math.abs(dy);
        if (best && cost >= best.cost) continue;
        const at = onCourt({ x: s.x, y: s.y + dy, z: Math.max(1, z) });
        if (!clashes(at, callouts, clear, view))
          best = { dy: at.y - s.y, dz: at.z - s.z, cost };
      }
  return best ?? { dy: 0, dz: 1 - s.z };
}

/**
 * Spreads each frame's move over the frames round it (the largest within
 * `reach`), then eases it forward and back, scaled so the eased move is at
 * least the move each frame needs.
 */
function spread(moves: number[]) {
  const wide = moves.map((_, f) => {
    let best = 0;
    for (
      let g = Math.max(0, f - CLEAR.reach);
      g <= Math.min(moves.length - 1, f + CLEAR.reach);
      g++
    )
      if (Math.abs(moves[g]) > Math.abs(best)) best = moves[g];
    return best;
  });
  const out = easeCurve(wide, CLEAR.ease);
  // (1 - 0.85^12)^2 of a step is reached by its edge: scale up to cover it.
  const cover = 1 / (1 - (1 - CLEAR.ease) ** CLEAR.reach) ** 2;
  return out.map((v) => v * cover);
}

/** Eases a curve forward and back, `ease` of the gap a frame. */
function easeCurve(curve: number[], ease: number) {
  const out = [...curve];
  for (const order of [1, -1]) {
    const idx = out.map((_, i) => (order > 0 ? i : out.length - 1 - i));
    for (let n = 1; n < idx.length; n++) {
      const a = out[idx[n - 1]];
      out[idx[n]] = a + (out[idx[n]] - a) * ease;
    }
  }
  return out;
}

/**
 * Rounds of: find each frame's move (neededMove), spread it, add it to the
 * camera's total move, keep the total from drawing back past the game's
 * own zoom, and ease the total once more so it starts and stops without a
 * jolt (a move that ran into that floor would stop dead). Each round
 * checks the result again.
 */
function clearCallouts(
  track: Shot[],
  clear: KeepClear,
  view: DirectorOptions["view"],
  onCourt: (s: Shot) => Shot,
): Shot[] {
  let dy = track.map(() => 0),
    dz = track.map(() => 0),
    out = track;
  for (let round = 0; round < CLEAR.rounds; round++) {
    const moves = out.map((s, f) =>
      clear.callouts[f]?.length
        ? neededMove(s, clear.callouts[f], clear, view, onCourt)
        : { dy: 0, dz: 0 },
    );
    if (moves.every((m) => !m.dy && !m.dz)) return out;
    const addY = spread(moves.map((m) => m.dy)),
      addZ = spread(moves.map((m) => m.dz));
    dy = easeCurve(
      dy.map((v, f) => v + addY[f]),
      CLEAR.settle,
    );
    dz = easeCurve(
      dz.map((v, f) => Math.max(1 - track[f].z, v + addZ[f])),
      CLEAR.settle,
    );
    out = track.map((s, f) =>
      onCourt({ x: s.x, y: s.y + dy[f], z: Math.max(1, s.z + dz[f]) }),
    );
  }
  return out;
}
