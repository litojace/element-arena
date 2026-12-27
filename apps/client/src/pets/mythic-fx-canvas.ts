/**
 * A Mythical pet's aura and head sprites (pets/mythic-fx.ts) on a canvas:
 * the Lobby's, the Plaza's and the Shop's stage. Drawn in the art's units
 * (the canvas set as for its parts: 100 to the box, the ground at y 92),
 * a layer at a time: `back` before its parts, `front` after them, `top`
 * under its ornament's bone (the caller sets that matrix). Small paths, no
 * pictures: nothing is made a frame.
 */
import { CURTAIN_RAYS, SIGIL_ASPECT, type MythicSprite } from "./mythic-fx";
import { curtainEdge } from "./mythic-curtain";
import { ORBIT_GLINT, ORBIT_PENS } from "./mythic/nebula-rings";
import { RING_NEAR_REACH, RING_OVERLAP } from "./mythic/kit";
import { drawSweep, drawWarp } from "./mythic/arrival-light";
import { dark, hex, light } from "./pet-colour";

/** A four-point star (a glint, a spark). */
function star4(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  const k = r * 0.28;
  g.beginPath();
  g.moveTo(x, y - r);
  g.lineTo(x + k, y - k);
  g.lineTo(x + r, y);
  g.lineTo(x + k, y + k);
  g.lineTo(x, y + r);
  g.lineTo(x - k, y + k);
  g.lineTo(x - r, y);
  g.lineTo(x - k, y - k);
  g.closePath();
  g.fill();
}
const INK = "#1d1440";
/**
 * A curtain ray's light along it, its foot (0) to its tip (1): easing in
 * over its foot, then fading smoothly to nothing at its tip. One gradient,
 * never steps (stacked segments read as bars once the rays show).
 */
export function rayLight(along: number) {
  const u = Math.min(1, Math.max(0, along));
  const foot = Math.min(1, u / 0.28);
  return 0.55 * foot * foot * (3 - 2 * foot) * (1 - u) ** 1.4;
}
const RAY_STOPS = [0, 0.07, 0.14, 0.21, 0.28, 0.4, 0.55, 0.7, 0.85, 1] as const;
/** A ray's three strokes, widest first: its accent edge, a soft halo, its core. */
const RAY_PENS = [
  { pen: "edge", width: 3.2, peak: 1.6 },
  { pen: "halo", width: 4.5, peak: 0.3 },
  { pen: "core", width: 1.8, peak: 1 },
] as const;
type RayPen = (typeof RAY_PENS)[number];

/** `#rrggbb` at alpha `a` (0–1) as a canvas colour. */
const rgba = (c: string, a: number) => {
  const [r, g, b] = hex(c);
  return `rgba(${r},${g},${b},${Math.min(1, a).toFixed(3)})`;
};
/**
 * A ray's gradient for one pen and colour, from 0 (its foot) up to -1 (its
 * tip): made once and kept (each ray maps it on by its transform), never a
 * frame.
 */
const rayGradients = new Map<string, CanvasGradient>();
function rayGradient(
  g: CanvasRenderingContext2D,
  color: string,
  pen: RayPen,
): CanvasGradient {
  const key = `${color}|${pen.pen}`;
  let grad = rayGradients.get(key);
  if (!grad) {
    grad = g.createLinearGradient(0, 0, 0, -1);
    for (const u of RAY_STOPS)
      grad.addColorStop(u, rgba(color, rayLight(u) * pen.peak));
    rayGradients.set(key, grad);
  }
  return grad;
}

/** Gems round a sigil's band, every other one a dot. */
const SIGIL_GEMS = 12;
/**
 * The Mythical aura's circle on the ground, a magic circle in its glow
 * (mythic-fx.ts mythicAura): an outer ring with a soft halo, an inner ring,
 * an eight-pointed star woven between them, and a band of gems and dots
 * turning slowly, brighter on its near half. Seen at its sx and sy: flat
 * on the ground (SIGIL_ASPECT), or standing behind a flier.
 */
/**
 * The pens of the aura's circle, its outer ring first (owner, 15 Dec: "aura
 * magic circle hơi khó thấy chắc tại vẽ mỏng quá"): a soft glow, a dark
 * edge so it reads on a light floor, then its line in its colour.
 */
