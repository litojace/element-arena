/**
 * Night on the crab king's beach: what the Spire's floor 20 paints once over
 * the raid's sand (spire-court-art.ts, paintLagoonSummitGrade). The sand is
 * the islands' own in the dark, a taupe far from the sea's blue, for the floor is dry until the tide
 * comes and must look it; the moon stands at the upper right; and the floor
 * ends in an uneven shore with foam, where the night sea round it comes in.
 * Warnings are drawn live on top, so they keep their colors.
 */
import { RULES } from "@arena/shared";
import { WORLD_ART } from "../../../../packages/shared/src/world-art";
import { rng } from "../lagoon/brush";
import { seaStar, shell } from "../lagoon/shells";

type Ctx = CanvasRenderingContext2D;
const { width: W, height: H } = RULES;
const TAU = Math.PI * 2;

/** Moonlight on sand, and how much of the day's color it takes away. */
const MOON = "rgba(150,132,112,0.9)";
/** How dark the night is: a little more blue than red gets through. */
const NIGHT = "#a39f9a";
/** The sea beyond the sand, as the Spire's second zone has it at night. */
const SEA = "#123f75";
/** The shore, px in from the court's edge, how far it wanders, its corners. */
const SHORE = { in: 16, wander: 9, corner: 70 };

/** Long tongues of water with small ones on them, about -1 to 1, `round` of the
 *  way round: whole waves only, so its end meets its beginning. */
const tongues = (round: number) =>
  0.5 * Math.sin(round * TAU * 13 + 1) +
  0.32 * Math.sin(round * TAU * 29 + 4) +
  0.18 * Math.sin(round * TAU * 57 + 2);

/** The water's edge all round the court: round corners, and never straight. */
function shore(c: Ctx, inset: number, wander = SHORE.wander) {
  const r = SHORE.corner,
    wide = W - 2 * (inset + r),
    tall = H - 2 * (inset + r),
    bend = (TAU / 4) * r,
    around = 2 * (wide + tall) + 4 * bend;
  let along = 0,
    first = true;
  // Each side and the corner after it: a middle, and the way out from it.
  const to = (x: number, y: number, out: number, step: number) => {
    const away = r - wander * tongues(along / around),
      px = x + Math.cos(out) * away,
      py = y + Math.sin(out) * away;
    if (first) c.moveTo(px, py);
    else c.lineTo(px, py);
    first = false;
    along += step;
  };
  c.beginPath();
  for (let side = 0; side < 4; side++) {
    const out = (side - 1) * (TAU / 4),
      long = side % 2 ? tall : wide,
      deep = (side % 2 ? wide : tall) / 2;
    for (let d = -long / 2; d < long / 2; d += 5)
      to(
        W / 2 + Math.cos(out) * deep - Math.sin(out) * d,
        H / 2 + Math.sin(out) * deep + Math.cos(out) * d,
        out,
        5,
      );
    for (let d = 0; d < bend; d += 5)
      to(
        W / 2 + Math.cos(out) * deep - (Math.sin(out) * long) / 2,
        H / 2 + Math.sin(out) * deep + (Math.cos(out) * long) / 2,
        out + d / r,
        5,
      );
  }
  c.closePath();
}

/** A low ridge of sand from (x, y), `long` px: fat in its middle, its ends thin. */
function ridge(
  c: Ctx,
  x: number,
  y: number,
  long: number,
  fat: number,
  bow: number,
) {
  const up = (side: number) =>
    [
      x + long * 0.3,
      y + bow - fat * side,
      x + long * 0.7,
      y - bow - fat * side,
      x + long,
      y,
    ] as const;
  // Gone at the ridge's two ends, so that it never reads as a scratch.
  const body = (top: number, foot: number, color: string, alpha: number) => {
    const fade = c.createLinearGradient(x, y, x + long, y);
    for (const [at, share] of [
      [0, 0],
      [0.35, 1],
      [0.65, 1],
      [1, 0],
    ])
      fade.addColorStop(at, `rgba(${color},${alpha * share})`);
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(...up(top));
    const [x1, y1, x2, y2] = up(-foot);
    c.bezierCurveTo(x2, y2, x1, y1, x, y);
    c.fillStyle = fade;
    c.fill();
  };
  // Shaded on the far side of the moon, lit on its own.
  body(0, 1.5, "34,26,22", 0.3);
  body(1, 0, "194,214,252", 0.18);
}

/**
 * What makes it sand, and not water, at a glance: ridges the wind left, in
 * broken patches with bare floor between them, shallow dips, and its grain.
 */
