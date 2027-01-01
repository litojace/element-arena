/**
 * Flat paintings laid on the room's surfaces in true perspective: each is a
 * quad on the graphics chip, which gets both the slant and the far, small
 * parts right.
 */
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { cutToPicture, type Corner } from "./cut-to-picture";
import { across, seen, type Lens, type Place } from "./lens";
import { roundInPicture } from "./round-in-picture";

/** A painting: 1 unit of the room is `CM` of its drawing's units. */
export const CM = 100;
/** How much red, green and blue light falls on something. */
export type Light = readonly [number, number, number];
/** As much as on the bench, under the lamps. */
export const ON_THE_BENCH: Light = [1.3, 1.2, 1.04];

/** Its corners in the room: top left, top right, foot right, foot left. */
export type Corners = readonly [Place, Place, Place, Place];
export interface Surface {
  art: HTMLCanvasElement;
  corners: Corners;
  /** It shines by itself, this much: fire, panes, a lit lampshade. */
  own?: number;
  /** How much of it hides what is behind it; all of it if not told. */
  opaque?: number;
  /** This share of the shade it stands in is kept off it, 0 to 1, as long as
   *  the lamps are on: at least as lit as `by`. */
  spared?: { share: number; by: Light };
  /** Painted anew every frame, on the same canvas: the cast. */
  moves?: boolean;
  /** A fire that somebody holds or throws, or its light in the air: for the
   *  check that it goes on as one (fires-seen.ts). */
  burns?: "fire" | "glow";
  /** Seen through this opening alone: nothing of it shows beside it. */
  through?: Corners;
  /** A mark left in the flour, by its name in film/traces.ts: for the check
   *  that it stays until the story takes it away. */
  trace?: string;
}

/** A new painting `wide` by `high` cm, `dense` pixels a cm. */
export function painted(
  wide: number,
  high: number,
  dense: number,
  paint: (c: CanvasRenderingContext2D) => void,
) {
  const { canvas, c } = newCanvas(wide * dense, high * dense);
  c.scale(dense, dense);
  paint(c);
  return canvas;
}

const place = (x: number, y: number, up: number): Place => ({ x, y, up });
/** Upright, facing us: from `x0` to `x1` at depth `y`. */
export const facingUs = (
  [x0, x1]: readonly [number, number],
  y: number,
  [foot, top]: readonly [number, number],
): Corners => [
  place(x0, y, top),
  place(x1, y, top),
  place(x1, y, foot),
  place(x0, y, foot),
];
/** Upright, facing the door: its left is the side nearer us. */
export const facingDoor = (
  x: number,
  [back, front]: readonly [number, number],
  [foot, top]: readonly [number, number],
): Corners => [
  place(x, front, top),
  place(x, back, top),
  place(x, back, foot),
  place(x, front, foot),
];
/** Lying: its top is the edge by the back wall. */
export const lying = (
  [x0, x1]: readonly [number, number],
  [back, front]: readonly [number, number],
  up: number,
): Corners => [
  place(x0, back, up),
  place(x1, back, up),
  place(x1, front, up),
  place(x0, front, up),
];
/** A flat drawing that always faces the lens: `art`'s foot middle at `at`. */
export function standing(
  lens: Lens,
  art: {
    canvas: HTMLCanvasElement;
    x: number;
    y: number;
    w: number;
    h: number;
  },
  at: Place,
): Surface {
  const way = across(lens);
  const corner = (left: number, down: number) =>
    place(
      at.x + (way.x * left) / CM,
      at.y + (way.y * left) / CM,
      at.up - down / CM,
    );
  return {
    art: art.canvas,
    corners: [
      corner(art.x, art.y),
      corner(art.x + art.w, art.y),
      corner(art.x + art.w, art.y + art.h),
      corner(art.x, art.y + art.h),
    ],
  };
}

/** A lamp, a fire, a window: where it is and how far its light goes. */
export interface Lit {
  at: Place;
  color: readonly [number, number, number];
  /** Units to where nothing of it is left. */
  reach: number;
  /** 0 (out) to 1 and over. */
  power: number;
  /** Under a shade: next to nothing goes up. */
  shaded?: boolean;
}
export interface RoomLight {
  /** What is there without any lamp. */
  dusk: Light;
  /** How bright the whole room is, 0 to 1: what `Surface.spared` spares. */
  bright: number;
  lights: readonly Lit[];
}
const MOST_LIGHTS = 16;

