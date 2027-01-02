// In the harness page: paints one picture of a boss's poster. The scene is
// solid shapes seen by a ray a pixel; the pen, the boss and the glow are the
// same for every poster (glsl/).
import { BOSS } from "./glsl/boss";
import { FINISH } from "./glsl/finish";
import { LIGHT } from "./glsl/light";
import { NOISE } from "./glsl/noise";
import { SOLIDS } from "./glsl/solids";
import { behindOf, type Behind } from "./behind";
import { blank, context } from "./canvas";
import {
  eyeOf,
  seer,
  type OnBoss,
  type Picture,
  type PictureName,
  type Poster,
  type Vec,
} from "./poster";
import { bossSheets, MOST } from "./sheets";
import { bossUniforms, grounded, stand } from "./standing";

const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uSize;
uniform vec3 uEye, uRight, uUp, uAhead;
`;
const EVERYWHERE = `
in vec2 vUv;
vec3 rayAt(vec2 uv) { vec2 p = uv * 2.0 - 1.0; return normalize(uAhead + p.x * uRight + p.y * uUp); }
`;
const VERTEX = `#version 300 es
in vec2 at; out vec2 vUv;
void main() { vUv = at * 0.5 + 0.5; gl_Position = vec4(at, 0.0, 1.0); }`;
const SCENE_MAIN = /* glsl */ `
layout(location = 0) out vec4 oColor;
/** Which way it faces in xy, how far in z, and what it is in w: for the pen. */
layout(location = 1) out vec4 oThing;
void main() {
  Seen s = scene(uEye, rayAt(vUv));
  oColor = vec4(s.color, s.glow);
  oThing = vec4(s.facing.xy, s.far, s.thing);
}`;
/** What a scene's shader answers for a ray. */
const SEEN = `
struct Seen { vec3 color; float glow; vec3 facing; float far; float thing; };
`;
/** A strip this tall at a time: a picture painted in one go can lose its page. */
const STRIP = 64;

/** How far light spreads round what glows (of the picture's height), and how strongly. */
const BLOOM = [
  [0.008, 0.45],
  [0.03, 0.4],
  [0.09, 0.4],
] as const;

/** How much of the boss stays out of that light. */
const CLEAR = 0.86;

type GL = WebGL2RenderingContext;
function program(gl: GL, name: string, fragment: string) {
  const made = gl.createProgram()!;
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(`${name}: ${gl.getShaderInfoLog(shader)}`);
    gl.attachShader(made, shader);
  }
  gl.bindAttribLocation(made, 0, "at");
  gl.linkProgram(made);
  if (!gl.getProgramParameter(made, gl.LINK_STATUS))
    throw Error(`${name}: ${gl.getProgramInfoLog(made)}`);
  return made;
}
function floatTexture(gl: GL, w: number, h: number) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, w, h);
  for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER])
    gl.texParameteri(gl.TEXTURE_2D, side, gl.NEAREST);
  for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);
  return texture;
}
function pictureTexture(gl: GL, source: TexImageSource) {
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR,
  );
  for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);
  return texture;
}
/** How far each point of the backdrop is: read point by point, never blended. */
function farTexture(gl: GL, { painted: { width, height }, far }: Behind) {
  const texture = floatTexture(gl, width, height);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const points = new Float32Array(far.length * 4);
  far.forEach((v, i) => points.set([v, 0, 0, 1], i * 4));
  gl.texSubImage2D(
    gl.TEXTURE_2D,
    0,
    0,
    0,
    width,
    height,
    gl.RGBA,
    gl.FLOAT,
    points,
  );
  return texture;
}

type Uniform = number | readonly number[] | readonly (readonly number[])[];
function setUniforms(gl: GL, made: WebGLProgram, all: Record<string, Uniform>) {
  for (const [name, value] of Object.entries(all)) {
    const at = gl.getUniformLocation(made, name);
    if (!at) continue;
    if (typeof value === "number") gl.uniform1f(at, value);
    else {
      const many = Array.isArray(value[0]),
        size = many ? (value[0] as number[]).length : value.length,
        flat = value.flat() as number[];
      if (size === 2) gl.uniform2fv(at, flat);
      else if (size === 3) gl.uniform3fv(at, flat);
      else if (size === 4) gl.uniform4fv(at, flat);
      else throw Error(`uniform ${name}: ${size} numbers`);
    }
  }
}
const nextFrame = () => new Promise((go) => setTimeout(go));

/** Paints the picture `name` of `poster`, `scale` times its size, as a canvas. */
export async function paintPoster(
  poster: Poster,
  name: PictureName,
  told: Picture,
  cuts: string,
  scale: number,
) {
  const w = Math.round(told.size[0] * scale),
    h = Math.round(told.size[1] * scale),
    board = document.createElement("canvas");
  board.width = w;
  board.height = h;
  const gl = board.getContext("webgl2", {
    preserveDrawingBuffer: true,
    antialias: false,
    premultipliedAlpha: false,
  })!;
  if (!gl.getExtension("EXT_color_buffer_float"))
    throw Error("paintPoster: no float pictures on this machine");
  const [sheets, behind] = await Promise.all([
      Promise.all(told.bosses.map((b) => bossSheets(cuts, b.pose))),
      poster.backdrop && behindOf(cuts, poster.boss, name, poster.backdrop.sky),
    ]),
    eye = eyeOf(told),
    picture = grounded(told, sheets, eye),
    shared = NOISE + SOLIDS + LIGHT + BOSS + SEEN,
    scene = program(
      gl,
      `${poster.boss}'s scene`,
      HEAD + EVERYWHERE + shared + poster.scene + SCENE_MAIN,
    ),
    finish = program(
      gl,
      `${poster.boss}'s finish`,
      HEAD + EVERYWHERE + shared + poster.bossLight + FINISH,
    );
  const color = floatTexture(gl, w, h),
    thing = floatTexture(gl, w, h),
    into = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, into);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    color,
    0,
  );
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT1,
    gl.TEXTURE_2D,
    thing,
    0,
  );
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);

  const triangle = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, w, h);

  const bossTextures = sheets.map((s) => ({
    boss: pictureTexture(gl, s.boss),
    form: pictureTexture(gl, s.form),
  }));
  const arena = behind && {
    painted: pictureTexture(gl, behind.painted),
    far: farTexture(gl, behind),
    sky: behind.sky && pictureTexture(gl, behind.sky),
  };
  const stood = picture.bosses.map((b, i) => stand(b, sheets[i], eye)),
    see = seer(picture, eye, w, h),
    onBoss: OnBoss = (i, across, down) => {
      const { at, right, up } = stood[i];
      return at.map(
        (v, k) => v + right[k] * (across * 2 - 1) + up[k] * (1 - down * 2),
      ) as Vec;
    };
  const ready = (made: WebGLProgram) => {
    gl.useProgram(made);
    const put = (name: string, texture: WebGLTexture, unit: number) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(gl.getUniformLocation(made, name), unit);
    };
    for (let i = 0; i < MOST; i++) {
      const t = bossTextures[i] ?? bossTextures[0];
      put(`uBoss${i}`, t.boss, i * 2);
      put(`uForm${i}`, t.form, i * 2 + 1);
    }
    if (arena && made === scene) {
      put("uBehind", arena.painted, MOST * 2);
      put("uBehindFar", arena.far, MOST * 2 + 1);
      if (arena.sky) put("uBehindSky", arena.sky, MOST * 2 + 2);
    }
    if (made === finish) {
      put("uColor", color, MOST * 2);
      put("uThing", thing, MOST * 2 + 1);
    }
    gl.uniform1i(gl.getUniformLocation(made, "uBosses"), sheets.length);
    setUniforms(gl, made, {
      uSize: [w, h],
      uEye: picture.eye.from,
      uRight: eye.right,
      uUp: eye.up,
      uAhead: eye.ahead,
      // The pen is as wide on every picture, whatever it is painted at.
      uPen: (picture.pen ?? 1) * scale,
      ...bossUniforms(picture, sheets, eye),
      ...poster.uniforms(picture),
    });
  };
  ready(scene);
  gl.enable(gl.SCISSOR_TEST);
  for (let y = 0; y < h; y += STRIP) {
    gl.scissor(0, y, w, STRIP);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
    await nextFrame();
  }
  gl.disable(gl.SCISSOR_TEST);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  ready(finish);
  const drawn = (show: number) => {
    gl.uniform1f(gl.getUniformLocation(finish, "uShow"), show);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.finish();
    const copy = blank(w, h);
    context(copy).drawImage(board, 0, 0);
    return copy;
  };
  const whole = drawn(0),
    c = context(whole);
  c.globalCompositeOperation = "screen";
  // The glow lies on the scene; on the boss itself it would fog its ink.
  const shining = drawn(1),
    calm = drawn(2);
  for (const [reach, strength] of BLOOM) {
    c.filter = `blur(${reach * h}px)`;
    c.globalAlpha = strength;
    c.drawImage(shining, 0, 0);
  }
  c.filter = "none";
  c.globalCompositeOperation = "source-over";
  c.globalAlpha = CLEAR;
  c.drawImage(calm, 0, 0);
  c.globalAlpha = 1;
  poster.over?.(c, picture, see, onBoss);
  return whole;
}
