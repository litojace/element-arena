// The five drawn views of a boss and how a point of its body shows in each.
// Body space: x its left, y up, z forward; the origin is the floor under it.
// The three other facings are mirrors.
export interface Vec {
  x: number;
  y: number;
  z: number;
}
export interface Pt {
  x: number;
  y: number;
}
export const vec = (x: number, y: number, z: number): Vec => ({ x, y, z });
export const add = (a: Vec, b: Vec, k = 1): Vec =>
  vec(a.x + b.x * k, a.y + b.y * k, a.z + b.z * k);
export const unit = (v: Vec): Vec => {
  const l = Math.hypot(v.x, v.y, v.z) || 1;
  return vec(v.x / l, v.y / l, v.z / l);
};
export const DEG = Math.PI / 180;

/** The camera looks down at the floor this much. */
const PITCH = 14 * DEG;
/** The one light: high, on the viewer's left, a little in front. */
const LIGHT = unit(vec(-0.5, 0.78, 0.42));

export interface View {
  /** 0 front, 1 three-quarter front, 2 side, 3 three-quarter back, 4 back. */
  index: number;
  yaw: number;
  /** A body point on screen (y down); z is its depth, larger is nearer. */
  at(p: Vec): Pt & { z: number };
  /** A body direction towards the camera (its z) and across it. */
  turn(n: Vec): Vec;
  /** How lit a surface facing `n` is: 0 shade, 1 full light. */
  light(n: Vec): number;
}

/** `pitch`: how far the camera looks down on it (up at it, below zero). */
export function viewAt(yaw: number, index = -1, pitch = PITCH): View {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  const turn = (p: Vec) => {
    const x = p.x * c + p.z * s,
      z = -p.x * s + p.z * c;
    return vec(x, p.y * cp - z * sp, z * cp + p.y * sp);
  };
  return {
    index,
    yaw,
    turn,
    at(p) {
      const q = turn(p);
      return { x: q.x, y: -q.y, z: q.z };
    },
    light(n) {
      const q = turn(unit(n));
      const d = q.x * LIGHT.x + q.y * LIGHT.y + q.z * LIGHT.z;
      return 0.5 + 0.5 * d;
    },
  };
}
/**
 * A head turned on its neck: it bows to us by the camera's tilt, and then
 * turns. From the front that is what the camera sees anyway; from the ¾ and
 * the side its eyes stay level, where the camera's own tilt would lift the
 * far one. Seen from behind there is no face to keep level.
 */
function headViewAt(yaw: number, index = -1): View {
  const tilted = viewAt(yaw, index);
  if (Math.cos(yaw) < -0.05) return tilted;
  const bow = viewAt(0).turn,
    level = viewAt(yaw, index, 0);
  return {
    ...level,
    turn: (p) => level.turn(bow(p)),
    at: (p) => level.at(bow(p)),
    light: (n) => level.light(bow(n)),
  };
}
/** A head's five views. `profile`: from the side it is held up, not bowed. */
export const headViews = (yaws: number[], profile: "bowed" | "up"): View[] =>
  yaws.map((deg, i) =>
    (i === 2 && profile === "up" ? viewAt : headViewAt)(deg * DEG, i),
  );
export const VIEWS = [0, 45, 90, 135, 180].map((deg, i) =>
  viewAt(deg * DEG, i),
);

/** Facing 0..7 (45° steps, 0 the camera, 2 screen right): its view, mirrored or not. */
export const FACINGS = [0, 1, 2, 3, 4, 3, 2, 1].map((view, i) => ({
  view,
  mirrored: i > 4,
}));

/**
 * A head's own view. While its face shows, a feature's height on screen comes
 * from its place on the head, not from the camera's tilt, so eyes, nose and
 * mouth keep one line in every view.
 */
export function faceViewAt(yaw: number, index = -1): View {
  const view = viewAt(yaw, index);
  if (Math.cos(yaw) < -0.05) return view;
  return {
    ...view,
    at(p) {
      const q = view.turn(p);
      return {
        x: q.x,
        y: -p.y * Math.cos(PITCH) + p.z * Math.sin(PITCH),
        z: q.z,
      };
    },
  };
}
