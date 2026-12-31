/**
 * The Plaza over a real network: other walkers, smoothly.
 *
 * The server sends the Plaza ten times a second, and a phone's network
 * delivers those snapshots unevenly: two together, then a gap. Chasing the
 * newest one (as the Plaza did) makes everyone else speed up and stall in
 * turn. Here each walker keeps the last second of snapshots with the
 * server's time on them, and is drawn a fixed moment in the past, between
 * the two snapshots around it (interpolation, as networked games do), so
 * an uneven delivery doesn't show.
 *
 * The ball is different: you kick it, so it runs in your own timeline
 * (plaza-ball-view.ts).
 */
export const PLAZA_NET = {
  /**
   * Other walkers are drawn this far behind the server's clock (ms): one
   * snapshot interval and a margin on a steady network, more on an uneven
   * one (the late arrivals of the last few seconds), up to `maxDelay`.
   */
  delay: 120,
  maxDelay: 360,
  /** Snapshots whose lateness sets the extra delay. */
  jitterWindow: 40,
  /** Past the newest snapshot, carry on along its velocity at most this long (ms). */
  extrapolate: 200,
  /** Snapshots kept per walker (ms). */
  keep: 1000,
  /** The server's clock offset drifts back down toward later arrivals this
   * much per snapshot (a lasting slower route is followed in a few seconds). */
  clockDecay: 0.04,
} as const;

/** The server's clock, seen from the browser's (performance.now) clock. */
export class ServerClock {
  private off: number | null = null;
  private late: number[] = [];
  /** A snapshot stamped `serverT` arrived at `localT`. */
  sample(serverT: number, localT: number) {
    const o = serverT - localT;
    // The least delayed arrival is the truest: a late one only nudges.
    if (this.off === null || o > this.off) this.off = o;
    else this.off += (o - this.off) * PLAZA_NET.clockDecay;
    this.late.push(this.off - o);
    if (this.late.length > PLAZA_NET.jitterWindow) this.late.shift();
  }
  /** How far behind the server's clock to draw others now (ms). */
  delay() {
    const l = [...this.late].sort((a, b) => a - b),
      p90 = l.length ? l[Math.floor(l.length * 0.9)] : 0;
    return Math.min(PLAZA_NET.maxDelay, PLAZA_NET.delay + p90);
  }
  now(localT: number) {
    return this.off === null ? null : localT + this.off;
  }
}

interface Sample {
  t: number;
  x: number;
  y: number;
  z: number;
}
/** One walker's (or the ball's) recent snapshots, drawn in the past. */
export class SnapTrack {
  private s: Sample[] = [];
  push(t: number, x: number, y: number, z = 0) {
    const s = this.s;
    if (s.length && t <= s[s.length - 1].t) {
      // The same moment again (a resend): keep the newer values.
      if (t === s[s.length - 1].t) s[s.length - 1] = { t, x, y, z };
      return;
    }
    s.push({ t, x, y, z });
    while (s.length > 2 && s[1].t < t - PLAZA_NET.keep) s.shift();
  }
  /** A teleport (a bounce pad landing, a rejoin): forget the path. */
  reset(t: number, x: number, y: number, z = 0) {
    this.s = [{ t, x, y, z }];
  }
  get newest() {
    return this.s[this.s.length - 1];
  }
  /** Where it was at server time `t`. */
  at(t: number): { x: number; y: number; z: number } | undefined {
    const s = this.s;
    if (!s.length) return undefined;
    if (t <= s[0].t) return s[0];
    const last = s[s.length - 1];
    if (t >= last.t) {
      if (s.length < 2) return last;
      const prev = s[s.length - 2],
        span = last.t - prev.t,
        ahead = Math.min(t - last.t, PLAZA_NET.extrapolate);
      if (span <= 0) return last;
      const k = ahead / span;
      return {
        x: last.x + (last.x - prev.x) * k,
        y: last.y + (last.y - prev.y) * k,
        z: Math.max(0, last.z + (last.z - prev.z) * k),
      };
    }
    let lo = 0,
      hi = s.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (s[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const a = s[lo],
      b = s[hi],
      k = (t - a.t) / (b.t - a.t);
    return {
      x: a.x + (b.x - a.x) * k,
      y: a.y + (b.y - a.y) * k,
      z: a.z + (b.z - a.z) * k,
    };
  }
}