const SHADERS = {
  corner: `attribute vec4 at; attribute vec2 of; attribute vec3 room;
    varying vec2 on; varying vec3 here;
    void main(){ on = of; here = room; gl_Position = at; }`,
  // Each point is lit by where it is in the room. Bright light rolls off
  // softly, so that two lamps on one spot never burn a hole in it.
  color: `precision highp float; varying vec2 on; varying vec3 here;
    uniform sampler2D art; uniform vec3 normal; uniform vec3 dusk;
    uniform float own; uniform float opaque; uniform float spared; uniform vec3 spares; uniform int count;
    uniform vec4 at[${MOST_LIGHTS}]; uniform vec4 color[${MOST_LIGHTS}];
    void main(){
      vec4 paint = texture2D(art, on);
      vec3 light = dusk;
      for (int i = 0; i < ${MOST_LIGHTS}; i++) {
        // (Where a picture is empty there is nothing to light.)
        if (i >= count || paint.a == 0.0) break;
        vec3 to = at[i].xyz - here;
        float far = length(to);
        float k = clamp(1.0 - far / at[i].w, 0.0, 1.0);
        float faces = 0.45 + 0.55 * clamp(dot(normal, to / max(far, 0.01)), 0.0, 1.0);
        float under = mix(1.0, smoothstep(-0.25, 0.45, to.z / max(far, 0.01)), color[i].w);
        light += color[i].rgb * k * k * (3.0 - 2.0 * k) * faces * (0.1 + 0.9 * under);
      }
      light = max(light, vec3(own));
      light = mix(light, max(light, spares), spared);
      light = light / pow(1.0 + pow(light / 1.12, vec3(4.0)), vec3(0.25));
      gl_FragColor = vec4(min(paint.rgb * light, paint.aaa), paint.a) * opaque;
    }`,
};
/** Nothing nearer than this is drawn, in units. */
const NEAREST = 0.15;
/** Its corners in their round, from the top right one. */
const ROUND = [1, 2, 3, 0] as const;
/** Where in its painting each corner is. */
const OF = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

/** Its corners as the chip gets them: where each is in the picture, in its
 *  painting and in the room. */
export const cornersOnChip = (
  lens: Lens,
  { corners }: Pick<Surface, "corners">,
) =>
  ROUND.map((i): Corner => {
    const corner = corners[i],
      { x, y, far } = seen(lens, corner);
    return [
      (2 * x) / FRAME.width - far,
      far - (2 * y) / FRAME.height,
      far - 2 * NEAREST,
      far,
      ...OF[i],
      ...[corner.x, corner.y, corner.up],
    ];
  });

/** The lights that get to any of it: the others would only be reckoned with at
 *  every pixel, for nothing. */
export function reaching(corners: Corners, lights: readonly Lit[]) {
  const beyond = (axis: keyof Place, at: number) => {
    const all = corners.map((it) => it[axis]);
    return Math.max(0, Math.min(...all) - at, at - Math.max(...all));
  };
  return lights.filter(
    ({ at, reach }) =>
      Math.hypot(beyond("x", at.x), beyond("y", at.y), beyond("up", at.up)) <
      reach,
  );
}
/** Which way it faces: of its two sides, the one we see. */
function towardEye([a, b, , d]: Corners, eye: Place) {
  const from = (p: Place) => [p.x - a.x, p.y - a.y, p.up - a.up];
  const [ux, uy, uz] = from(b),
    [vx, vy, vz] = from(d),
    n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const [ex, ey, ez] = from(eye);
  const long =
    Math.hypot(...n) * Math.sign(n[0] * ex + n[1] * ey + n[2] * ez || 1);
  return n.map((v) => v / long);
}

