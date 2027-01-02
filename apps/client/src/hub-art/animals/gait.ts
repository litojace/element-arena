/**
 * How a Plaza animal walks: its feet stand where they were put on the
 * ground while the body goes on over them, then step ahead. It reads how
 * far the animal has really moved since it was last drawn, so no foot ever
 * slides, whatever the speed, the direction or the frame rate. Everything
 * is in the animal's own units, facing +x, measured from the point it
 * stands on.
 */
export interface Foot {
  x: number;
  y: number;
  /** How far off the ground (up). */
  up: number;
  /** A step under way: where it left from (`up` off the ground), how far it
   *  has gone (0–1), and where in the stride it began (SETTLING: a step
   *  back to rest, by the clock). */
  step: { x: number; y: number; up: number; at: number; from: number } | null;
}
export interface GaitSpec {
  /** Where each foot stands at rest. */
  home: [x: number, y: number][];
  /** Each foot's place in the stride (0–1). */
  beat: number[];
  /** Ground covered in one whole stride. */
  stride: number;
  /** The share of the stride a foot is in the air. */
  swing: number;
  /** How high a step goes. */
  lift: number;
}
export interface Walker {
  feet: Foot[];
  /** Place in the stride, counted in whole strides walked, and where in it
   *  the animal last set off. */
  stride: number;
  setOff: number;
  /** 0 standing, 1 walking, eased. */
  go: number;
  /** 1 to the right, -1 to the left; between them it is turning. */
  turn: number;
  /** Eased poses by name (sit, sniff …), 0 to 1. */
  pose: Record<string, number>;
  /** What it is doing, since when, and how many times it changed. */
  doing: string;
  since: number;
  changes: number;
  at: { t: number; x: number; y: number } | null;
  /** The drawing it was last seen in (`faceAs`). */
  seen: { as: string; face: number; home: GaitSpec["home"] } | null;
}

export const newWalker = (): Walker => ({
  feet: [],
  stride: 0,
  setOff: 0,
  go: 0,
  turn: 0,
  pose: {},
  doing: "",
  since: 0,
  changes: 0,
  at: null,
  seen: null,
});

const wrap = (v: number) => v - Math.floor(v);
const smooth = (v: number) => v * v * (3 - 2 * v);
/** A gap this long, or a jump this far, is a new place, not a walk. */
const LOST_S = 0.5,
  LOST_PX = 60;
/** A foot this near its place at rest stays where it is. */
const NEAR = 0.7;
/** Seconds for a step back to rest. */
const SETTLE_S = 0.17,
  SETTLING = -1;
/** From rest every foot starts at its place, so the first half stride is
 *  this much quicker: the last foot to step is not left far behind. */
const SET_OFF = 1.7;

/** The feet, moved on to time `t` with the animal at (x, y). Returns the
 *  seconds since the last call (0 for the first, or after a jump). */
export function walkOn(
  w: Walker,
  spec: GaitSpec,
  t: number,
  x: number,
  y: number,
  face: number,
  scale: number,
): number {
  const was = w.at,
    dt = was ? t - was.t : 0;
  w.at = { t, x, y };
  const moved = was ? Math.hypot(x - was.x, y - was.y) : 0;
  if (
    !was ||
    dt < 0 ||
    dt > LOST_S ||
    moved > LOST_PX ||
    w.feet.length !== spec.home.length
  ) {
    w.feet = spec.home.map(([hx, hy]) => ({ x: hx, y: hy, up: 0, step: null }));
    w.turn = face;
    w.go = 0;
    return 0;
  }
  if (dt === 0) return 0;
  w.turn +=
    Math.sign(face - w.turn) * Math.min(Math.abs(face - w.turn), dt * 12);
  const dx = ((x - was.x) * face) / scale,
    dy = (y - was.y) / scale,
    far = Math.hypot(dx, dy),
    going = moved / dt > 3;
  w.go += ((going ? 1 : 0) - w.go) * (1 - Math.exp(-dt * 14));
  if (!going) w.setOff = w.stride;
  else
    w.stride += (far / spec.stride) * (w.stride - w.setOff < 0.5 ? SET_OFF : 1);
  const ux = far ? dx / far : 1,
    uy = far ? dy / far : 0,
    /** Half the ground a foot covers while it stands. */
    reach = (spec.stride * (1 - spec.swing)) / 2;
  w.feet.forEach((f, i) => {
    const [hx, hy] = spec.home[i];
    // Standing, it stays put on the ground: back, as the body goes on.
    f.x -= dx;
    f.y -= dy;
    if (f.step) {
      f.step.x -= dx;
      f.step.y -= dy;
    }
    if (going) {
      const beat = wrap(w.stride + spec.beat[i]);
      if (beat < spec.swing) {
        const at = beat / spec.swing;
        if (!f.step || f.step.from === SETTLING || at < f.step.at)
          f.step = { x: f.x, y: f.y, up: f.up, at, from: at };
        f.step.at = at;
        const k = (at - f.step.from) / (1 - f.step.from || 1),
          // Where the body will be when it lands.
          ahead = reach + (1 - at) * spec.swing * spec.stride,
          e = smooth(k);
        f.x = f.step.x + (hx + ux * ahead - f.step.x) * e;
        f.y = f.step.y + (hy + uy * ahead - f.step.y) * e;
        f.up = Math.sin(Math.PI * k) * spec.lift + f.step.up * (1 - k);
      } else {
        if (f.step && f.step.from !== SETTLING) {
          // Down where it was heading, though the frame came a little late.
          const late = (beat - spec.swing) * spec.stride;
          f.x = hx + ux * (reach - late);
          f.y = hy + uy * (reach - late);
        }
        f.step = null;
        f.up = 0;
      }
      return;
    }
    // Stopped: a foot left behind or ahead steps to its place, by turns.
    if (f.step && f.step.from !== SETTLING)
      f.step = { x: f.x, y: f.y, up: f.up, at: 0, from: SETTLING };
    if (!f.step) {
      const off = Math.hypot(f.x - hx, f.y - hy),
        busy = w.feet.filter((o) => o.step).length;
      if (off > NEAR && busy < Math.max(1, w.feet.length / 2))
        f.step = { x: f.x, y: f.y, up: 0, at: 0, from: SETTLING };
    }
    if (f.step) {
      f.step.at = Math.min(1, f.step.at + dt / SETTLE_S);
      const k = smooth(f.step.at);
      f.x = f.step.x + (hx - f.step.x) * k;
      f.y = f.step.y + (hy - f.step.y) * k;
      f.up =
        Math.sin(Math.PI * f.step.at) * spec.lift * 0.5 +
        f.step.up * (1 - f.step.at);
      if (f.step.at >= 1) {
        f.step = null;
        f.up = 0;
      }
    }
  });
  return dt;
}

