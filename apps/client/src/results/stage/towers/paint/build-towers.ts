/**
 * The far towers, painted (docs/scenery-style.md): the Spire's sisters, each
 * a tapered stone tower with a stair winding down its face, a platform with
 * crystals on its top like the one the climb is fought on, and a flag. The
 * sun is at the upper left. Build time only: scripts/spire-towers-paint saves
 * the picture; the haze of the zone and the light in the windows are laid
 * over it in the game (../far-towers.ts).
 */
import {
  castShade,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  hex,
  ink,
  mix,
  tone,
  trace,
  type Ctx,
} from "../../../../story/comic/scenery/paint/brush";
import type { ScenePicture } from "../../../../story/comic/scenery/paint/scene-picture";
import {
  FOOT,
  TOWERS,
  TOWERS_BOX,
  halfAt,
  stairOf,
  windowsOf,
  type Tower,
} from "../plan";

const STONE = hex("#a596c4"),
  STONE_LIT = hex("#e2d3e6"),
  STONE_SHADE = hex("#5a4a86"),
  RECESS = hex("#2c2148"),
  CRYSTAL = hex("#ffcf7a"),
  CRYSTAL_SHADE = hex("#c07a35"),
  FLAG = hex("#8d5fe0"),
  AIR = hex("#b9add0");

/** A tower's own colors, paler the farther it stands. */
const airOf =
  ({ far }: Tower) =>
  (color: typeof STONE) =>
    hazed(color, far * 0.7, AIR);

function body(c: Ctx, t: Tower) {
  const air = airOf(t),
    { x, top, topHalf, footHalf } = t,
    outline = () =>
      trace(c, [
        [x - topHalf, top],
        [x + topHalf, top],
        [x + footHalf, FOOT],
        [x - footHalf, FOOT],
      ]);
  const course = topHalf * 0.42;
  outline();
  grain(
    c,
    { x: x - footHalf, y: top, w: footHalf * 2, h: FOOT - top },
    0.6,
    (px, py) => {
      const across = (px - x) / halfAt(t, py),
        row = Math.floor(py / course),
        // Round: lit at its left shoulder, turning into shade.
        light = Math.cos((across + 0.42) * 1.5),
        stone = hash01(Math.floor(px / (course * 1.7) + (row % 2) * 0.5), row),
        joint = py / course - row < 0.13 ? -0.16 : 0,
        rough = (fbm(px * 0.22, py * 0.22, 3) - 0.5) * 0.3,
        lit = light * 0.62 + (stone - 0.5) * 0.16 + joint + rough;
      return air(
        lit > 0.2
          ? mix(STONE, STONE_LIT, Math.min(1, (lit - 0.2) * 1.5))
          : mix(STONE, STONE_SHADE, Math.min(1, (0.2 - lit) * 1.25)),
      );
    },
  );
  outline();
  ink(c, 2.2 * (1 - t.far * 0.5), 0.7 - t.far * 0.4);
}

/** The stair: a ledge across the face with its shade under it, and its steps. */
function stair(c: Ctx, t: Tower) {
  const air = airOf(t),
    thick = t.topHalf * 0.2;
  for (const { y, drop, way } of stairOf(t)) {
    const a = { x: t.x - way * (halfAt(t, y) + thick * 0.6), y },
      b = { x: t.x + way * (halfAt(t, y + drop) + thick * 0.6), y: y + drop },
      ledge = (down: number, deep: number) =>
        trace(c, [
          [a.x, a.y + down],
          [b.x, b.y + down],
          [b.x, b.y + down + deep],
          [a.x, a.y + down + deep],
        ]);
    castShade(
      c,
      (s) => {
        s.beginPath();
        s.moveTo(a.x + way * thick, a.y + thick);
        s.lineTo(b.x - way * thick, b.y + thick);
        s.lineTo(b.x - way * thick, b.y + thick * 2.6);
        s.lineTo(a.x + way * thick, a.y + thick * 2.6);
        s.closePath();
        s.fill();
      },
      thick * 0.5,
    );
    ledge(0, thick);
    c.fillStyle = css(air(tone(STONE_LIT, 0.25)));
    c.fill();
    ledge(thick * 0.55, thick * 0.6);
    c.fillStyle = css(air(mix(STONE, STONE_SHADE, 0.45)));
    c.fill();
    ledge(0, thick * 1.15);
    ink(c, 1.5 * (1 - t.far * 0.5), 0.6 - t.far * 0.35);
    // A landing at the bend, where the next crossing goes on.
    c.fillStyle = css(air(tone(STONE_LIT, 0.25)));
    c.beginPath();
    c.roundRect(
      b.x - thick * 1.1,
      b.y - thick * 0.1,
      thick * 2.2,
      thick * 1.3,
      thick * 0.3,
    );
    c.fill();
    ink(c, 1.5 * (1 - t.far * 0.5), 0.6 - t.far * 0.35);
    // Its parapet's small posts.
    const posts = Math.round(Math.abs(b.x - a.x) / (thick * 1.5));
    for (let i = 0; i <= posts; i++) {
      const k = i / posts;
      c.fillStyle = css(air(STONE_LIT));
      c.fillRect(
        a.x + (b.x - a.x) * k - thick * 0.17,
        a.y + (b.y - a.y) * k - thick * 0.75,
        thick * 0.34,
        thick * 0.8,
      );
    }
  }
}

