/**
 * The Reed Marsh (chapter 2, panels 7, 7a and 9): reeds and cattails in
 * clumps, seedlings in clay pots the tide is getting into, and the pool
 * Glacelle froze over with its boulder of ice.
 */
import {
  castShade,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  ink,
  mix,
  pen,
  rng,
  texture,
  tone,
  trace,
  type Ctx,
  type RGB,
} from "./brush";
import { contact, ground } from "./shallows-flats";
import { SHALLOWS } from "./shallows-palette";

/** One blade from (x, y), `h` tall, bent over by `lean` of its height. */
function blade(
  c: Ctx,
  x: number,
  y: number,
  h: number,
  lean: number,
  half: number,
  shade: number,
) {
  const tx = x + lean * h,
    ty = y - h * (1 - Math.abs(lean) * 0.3);
  const mx = x + lean * h * 0.22,
    my = y - h * 0.62;
  c.beginPath();
  c.moveTo(x - half, y);
  c.quadraticCurveTo(mx - half, my, tx, ty);
  c.quadraticCurveTo(mx + half, my, x + half, y);
  // Rooted: it narrows where it goes into the ground.
  c.quadraticCurveTo(x, y + half * 2.4, x - half, y);
  c.closePath();
  const g = c.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, css(tone(SHALLOWS.reed, 0.28 + shade)));
  g.addColorStop(0.5, css(tone(SHALLOWS.weed, 0.08 + shade)));
  g.addColorStop(1, css(tone(SHALLOWS.weed, -0.4 + shade)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.2, 0.4);
}

/** A cattail: its stalk, the brown velvet head, the dry tip over it. */
function cattail(c: Ctx, x: number, y: number, h: number, lean: number) {
  const tx = x + lean * h,
    ty = y - h;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + lean * h * 0.2, y - h * 0.6, tx, ty);
  c.lineWidth = pen(5.4);
  c.strokeStyle = css(SHALLOWS.woodDeep, 0.7);
  c.stroke();
  c.lineWidth = pen(3);
  c.strokeStyle = css(SHALLOWS.reed);
  c.stroke();
  const s = 7 + h * 0.018;
  c.save();
  c.translate(tx, ty);
  c.rotate(lean * 1.5);
  c.beginPath();
  c.roundRect(-s * 0.5, -s * 0.4, s, s * 4.4, s * 0.5);
  const g = c.createLinearGradient(-s / 2, 0, s / 2, 0);
  g.addColorStop(0, css(tone(SHALLOWS.rust, 0.18)));
  g.addColorStop(1, css(tone(SHALLOWS.woodDeep, 0.02)));
  c.fillStyle = g;
  c.fill();
  ink(c, 1.6, 0.7);
  c.beginPath();
  c.moveTo(0, -s * 0.4);
  c.lineTo(0, -s * 2);
  ink(c, 2, 0.7);
  c.restore();
}

/** A clump of reeds, `w` wide, its tallest about `h`, back blades first. */
export function reeds(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
) {
  const r = rng(seed);
  const n = Math.round(w / 6.5);
  contact(c, x, y, w * 0.42, Math.max(6, h * 0.05));
  for (let i = 0; i < n; i++) {
    const u = r() + r() - 1;
    // Lower at the clump's edges; every one its own height.
    const tall = h * (1 - Math.abs(u) * 0.55) * (0.55 + r() * 0.45);
    // Rooted close together, fanning out as they climb.
    const bx = x + u * w * 0.24,
      by = y + (r() - 0.5) * h * 0.06;
    const lean = (u * w * 0.34) / tall + 0.07 + (r() - 0.5) * 0.22;
    if (r() > 0.86) cattail(c, bx, by, tall * 1.02, lean * 0.4);
    else
      blade(
        c,
        bx,
        by,
        tall,
        lean,
        2.4 + h * 0.007 + r() * 2,
        (r() - 0.6) * 0.3,
      );
  }
  // This year's shoots, short, in front of where the tall ones are rooted.
  for (let i = 0; i < n / 2.6; i++) {
    // In tufts, thickest in the middle, never an even row.
    const u = (r() + r() + r()) / 3 - 0.5;
    blade(
      c,
      x + u * w * 0.8,
      y + h * (0.012 + r() * 0.03),
      h * (0.05 + r() ** 2 * 0.2) + 4,
      u * 0.9 + (r() - 0.5) * 0.3,
      1.6 + h * 0.004,
      r() * 0.16 - 0.1,
    );
  }
}

