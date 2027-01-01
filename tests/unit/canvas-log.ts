import { createHash } from "node:crypto";

/**
 * A 2D canvas that writes down everything done to it, for a test that a
 * painter still draws exactly what it drew. The canvases it makes on the way
 * and its paths write into the same log; numbers are kept to a thousandth.
 */
export function canvasLog() {
  const hash = createHash("sha256");
  let calls = 0;
  const said = (v: unknown): string => {
    if (typeof v === "number") return String(Math.round(v * 1000) / 1000);
    if (Array.isArray(v) || ArrayBuffer.isView(v))
      return `[${Array.from(v as ArrayLike<unknown>, said).join()}]`;
    if (v && typeof v === "object") return `#${(v as { id?: number }).id}`;
    return String(v);
  };
  const note = (...what: unknown[]) => {
    calls++;
    hash.update(`${what.map(said).join(" ")}\n`);
  };
  let made = 0;
  /** A gradient, a pattern, or a picture's pixels. */
  const thing = (more: object = {}) => ({
    id: ++made,
    addColorStop: (...a: unknown[]) => note("stop", ...a),
    setTransform: () => {},
    ...more,
  });
  const context = (canvas: { width: number; height: number }) => {
    const set: Record<PropertyKey, unknown> = { canvas };
    const pixels = (w: number, h: number) =>
      thing({
        width: w,
        height: h,
        data: new Uint8ClampedArray(4 * Math.ceil(w) * Math.ceil(h)),
      });
    const special: Record<string, (...a: any[]) => unknown> = {
      createImageData: pixels,
      getImageData: (_x: number, _y: number, w: number, h: number) =>
        pixels(w, h),
      measureText: () => ({ width: 10 }),
      putImageData: ({ data }: ImageData, ...a: unknown[]) =>
        note("pixels", createHash("sha256").update(data).digest("hex"), ...a),
      getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    };
    return new Proxy(set, {
      get: (_, name) =>
        name in set
          ? set[name]
          : (special[name as string] ??
            ((...a: unknown[]) => {
              note(name.toString(), ...a);
              if (/^create/.test(name.toString())) return thing();
            })),
      set: (_, name, value) => {
        note("set", name.toString(), value);
        set[name] = value;
        return true;
      },
    }) as unknown as CanvasRenderingContext2D;
  };
  const canvas = () => {
    const c = {
      id: ++made,
      width: 1600,
      height: 900,
      getContext: () => ctx,
    };
    const ctx = context(c);
    return c;
  };
  /** A path: what goes into it is written down as it goes in. */
  class Path {
    id = ++made;
    constructor(from?: unknown) {
      note("path", this, from);
      return new Proxy(this, {
        get: (path, name) =>
          name === "id"
            ? path.id
            : (...a: unknown[]) => note("path", path, name.toString(), ...a),
      });
    }
  }
  return {
    c: canvas().getContext(),
    /** What the painter finds on the page (vi.stubGlobal). */
    page: { document: { createElement: canvas }, Path2D: Path },
    calls: () => calls,
    digest: () => hash.digest("hex").slice(0, 16),
  };
}
