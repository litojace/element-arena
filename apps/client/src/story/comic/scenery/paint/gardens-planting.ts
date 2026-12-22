/**
 * Setting things out on Inkwell Gardens' hill (gardens-hill.ts): each is
 * put down at its place, `part` of the picture's width at depth `z`, with
 * the shade it casts down the hill, to the right of the moon. `paint`
 * draws every shade, then every thing, farthest first.
 */
import { castShade, css, hash01, ink, mix, rng, tone, type Ctx } from "./brush";
import { timberPost } from "./gardens-build";
import {
  CREST,
  POND,
  across,
  at,
  inPond,
  pathNear,
  type Bend,
} from "./gardens-hill";
import type { Depth, Garden } from "./gardens-lamps";
import { lanternString, stoneLantern } from "./gardens-lanterns";
import type { Hedge } from "./gardens-maze";
import { GARDEN } from "./gardens-palette";
import {
  CHERRY,
  EVERGREEN,
  cloudTree,
  leafage,
  petals,
  shrub,
  topiaryCat,
  tuft,
  type Crown,
} from "./gardens-plants";

interface Thing {
  z: number;
  paint(): void;
  shade?(s: Ctx): void;
}

/** A tall thing's shade on the ground: `h` tall and `wide`, its foot at (x, y). */
const longShade =
  (x: number, y: number, h: number, wide: number) => (s: Ctx) => {
    s.beginPath();
    s.moveTo(x - wide * 0.5, y - 2);
    s.lineTo(x + wide * 0.5, y - 3);
    s.lineTo(x + h * 0.6 + wide * 0.5, y + h * 0.17);
    s.lineTo(x + h * 0.6 - wide * 0.35, y + h * 0.22);
    s.closePath();
    s.fill();
  };
/** A round thing's shade: an ellipse round (x, y). */
const roundShade =
  (x: number, y: number, rx: number, ry: number) => (s: Ctx) => {
    s.beginPath();
    s.ellipse(x, y, rx, ry, 0.05, 0, Math.PI * 2);
    s.fill();
  };

/** How deep into the gardens a lamp at `z` counts as. */
const depthOf = (z: number): Depth =>
  z < 1.2 ? "near" : z < 1.9 ? "middle" : "far";

export class Planting {
  private readonly things: Thing[] = [];
  constructor(
    private readonly c: Ctx,
    private readonly lamps: Garden,
  ) {}

  add(z: number, paint: Thing["paint"], shade?: Thing["shade"]) {
    this.things.push({ z, paint, shade });
  }

  lantern(part: number, z: number, height: number, seed: number) {
    const [x, y] = at(across(part, z), z),
      h = height / z;
    this.add(
      z,
      () => this.lamps.add(depthOf(z), stoneLantern(this.c, x, y, h, seed)),
      longShade(x, y, h, h * 0.36),
    );
  }

  cat(part: number, z: number, height: number, seed: number, flip: 1 | -1) {
    const [x, y] = at(across(part, z), z),
      h = height / z;
    this.add(
      z,
      () => topiaryCat(this.c, x, y, h, seed, flip),
      longShade(x, y, h, h * 0.5),
    );
  }

  tree(
    part: number,
    z: number,
    height: number,
    seed: number,
    crown: Crown,
    lean: 1 | -1,
  ) {
    const [x, y] = at(across(part, z), z),
      h = height / z;
    this.add(
      z,
      () => {
        if (crown === CHERRY)
          petals(this.c, x + 10, y + 8, h * 0.5, h * 0.12, 60, seed, 4 / z);
        cloudTree(this.c, x, y, h, seed, crown, lean);
      },
      roundShade(x + h * 0.3, y + h * 0.07, h * 0.42, h * 0.1),
    );
  }

  /** `n` paper lanterns on a cord between two posts, `up` tall. */
  string(a: Bend, b: Bend, up: number, n: number, seed: number, group: Depth) {
    const ends = [a, b].map(([part, z]): Bend => [across(part, z), z]);
    for (const [px, pz] of ends) {
      const [x, y] = at(px, pz);
      this.add(
        pz,
        () => timberPost(this.c, x, y, up / pz),
        longShade(x, y, up / pz, 6),
      );
    }
    const z = Math.min(a[1], b[1]);
    const [from, to] = ends.map(([px, pz]) => at(px, pz, up * 0.97));
    this.add(z - 0.001, () =>
      this.lamps.add(
        group,
        ...lanternString(
          this.c,
          from,
          to,
          34 / z,
          n,
          15 / ((a[1] + b[1]) / 2),
          seed,
        ),
      ),
    );
  }

  hedge(h: Hedge, paint: () => void) {
    // A run up the hill is as deep as its middle; a row, as its face.
    const z = h.z1 - h.z0 > 0.1 ? (h.z0 + h.z1) / 2 : h.z0;
    this.add(z, paint, (s) => {
      const [ax, ay] = at(h.x0, h.z0),
        [bx] = at(h.x1, h.z0),
        k = 1 / h.z0;
      s.beginPath();
      s.moveTo(ax, ay - 3);
      s.lineTo(bx, ay - 3);
      s.lineTo(bx + 26 * k, ay + 17 * k);
      s.lineTo(ax + 20 * k, ay + 17 * k);
      s.closePath();
      s.fill();
    });
  }

  flowerBed(part: number, z: number, rx: number, seed: number) {
    this.add(z, () => flowerBed(this.c, part, z, rx, seed));
  }