/** Each window's stone frame and dark recess; its light is the game's. */
function windows(c: Ctx, t: Tower) {
  const air = airOf(t);
  for (const { x, y, w, h } of windowsOf(t)) {
    const arch = (grow: number) => {
      const half = w / 2 + grow;
      c.beginPath();
      c.moveTo(x - half, y + grow);
      c.lineTo(x - half, y - h + half);
      c.arc(x, y - h + half, half, Math.PI, 0);
      c.lineTo(x + half, y + grow);
      c.closePath();
    };
    arch(w * 0.22);
    c.fillStyle = css(air(STONE_LIT));
    c.fill();
    arch(0);
    c.fillStyle = css(air(RECESS));
    c.fill();
  }
}

/** A crystal standing on the platform's edge, lit on its left. */
function crystal(c: Ctx, t: Tower, x: number, y: number, tall: number) {
  const air = airOf(t),
    half = tall * 0.24;
  for (const [side, color] of [
    [-1, CRYSTAL],
    [1, CRYSTAL_SHADE],
  ] as const) {
    trace(c, [
      [x, y - tall],
      [x + side * half, y - tall * 0.55],
      [x + side * half * 0.7, y],
      [x, y],
    ]);
    c.fillStyle = css(air(color));
    c.fill();
  }
}

/** The platform on corbels, its crystals, the pole and its flag. */
function crown(c: Ctx, t: Tower) {
  const air = airOf(t),
    { x, top, topHalf: r } = t,
    wide = r * 1.42,
    slab = r * 0.34,
    pole = r * 1.9;
  // The pole stands in the middle, behind the near edge.
  c.fillStyle = css(air(mix(STONE_SHADE, RECESS, 0.4)));
  const thin = Math.max(1.3, r * 0.1);
  c.fillRect(x - thin / 2, top - slab - pole, thin, pole);
  const flagTop = top - slab - pole;
  c.beginPath();
  c.moveTo(x, flagTop);
  c.quadraticCurveTo(
    x + r * 0.5,
    flagTop - r * 0.12,
    x + r * 1.15,
    flagTop + r * 0.32,
  );
  c.quadraticCurveTo(x + r * 0.5, flagTop + r * 0.42, x, flagTop + r * 0.68);
  c.closePath();
  c.fillStyle = css(air(FLAG));
  c.fill();
  ink(c, 1.4 * (1 - t.far * 0.5), 0.6 - t.far * 0.35);
  for (const side of [-1, 1]) {
    crystal(c, t, x + side * wide * 0.78, top - slab, r * 0.72);
    crystal(c, t, x + side * wide * 0.52, top - slab, r * 0.46);
  }
  // Corbels carry it out past the wall.
  trace(c, [
    [x - wide, top],
    [x + wide, top],
    [x + r * 0.98, top + r * 0.42],
    [x - r * 0.98, top + r * 0.42],
  ]);
  const under = c.createLinearGradient(x - wide, 0, x + wide, 0);
  under.addColorStop(0, css(air(STONE)));
  under.addColorStop(1, css(air(tone(STONE_SHADE, -0.15))));
  c.fillStyle = under;
  c.fill();
  for (let i = -3; i <= 3; i++) {
    c.fillStyle = css(air(RECESS), 0.4);
    c.beginPath();
    c.arc(x + (i / 3.5) * wide, top + r * 0.3, r * 0.13, Math.PI, 0);
    c.fill();
  }
  const face = c.createLinearGradient(x - wide, 0, x + wide, 0);
  face.addColorStop(0, css(air(STONE_LIT)));
  face.addColorStop(0.45, css(air(STONE)));
  face.addColorStop(1, css(air(STONE_SHADE)));
  c.fillStyle = face;
  c.beginPath();
  c.roundRect(x - wide, top - slab, wide * 2, slab * 1.1, slab * 0.2);
  c.fill();
  ink(c, 2 * (1 - t.far * 0.5), 0.7 - t.far * 0.4);
  c.fillStyle = css(air(tone(STONE_LIT, 0.4)));
  c.fillRect(x - wide * 0.97, top - slab, wide * 1.94, slab * 0.22);
}

export const FAR_TOWERS: ScenePicture = {
  w: TOWERS_BOX.w,
  h: TOWERS_BOX.h,
  // A large phone draws 1.44 px to a unit.
  scale: 1.5,
  paint(c) {
    c.translate(-TOWERS_BOX.x, -TOWERS_BOX.y);
    for (const t of TOWERS) {
      body(c, t);
      windows(c, t);
      stair(c, t);
      crown(c, t);
    }
  },
};
