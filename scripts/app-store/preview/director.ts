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
 */
import type { Spot } from "./battle-sim";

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
};

const AHEAD = 10; // frames looked ahead
const BEHIND = 4; // frames kept from just before
const MARGIN = { side: 150, top: 160, bottom: 90 }; // names and bars above
const EASE = { centre: 0.1, zoom: 0.07 }; // share of the gap closed a frame

export function direct(frames: Spot[][], o: DirectorOptions): Shot[] {
  const court = o.court ?? { width: 1600, height: 900, beyond: 60 };
  const { width: W, height: H } = o.view;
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
    const bw = x1 - x0 + 2 * MARGIN.side;
    const bh = y1 - y0 + MARGIN.top + MARGIN.bottom;
    const z = Math.max(1, Math.min(o.maxZoom, W / bw, H / bh));
    return {
      x: (x0 + x1) / 2,
      y: (y0 + y1) / 2 + (MARGIN.bottom - MARGIN.top) / 2,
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
  return ease(raw).map((s) => {
    // Kept over the court: the view's half size at this zoom.
    const hw = W / s.z / 2,
      hh = H / s.z / 2;
    const clamp = (v: number, lo: number, hi: number) =>
      lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v));
    return {
      x: +clamp(
        s.x,
        hw - court.beyond,
        court.width - hw + court.beyond,
      ).toFixed(1),
      y: +clamp(
        s.y,
        hh - court.beyond,
        court.height - hh + court.beyond,
      ).toFixed(1),
      z: +s.z.toFixed(4),
    };
  });
}
