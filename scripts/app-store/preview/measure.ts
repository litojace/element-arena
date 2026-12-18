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
  const ids = new Set(track.flatMap((f) => Object.keys(f ?? {})));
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
