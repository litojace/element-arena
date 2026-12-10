/**
 * Your own walker in the Plaza: the browser moves you at once (the shared
 * plazaStep) and the server, a network trip later, decides. The server's
 * position is always a trip old, so comparing it with where you are *now*
 * reads every run or dash as an error and pulls you back (the old rubber
 * band on the dash track).
 *
 * Instead each stick or dash goes out numbered (`s`), and the server says
 * which number it has applied last and for how long it has moved you with it
 * (`ack: [s, ms]`). Its position then matches where the browser had you
 * `ms` after it sent that number, so that's what it's compared with: only a
 * real disagreement (a dash it refused, a hurdle one side tripped on, a
 * bump) is left, and it is eased in over a few frames.
 *
 * A snapshot taken before a slow input reached the server lacks it (the
 * server plays it at its moment once it comes: apps/server/src/plaza.ts,
 * rewind), so it isn't compared: the next one has it.
 *
 * The browser remembers when it sent a number for as long as the server can
 * still answer with it: the newest one it has applied, and every one after.
 * It used to forget them after `keepMs`, so once you had stood for three
 * seconds the stop you stood on was gone; when you walked off, the snapshots
 * still on their way (the server hadn't your new stick yet) had nothing to
 * line up with and were compared with where you were *now*, already walking.
 * Each start after a rest drew you back by a network trip's worth of
 * walking, about 20 px on good Wi-Fi and 100 px on a phone's mobile data,
 * and on again: the Plaza's rubber band (owner, 8 Dec).
 *
 * And a snapshot can show a moment the browser hasn't stepped to yet: the
 * ones that queued up behind a long frame (a phone's dropped frames: they
 * are handled before the frame that walks you through that time), or after
 * a slow packet the server played at its moment. With no path to compare
 * it with, it was compared with where you stood before the frame: the
 * server looked a whole hitch ahead, the correction drew you on, the frame
 * then walked you through the hitch as well, and the next snapshots drew
 * you back (0.1 s of dropped frames on good Wi-Fi: 15 px on and back; 0.6 s:
 * over 100 px). Such a snapshot now waits until the browser has stepped
 * that far (`caughtUp`).
 */
export const PLAZA_PREDICT = {
  /** How long the browser remembers where it had you (ms). */
  keepMs: 3000,
  /** Disagreements smaller than this are rounding: left alone (px). */
  deadZone: 4,
  /** … unless you have stood still since the snapshot's moment: nothing
   * rounds then (the server tells you your own spot to the last decimal),
   * so all but this much is eased in (px). The two then start the next walk
   * from one point: a pixel apart, they pass a lamp post on different
   * sides. */
  stillZone: 0.01,
  /** Past this, jump straight to the server (teleports, a lost stream). */
  snap: 200,
  /** Ease a disagreement out with this time constant (s). */
  ease: 0.1,
  /** A snapshot missing an input sent this recently is left alone (ms):
   * the server plays one that comes up to a second late at its moment
   * (PLAZA_INPUT.rewindMs), and the snapshot takes a trip to get here, a
   * long one when the connection stalls on its way down too. Within what
   * the browser remembers of its path (`keepMs`). */
  wait: 2500,
  /** Sent numbers kept at most, should the server never answer. */
  remember: 512,
  /** A snapshot this far past the browser's last step is still compared
   * (ms: rounding of the two clocks). */
  ahead: 1,
  /** Past a frame's own steps, a snapshot still this far ahead (ms) isn't
   * waiting for a step: the clocks have parted. */
  aheadMax: 600,
  /** Snapshots kept waiting for the browser to step to them, at most. */
  hold: 16,
} as const;

export interface Point {
  x: number;
  y: number;
}
/** What a snapshot said about the browser's path (PlazaPrediction.server). */
export interface PlazaVerdict {
  /** How far off the browser was at the snapshot's moment (px), and which way. */
  err: number;
  dx: number;
  dy: number;
  /** Too far to ease: go to the server's spot (`x`, `y`). */
  snap: boolean;
  x: number;
  y: number;
  /** Not compared (an input still on its way, or a moment not stepped to yet). */
  stale?: boolean;
}

export class PlazaPrediction {
  private seq = 0;
  private sent = new Map<number, number>();
  /** The newest number the server has answered with (it never goes back). */
  private acked = 0;
  /** Snapshots of moments the browser hasn't stepped to yet, oldest first. */
  private held: { srv: Point; ack: [number, number] }[] = [];
  private trail: { t: number; x: number; y: number }[] = [];
  /** Correction still to ease in (px). */
  private owe = { x: 0, y: 0 };