function relief(c: Ctx) {
  const rnd = rng(2001);
  c.globalCompositeOperation = "source-over";
  for (let i = 0; i < 14; i++) {
    const x = 90 + rnd() * (W - 180),
      y = 80 + rnd() * (H - 160),
      size = 46 + rnd() * 54;
    for (const [dx, dy, color, deep] of [
      [-9, 7, "255,238,212", 0.1],
      [5, -4, "32,24,20", 0.2],
    ] as const) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, size);
      g.addColorStop(0, `rgba(${color},${deep})`);
      g.addColorStop(0.6, `rgba(${color},${0.6 * deep})`);
      g.addColorStop(1, `rgba(${color},0)`);
      c.save();
      c.translate(x + dx, y + dy);
      c.scale(1, WORLD_ART.groundY);
      c.fillStyle = g;
      c.fillRect(-size, -size, 2 * size, 2 * size);
      c.restore();
    }
  }
  // One patch to a place on a loose grid: now and then none.
  for (let col = 0; col < 7; col++)
    for (let row = 0; row < 6; row++) {
      const at = {
          x: (col + 0.5 * (row % 2) + 0.1 + 0.35 * rnd()) * 232,
          y: (row + 0.25 + 0.4 * rnd()) * 150,
        },
        ridges = Math.floor(rnd() * 5) + 2;
      if (rnd() < 0.22) continue;
      for (let k = 0; k < ridges; k++) {
        const long = 70 + rnd() * 90;
        ridge(
          c,
          at.x + (rnd() - 0.5) * 60 - long / 2,
          at.y + k * 17 + rnd() * 5,
          long,
          7 + rnd() * 4,
          4 + rnd() * 9,
        );
      }
    }
  for (let i = 0; i < 4200; i++) {
    c.fillStyle =
      rnd() < 0.55 ? "rgba(34,26,22,0.3)" : "rgba(255,240,216,0.32)";
    const size = 1.2 + rnd() * 2;
    c.fillRect(rnd() * W, rnd() * H, size, size);
  }
}

/** What the tide left up here (court px, turn, size), clear of the islands. */
const SHELLS: [number, number, number, number][] = [
  [132, 356, 0.5, 15],
  [690, 128, -0.4, 13],
  [596, 742, 0.3, 14],
  [1040, 806, -0.6, 13],
  [1478, 520, 0.7, 15],
  [944, 190, 0.2, 11],
];
const STARS: [number, number, number, number][] = [
  [1452, 410, 0.4, 20],
  [214, 540, 1, 18],
  [760, 800, 0.2, 17],
];

/** The day's sand under the moon. */
function night(c: Ctx) {
  // Its color only: every ripple, shell and footprint keeps its light.
  c.globalCompositeOperation = "color";
  c.fillStyle = MOON;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "multiply";
  c.fillStyle = NIGHT;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const shade = c.createRadialGradient(W, 0, 500, W, 0, 1850);
  shade.addColorStop(0, "rgba(30,26,38,0)");
  shade.addColorStop(1, "rgba(30,26,38,0.24)");
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "screen";
  const moon = c.createRadialGradient(W, 0, 40, W, 0, 1050);
  moon.addColorStop(0, "rgba(230,218,196,0.13)");
  moon.addColorStop(1, "rgba(230,218,196,0)");
  c.fillStyle = moon;
  c.fillRect(0, 0, W, H);
}

/** The sea round it: wet sand, foam, and the water from there out. */
function sea(c: Ctx) {
  c.globalCompositeOperation = "source-over";
  c.lineJoin = "round";
  // Damp from the last wave, darker toward the water: many thin coats, so
  // that none shows an edge.
  c.strokeStyle = "rgba(24,28,40,0.08)";
  for (let width = 10; width <= 90; width += 10) {
    shore(c, SHORE.in);
    c.lineWidth = width;
    c.stroke();
  }
  shore(c, SHORE.in);
  // Everything outside it.
  c.rect(0, 0, W, H);
  c.fillStyle = SEA;
  c.fill("evenodd");
  // Shallow and lit along the edge, a soft lip of foam there, and the thin
  // line an older wave left further up.
  for (const [inset, width, color] of [
    [SHORE.in - 7, 16, "rgba(70,140,190,0.4)"],
    [SHORE.in - 2, 8, "rgba(170,206,240,0.34)"],
    [SHORE.in, 4, "rgba(224,238,255,0.62)"],
  ] as const) {
    shore(c, inset);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  // The moon on the wet sand by the water: pale, cool and thin.
  for (const [inset, width, alpha] of [
    [SHORE.in + 8, 14, 0.1],
    [SHORE.in + 6, 7, 0.15],
  ] as const) {
    shore(c, inset);
    c.strokeStyle = `rgba(190,212,240,${alpha})`;
    c.lineWidth = width;
    c.stroke();
  }
  shore(c, SHORE.in + 13, SHORE.wander * 0.5);
  c.strokeStyle = "rgba(214,230,255,0.2)";
  c.lineWidth = 2.5;
  c.stroke();
}

export function paintMoonlitBeach(c: Ctx) {
  c.save();
  // Lit by the same moon, so they lie there before it.
  for (const at of SHELLS) shell(c, ...at);
  for (const at of STARS) seaStar(c, ...at);
  night(c);
  relief(c);
  sea(c);
  c.restore();
}
