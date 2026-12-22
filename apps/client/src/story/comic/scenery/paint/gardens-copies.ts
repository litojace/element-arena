/**
 * Inkpurr's copies in the dark garden: the raid boss's own pieces and pose
 * (boss-inkpurr.ts), painted by moonlight. The ink body goes violet and
 * dim, a thin moonlit rim keeps it off the dark behind it, and the eyes and
 * the grin glow as they are.
 */
import {
  drawPlacements,
  inkPlacements,
  inkPose,
  type InkCue,
  type Placement,
} from "../../../../boss-inkpurr";
import { MOUTHP, buildInkPieces } from "../../../../boss-inkpurr-paint";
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

/** This small and far, the raid's own grin is a dot: how much wider it is. */
const GRIN = 2;

/** The mouth `GRIN` times as wide, on its own middle (not the face's). */
function widened(p: Placement): Placement {
  const mouth = MOUTHP[Number(p.piece.split("_")[1])];
  const tall = 1 + (GRIN - 1) * 0.7;
  const dx = -mouth.x * (GRIN - 1) * p.sx,
    dy = -mouth.y * (tall - 1) * p.sy;
  return {
    ...p,
    x: p.x + dx * Math.cos(p.rot) - dy * Math.sin(p.rot),
    y: p.y + dx * Math.sin(p.rot) + dy * Math.cos(p.rot),
    sx: p.sx * GRIN,
    sy: p.sy * tall,
  };
}

const isFace = (p: Placement) =>
  p.piece.startsWith("eyes_") || p.piece.startsWith("mouth_");

function pieces(place: CopyPlace) {
  const pose = {
    ...inkPose(CALM),
    h: PERCHED,
    look: "idle" as const,
    mouth: "grin" as const,
    al: place.paws,
    ar: place.paws,
  };
  return inkPlacements(pose, {
    facing: place.facing,
    phase: 1,
    clock: 0,
    cheap: true,
  }).placements.map((p) => (p.piece.startsWith("mouth_") ? widened(p) : p));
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

type Atlas = NonNullable<ReturnType<typeof buildInkPieces>>;

function atlasFor(placed: readonly Placement[]) {
  const atlas = buildInkPieces(new Set(placed.map((p) => p.piece)));
  if (!atlas) throw new Error("gardens-copies: no ink pieces painted");
  return atlas;
}

/** One copy, to its box's top left corner. */
export const paintCopy = (place: CopyPlace) => (c: Ctx) => {
  const placed = pieces(place);
  inked(c, place, placed, atlasFor(placed));
};

/** Many copies at once, each at its place in the frame, in the list's order. */
export const paintCrowd = (places: readonly CopyPlace[]) => (c: Ctx) => {
  const placed = places.map(pieces);
  const atlas = atlasFor(placed.flat());
  places.forEach((place, i) => {
    const { x, y, w, h } = copyBox(place);
    const k = c.getTransform().a;
    const own = c.canvas.ownerDocument.createElement("canvas");
    own.width = Math.ceil(w * k);
    own.height = Math.ceil(h * k);
    const g = own.getContext("2d");
    if (!g) throw new Error("gardens-copies: no 2D context");
    g.setTransform(k, 0, 0, k, 0, 0);
    inked(g, place, placed[i], atlas);
    c.drawImage(own, x, y, own.width / k, own.height / k);
  });
};

/** A copy by moonlight, to the top left corner of `c`. */
function inked(
  c: Ctx,
  place: CopyPlace,
  placed: readonly Placement[],
  atlas: Atlas,
) {
  const { x, y, w, h } = copyBox(place);
  const draw = (g: Ctx, some: Placement[], dx = 0, dy = 0) => {
    g.save();
    // Tipped about its middle, not its foot.
    const [mx, my] = [place.x - x, place.y - y - PERCHED * place.size];
    g.translate(mx, my);
    g.rotate(place.tilt ?? 0);
    g.translate(-mx, -my);
    drawPlacements(
      g,
      atlas,
      some,
      place.x - x + dx,
      place.y - y + dy,
      place.size,
    );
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
    draw(g, placed.filter(isFace));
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
