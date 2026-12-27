/**
 * Inkpurr's copies in the dark garden: the raid boss's own 2.0 pieces and
 * pose (stickers/paint/keeper-figure.ts), painted by moonlight. The ink body
 * goes violet and dim, a thin moonlit rim keeps it off the dark behind it,
 * and the eyes and the grin glow as they are.
 */
import { keeperPieces, piecesOf } from "../../../stickers/paint/keeper-figure";
import { copyBox, type CopyPlace } from "../gardens-copies";
import { drawPieces, paintFiner, type PlacedPiece } from "./boss-still";
import { css, ink, mix, rng, type Ctx } from "./brush";
import { GARDEN } from "./gardens-palette";
import { moonlit } from "./night";
import { RUNNING_INK } from "./running-ink";

/** How far off its perch it hovers: nearly sitting (the raid's is 94). */
const PERCHED = 62;

const isFace = ({ piece }: PlacedPiece) => /^(eyes|mouth)_/.test(piece);

/** Its pieces at rest in the raid, perched, grinning. Seated, it drips none. */
const pieces = ({ facing, paws }: CopyPlace) =>
  keeperPieces({
    id: "gloomshade",
    pose: { h: PERCHED, look: "idle", mouth: "grin", al: paws, ar: paws },
    facing,
  }).filter(({ piece }) => !RUNNING_INK.test(piece));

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

/** The raid's pieces, sharp enough for the largest copy. */
const SHARPER = 2;
type Atlas = ReturnType<typeof paintFiner>;

function atlasFor(placed: readonly PlacedPiece[]) {
  const used = new Set(placed.map(({ piece }) => piece));
  return paintFiner(
    piecesOf("gloomshade").filter(({ name }) => used.has(name)),
    SHARPER,
  );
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
  placed: readonly PlacedPiece[],
  atlas: Atlas,
) {
  const { x, y, w, h } = copyBox(place);
  const draw = (g: Ctx, some: PlacedPiece[], dx = 0, dy = 0) => {
    g.save();
    // Tipped about its middle, not its foot.
    const [mx, my] = [place.x - x, place.y - y - PERCHED * place.size];
    g.translate(mx, my);
    g.rotate(place.tilt ?? 0);
    g.translate(-mx, -my);
    drawPieces(g, atlas, some, {
      x: place.x - x + dx,
      y: place.y - y + dy,
      scale: place.size,
    });
    g.restore();
  };
  const fill = (g: Ctx, colour: string, op: GlobalCompositeOperation) => {
    g.globalCompositeOperation = op;
    g.fillStyle = colour;
    g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "source-over";
  };
  const solid = placed.filter((p) => !p.glow);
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