  /** Shrubs grown wild along the crest, except between `from` and `to`. */
  crestShrubs(from: number, to: number) {
    const r = rng(91);
    for (let i = 0; i < 74; i++) {
      const part = -0.01 + (i / 73) * 1.02;
      if (part > from && part < to) continue;
      const z = CREST - 0.02 - r() * 0.06;
      const [x, y] = at(across(part, z), z);
      const s = 26 + r() * 30;
      this.add(z, () =>
        shrub(this.c, x, y + 4, s, 400 + i, i % 7 === 3 ? CHERRY : EVERGREEN),
      );
    }
  }

  /** Grass and small shrubs over the open ground, clear of `taken`. */
  undergrowth(taken: (part: number, z: number) => boolean) {
    const r = rng(92);
    for (let i = 0; i < 420; i++) {
      const z = 1.04 + r() ** 1.3 * 1.3,
        part = r(),
        kind = r(),
        size = r();
      const x = across(part, z);
      if (pathNear(x, z) < 14 || inPond(x, z) < 1.12 || taken(part, z))
        continue;
      const [sx, sy] = at(x, z),
        seed = 500 + i;
      if (kind < 0.075)
        this.add(
          z,
          () =>
            shrub(
              this.c,
              sx,
              sy,
              (30 + size * 22) / z,
              seed,
              kind < 0.02 ? CHERRY : EVERGREEN,
            ),
          roundShade(sx + 16 / z, sy + 3, 46 / z, 10 / z),
        );
      else this.add(z, () => tuft(this.c, sx, sy, (15 + kind * 14) / z, seed));
    }
  }

  /** Stones round the pond's edge. */
  pondStones() {
    for (let i = 0; i < 44; i++) {
      const a = (i / 44) * Math.PI * 2;
      const z = POND.z + Math.sin(a) * POND.rz * 1.03,
        x = POND.x + Math.cos(a) * POND.rx * 1.03;
      const [sx, sy] = at(x, z);
      const s = (15 + hash01(i, 6) * 12) / z;
      this.add(z + 0.005, () => pondStone(this.c, sx, sy, s, i));
    }
  }

  paint() {
    castShade(
      this.c,
      (s) => {
        for (const t of this.things) t.shade?.(s);
      },
      7,
    );
    this.things.sort((a, b) => b.z - a.z);
    for (const t of this.things) t.paint();
  }
}

function pondStone(c: Ctx, x: number, y: number, s: number, seed: number) {
  c.beginPath();
  c.ellipse(
    x,
    y - s * 0.2,
    s,
    s * 0.55,
    (hash01(seed) - 0.5) * 0.3,
    0,
    Math.PI * 2,
  );
  const g = c.createLinearGradient(x - s, y - s, x + s, y + s);
  g.addColorStop(0, css(GARDEN.stoneLit));
  g.addColorStop(1, css(GARDEN.stoneShade));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.4, 0.6);
}

/** A bed of flowers with a ring of stones, on the ground at (x, z). */
function flowerBed(c: Ctx, part: number, z: number, rx: number, seed: number) {
  const [x, y] = at(across(part, z), z);
  const r = rng(seed),
    k = 1 / z;
  c.beginPath();
  c.ellipse(x, y, rx * k, rx * k * 0.3, 0, 0, Math.PI * 2);
  c.fillStyle = css(mix(GARDEN.hedgeDeep, GARDEN.timber, 0.4));
  c.fill();
  c.beginPath();
  c.ellipse(x, y - 3, rx * k * 0.96, rx * k * 0.28, 0, 0, Math.PI * 2);
  leafage(
    c,
    { x: x - rx * k, y: y - rx * k * 0.35, w: rx * k * 2, h: rx * k * 0.7 },
    seed + 2,
    8,
    (_, py) => 0.3 + ((py - y) / (rx * k)) * 0.5,
  );
  const heads = Array.from({ length: 110 }, () => {
    const a = r() * Math.PI * 2,
      d = Math.sqrt(r()) * 0.92;
    return [
      x + Math.cos(a) * d * rx * k,
      y + Math.sin(a) * d * rx * k * 0.3,
    ] as const;
  }).sort((a, b) => a[1] - b[1]);
  for (const [fx, fy] of heads) {
    const up = (10 + r() * 14) * k,
      s = (3.4 + r() * 2) * k;
    c.beginPath();
    c.moveTo(fx, fy);
    c.lineTo(fx + 1, fy - up);
    ink(c, 1, 0.4);
    c.fillStyle = css(r() < 0.4 ? GARDEN.hedge : GARDEN.hedgeLit);
    c.beginPath();
    c.ellipse(fx + s, fy - up * 0.4, s * 1.2, s * 0.5, -0.6, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(GARDEN.flowers[Math.floor(r() * 4)]);
    c.beginPath();
    c.arc(fx + 1, fy - up, s, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = css(GARDEN.flowers[3]);
    c.beginPath();
    c.arc(fx + 1, fy - up, s * 0.35, 0, Math.PI * 2);
    c.fill();
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    if (Math.sin(a) < -0.2) continue;
    const sx = x + Math.cos(a) * rx * k,
      sy = y + Math.sin(a) * rx * k * 0.3;
    c.beginPath();
    c.ellipse(sx, sy, 9 * k, 6 * k, 0, 0, Math.PI * 2);
    c.fillStyle = css(tone(GARDEN.stone, 0.1 - hash01(i, seed) * 0.3));
    c.fill();
    ink(c, 1.3, 0.65);
  }
}
