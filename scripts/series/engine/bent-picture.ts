/** A picture bent along a chain, as a strip of cloth is: for engine/tails.ts. */
import type { Picture } from "./paint";
import type { Station } from "./tail-chain";

const VERTEX = `#version 300 es
in vec2 at; in vec2 from; uniform vec4 view; out vec2 uv;
void main() { uv = from; gl_Position = vec4((at - view.xy) / view.zw * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;
const FRAGMENT = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D art; out vec4 color;
void main() { color = texture(art, uv, -.6); }`;
/** Past its edge, for the ink there; and past its two ends. */
const EDGE = 2.4,
  ENDS = 7;
const RADIANS = Math.PI / 180;

/** Both sides of a chain, its ends drawn out; its start only if nothing of it
 *  is drawn before that. */
function sidesOf(chain: readonly Station[], goesOn: boolean) {
  const beyond = (it: Station, by: number): Station => ({
    ...it,
    x: it.x + by * Math.cos(it.heading * RADIANS),
    y: it.y - by * Math.sin(it.heading * RADIANS),
  });
  const all = [
    ...(goesOn ? [] : [beyond(chain[0], -ENDS)]),
    ...chain,
    beyond(chain[chain.length - 1], ENDS),
  ];
  return all.flatMap(({ x, y, half, heading }, i) => {
    // Across it between the link before and the one after, so none gapes.
    const before = all[Math.max(0, i - 1)].heading,
      way = ((before + heading) / 2) * RADIANS,
      out = half + EDGE;
    return [1, -1].map((side) => [
      x + side * out * Math.sin(way),
      y + side * out * Math.cos(way),
    ]);
  });
}

export function createBender() {
  const canvas = document.createElement("canvas"),
    gl = canvas.getContext("webgl2", {
      ...{ antialias: false, preserveDrawingBuffer: true },
    });
  if (!gl) throw new Error("No WebGL 2 to bend a tail with");
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw new Error(`A tail's shader: ${gl.getProgramInfoLog(program)}`);
  gl.useProgram(program);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const textures = new Map<Picture, WebGLTexture>();
  const textureOf = (picture: Picture) => {
    const known = textures.get(picture);
    if (known) return known;
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      ...([gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA] as const),
      ...([gl.UNSIGNED_BYTE, picture.canvas] as const),
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
    textures.set(picture, texture);
    return texture;
  };
  const feed = (name: string, points: readonly number[][]) => {
    const at = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array(points.flat()),
      gl.STREAM_DRAW,
    );
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  };
  /**
   * What lies along `rest` in the picture, its root at `root` there, lies
   * along `chain`: drawn with the pen at the root, in the picture's units.
   */
  return (
    c: CanvasRenderingContext2D,
    picture: Picture,
    root: { x: number; y: number },
    rest: readonly Station[],
    chain: readonly Station[],
    /** It carries on from a part laid down before. */
    goesOn = false,
  ) => {
    const to = sidesOf(chain, goesOn),
      from = sidesOf(rest, goesOn).map(([x, y]) => [
        (x + root.x - picture.x) / picture.w,
        (y + root.y - picture.y) / picture.h,
      ]),
      xs = to.map(([x]) => x),
      ys = to.map(([, y]) => y),
      { a, b } = c.getTransform(),
      dense = Math.hypot(a, b),
      left = Math.min(...xs) - 1,
      top = Math.min(...ys) - 1,
      width = Math.ceil((Math.max(...xs) + 1 - left) * dense),
      height = Math.ceil((Math.max(...ys) + 1 - top) * dense);
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, textureOf(picture));
    feed("at", to);
    feed("from", from);
    gl.uniform4f(
      gl.getUniformLocation(program, "view"),
      ...([left, top, width / dense, height / dense] as const),
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, to.length);
    c.drawImage(canvas, left, top, width / dense, height / dense);
  };
}
