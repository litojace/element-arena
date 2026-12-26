// Pictures of solid things for the bosses' attacks (rock, water, glass),
// sculpted as distance fields and lit once here, then shipped as pictures.
// Seen as the raid is: the ground from straight above, height going up the
// screen, the light from the upper left.
import type { Page } from "playwright";
import { launchBrowser } from "../browser";
import { FLAT, INK, NOISE, SCULPT } from "./shaders";

export interface Sculpture {
  name: string;
  /** World px, and where the ground point it stands on is within it. */
  width: number;
  height: number;
  ax: number;
  ay: number;
  /**
   * GLSL: `float map(vec3 p)` (x right, y down the court, z up; sets `gId`)
   * and `vec4 paint(vec3 p, vec3 n, vec3 v, float id)`, straight alpha.
   */
  form: string;
  /**
   * Drawn flat rather than sculpted: `form` is `vec4 flatAt(vec2 s)` instead
   * (s.y up from the ground point), its color, and no alpha where it is not;
   * it may lower `gLine`.
   */
  flat?: boolean;
  /** One picture for each: `uT` (its moment, 0 to 1) and `uSeed`. */
  frames: { t: number; seed: number }[];
  /** The outline's color and width (world px; 0: none). */
  ink: [number, number, number, number];
  inkWidth: number;
  /** One stretch of something endless: no line where the picture is cut. */
  endless?: boolean;
}
/** Texels a world px, and samples a texel each way. */
export interface Fineness {
  density: number;
  samples: number;
}

/** In the page: draws one frame, returns its PNG as a data URL. */
function sculpt(job: {
  sculpt: string;
  ink: string;
  w: number;
  h: number;
  samples: number;
  size: [number, number];
  anchor: [number, number];
  frame: { t: number; seed: number };
  inkColor: number[];
  inkPx: number;
  endless: boolean;
}) {
  const w = window as any,
    W = job.w * job.samples,
    H = job.h * job.samples;
  const canvas: HTMLCanvasElement = (w.__sculpt ??=
    document.createElement("canvas"));
  canvas.width = W;
  canvas.height = H;
  const gl: WebGL2RenderingContext = (w.__gl ??= canvas.getContext("webgl2", {
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    antialias: false,
  }));
  if (!gl.getExtension("EXT_color_buffer_float")) throw Error("no float");
  const programs: Record<string, WebGLProgram> = (w.__programs ??= {});
  const program = (frag: string) => {
    if (programs[frag]) return programs[frag];
    const p = gl.createProgram()!;
    for (const [type, text] of [
      [
        gl.VERTEX_SHADER,
        "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}",
      ],
      [gl.FRAGMENT_SHADER, frag],
    ] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return (programs[frag] = p);
  };
  const target = (type: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, type, W, H);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    return t;
  };
  const color = target(gl.RGBA16F),
    form = target(gl.RGBA32F),
    buffer = gl.createFramebuffer()!;
  gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
  [color, form].forEach((t, i) =>
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0 + i,
      gl.TEXTURE_2D,
      t,
      0,
    ),
  );
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
  gl.viewport(0, 0, W, H);
  const first = program(job.sculpt);
  gl.useProgram(first);
  const at = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name);
  gl.uniform2f(at(first, "uPx"), W, H);
  gl.uniform2f(at(first, "uSize"), ...job.size);
  gl.uniform2f(at(first, "uAnchor"), ...job.anchor);
  gl.uniform1f(at(first, "uT"), job.frame.t);
  gl.uniform1f(at(first, "uSeed"), job.frame.seed);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const second = program(job.ink);
  gl.useProgram(second);
  [color, form].forEach((t, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
  });
  gl.uniform1i(at(second, "uColor"), 0);
  gl.uniform1i(at(second, "uForm"), 1);
  gl.uniform4fv(at(second, "uInk"), job.inkColor);
  gl.uniform1f(at(second, "uInkPx"), job.inkPx * job.samples);
  gl.uniform1i(at(second, "uEndless"), job.endless ? 1 : 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  const error = gl.getError();
  if (error) throw Error(`WebGL error ${error}`);
  for (const t of [color, form]) gl.deleteTexture(t);
  gl.deleteFramebuffer(buffer);
  // Down to size, every sample counted.
  const small = document.createElement("canvas");
  small.width = job.w;
  small.height = job.h;
  const c = small.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.drawImage(canvas, 0, 0, job.w, job.h);
  return small.toDataURL("image/png");
}

export class Sculptor {
  private constructor(readonly page: Page) {}
  static async work(run: (sculptor: Sculptor) => Promise<void>) {
    const browser = await launchBrowser();
    try {
      const page = await browser.newPage();
      // tsx names inner functions through this helper; the page has none.
      await page.addInitScript("window.__name = (f) => f");
      await page.goto("about:blank");
      await run(new Sculptor(page));
    } finally {
      await browser.close();
    }
  }
  /** Every frame of it, as PNGs. */
  async frames(s: Sculpture, { density, samples }: Fineness) {
    const pictures: Buffer[] = [];
    for (const frame of s.frames) {
      const url = await this.page.evaluate(sculpt, {
        sculpt: (s.flat ? FLAT : SCULPT).replace("//FORM//", NOISE + s.form),
        ink: INK,
        w: Math.round(s.width * density),
        h: Math.round(s.height * density),
        samples,
        size: [s.width, s.height] as [number, number],
        anchor: [s.ax, s.ay] as [number, number],
        frame,
        inkColor: s.ink,
        inkPx: s.inkWidth * density,
        endless: !!s.endless,
      });
      pictures.push(Buffer.from(url.split(",")[1], "base64"));
    }
    return pictures;
  }
}
