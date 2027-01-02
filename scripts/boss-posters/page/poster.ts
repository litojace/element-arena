// What a poster is: a scene, and the pictures taken of it, each with a camera
// and places of its own.
export type Vec = [number, number, number];
export type PictureName = "hero" | "lower" | "portrait" | "thumb";
/** A boss in the picture: its pose (poses.ts), where its middle is, how tall. */
export interface Stood {
  pose: string;
  at: Vec;
  tall: number;
  /** Degrees clockwise on the picture. */
  tilt: number;
  /**
   * What it stands on: its height is then worked out, so its lowest point
   * rests there (standing.ts). Left out, it flies where `at` puts it.
   */
  stands?: {
    floor: number;
    /**
     * A foot spread flat on the floor: how far down its cutout the middle of
     * it is, and how far the floor under it comes toward us. Its hem then
     * hangs lower on the picture than that middle, as a disk seen from above.
     */
    foot?: { down: number; deep: number };
  };
}
export interface Picture {
  size: [number, number];
  eye: {
    from: Vec;
    to: Vec;
    /** Degrees from the picture's foot to its top. */
    tall: number;
    /** Degrees the horizon leans, clockwise. */
    roll?: number;
  };
  bosses: Stood[];
  /** The scene's own places in this picture. */
  places: Record<string, Vec>;
  /** The pen's width against the hero's. */
  pen?: number;
}
/** Where a spot of boss i's cutout is in the scene: across and down it, 0 to 1. */
export type OnBoss = (i: number, across: number, down: number) => Vec;
export interface Poster {
  boss: string;
  /** GLSL: Seen scene(vec3 from, vec3 way). */
  scene: string;
  /** Its arena is a painted backdrop (../backdrop), which its scene shows with glsl/behind.ts; `sky` says whether its sky is painted too. */
  backdrop?: { sky: boolean };
  /** GLSL: vec3 lit(int i, vec3 color, vec3 facing, vec2 uv, float edge, float shines). */
  bossLight: string;
  uniforms(
    picture: Picture,
  ): Record<
    string,
    number | readonly number[] | readonly (readonly number[])[]
  >;
  pictures: Partial<Record<PictureName, Picture>>;
  /** Small lights over everything: sparks, embers, rain. */
  over?(
    c: CanvasRenderingContext2D,
    picture: Picture,
    see: See,
    on: OnBoss,
  ): void;
}

const minus = (a: Vec, b: Vec): Vec => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a: Vec, b: Vec): Vec => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  times = (a: Vec, k: number): Vec => [a[0] * k, a[1] * k, a[2] * k],
  plus = (a: Vec, b: Vec): Vec => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  unit = (a: Vec) => times(a, 1 / Math.hypot(...a));

/** The camera's ways: ahead, and to the picture's right and top edges. */
export type Eye = { ahead: Vec; right: Vec; up: Vec };
export function eyeOf({ size, eye }: Picture): Eye {
  const ahead = unit(minus(eye.to, eye.from)),
    flat = unit(cross([0, 1, 0], ahead)),
    high = cross(ahead, flat),
    a = ((eye.roll ?? 0) * Math.PI) / 180,
    right = plus(times(flat, Math.cos(a)), times(high, -Math.sin(a))),
    up = plus(times(flat, Math.sin(a)), times(high, Math.cos(a))),
    half = Math.tan((eye.tall * Math.PI) / 360);
  return {
    ahead,
    right: times(right, (half * size[0]) / size[1]),
    up: times(up, half),
  };
}
/** Where a place in the scene is on the picture (of its size), and how large a unit is there. */
export type See = (at: Vec) => { x: number; y: number; unit: number };
export function seer(picture: Picture, eye: Eye, w: number, h: number): See {
  return (at) => {
    const to = minus(at, picture.eye.from),
      far = dot(to, eye.ahead),
      x = dot(to, eye.right) / dot(eye.right, eye.right) / far,
      y = dot(to, eye.up) / dot(eye.up, eye.up) / far;
    return {
      x: ((x + 1) / 2) * w,
      y: ((1 - y) / 2) * h,
      unit: h / 2 / Math.hypot(...eye.up) / far,
    };
  };
}
