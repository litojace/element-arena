import type Phaser from "phaser";
import { addCanvasTexture } from "../canvas-texture";
import { MOST_MARKS, type Mark } from "./floor-marks";

/**
 * The marks skills leave on the floor, as pictures painted once. They only
 * fade, where they lie; drawn as lines and ellipses (floor-mark-lines.ts) they
 * are 2,000 triangles a frame, worked out and sent again each time.
 */
const TEXTURE = "fx-floor-marks",
  TAU = Math.PI * 2,
  /** Radii the marks are painted for: lines stay about 2 px wide on all. */
  SIZES = [16, 32, 64, 112],
  VARIANTS = 4,
  /** Picture pixels per world pixel (High draws about 1.8); the widest marks
   * are painted softer, to keep the picture small. */
  sharp = (r: number) => (r > 64 ? 1 : 2),
  PAD = 3,
  SOOT = "rgb(11,10,18)";
const hash = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

type Ctx = CanvasRenderingContext2D;
const ellipse = (c: Ctx, w: number, h: number) => {
  c.beginPath();
  c.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU);
};
function cracks(c: Ctx, r: number, seed: number) {
  c.lineWidth = 2;
  c.strokeStyle = SOOT;
  c.globalAlpha = 0.45;
  c.beginPath();
  for (let j = 0; j < 7; j++) {
    const ang = seed + j * (TAU / 7) + hash(seed + j) * 0.5;
    c.moveTo(0, 0);
    for (let s = 1; s <= 3; s++) {
      const rr = (r * s) / 3,
        jit = (hash(seed + j * 7 + s) - 0.5) * 0.6;
      c.lineTo(Math.cos(ang + jit) * rr, Math.sin(ang + jit) * rr * 0.78);
    }
  }
  c.stroke();
}
function crust(c: Ctx, r: number, seed: number) {
  c.lineWidth = 2;
  c.strokeStyle = "#fff";
  c.beginPath();
  for (let j = 0; j < 5; j++) {
    const a = seed + j * 1.3;
    c.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.16);
    c.lineTo(Math.cos(a + 0.5) * r * 0.75, Math.sin(a + 0.5) * r * 0.6);
  }
  c.stroke();
}
/** What each picture shows, painted round (0, 0) for radius `r`. White ones
 * take their color when drawn. */
const PICTURES: Record<string, (c: Ctx, r: number, seed: number) => void> = {
  scorch(c, r, seed) {
    c.fillStyle = SOOT;
    c.globalAlpha = 0.32;
    ellipse(c, r * 2, r * 1.55);
    c.fill();
    c.globalAlpha = 0.25;
    ellipse(c, r * 1.3, r);
    c.fill();
    cracks(c, r, seed);
  },
  crack: cracks,
  crust,
};
/** One of a size will do for these. */
const PLAIN: typeof PICTURES = {
  disc(c, r) {
    c.fillStyle = "#fff";
    ellipse(c, r * 2, r * 1.6);
    c.fill();
  },
  ring(c, r) {
    c.lineWidth = 2;
    c.strokeStyle = "#fff";
    ellipse(c, r * 2, r * 1.6);
    c.stroke();
  },
};