  /** Number the next stick or dash sent at `now` (ms, the browser's clock). */
  send(now: number) {
    const s = ++this.seq;
    this.sent.set(s, now);
    return s;
  }

  /** Where the browser has you after a frame at `now`. */
  record(now: number, x: number, y: number) {
    const newest = this.trail.at(-1);
    // The same moment again (after a correction): where you are now.
    if (newest && newest.t >= now) {
      newest.x = x;
      newest.y = y;
    } else this.trail.push({ t: now, x, y });
    const old = now - PLAZA_PREDICT.keepMs;
    let cut = 0;
    while (cut < this.trail.length - 1 && this.trail[cut + 1].t < old) cut++;
    if (cut) this.trail.splice(0, cut);
    this.forget();
  }

  /**
   * Drop the numbers the server has gone past: it answers with the newest
   * one it applied, so anything before that can't come back. (Never by age:
   * the stop you have stood on for a minute is the one the next snapshots
   * answer with.) A server that never answers is kept from growing the list.
   */
  private forget() {
    for (const s of this.sent.keys()) {
      if (s >= this.acked && this.sent.size <= PLAZA_PREDICT.remember) break;
      this.sent.delete(s);
    }
  }

  /** When number `s` was sent (ms), while it is remembered. */
  sentAt(s: number) {
    return this.sent.get(s);
  }

  /**
   * Your first stick, jump or dash of a visit is still on its way at `now`
   * (ms, the clock it was stamped on): sent, and the server has answered
   * none yet. Its spot for you is then from before you moved, and the frame
   * loop leaves you alone (plaza-scene.ts), as `judge` leaves a snapshot
   * that lacks a later input, and for as long (`wait`). It used to ease you
   * toward that spot once you were 100 px from it, and go there past
   * 160 px: a dash as the first thing you did after coming in (122 px in
   * 0.18 s) was drawn back until the answer came, and then on again, and
   * so was a first walk on a link slower than about 190 ms each way.
   * After `wait` with no answer (a server that never answers), no longer.
   */
  awaitingFirst(now: number) {
    if (this.acked) return false;
    const first = this.sent.values().next();
    return !first.done && now - first.value < PLAZA_PREDICT.wait;
  }