export const SIGIL_PENS = {
  glow: { width: 5.2, alpha: 0.3 },
  edge: { width: 3, alpha: 0.45 },
  line: { width: 1.9, alpha: 1 },
  inner: { width: 1.1, alpha: 0.85 },
  star: { width: 0.9, alpha: 0.55 },
} as const;
function sigil(g: CanvasRenderingContext2D, s: MythicSprite) {
  const R = s.r,
    kx = s.sx ?? 1,
    k = s.sy ?? SIGIL_ASPECT;
  const at = (ang: number, r: number): [number, number] => [
    s.x + Math.cos(ang) * r * kx,
    s.y + Math.sin(ang) * r * k,
  ];
  const P = SIGIL_PENS;
  const ink = dark(s.color, 0.55);
  const pen = (color: string, p: { width: number; alpha: number }) => {
    g.strokeStyle = color;
    g.globalAlpha = s.alpha * p.alpha;
    g.lineWidth = p.width;
    g.stroke();
  };
  g.fillStyle = s.color;
  // Its rings: each one whole path, so nothing joins at its ends.
  g.beginPath();
  g.ellipse(s.x, s.y, R * kx, R * k, 0, 0, Math.PI * 2);
  pen(s.color, P.glow);
  pen(ink, P.edge);
  pen(light(s.color, 0.2), P.line);
  g.beginPath();
  g.ellipse(s.x, s.y, R * 0.72 * kx, R * 0.72 * k, 0, 0, Math.PI * 2);
  pen(s.color, P.inner);
  // An eight-pointed star woven inside ({8/3}), turning the other way.
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const [x, y] = at(-s.a * 0.6 + ((i * 3) % 8) * (Math.PI / 4), R * 0.7);
    if (i) g.lineTo(x, y);
    else g.moveTo(x, y);
  }
  g.closePath();
  g.lineJoin = "round";
  pen(s.color, P.star);
  // Its band of gems and dots between the rings.
  for (let i = 0; i < SIGIL_GEMS; i++) {
    const ang = s.a + (i * Math.PI * 2) / SIGIL_GEMS;
    const [x, y] = at(ang, R * 0.86);
    const near = 0.6 + 0.4 * Math.max(0, Math.sin(ang));
    g.globalAlpha = s.alpha * near;
    g.beginPath();
    if (i % 2) g.arc(x, y, 0.7, 0, Math.PI * 2);
    else {
      const w = 2 * Math.max(0.5, kx),
        h = 2 * Math.max(0.55, Math.min(1, k * 2.6));
      g.moveTo(x, y - h);
      g.lineTo(x + w, y);
      g.lineTo(x, y + h);
      g.lineTo(x - w, y);
      g.closePath();
    }
    g.fill();
  }
}

const TAU = Math.PI * 2;
/**
 * A ring's half on the canvas: in the `back` layer its far half (its top),
 * else its near half, split where it turns and reaching `reach` past its
 * ends (kit.ts RING_OVERLAP, RING_NEAR_REACH). Butt ends: nothing sticks
 * out of the ring.
 */
function ringHalf(
  g: CanvasRenderingContext2D,
  s: MythicSprite,
  rx: number,
  ry: number,
  reach: number,
) {
  g.beginPath();
  if (s.layer === "back")
    g.ellipse(s.x, s.y, rx, ry, s.tilt ?? 0, Math.PI - reach, TAU + reach);
  else g.ellipse(s.x, s.y, rx, ry, s.tilt ?? 0, -reach, Math.PI + reach);
}
function orbit(g: CanvasRenderingContext2D, s: MythicSprite) {
  const rx = s.r,
    ry = s.r * s.a;
  g.lineCap = "butt";
  g.strokeStyle = light(s.color, 0.25);
  if (s.layer === "back") {
    // Its glow whole, once, behind the body: never doubled where its halves
    // meet, never over the shell it goes behind.
    g.beginPath();
    g.ellipse(s.x, s.y, rx, ry, s.tilt ?? 0, 0, TAU);
    for (const p of ORBIT_PENS.glow) {
      g.globalAlpha = s.alpha * p.alpha;
      g.lineWidth = p.width;
      g.stroke();
    }
  }
  g.globalAlpha = s.alpha;
  const far = s.layer === "back";
  const pens = [
    [dark(s.color, 0.6), ORBIT_PENS.edge],
    [s.color, ORBIT_PENS.band],
    [light(s.color, 0.6), ORBIT_PENS.core],
  ] as const;
  pens.forEach(([color, width], i) => {
    ringHalf(g, s, rx, ry, far ? RING_OVERLAP : RING_NEAR_REACH[i]!);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  });
  if (s.layer !== "back") {
    // A glint along its near side, its ends rounded off short of the ring's.
    g.beginPath();
    g.ellipse(s.x, s.y, rx, ry, s.tilt ?? 0, ORBIT_GLINT[0], ORBIT_GLINT[1]);
    g.lineCap = "round";
    g.strokeStyle = "#ffffff";
    g.globalAlpha = s.alpha * 0.8;
    g.lineWidth = 0.6;
    g.stroke();
    g.lineCap = "butt";
  }
}
/**
 * A small world, glowing (owner, 15 Dec: "vẽ lại hành tinh phát sáng ánh
 * sao"): a soft halo, a bright core lit up-left, an ink rim, a twinkle,
 * and (`a` above 0) a little ring of its own round it.
 */