function paint(scene: Phaser.Scene) {
  if (scene.textures.exists(TEXTURE)) return;
  const canvas = document.createElement("canvas"),
    side = (r: number) => (r + PAD) * 2 * sharp(r),
    // The floor is seen at a slant: no mark is taller than this.
    tall = (r: number) => Math.ceil((r * 0.8 + PAD) * 2 * sharp(r)),
    jobs = SIZES.flatMap((r, size) => [
      ...Object.entries(PICTURES).flatMap(([name, draw]) =>
        Array.from({ length: VARIANTS }, (_, v) => ({
          key: `${name}-${size}-${v}`,
          r,
          draw,
          seed: v * 37.7 + size * 5.1,
        })),
      ),
      ...Object.entries(PLAIN).map(([name, draw]) => ({
        key: `${name}-${size}`,
        r,
        draw,
        seed: 0,
      })),
    ]);
  // Rows of one size each, the small ones first.
  const WIDTH = 2048;
  let x = 0,
    y = 0,
    row = 0;
  const places = jobs.map((job) => {
    const s = side(job.r),
      h = tall(job.r);
    if (x + s > WIDTH || h > row) {
      y += row;
      x = 0;
      row = h;
    }
    const at = { ...job, x, y, s, h };
    x += s;
    return at;
  });
  canvas.width = WIDTH;
  canvas.height = y + row;
  const c = canvas.getContext("2d")!;
  for (const p of places) {
    c.setTransform(sharp(p.r), 0, 0, sharp(p.r), p.x + p.s / 2, p.y + p.h / 2);
    c.globalAlpha = 1;
    p.draw(c, p.r, p.seed);
  }
  const texture = addCanvasTexture(scene.textures, TEXTURE, canvas)!;
  for (const p of places) texture.add(p.key, 0, p.x, p.y, p.s, p.h);
}

export class FloorMarkPictures {
  private readonly images: Phaser.GameObjects.Image[] = [];
  private used = 0;
  private before = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly depth: number,
  ) {
    paint(scene);
    for (let i = 0; i < MOST_MARKS * 2; i++) this.make();
  }
  private make() {
    const image = this.scene.add
      .image(0, 0, TEXTURE)
      .setDepth(this.depth)
      .setVisible(false);
    this.images.push(image);
    return image;
  }

  /** `wide` and `high`: against the size it was painted at. */
  private put(
    m: Mark,
    name: string,
    color: number,
    alpha: number,
    {
      varied = false,
      wide = 1,
      high = wide,
    }: {
      varied?: boolean;
      wide?: number;
      high?: number;
    } = {},
  ) {
    if (alpha <= 0) return;
    let size = 0;
    while (size < SIZES.length - 1 && SIZES[size]! * 1.25 < m.r) size++;
    const k = m.r / SIZES[size]! / sharp(SIZES[size]!);
    (this.images[this.used++] ?? this.make())
      .setFrame(
        `${name}-${size}${varied ? `-${Math.floor(m.seed) % VARIANTS}` : ""}`,
      )
      .setPosition(m.x, m.y)
      .setScale(k * wide, k * high)
      .setTint(color)
      .setAlpha(alpha)
      .setVisible(true);
  }

  begin() {
    this.before = this.used;
    this.used = 0;
  }
  mark(m: Mark, k: number, a: number) {
    if (m.kind === "scorch") {
      this.put(m, "scorch", 0xffffff, a, { varied: true });
      // Still-hot rim fades first.
      this.put(m, "ring", m.color, 0.55 * a * Math.max(0, 1 - k * 3), {
        wide: 0.8,
        high: 0.775,
      });
    } else if (m.kind === "crack")
      this.put(m, "crack", 0xffffff, a, { varied: true });
    else if (m.kind === "wet")
      this.put(m, "disc", m.color, 0.18 * a, { wide: 1, high: 0.9375 });
    else if (m.kind === "glyph") this.put(m, "ring", m.color, 0.4 * a);
    else {
      // Lava that glows orange, crusts over and cools to dark rock.
      const hot = Math.max(0, 1 - k * 1.6);
      this.put(m, "disc", 0x2a1610, 0.45 * a);
      this.put(m, "disc", 0xff7a2a, 0.75 * hot, { wide: 0.8, high: 0.781 });
      this.put(m, "disc", 0xffd27a, 0.7 * hot * hot, {
        wide: 0.45,
        high: 0.4375,
      });
      this.put(m, "crust", 0x2a1610, 0.6 * a, { varied: true });
    }
  }
  end() {
    for (let i = this.used; i < this.before; i++)
      this.images[i]!.setVisible(false);
  }

  destroy() {
    for (const image of this.images) image.destroy();
  }
}