/** A clay pot with one seedling, `under` (0..1) of its height in `water`. */
export function seedling(
  c: Ctx,
  x: number,
  y: number,
  s: number,
  seed: number,
  { under, water }: { under: number; water: RGB },
) {
  const h = s * 0.86;
  const r = rng(seed);
  const top = y - h;
  // The sprout first: a stem, two leaves, a third just opening.
  const bend = (r() - 0.5) * s * 0.3;
  c.beginPath();
  c.moveTo(x, top + 4);
  c.quadraticCurveTo(x, top - s * 0.4, x + bend, top - s * 0.72);
  c.lineWidth = pen(7);
  c.strokeStyle = css(SHALLOWS.woodDeep, 0.6);
  c.stroke();
  c.lineWidth = pen(4.4);
  c.strokeStyle = css(tone(SHALLOWS.moss, 0.25));
  c.stroke();
  for (const [side, at, len] of [
    [-1, 0.66, 0.5],
    [1, 0.6, 0.42],
    [bend > 0 ? 1 : -1, 0.76, 0.2],
  ] as const) {
    const lx = x + bend * at,
      ly = top - s * at * 0.94;
    c.beginPath();
    c.moveTo(lx, ly);
    c.quadraticCurveTo(
      lx + side * len * s * 0.4,
      ly - len * s * 0.75,
      lx + side * len * s,
      ly - len * s * 0.22,
    );
    c.quadraticCurveTo(lx + side * len * s * 0.5, ly + len * s * 0.18, lx, ly);
    c.closePath();
    c.fillStyle = css(tone(SHALLOWS.moss, side < 0 ? 0.32 : 0.12));
    c.fill();
    ink(c, 1.7, 0.65);
  }
  const body: [number, number][] = [
    [x - s * 0.42, top + s * 0.16],
    [x + s * 0.42, top + s * 0.16],
    [x + s * 0.3, y],
    [x - s * 0.3, y],
  ];
  const clay = (pts: [number, number][], light: number) => {
    trace(c, pts);
    c.fillStyle = css(SHALLOWS.roofCoral);
    c.fill();
    trace(c, pts);
    grain(c, { x: x - s / 2, y: top, w: s, h: h + 2 }, 1, (tx, ty) => {
      const u = (tx - x) / s;
      const col = tone(
        mix(SHALLOWS.roofCoral, SHALLOWS.sandDry, 0.22),
        light +
          0.16 -
          (u + 0.5) * 0.44 +
          (fbm(tx / 7, ty / 3, seed, 3) - 0.5) * 0.24,
      );
      return [...col, 255] as [number, number, number, number];
    });
    trace(c, pts);
    ink(c, 2, 0.75);
  };
  clay(body, 0);
  clay(
    [
      [x - s * 0.48, top],
      [x + s * 0.48, top],
      [x + s * 0.46, top + s * 0.2],
      [x - s * 0.46, top + s * 0.2],
    ],
    0.08,
  );
  if (under <= 0) return;
  // The water round it: the pot's foot seen dim through it, a bright ring.
  const wy = y - h * under;
  const sunk = c.createLinearGradient(0, wy, 0, y);
  sunk.addColorStop(0, css(water, 0.45));
  sunk.addColorStop(1, css(water, 0.95));
  c.save();
  c.beginPath();
  c.moveTo(x - s, wy);
  c.quadraticCurveTo(x, wy + s * 0.16, x + s, wy);
  c.lineTo(x + s, y + 12);
  c.lineTo(x - s, y + 12);
  c.clip();
  c.beginPath();
  c.moveTo(x - s * 0.48, top);
  c.lineTo(x + s * 0.48, top);
  c.lineTo(x + s * 0.31, y + 3);
  c.lineTo(x - s * 0.31, y + 3);
  c.closePath();
  c.fillStyle = sunk;
  c.fill();
  c.restore();
  c.beginPath();
  c.ellipse(x, wy + 1, s * 0.52, s * 0.1, 0, 0.1, Math.PI - 0.1);
  c.lineWidth = pen(2.6);
  c.strokeStyle = css(SHALLOWS.foam, 0.8);
  c.stroke();
}

