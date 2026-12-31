/**
 * Light for the hub's 2D worlds (the Plaza): a night light map that keeps
 * the true colours under lamps instead of washing them out.
 *
 * It draws into an offscreen canvas at half the screen's resolution (the
 * night is soft, so nothing sharp is lost) and lands on the scene in a
 * single drawImage, so the cost does not grow with the screen. It doesn't
 * run at Low graphics: the scenes keep their plain night tint there.
 *
 * Shadows are the round ones the scenes draw under each thing. Shadows
 * cast from the sun were tried here, drawn at the same half resolution:
 * their soft edges lay beside every fighter's sharp ones and made the
 * fighters look blurred, so they were taken out.
 */

const SCALE = 0.5;

function layerFor(
  canvas: HTMLCanvasElement | null,
  target: CanvasRenderingContext2D,
) {
  const c = canvas ?? document.createElement("canvas");
  const w = Math.max(1, Math.ceil(target.canvas.width * SCALE)),
    h = Math.max(1, Math.ceil(target.canvas.height * SCALE));
  if (c.width !== w || c.height !== h) {
    c.width = w;
    c.height = h;
  }
  return c;
}

/**
 * A light on the map, in its pixels: its middle, what one world unit each
 * way times its radius comes to (the ellipse it fills), and how much of the
 * night it lifts there, 0 to 255.
 */
type Light = readonly [
  x: number,
  y: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  lift: number,
];
/** A light this much off (map pixels, colour levels) is where it was. */
const SAME = 0.01;
const isSame = (a: Light, b: Light) =>
  a.every((v, i) => Math.abs(v - b[i]!) < SAME);

/**
 * The night as a light map: the darkness is painted on a layer, each lamp
 * cuts a soft hole in it, and the layer multiplies the scene. Under a lamp
 * the grass stays green and the stone stays warm, instead of a coloured
 * glow over a dark blue picture.
 *
 * The lamps stand still, so while the camera does too the map is the one of
 * the frame before: it is painted again only when a light moved
 * (docs/network-performance.md, "Heat").
 */
export class NightLight {
  private c: HTMLCanvasElement | null = null;
  private g: CanvasRenderingContext2D | null = null;
  /** The night asked for this frame, and the one on the map. */
  private night = "";
  private lights: Light[] = [];
  private painted: { night: string; lights: Light[] } | null = null;
  /** From the world to the target's pixels (follow). */
  private view: DOMMatrix | null = null;
  active = false;

  /** Start the night with this multiply colour, in screen space. */
  begin(target: CanvasRenderingContext2D, rgb: [number, number, number]) {
    const c = (this.c = layerFor(this.c, target));
    this.g ||= c.getContext("2d");
    this.night = `rgb(${rgb.map((v) => Math.round(v)).join(",")}) ${c.width}x${c.height}`;
    this.lights = [];
    this.active = !!this.g;
    return this.active;
  }

  /** Use the target's current transform for the lights that follow. */
  follow(target: CanvasRenderingContext2D) {
    this.view = target.getTransform();
  }

  /**
   * A light at (x, y) of radius r. `k` 0..1 is how much of the night it
   * lifts at its centre; `flat` squashes it into a pool on the ground.
   */
  light(x: number, y: number, r: number, k: number, flat = 1) {
    const m = this.view;
    if (!this.active || !m || k <= 0.005) return;
    this.lights.push([
      (m.a * x + m.c * y + m.e) * SCALE,
      (m.b * x + m.d * y + m.f) * SCALE,
      m.a * r * SCALE,
      m.b * r * SCALE,
      m.c * r * flat * SCALE,
      m.d * r * flat * SCALE,
      Math.min(1, k) * 255,
    ]);
  }

  /** Whether the map on the layer is the one asked for. */
  private stands() {
    const was = this.painted;
    return (
      was?.night === this.night &&
      was.lights.length === this.lights.length &&
      was.lights.every((l, i) => isSame(l, this.lights[i]!))
    );
  }

  /** Paint the darkness and cut its lights out of it. */
  private paint(c: HTMLCanvasElement, g: CanvasRenderingContext2D) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 1;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = this.night.split(" ")[0]!;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-out";
    for (const [x, y, ax, ay, bx, by, lift] of this.lights) {
      const k = lift / 255;
      g.setTransform(ax, ay, bx, by, x, y);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
      gr.addColorStop(0, `rgba(0,0,0,${k})`);
      gr.addColorStop(0.45, `rgba(0,0,0,${k * 0.6})`);
      gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr;
      g.fillRect(-1, -1, 2, 2);
    }
    this.painted = { night: this.night, lights: this.lights };
  }

  /** Multiply the night onto the scene. */
  end(target: CanvasRenderingContext2D) {
    const { c, g } = this;
    if (!this.active || !c || !g) return;
    this.active = false;
    if (!this.stands()) this.paint(c, g);
    target.save();
    target.setTransform(1, 0, 0, 1, 0, 0);
    target.globalCompositeOperation = "multiply";
    target.globalAlpha = 1;
    target.imageSmoothingEnabled = true;
    // Nothing in it is sharp: plain smoothing gives the same night, without
    // reading sixteen of its pixels for each one of the screen's.
    target.imageSmoothingQuality = "low";
    target.drawImage(c, 0, 0, target.canvas.width, target.canvas.height);
    target.restore();
  }

  /** The layer's pixels may be gone: paint them again when next asked. */
  forget() {
    this.painted = null;
  }
}
