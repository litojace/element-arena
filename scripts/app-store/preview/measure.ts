/**
 * How smoothly the fighters move on film (README.md here, "Measuring
 * motion"): each filmed frame, where every fighter is drawn on the screen
 * (the arena scene's own drawn positions through its camera), and from
 * that, how evenly each moves frame to frame. A fighter gliding at a
 * steady pace steps the same distance each frame; judder shows as steps
 * that jump between frames (a 2-1 cadence, a snap back after a
 * correction).
 */
import type { Page } from "@playwright/test";

/** Every fighter's drawn position on the screen now, in CSS pixels. */
export async function drawnSpots(page: Page) {
  return page.evaluate(() => {
    const w = window as any;
    const scene = w.__edgeGame?.scene.getScene("arena");
    if (!scene) return null;
    const v = scene.cameras.main.worldView;
    const sw = scene.scale.width,
      sh = scene.scale.height;
    const out: Record<string, [number, number]> = {};
    for (const [id, p] of scene.positions as Map<
      string,
      { x: number; y: number }
    >) {
      out[id] = [
        +(((p.x - v.x) / v.width) * sw).toFixed(2),
        +(((p.y - v.y) / v.height) * sh).toFixed(2),
      ];
      // The drawn world position too, to tell the camera's share apart.
      out[`w:${id}`] = [+p.x.toFixed(2), +p.y.toFixed(2)];
    }
    out["cam"] = [+v.centerX.toFixed(2), +v.centerY.toFixed(2)];
    out["camw"] = [+v.width.toFixed(2), +v.height.toFixed(2)];
    out["now"] = [performance.now(), Date.now()];
    return out;
  });
}

export type Track = Record<string, [number, number]>[];

/**
 * Per fighter: the step each frame, and its jerk, the change of step from
 * one frame to the next (pixels). Reports, over every fighter and frame of
 * a shot, the median and 95th percentile of the jerk, how often a step is
 * under a fifth of the step either side (a stall between moves: the 2-1
 * cadence), and the largest jerk.
 */
export function motionReport(track: Track) {
  const jerks: number[] = [];
  let stalls = 0,
    moving = 0;
  // Fighters only: the probe's world positions ("w:"), camera and clock
  // ride along in the same frames.
  const ids = new Set(
    track
      .flatMap((f) => Object.keys(f ?? {}))
      .filter(
        (k) => !k.includes(":") && k !== "cam" && k !== "camw" && k !== "now",
      ),
  );
  for (const id of ids) {
    const steps: number[][] = [];
    for (let f = 1; f < track.length; f++) {
      const a = track[f - 1]?.[id],
        b = track[f]?.[id];
      steps.push(a && b ? [b[0] - a[0], b[1] - a[1]] : []);
    }
    for (let k = 1; k < steps.length; k++) {
      const s0 = steps[k - 1],
        s1 = steps[k];
      if (!s0.length || !s1.length) continue;
      jerks.push(Math.hypot(s1[0] - s0[0], s1[1] - s0[1]));
      const prev = Math.hypot(...s0),
        cur = Math.hypot(...s1),
        next = steps[k + 1]?.length ? Math.hypot(...steps[k + 1]) : NaN;
      if (prev > 1.5 && next > 1.5) {
        moving++;
        if (cur < 0.2 * Math.min(prev, next)) stalls++;
      }
    }
  }
  jerks.sort((a, b) => a - b);
  const q = (p: number) =>
    +(jerks[Math.floor(p * (jerks.length - 1))] ?? 0).toFixed(2);
  return {
    jerkMedian: q(0.5),
    jerkP95: q(0.95),
    jerkMax: q(1),
    stallShare: moving ? +(stalls / moving).toFixed(3) : 0,
    samples: jerks.length,
  };
}

/** A spot per fighter per tick, as cast.ts saves them (battle-sim.ts Spot). */
type Spots = {
  id: string;
  x: number;
  y: number;
  alive: boolean;
  boss: boolean;
}[][];

/**
 * How often the fighters turn back: per fighter, the turns of more than 90
 * degrees between one 0.1 s move and the next while it walks (both moves
 * at least 6 px), a second, over the frames in `windows`. A turn with a
 * hit on that fighter within it (`hits`: who took damage each frame) is
 * knockback, the fight itself, and is left out. Gives the mean and the
 * worst over the fighters the bots play (a boss is left out). The owner
 * saw bots changing direction all the time as jerky movement (18 Dec).
 */
export function flipsPerSecond(
  frames: Spots,
  windows: number[][],
  hits: Set<string>[] = [],
  fps = 30,
) {
  const ids = (frames[0] ?? []).filter((s) => !s.boss).map((s) => s.id);
  const rates = ids.map((id) => {
    let flips = 0,
      seconds = 0;
    for (const [a, b] of windows) {
      const path = frames
        .slice(a, b)
        .map((f) => f.find((s) => s.id === id && s.alive) ?? null);
      seconds += (b - a) / fps;
      for (let t = 0; t + 6 < path.length; t++) {
        const p = path[t],
          q = path[t + 3],
          r = path[t + 6];
        if (!p || !q || !r) continue;
        const v = [q.x - p.x, q.y - p.y],
          w = [r.x - q.x, r.y - q.y];
        if (Math.hypot(v[0], v[1]) < 6 || Math.hypot(w[0], w[1]) < 6) continue;
        if (v[0] * w[0] + v[1] * w[1] >= 0) continue;
        let hit = false;
        for (let k = a + t; k <= a + t + 6; k++)
          if (hits[k]?.has(id)) hit = true;
        if (!hit) flips++;
      }
    }
    return seconds ? flips / seconds : 0;
  });
  return {
    mean: rates.length ? rates.reduce((s, r) => s + r, 0) / rates.length : 0,
    worst: rates.length ? Math.max(...rates) : 0,
  };
}