/**
 * The pool `inside` (over 0) frozen through: a smooth pale sheet with a
 * thick edge, clouds and strings of bubbles stopped in it, old cracks healed
 * white. Nothing on it runs, so it never reads as water.
 */
export function poolIce(
  c: Ctx,
  box: { x: number; y: number; w: number; h: number },
  inside: (x: number, y: number) => number,
) {
  /** How thick its edge shows, px: nearer, more of it. */
  const lip = (y: number) => 5 + 7 * clamp01((y - box.y) / box.h);
  texture(c, box.x, box.y, box.w, box.h + 16, 1, (x, y) => {
    const v = inside(x, y);
    const thick = lip(y);
    if (v < 0) {
      // Under its near edge: the sheet's side, blue, dark where it lies.
      const over = inside(x, y - thick);
      if (over <= 0) return [0, 0, 0, 0];
      const deep = fbm(x / 7, y / 3, 424, 2) - 0.5;
      return [
        ...tone(SHALLOWS.iceDeep, 0.1 + deep * 0.5),
        255 * clamp01(over * 60),
      ] as [number, number, number, number];
    }
    const [X, Z] = ground(x, y);
    const down = clamp01((y - box.y) / box.h);
    let col = mix(SHALLOWS.iceLit, SHALLOWS.ice, 0.25 + down * 0.45);
    // Clouds stopped under the surface, round and slow, never in streaks.
    const cloudy = fbm(X / 30, Z / 30, 421, 4);
    col = mix(col, SHALLOWS.iceDeep, clamp01((cloudy - 0.5) * 3) * 0.3);
    col = mix(col, SHALLOWS.foam, clamp01((0.42 - cloudy) * 3) * 0.3);
    // Cracks that opened and froze again: thin white veins that branch.
    const vein = Math.abs(fbm(X / 44 + 9, Z / 44, 422, 3) - 0.5),
      twig = Math.abs(fbm(X / 17, Z / 17 + 5, 425, 3) - 0.5);
    const fine = clamp01(1 - vein / 0.009) * 0.85;
    const finer =
      clamp01(1 - twig / 0.008) * 0.5 * clamp01((0.1 - vein) / 0.05);
    col = mix(col, SHALLOWS.foam, Math.max(fine, finer));
    // Bubbles caught on their way up.
    const cx = Math.floor(X / 3.4),
      cz = Math.floor(Z / 5);
    if (hash01(cx, cz + 60) > 0.93 && fbm(cx / 7, cz / 7, 426, 2) > 0.52) {
      const r = 0.24 + hash01(cx, cz + 61) * 0.5;
      const d = Math.hypot(X / 3.4 - cx - 0.5, Z / 5 - cz - 0.5) / r;
      if (d < 1) col = mix(col, SHALLOWS.foam, 0.75 * (d > 0.6 ? 1 : 0.4));
    }
    // Frost creeping in from the edge, in feathers.
    const rime = fbm(x / 11, y / 6, 423, 4) - 0.5;
    col = mix(col, SHALLOWS.foam, clamp01(0.75 - v * 16 + rime * 2.2) * 0.8);
    if (inside(x, y + 3) < 0) col = SHALLOWS.foam;
    return [...col, 255 * clamp01(v * 60)] as [number, number, number, number];
  });
}