  /** Where the browser had you at `t` (between frames, in a straight line). */
  at(t: number): Point | undefined {
    const tr = this.trail;
    if (!tr.length || t < tr[0].t) return undefined;
    if (t >= tr[tr.length - 1].t) return tr[tr.length - 1];
    let lo = 0,
      hi = tr.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (tr[mid].t <= t) lo = mid;
      else hi = mid;
    }
    const a = tr[lo],
      b = tr[hi],
      k = b.t > a.t ? (t - a.t) / (b.t - a.t) : 1;
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
  }

  /**
   * The server says you are at `srv`, having applied stick or dash `ack[0]`
   * for `ack[1]` ms. `me` is where the browser has you now. Returns how far
   * off the browser was then (px); the correction is owed and eased in by
   * `ease`, or `snap` is true when it is too far to ease (go to `srv`).
   * `stale` means it wasn't compared: it lacks an input still on its way,
   * or shows a moment the browser hasn't stepped to (kept for `caughtUp`).
   */
  server(
    srv: Point,
    ack: [number, number] | undefined,
    me: Point,
  ): PlazaVerdict {
    // The ones waiting stay only if this one has to wait as well (they come
    // due first); one the browser can compare at once is newer than all.
    const waiting = this.held;
    this.held = [];
    const verdict = this.judge(srv, ack, me);
    if (this.held.length)
      this.held = [...waiting, ...this.held].slice(-PLAZA_PREDICT.hold);
    return verdict;
  }

  /**
   * After a frame's steps: the newest waiting snapshot the browser has now
   * stepped to, judged as `server` would have. Undefined when none is due.
   *
   * A frame's steps end at the present, so one still more than `aheadMax`
   * ahead isn't waiting for a step: the two clocks have parted (a page whose
   * clock was moved on, a device that slept). It is judged at once, against
   * where you are, as every snapshot was before: nothing waits for good.
   */
  caughtUp(me: Point): PlazaVerdict | undefined {
    const newest = this.trail.at(-1)?.t;
    if (newest === undefined || !this.held.length) return undefined;
    const ahead = (h: (typeof this.held)[number]) => {
      const sent = this.sent.get(h.ack[0]);
      return sent === undefined ? -Infinity : sent + h.ack[1] - newest;
    };
    let due: (typeof this.held)[number] | undefined;
    while (this.held.length && ahead(this.held[0]) <= 0)
      due = this.held.shift();
    let parted = false;
    if (!due && ahead(this.held.at(-1)!) > PLAZA_PREDICT.aheadMax) {
      due = this.held.at(-1);
      this.held = [];
      parted = true;
    }
    if (!due) return undefined;
    const waiting = this.held;
    const verdict = this.judge(due.srv, due.ack, me, parted);
    this.held = waiting;
    return verdict;
  }

  private judge(
    srv: Point,
    ack: [number, number] | undefined,
    me: Point,
    /** Compare it now, however far ahead it shows (caughtUp). */
    now = false,
  ): PlazaVerdict {
    if (ack && ack[0] > this.acked) this.acked = ack[0];
    const sent = ack && this.sent.get(ack[0]);
    // An input sent by then that the server hasn't played yet: still coming.
    const next = ack && this.sent.get(ack[0] + 1),
      newest = this.trail.at(-1)?.t;
    const quiet = { err: 0, snap: false, dx: 0, dy: 0, x: srv.x, y: srv.y };
    if (
      sent !== undefined &&
      next !== undefined &&
      next <= sent + ack![1] &&
      newest !== undefined &&
      newest - next < PLAZA_PREDICT.wait
    )
      return { ...quiet, stale: true };
    // A moment the browser hasn't stepped to yet: it waits (caughtUp).
    if (
      !now &&
      sent !== undefined &&
      newest !== undefined &&
      sent + ack![1] > newest + PLAZA_PREDICT.ahead
    ) {
      this.held.push({ srv: { x: srv.x, y: srv.y }, ack: ack! });
      return { ...quiet, stale: true };
    }
    // No numbered input to line up with (none yet): you and the server are
    // both where you stopped.
    const then = (sent !== undefined && this.at(sent + ack![1])) || me;
    const dx = srv.x - then.x,
      dy = srv.y - then.y,
      err = Math.hypot(dx, dy);
    if (err > PLAZA_PREDICT.snap) {
      this.owe = { x: 0, y: 0 };
      return { err, snap: true, dx, dy, x: srv.x, y: srv.y };
    }
    const last = this.trail.at(-1),
      still = !!last && then.x === last.x && then.y === last.y,
      zone = still ? PLAZA_PREDICT.stillZone : PLAZA_PREDICT.deadZone;
    this.owe = err < zone ? { x: 0, y: 0 } : { x: dx, y: dy };
    return { err, snap: false, dx, dy, x: srv.x, y: srv.y };
  }

  /**
   * How far the server's snapshot is behind your own timeline (ms): the
   * snapshot matches where the browser had you `ack[1]` ms after it sent
   * stick `ack[0]`, so the rest up to `now` is the lag (a network trip and
   * the snapshot's age). Undefined when that stick is forgotten.
   */
  lag(ack: [number, number] | undefined, now: number) {
    const sent = ack && this.sent.get(ack[0]);
    if (sent === undefined) return undefined;
    return Math.max(0, now - (sent + ack![1]));
  }

  /** The part of the owed correction to apply this frame (px). */
  ease(dt: number): Point {
    const k = 1 - Math.exp(-dt / PLAZA_PREDICT.ease);
    let x = this.owe.x * k,
      y = this.owe.y * k;
    // The last of it at once: nothing is owed after (the caller then leaves
    // you alone, which matters: plaza-scene.ts, the frame loop).
    if (Math.hypot(this.owe.x - x, this.owe.y - y) < PLAZA_PREDICT.stillZone) {
      x = this.owe.x;
      y = this.owe.y;
    }
    this.owe.x -= x;
    this.owe.y -= y;
    return { x, y };
  }

  /** Move what the browser remembers by a correction it applied, so the next
   * comparison sees only what is still off. */
  shift(dx: number, dy: number) {
    if (!dx && !dy) return;
    for (const p of this.trail) {
      p.x += dx;
      p.y += dy;
    }
  }

  /** A fresh start (joining, a new Plaza copy). */
  reset() {
    this.trail = [];
    this.sent.clear();
    // The numbers carry on, and a new server copy starts from none.
    this.acked = 0;
    this.held = [];
    this.owe = { x: 0, y: 0 };
  }
}