export function createSurfaces() {
  const canvas = document.createElement("canvas");
  Object.assign(canvas, { width: FRAME.width, height: FRAME.height });
  const gl = canvas.getContext("webgl2", { antialias: true })!;
  if (!gl) throw new Error("Kitchen: this browser has no WebGL 2");
  const program = gl.createProgram()!;
  for (const [type, code] of [
    [gl.VERTEX_SHADER, SHADERS.corner],
    [gl.FRAGMENT_SHADER, SHADERS.color],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(`Kitchen: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  const at = gl.getAttribLocation(program, "at"),
    of = gl.getAttribLocation(program, "of"),
    room = gl.getAttribLocation(program, "room");
  for (const [what, size, from] of [
    [at, 4, 0],
    [of, 2, 16],
    [room, 3, 24],
  ] as const) {
    gl.enableVertexAttribArray(what);
    gl.vertexAttribPointer(what, size, gl.FLOAT, false, 36, from);
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const asks = {
    ...{ normal: uniform("normal"), dusk: uniform("dusk") },
    ...{
      own: uniform("own"),
      opaque: uniform("opaque"),
      spared: uniform("spared"),
      spares: uniform("spares"),
      count: uniform("count"),
    },
    ...{ at: uniform("at"), color: uniform("color") },
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const slanted = gl.getExtension("EXT_texture_filter_anisotropic");
  const known = new Map<HTMLCanvasElement, WebGLTexture>();

  function textureOf({ art, moves }: Surface) {
    const old = known.get(art);
    if (old) return old;
    const made = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, made);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    gl.generateMipmap(gl.TEXTURE_2D);
    const set = (what: number, to: number) =>
      gl.texParameteri(gl.TEXTURE_2D, what, to);
    set(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    set(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    set(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (slanted) set(slanted.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    if (gl.getError())
      throw new Error(
        `Kitchen: a ${art.width} by ${art.height} painting is too big`,
      );
    // (One of the cast's is painted anew for the next picture, and its canvas
    //  is gone after its shot: kept, they would fill the chip's memory.)
    if (!moves) known.set(art, made);
    return made;
  }
  function light({ dusk, lights }: RoomLight) {
    if (lights.length > MOST_LIGHTS)
      throw new Error(
        `Kitchen: ${lights.length} lights, at most ${MOST_LIGHTS}`,
      );
    gl.uniform3fv(asks.dusk, dusk);
    gl.uniform1i(asks.count, lights.length);
    if (!lights.length) return;
    gl.uniform4fv(
      asks.at,
      lights.flatMap(({ at, reach }) => [at.x, at.y, at.up, reach]),
    );
    gl.uniform4fv(
      asks.color,
      lights.flatMap(({ color, power, shaded }) => [
        ...color.map((v) => v * power),
        shaded ? 1 : 0,
      ]),
    );
  }
  /** Keep what is drawn next within the opening it is seen through. */
  function within(lens: Lens, through?: Corners) {
    const box = through && roundInPicture(lens, through);
    if (!box) return gl.disable(gl.SCISSOR_TEST);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(box.x, box.y, box.wide, box.tall);
  }
  return {
    /** Lay them, the first furthest back, over what `on` shows. */
    lay(
      on: CanvasRenderingContext2D,
      lens: Lens,
      surfaces: readonly Surface[],
      lit: RoomLight,
    ) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const surface of surfaces) {
        const { corners, own = 0, opaque = 1, spared } = surface;
        light({ ...lit, lights: reaching(corners, lit.lights) });
        gl.uniform1f(asks.own, own);
        gl.uniform1f(asks.opaque, opaque);
        gl.uniform1f(asks.spared, (spared?.share ?? 0) * lit.bright);
        gl.uniform3fv(asks.spares, spared?.by ?? ON_THE_BENCH);
        gl.uniform3fv(asks.normal, towardEye(corners, lens.eye));
        const cut = cutToPicture(cornersOnChip(lens, surface));
        if (!cut.length) continue;
        const texture = textureOf(surface);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array(cut.flat()),
          gl.DYNAMIC_DRAW,
        );
        within(lens, surface.through);
        gl.drawArrays(gl.TRIANGLE_FAN, 0, cut.length);
        if (surface.moves) gl.deleteTexture(texture);
      }
      within(lens);
      on.drawImage(canvas, 0, 0);
    },
  };
}
export type Surfaces = ReturnType<typeof createSurfaces>;
