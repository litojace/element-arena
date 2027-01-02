/**
 * Night on the crab king's beach: what the Spire's floor 20 paints once over
 * the raid's sand (spire-court-art.ts, paintLagoonSummitGrade). The sand keeps
 * its ripples, shells and damp rim and turns blue-silver, violet in its shade;
 * the moon stands at the upper right; and the floor ends in an uneven shore
 * with foam, where the night sea round it comes in. Warnings are drawn live on
 * top, so they keep their colors.
 */
import { RULES } from "@arena/shared";
import { rng } from "../lagoon/brush";
import { seaStar, shell } from "../lagoon/shells";

type Ctx = CanvasRenderingContext2D;
const { width: W, height: H } = RULES;
const TAU = Math.PI * 2;

/** Moonlight on sand, and how much of the day's color it takes away. */
const MOON = "rgba(130,148,190,0.86)";
/** How dark the night is: a little more blue than red gets through. */
const NIGHT = "#949ec4";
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

/**
 * What the moon finds on the sand: ripples with a lit crest and a shade below,
 * that run on for a while and die out in flat patches, and its bright grains.
 */
function relief(c: Ctx) {
  const lie = (x: number, row: number) =>
      row * 22 +
      11 * Math.sin(x * 0.009 + row * 0.7) +
      5 * Math.sin(x * 0.023 + row * 1.9),
    step = 16;
  c.globalCompositeOperation = "source-over";
  c.lineCap = "butt";
  for (let row = 0; row < 42; row++)
    for (let x = 0; x < W; x += step) {
      const deep = Math.min(
        1,
        0.35 +
          0.6 * Math.sin(x * 0.0061 + row * 0.53) +
          0.5 * Math.sin(x * 0.0127 - row * 0.31 + 2),
      );
      if (deep < 0.06) continue;
      for (const [dy, width, color] of [
        [4, 6, `rgba(40,34,84,${0.26 * deep})`],
        [0, 3.6, `rgba(232,232,250,${0.26 * deep})`],
      ] as const) {
        c.strokeStyle = color;
        c.lineWidth = width * (0.5 + 0.5 * deep);
        c.beginPath();
        c.moveTo(x, lie(x, row) + dy);
        c.lineTo(x + step, lie(x + step, row) + dy);
        c.stroke();
      }
    }
  const rnd = rng(2001);
  for (let i = 0; i < 2600; i++) {
    c.fillStyle = rnd() < 0.5 ? "rgba(36,30,78,0.3)" : "rgba(240,240,255,0.34)";
    const size = 1.2 + rnd() * 1.8;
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
  shade.addColorStop(0, "rgba(62,44,120,0)");
  shade.addColorStop(1, "rgba(62,44,120,0.3)");
  c.fillStyle = shade;
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "screen";
  const moon = c.createRadialGradient(W, 0, 40, W, 0, 1050);
  moon.addColorStop(0, "rgba(168,200,255,0.2)");
  moon.addColorStop(1, "rgba(168,200,255,0)");
  c.fillStyle = moon;
  c.fillRect(0, 0, W, H);
}

/** The sea round it: wet sand, foam, and the water from there out. */
function sea(c: Ctx) {
  c.globalCompositeOperation = "source-over";
  c.lineJoin = "round";
  // Damp from the last wave, darker toward the water: many thin coats, so
  // that none shows an edge.
  c.strokeStyle = "rgba(24,32,92,0.045)";
  for (let width = 10; width <= 120; width += 10) {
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
