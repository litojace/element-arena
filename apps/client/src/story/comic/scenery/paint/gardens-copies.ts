/**
 * Inkpurr's copies in the dark garden: the raid boss as the game draws it
 * anew (boss-redesign/inkpurr) in its own pose, painted by moonlight. The ink
 * body goes violet and dim, a thin moonlit rim keeps it off the dark behind
 * it, and the eyes, the grin and the moon on its tail glow as they are.
 */
import {
  inkPlacements,
  inkPose,
  type InkCue,
  type Placement,
} from "../../../../boss-inkpurr";
import { drawStill } from "../../../../boss-redesign/kit/still";
import { bossRedesignOf } from "../../../../boss-redesign/registry";
import { copyBox, type CopyPlace } from "../gardens-copies";
import { css, ink, mix, rng, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";
import { moonlit } from "./night";

/** Standing still in the raid's first phase. */
const CALM: InkCue = {
  clock: 0,
  phase: 1,
  reduced: true,
  windup: 0,
  castAge: 99,
  stagger: false,
  exposed: false,
  hurt: 0,
  dead: false,
  deadAge: 0,
  roarAge: 99,
  flicker: false,
};
/** How far off its perch it hovers: nearly sitting (the raid's is 94). */
const PERCHED = 62;

/** Canvas px to a raid px: about what the design's pieces are painted at. */
const PIECE_DENSITY = 2;

/** The design the game draws it in, and what it is painted from. */
function inkpurr() {
  const design = bossRedesignOf("gloomshade");
  if (!design)
    throw new Error(
      "gardens-copies: Inkpurr has no new design here; paint with VISUAL_CAST=polished",
    );
  // No ink runs off a still one: a drop would hang in the air for good.
  return {
    build: { ...design.build, runs: undefined },
    specs: design.pieces(),
  };
}
type Inkpurr = ReturnType<typeof inkpurr>;

/** What keeps its own colours by night: its eyes, its grin, its moon. */
const shines = ({ key }: Placement) =>
  key === "eyes" || key === "mouth" || key === "moon";

/** One copy's images at rest on its perch, back to front. */
function pieces(place: CopyPlace, { build }: Inkpurr) {
  const pose = {
    ...inkPose(CALM),
    h: PERCHED,
    look: "idle" as const,
    mouth: "grin" as const,
    al: place.paws,
    ar: place.paws,
  };
  build.temper?.settle(pose, CALM);
  return inkPlacements(
    pose,
    { facing: place.facing, phase: 1, clock: 0, cheap: true },
    build,
  ).placements.sort((a, b) => a.z - b.z);
}

/** A canvas of the painter's size and scale, drawn on by `draw`. */
function sheet(c: Ctx, draw: (g: Ctx) => void) {
  const canvas = c.canvas.ownerDocument.createElement("canvas");
  canvas.width = c.canvas.width;
  canvas.height = c.canvas.height;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("gardens-copies: no 2D context");
  g.setTransform(c.getTransform());
  draw(g);
  return canvas;
}

/** One copy, to its box's top left corner. */
export const paintCopy = (place: CopyPlace) => (c: Ctx) => {
  const { w, h } = copyBox(place);
  c.drawImage(painted(c, place, inkpurr()), 0, 0, w, h);
};

/** Many copies at once, each at its place in the frame, in the list's order. */
export const paintCrowd = (places: readonly CopyPlace[]) => (c: Ctx) => {
  const cat = inkpurr();
  for (const place of places) {
    const { x, y, w, h } = copyBox(place);
    c.drawImage(painted(c, place, cat), x, y, w, h);
  }
};

/**
 * A copy on a canvas of its own, as big as its pieces are painted, for the
 * scene to shrink whole: a piece shrunk on its own takes in the edge of the
 * next one on their sheet, a hairline beside it.
 */
function painted(c: Ctx, place: CopyPlace, cat: Inkpurr) {
  const { w, h } = copyBox(place);
  const k = PIECE_DENSITY / place.size;
  const own = c.canvas.ownerDocument.createElement("canvas");
  own.width = Math.round(w * k);
  own.height = Math.round(h * k);
  const g = own.getContext("2d");
  if (!g) throw new Error("gardens-copies: no 2D context");
  g.setTransform(own.width / w, 0, 0, own.height / h, 0, 0);
  inked(g, place, cat);
  c.imageSmoothingQuality = "high";
  return own;
}

/** A copy by moonlight, to the top left corner of `c`. */
function inked(c: Ctx, place: CopyPlace, cat: Inkpurr) {
  const placed = pieces(place, cat);
  const { x, y, w, h } = copyBox(place);
  const draw = (g: Ctx, some: Placement[], dx = 0, dy = 0) => {
    g.save();
    // Tipped about its middle, not its foot.
    const [mx, my] = [place.x - x, place.y - y - PERCHED * place.size];
    g.translate(mx, my);
    g.rotate(place.tilt ?? 0);
    g.translate(-mx, -my);
    const at = {
      x: place.x - x + dx,
      y: place.y - y + dy,
      k: place.size,
    };
    drawStill(g, cat.specs, some, at);
    // Its big pieces are cut in cells that meet edge to edge: once more over
    // themselves, or a hairline shows where they do.
    drawStill(g, cat.specs, some, at);
    g.restore();
  };
  const fill = (g: Ctx, colour: string, op: GlobalCompositeOperation) => {
    g.globalCompositeOperation = op;
    g.fillStyle = colour;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  };
  const solid = placed.filter((p) => !p.glow && p.key !== "puddle");
  const body = sheet(c, (g) => {
    draw(g, solid);
    fill(g, css([128, 118, 214]), "multiply");
  });
  // The rim: its shape in moonlight, less the same shape a little lower.
  const rim = sheet(c, (g) => {
    draw(g, solid);
    fill(g, css(GARDEN.moonGlow), "source-in");
    g.globalCompositeOperation = "destination-out";
    draw(g, solid, 1.6, 2.4);
  });
  const whole = sheet(c, (g) => {
    draw(g, solid);
    g.globalCompositeOperation = "source-in";
    g.drawImage(body, 0, 0, w, h);
    g.globalCompositeOperation = "source-over";
    g.globalAlpha = 0.85;
    g.drawImage(rim, 0, 0, w, h);
    g.globalAlpha = 1;
    draw(g, placed.filter(shines));
  });
  c.drawImage(whole, 0, 0, w, h);
  if (place.nest) nest(c, place.x - x, place.y - y, place.size);
}

/** Hedge leaves pushed up round one's foot at (x, y), by moonlight. */
function nest(c: Ctx, x: number, y: number, size: number) {
  const r = rng(Math.round(size * 1000));
  const half = 62 * size,
    n = 22;
  for (let i = 0; i < n * 2; i++) {
    const front = i >= n,
      t = ((i % n) / (n - 1)) * 2 - 1;
    // Lowest in the middle, where it sits: the hedge's top is dented.
    const ly = y + (1 - t * t) * 7 * size + (front ? 5 * size : 0);
    const lit = (front ? 0.62 : 0.85) + (r() - 0.5) * 0.3 - t * 0.12;
    const leaf = mix(GARDEN.hedgeDeep, GARDEN.hedgeLit, lit);
    c.beginPath();
    c.ellipse(
      x + t * half + (r() - 0.5) * 4,
      ly + (r() - 0.5) * 4 * size,
      (6 + r() * 3) * size,
      (4 + r() * 2) * size,
      t * 0.5 + (r() - 0.5),
      0,
      Math.PI * 2,
    );
    c.fillStyle = css(moonlit(leaf));
    c.fill();
    ink(c, 0.9, 0.4);
  }
}