/** How much of a foot's distance from its place is kept in a turn. */
const KEEPS = 0.4;
/** Another drawing of the same animal from here on (`as`: the way it
 *  faces): a foot behind or ahead of its place is so in the new one too, but
 *  less, for the way it was going is not the way this one goes. */
export function faceAs(w: Walker, as: string, face: number, spec: GaitSpec) {
  const was = w.seen;
  w.seen = { as, face, home: spec.home };
  w.turn = face;
  if (!was || (was.as === as && was.face === face)) return;
  const flip = was.face === face ? 1 : -1;
  w.feet.forEach((f, i) => {
    const [ox, oy] = was.home[i],
      [nx, ny] = spec.home[i];
    for (const p of f.step ? [f, f.step] : [f]) {
      p.x = nx + (p.x - ox) * flip * KEEPS;
      p.y = ny + (p.y - oy) * KEEPS;
    }
  });
}

/** How one that flies has moved since it was last drawn: the seconds, and
 *  its speed (px/s). All 0 the first time, or after a jump. */
export function flown(w: Walker, t: number, x: number, y: number) {
  const was = w.at,
    dt = was ? t - was.t : 0;
  w.at = { t, x, y };
  if (
    !was ||
    dt <= 0 ||
    dt > LOST_S ||
    Math.hypot(x - was.x, y - was.y) > LOST_PX
  )
    return { dt: 0, vx: 0, vy: 0 };
  return { dt, vx: (x - was.x) / dt, vy: (y - was.y) / dt };
}

/** Ease a pose toward where it should be; the first time it is there. */
export function hold(
  w: Walker,
  name: string,
  to: number,
  dt: number,
  rate = 7,
): number {
  const now = w.pose[name];
  return (w.pose[name] =
    now === undefined ? to : now + (to - now) * (1 - Math.exp(-dt * rate)));
}

/** Note what the animal is doing; seconds it has been doing it. */
export function doing(w: Walker, what: string, t: number): number {
  if (w.doing !== what || t < w.since) {
    w.doing = what;
    w.since = t;
    w.changes++;
  }
  return t - w.since;
}

/** 0 to 1 and back to 0 over `len` seconds from `from`, with soft ends. */
export function swell(t: number, from: number, len: number, ramp = 0.3) {
  const u = t - from;
  if (u <= 0 || u >= len) return 0;
  return smooth(Math.min(1, u / ramp, (len - u) / ramp));
}

/** The width a turning animal is drawn at: never near edge-on, where
 *  a flat drawing thins to a sliver. */
export const turned = (turn: number) =>
  Math.abs(turn) < TURN_MIN ? (turn < 0 ? -TURN_MIN : TURN_MIN) : turn;
const TURN_MIN = 0.6;

/** Each animal's own walk, kept as long as the animal is. */
export function walkers() {
  const kept = new WeakMap<object, Walker>(),
    nobody: Record<string, object> = {};
  /** `who` is the animal itself; without one, the only one of its `kind`. */
  return (who: object | undefined, kind: string): Walker => {
    const key = who ?? (nobody[kind] ??= {});
    let w = kept.get(key);
    if (!w) kept.set(key, (w = newWalker()));
    return w;
  };
}