/** How far a world's starlight reaches past its rim, in its radii (PLANET_GLOW). */
export const PLANET_GLOW = 1.9;
function planet(g: CanvasRenderingContext2D, s: MythicSprite, t: number) {
  const r = s.r;
  // Its starlight: a tight bright rim in its own colour fading to nothing
  // (LEAD, 15 Dec: a flat pale disc read as a grey bubble on the shell).
  const [cr, cg, cb] = hex(light(s.color, 0.3));
  const glow = g.createRadialGradient(
    s.x,
    s.y,
    r * 0.9,
    s.x,
    s.y,
    r * PLANET_GLOW,
  );
  glow.addColorStop(0, `rgba(${cr},${cg},${cb},0.85)`);
  glow.addColorStop(0.3, `rgba(${cr},${cg},${cb},0.35)`);
  glow.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
  g.fillStyle = glow;
  g.globalAlpha = s.alpha;
  g.beginPath();
  g.arc(s.x, s.y, r * PLANET_GLOW, 0, TAU);
  g.fill();
  const own = s.a > 0;
  const ringPen = (half: "far" | "near") => {
    g.beginPath();
    if (half === "far")
      g.ellipse(s.x, s.y, r * 1.75, r * 0.5, -0.35, Math.PI - 0.1, TAU + 0.1);
    else g.ellipse(s.x, s.y, r * 1.75, r * 0.5, -0.35, 0, Math.PI);
    g.lineCap = "butt";
    g.strokeStyle = INK;
    g.lineWidth = 1;
    g.stroke();
    g.strokeStyle = light(s.color, 0.5);
    g.lineWidth = 0.5;
    g.stroke();
  };
  if (own) ringPen("far");
  const lit = g.createRadialGradient(
    s.x - r * 0.4,
    s.y - r * 0.4,
    r * 0.1,
    s.x,
    s.y,
    r,
  );
  lit.addColorStop(0, "#ffffff");
  lit.addColorStop(0.35, light(s.color, 0.45));
  lit.addColorStop(1, s.color);
  g.fillStyle = lit;
  g.strokeStyle = INK;
  g.lineWidth = 0.6;
  g.beginPath();
  g.arc(s.x, s.y, r, 0, TAU);
  g.fill();
  g.stroke();
  if (own) ringPen("near");
  // Its twinkle, breathing.
  const tw = 0.55 + 0.45 * Math.sin(t * 4 + s.x);
  g.fillStyle = "#ffffff";
  g.globalAlpha = s.alpha * tw;
  star4(g, s.x + r * 0.9, s.y - r * 0.9, r * 0.75 * (0.7 + 0.3 * tw));
}