/** Hairline cracks across lying ice, foreshortened: from [x, y] outward. */
export function iceLines(
  c: Ctx,
  from: readonly (readonly [number, number, number])[],
) {
  from.forEach(([x0, y0, a0], i) => {
    const r = rng(430 + i);
    let x = x0,
      y = y0,
      a = a0;
    c.beginPath();
    c.moveTo(x, y);
    for (let k = 0; k < 8; k++) {
      a += (r() - 0.5) * 0.9;
      const len = 24 + r() * 46;
      x += Math.cos(a) * len;
      y += Math.sin(a) * len * 0.24;
      c.lineTo(x, y);
    }
    c.lineWidth = pen(2);
    c.strokeStyle = css(SHALLOWS.foam, 0.85);
    c.stroke();
  });
}

/** A boulder of clear ice with a flat top to sit on: foot (x, y), `s` wide. */
export function iceBoulder(c: Ctx, x: number, y: number, s: number) {
  const at = (u: number, v: number) => [x + u * s, y - v * s] as const;
  castShade(c, (g) => {
    g.beginPath();
    g.ellipse(x, y + 3, s * 0.52, s * 0.07, 0, 0, Math.PI * 2);
    g.fill();
  });
  const outline = [
    at(-0.5, 0.02),
    at(-0.53, 0.2),
    at(-0.4, 0.44),
    at(-0.24, 0.52),
    at(0.26, 0.5),
    at(0.45, 0.36),
    at(0.52, 0.14),
    at(0.47, 0),
    at(0.1, -0.05),
    at(-0.28, -0.04),
  ];
  trace(c, outline);
  c.fillStyle = css(SHALLOWS.ice);
  c.fill();
  // Its faces, each with its own light: the top brightest, right deepest.
  const faces: readonly [number, readonly (readonly [number, number])[]][] = [
    [
      0.95,
      [
        at(-0.4, 0.44),
        at(-0.24, 0.52),
        at(0.26, 0.5),
        at(0.45, 0.36),
        at(0.1, 0.35),
        at(-0.2, 0.37),
      ],
    ],
    [
      0.6,
      [
        at(-0.5, 0.02),
        at(-0.53, 0.2),
        at(-0.4, 0.44),
        at(-0.2, 0.37),
        at(-0.27, 0.14),
        at(-0.28, -0.04),
      ],
    ],
    [
      0.3,
      [
        at(-0.2, 0.37),
        at(0.1, 0.35),
        at(0.17, 0.1),
        at(0.1, -0.05),
        at(-0.28, -0.04),
        at(-0.27, 0.14),
      ],
    ],
    [
      -0.35,
      [
        at(0.1, 0.35),
        at(0.45, 0.36),
        at(0.52, 0.14),
        at(0.47, 0),
        at(0.1, -0.05),
        at(0.17, 0.1),
      ],
    ],
  ];
  for (const [k, pts] of faces) {
    trace(c, pts);
    grain(
      c,
      { x: x - s * 0.6, y: y - s * 0.6, w: s * 1.2, h: s * 0.7 },
      1,
      (tx, ty) => {
        const cloudy = fbm(tx / 30, ty / 22, 440, 3) - 0.5;
        const v = k + cloudy * 0.7;
        const col =
          v > 0
            ? mix(SHALLOWS.ice, SHALLOWS.iceLit, clamp01(v))
            : mix(SHALLOWS.ice, SHALLOWS.iceDeep, clamp01(-v * 1.6));
        return [...col, 255] as [number, number, number, number];
      },
    );
    trace(c, pts);
    c.lineWidth = pen(2);
    c.strokeStyle = css(SHALLOWS.foam, 0.75);
    c.stroke();
  }
  trace(c, outline);
  ink(c, 2.2, 0.6);
}