function sprite(g: CanvasRenderingContext2D, s: MythicSprite, t: number) {
  if (s.alpha <= 0.02 || s.r <= 0.05) return;
  g.globalAlpha = s.alpha;
  switch (s.kind) {
    case "streak": {
      g.strokeStyle = s.color;
      g.lineWidth = 1.1;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(s.x, s.y);
      g.lineTo(s.x + Math.cos(s.a) * s.r, s.y + Math.sin(s.a) * s.r);
      g.stroke();
      break;
    }
    case "spark":
    case "glint":
      g.fillStyle = s.color;
      star4(g, s.x, s.y, s.r);
      break;
    case "mote":
    case "seed": {
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.3;
      g.beginPath();
      g.arc(s.x, s.y, s.r * 2.2, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = s.alpha;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      break;
    }
    case "bubble": {
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.25;
      g.beginPath();
      g.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      g.fill();
      g.globalAlpha = s.alpha;
      g.strokeStyle = s.color;
      g.lineWidth = 0.6;
      g.stroke();
      break;
    }
    case "comet": {
      // A shooting star: a four-point star, its tail a faint narrow wedge
      // behind it (a ball on a bar read as an "!").
      const tx = Math.cos(s.a) * s.r * 4.4,
        ty = Math.sin(s.a) * s.r * 4.4;
      g.fillStyle = s.color;
      g.globalAlpha = s.alpha * 0.45;
      g.beginPath();
      g.moveTo(s.x + ty * 0.16, s.y - tx * 0.16);
      g.lineTo(s.x - tx, s.y - ty);
      g.lineTo(s.x - ty * 0.16, s.y + tx * 0.16);
      g.closePath();
      g.fill();
      g.globalAlpha = s.alpha;
      g.fillStyle = s.color;
      star4(g, s.x, s.y, s.r * 2);
      g.fillStyle = "#ffffff";
      star4(g, s.x, s.y, s.r * 1.4);
      break;
    }
    case "fish": {
      g.save();
      g.translate(s.x, s.y);
      g.scale(Math.cos(s.a) < 0 ? -s.r : s.r, s.r);
      g.fillStyle = s.color;
      g.strokeStyle = INK;
      g.lineWidth = 0.6;
      g.beginPath();
      g.moveTo(-4, 0);
      g.bezierCurveTo(-2, -3, 3, -3, 4, 0);
      g.bezierCurveTo(3, 3, -2, 3, -4, 0);
      g.moveTo(-4, 0);
      g.lineTo(-7, -2.4);
      g.lineTo(-7, 2.4);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = INK;
      g.beginPath();
      g.arc(2, -0.6, 0.7, 0, Math.PI * 2);
      g.fill();
      g.restore();
      break;
    }
    case "ray": {
      // A curtain of light: rays from a waving hem, each one stroke per pen
      // in a gradient that eases in at its foot and fades out at its tip,
      // soft: its accent edge, a wide faint halo, a narrow light core.
      g.lineCap = "butt"; // the gradient tapers its ends, not the pen
      const ink = curtainEdge(s.color);
      for (let i = 0; i < CURTAIN_RAYS; i++) {
        const x = 12 + (76 * i) / (CURTAIN_RAYS - 1);
        const hem = s.y + 4 * Math.sin(x / 11 + t * 1.7);
        const h = 13 + 6 * Math.sin(x / 7 + t * 2.1);
        g.globalAlpha = s.alpha * (1 - Math.abs(x - 50) / 60);
        g.save();
        // Unit space: its foot at 0, its tip at -1 (the pen's width stays).
        g.translate(x, hem);
        g.scale(1, h);
        for (const pen of RAY_PENS) {
          g.strokeStyle = rayGradient(
            g,
            pen.pen === "edge" ? ink : s.color,
            pen,
          );
          g.lineWidth = pen.width;
          g.beginPath();
          g.moveTo(0, 0);
          g.lineTo(0, -1);
          g.stroke();
        }
        g.restore();
      }
      break;
    }
    case "sigil":
      sigil(g, s);
      break;
    case "sweep":
      drawSweep(g, s, t);
      break;
    case "warp":
      drawWarp(g, s);
      break;
    case "ring":
    case "arc": {
      // A ring of water or light (`a` its height to its width; an arc one
      // of its halves): a soft halo under a bright line, light, not a wire.
      // See-through, so never overlapped: its halo whole once, behind (an
      // arc's in the back layer), its line split exactly at its ends.
      const half = s.kind === "arc";
      g.strokeStyle = s.color;
      g.lineCap = "butt";
      if (!half || s.layer === "back") {
        g.beginPath();
        g.ellipse(s.x, s.y, s.r, s.r * s.a, s.tilt ?? 0, 0, TAU);
        g.globalAlpha = s.alpha * 0.28;
        g.lineWidth = 3.6;
        g.stroke();
      }
      if (half) ringHalf(g, s, s.r, s.r * s.a, 0);
      g.globalAlpha = s.alpha;
      g.lineWidth = 1.1;
      g.stroke();
      break;
    }
    case "planet":
      planet(g, s, t);
      break;
    case "orbit":
      orbit(g, s);
      break;
  }
}

/** The rig's bones a sprite may ride (pet-rig.ts matrices, art units). */
export interface MythicBones {
  /** Its ornament's: the `top` layer. */
  accTop?: readonly number[];
  /** Its body's: what has `bone` "body" (a ring round its shell). */
  body?: readonly number[];
}
function withBone(
  g: CanvasRenderingContext2D,
  m: readonly number[] | undefined,
  draw: () => void,
) {
  if (!m) return draw();
  g.save();
  g.transform(m[0]!, m[1]!, m[2]!, m[3]!, m[4]!, m[5]!);
  draw();
  g.restore();
}

/** Draw one layer's sprites (the canvas in the art's units). */
export function drawMythicSprites(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  layer: MythicSprite["layer"],
  t: number,
  /** Leave out what is drawn where it stands (`space`): drawn on its own. */
  posedOnly = false,
  bones: MythicBones = {},
) {
  const prev = g.globalAlpha;
  for (const s of sprites)
    if (s.layer === layer && !s.after && !(posedOnly && s.space))
      withBone(g, s.bone === "body" ? bones.body : undefined, () =>
        sprite(g, s, t),
      );
  g.globalAlpha = prev;
}
/** What is drawn just after a part (`after`), on its bone. */
function drawAfter(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  part: "body",
  t: number,
  bones: MythicBones,
) {
  const prev = g.globalAlpha;
  for (const s of sprites)
    if (s.after === part)
      withBone(g, s.bone === "body" ? bones.body : undefined, () =>
        sprite(g, s, t),
      );
  g.globalAlpha = prev;
}

/**
 * Where a pet stands on a canvas, for what is drawn there and never with
 * its pose (MythicSprite `space`): `ground` the canvas's transform to the
 * art's units at its spot (its facing, never its hop, squash, tilt or lean),
 * `lift` how high a flier hovers (art units).
 */
export interface PetStand {
  ground: DOMMatrix;
  lift: number;
}
/**
 * The ground's transform for a pet drawn in the canvas's current space (the
 * art's units, its foot at 50, 92), facing `face`, standing `standX` off its
 * box's middle (pet-art.ts petStandX): its spot and facing, never its pose.
 * The canvas's own transform is left as it was.
 */
export function standAt(
  g: CanvasRenderingContext2D,
  face: number,
  standX = 0,
): DOMMatrix {
  g.save();
  g.translate(50, 92);
  g.scale(face, 1);
  g.translate(-50 - standX, -92);
  const m = g.getTransform();
  g.restore();
  return m;
}
/** Its sprites drawn where it stands (`space`), in one layer. */
function drawStanding(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  layer: MythicSprite["layer"],
  t: number,
  stand: PetStand,
) {
  const prev = g.globalAlpha;
  for (const s of sprites) {
    if (!s.space || s.layer !== layer) continue;
    g.save();
    g.setTransform(stand.ground);
    if (s.space === "float") g.translate(0, -stand.lift);
    sprite(g, s, t);
    g.restore();
  }
  g.globalAlpha = prev;
}

/**
 * A rigged pet's parts with its Mythical sprites round them: `back`, then
 * the parts (the caller's), then `front`, then `top` on its ornament's bone
 * (`bones.accTop`, from the rig). The caller draws its parts and calls
 * `after(layer)` after each: what goes just after the body (a ring's near
 * half, a world in front of the shell) is drawn there, so its head still
 * covers it. What is drawn where it stands (its aura on the ground) goes in
 * `stand`'s place, never with its pose (owner, 15 Dec); without `stand`,
 * with its parts.
 */
export function drawWithMythic(
  g: CanvasRenderingContext2D,
  sprites: readonly MythicSprite[],
  t: number,
  bones: MythicBones,
  parts: (after: (layer: string) => void) => void,
  stand?: PetStand,
) {
  if (!sprites.length) return parts(() => {});
  if (stand) drawStanding(g, sprites, "back", t, stand);
  drawMythicSprites(g, sprites, "back", t, !!stand, bones);
  let bodyDone = false;
  parts((layer) => {
    if (layer !== "body" || bodyDone) return;
    bodyDone = true;
    drawAfter(g, sprites, "body", t, bones);
  });
  if (!bodyDone) drawAfter(g, sprites, "body", t, bones);
  drawMythicSprites(g, sprites, "front", t, !!stand, bones);
  if (stand) drawStanding(g, sprites, "front", t, stand);
  const top = bones.accTop;
  withBone(g, top, () =>
    drawMythicSprites(g, sprites, "top", t, !!stand, bones),
  );
}
