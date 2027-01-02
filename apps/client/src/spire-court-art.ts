/**
 * What code still draws of the Spire's courts (the pure part: no scene
 * objects). The platform, its cover, the stairs and the sky round them are
 * pictures of a model (courts/modeled-spire.ts); drawn over them, per floor,
 * are its carved number and the stars that twinkle in its sky
 * (spire-court-rig.ts packs them into an atlas). Height is a parameter of the
 * floor: the higher in its zone, the dimmer and cooler the light.
 *
 * A boss floor keeps its raid's court, under a grade of its own (below).
 */
import { RULES, type Vec } from "@arena/shared";
import {
  SPIRE_RING,
  spireCourtLayout,
} from "../../../packages/shared/src/spire-court";
import {
  spireUnderControls,
  type SpireFloorKind,
} from "../../../packages/shared/src/spire";
import { paintKit } from "./arena-courts";

type Ctx = CanvasRenderingContext2D;
const W = RULES.width,
  H = RULES.height;
const { K, ell, reseed } = paintKit;
const R = () => paintKit.rand();

// ───────────────────────────── A zone's light ─────────────────────────────

/** A zone's own colors in what code draws on its court. */
export interface SpireZoneTheme {
  /** The floor number: its groove, the inlay in it (light, mid), and the lit
   * edge of its stone ("r,g,b"). */
  groove: string;
  inlay: [string, string];
  lip: string;
  /** What shines in the stairs' arch once the floor is cleared (fx color). */
  glow: number;
  /** The platform's tint at the zone's top ([r, g, b]). */
  duskTint: [number, number, number];
}
export const SPIRE_ZONE_THEMES: Record<number, SpireZoneTheme> = {
  // Earth: amber in warm stone.
  1: {
    groove: "#4a3420",
    inlay: ["#fff1b8", "#ffb52e"],
    lip: "255,248,230",
    glow: 0xffc24a,
    duskTint: [206, 194, 230],
  },
  // Water: aquamarine in sea stone.
  2: {
    groove: "#143c4a",
    inlay: ["#e6fffb", "#33d0c0"],
    lip: "238,252,250",
    glow: 0x4ff0dc,
    duskTint: [176, 198, 236],
  },
  // Shadow: candlelight in slate.
  3: {
    groove: "#0b0912",
    inlay: ["#fff6dc", "#ffcf7a"],
    lip: "232,226,255",
    glow: 0xffc864,
    duskTint: [196, 184, 226],
  },
  // Psychic: rose in marble.
  4: {
    groove: "#110d28",
    inlay: ["#fff3fb", "#ff9fd4"],
    lip: "252,248,255",
    glow: 0xffa6da,
    duskTint: [192, 192, 240],
  },
  // Light: a prism's white in champagne stone.
  5: {
    groove: "#120903",
    inlay: ["#ffffff", "#e2f4ff"],
    lip: "255,252,240",
    glow: 0xfff0b4,
    duskTint: [246, 210, 176],
  },
  // Fire: fire opal in basalt.
  6: {
    groove: "#1a0806",
    inlay: ["#ffe8b4", "#ff9a3c"],
    lip: "255,224,190",
    glow: 0xffa040,
    duskTint: [238, 196, 190],
  },
  // Electric: yellow in storm slate.
  7: {
    groove: "#090c13",
    inlay: ["#fffbe0", "#ffd23f"],
    lip: "228,238,255",
    glow: 0xffe066,
    duskTint: [180, 188, 224],
  },
};
/** A zone's look; unknown zones take zone 1's, as its model does. */
export const spireZoneTheme = (zone: number): SpireZoneTheme =>
  SPIRE_ZONE_THEMES[zone] ?? SPIRE_ZONE_THEMES[1];
/**
 * The light on the platform's floor by height (a tint on its picture, so
 * it costs nothing): full light low down, a dusk near the top.
 */
export function spireFloorTint(floor: number, zone = 1) {
  return tintAtHeight(floor, spireZoneTheme(zone).duskTint);
}
/** No tint on a zone's first floor, all of the last light (0–255) on its
 * highest; lights between come evenly on the way up. */
export function tintAtHeight(floor: number, ...lights: (readonly number[])[]) {
  const way = [[255, 255, 255], ...lights];
  const at = spireHeight(floor) * lights.length;
  const i = Math.min(lights.length - 1, Math.floor(at));
  const [r, g, b] = way[i].map((v, c) =>
    Math.round(v + (way[i + 1][c] - v) * (at - i)),
  );
  return (r << 16) | (g << 8) | b;
}
/** 0 on a zone's first floor, 1 at its top (the boss floor). */
export const spireHeight = (floor: number) =>
  Math.min(1, Math.max(0, ((Math.max(1, floor) - 1) % 10) / 9));

function rgba(col: string, a: number) {
  const m = col.startsWith("rgb")
    ? col.match(/\d+/g)!.slice(0, 3).map(Number)
    : [1, 3, 5].map((i) => parseInt(col.slice(i, i + 2), 16));
  return `rgba(${m.join(",")},${a})`;
}

// ───────────────────────────── Pieces ─────────────────────────────

/** A picture placed in the world at (x, y), w × h world px. */
export interface SpirePiece {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  paint: (c: Ctx) => void;
}
/** The floor number, carved in the ring's middle (on the ground plane). */
function numberFrame() {
  const { x, y } = SPIRE_RING;
  return { x: x - 90, y: y - 60, w: 180, h: 120 };
}
/**
 * Where to draw `text` so its ink (not its em box) is centred on (0, 0).
 * A "middle" baseline centres the em box, and Georgia's old-style digits
 * sit low or high in it ("7" drops below the line, "6" climbs): the number
 * sat off the ring's centre, by a different amount on every floor and font.
 * The glyphs' measured bounds put it in the middle whatever the font
 * (without them: a lining digit's cap height, centred).
 */
export function spireNumberOffset(
  m: Pick<TextMetrics, "width"> & Partial<TextMetrics>,
  size: number,
) {
  const left = m.actualBoundingBoxLeft,
    right = m.actualBoundingBoxRight,
    ascent = m.actualBoundingBoxAscent,
    descent = m.actualBoundingBoxDescent;
  const ok = (v: number | undefined): v is number => Number.isFinite(v);
  return {
    x: ok(left) && ok(right) ? (left - right) / 2 : 0,
    y: ok(ascent) && ok(descent) ? (ascent - descent) / 2 : size * 0.35,
  };
}
function paintNumber(c: Ctx, t: SpireZoneTheme, floor: number, k: number) {
  const { x, y } = SPIRE_RING;
  const text = String(floor);
  const size = text.length > 1 ? 104 : 118;
  c.save();
  // The ring's centre (the ground plane squashes it by K).
  c.translate(x, y);
  c.scale(1, K);
  c.font = `700 ${size}px Georgia, "Times New Roman", serif`;
  c.textAlign = "center";
  c.textBaseline = "alphabetic";
  c.lineJoin = "round";
  // Centre the number's ink, then the carving's layers round it.
  const o = spireNumberOffset(c.measureText(text), size);
  c.translate(o.x, o.y);
  // A faint glow round it (under the groove, so the groove stays dark).
  c.save();
  c.shadowColor = rgba(t.inlay[1], 0.75);
  c.shadowBlur = 14 * k;
  c.strokeStyle = rgba(t.inlay[1], 0.5);
  c.lineWidth = 9;
  c.strokeText(text, 0, 0);
  c.restore();
  // The light lip on the groove's lower-right edge.
  c.fillStyle = `rgba(${t.lip},0.9)`;
  c.fillText(text, 3.5, 4);
  // The groove itself: deep and dark, a little wider than the number, so
  // it reads on every floor (whatever the light).
  c.strokeStyle = t.groove;
  c.lineWidth = 9;
  c.strokeText(text, -1, -1);
  c.fillStyle = t.groove;
  c.fillText(text, -2, -2);
  // The inlay at the bottom of the groove.
  const g = c.createLinearGradient(0, -50, 0, 50);
  g.addColorStop(0, t.inlay[0]);
  g.addColorStop(1, t.inlay[1]);
  c.fillStyle = g;
  c.fillText(text, 0, 0);
  c.restore();
}
/** A small four-point star (the sky's twinkling ones). */
function paintStar(c: Ctx) {
  const g = c.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,246,220,0.7)");
  g.addColorStop(1, "rgba(255,246,220,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 16, 16);
  c.fillStyle = "rgba(255,255,255,0.9)";
  c.fillRect(7.4, 1, 1.2, 14);
  c.fillRect(1, 7.4, 14, 1.2);
}

/** What code draws of a floor, for its atlas (world frames; names are stable). */
export function spireFloorPieces(
  zone: number,
  floor: number,
  kind: SpireFloorKind,
  k: number,
  open = false,
): SpirePiece[] {
  const star = { name: "star", x: 0, y: 0, w: 16, h: 16, paint: paintStar };
  // A boss floor keeps its raid's court, and an open floor belongs to its
  // stage: no floor number in its middle.
  if (open || !spireCourtLayout(floor, kind)) return [star];
  const t = spireZoneTheme(zone);
  return [
    {
      name: "number",
      ...numberFrame(),
      paint: (c) => paintNumber(c, t, floor, k),
    },
    star,
  ];
}
/** Shelf-pack pieces into an atlas `k` pixels per world px. */
export function packSpirePieces(pieces: SpirePiece[], k: number) {
  const maxW = 2048;
  let x = 0,
    y = 0,
    row = 0,
    width = 0;
  const spots = pieces
    .map((piece) => ({
      piece,
      pw: Math.ceil(piece.w * k) + 2,
      ph: Math.ceil(piece.h * k) + 2,
    }))
    .sort((a, b) => b.ph - a.ph)
    .map((s) => {
      if (x + s.pw > maxW) {
        x = 0;
        y += row;
        row = 0;
      }
      const spot = { ...s, x, y };
      x += s.pw;
      row = Math.max(row, s.ph);
      width = Math.max(width, x);
      return spot;
    });
  return { spots, width: Math.max(1, width), height: Math.max(1, y + row) };
}
/** Paint every packed piece into the atlas canvas. */
export function paintSpireAtlas(
  ctx: Ctx,
  spots: ReturnType<typeof packSpirePieces>["spots"],
  k: number,
) {
  for (const s of spots) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(s.x, s.y, s.pw, s.ph);
    ctx.clip();
    ctx.setTransform(
      k,
      0,
      0,
      k,
      s.x + 1 - s.piece.x * k,
      s.y + 1 - s.piece.y * k,
    );
    s.piece.paint(ctx);
    ctx.restore();
  }
}
/** Where stars glint at a floor's height, out of the `places` a zone
 * has for them: `first` of them until its sky darkens (a zone that is night
 * from its first floor), all of them at its top. */
export function starGlints(floor: number, places: readonly Vec[], first = 0) {
  const dark = Math.max(0, spireHeight(floor) * 2 - 1);
  return places
    .slice(0, Math.max(first, Math.round(places.length * dark)))
    .map((at, i) => ({ ...at, phase: i * 2.4, size: 0.9 + (i % 3) * 0.35 }));
}

// ───────────────────────── The summit (floor 10) ─────────────────────────

/**
 * The boss floor keeps its raid's court; painted over it once, a darker
 * "Spire" grade: cooler and dimmer, a violet night pressing in from the
 * edges, so the summit feels high above the floors below.
 */
export function paintSpireSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#8f86b8";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.35,
    W / 2,
    H / 2,
    H * 1.0,
  );
  v.addColorStop(0, "rgba(20,10,40,0)");
  v.addColorStop(1, "rgba(20,10,40,0.5)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // A cold rim light from the moon at the upper right.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(W, 0, 40, W, 0, 900);
  m.addColorStop(0, "rgba(170,160,255,0.22)");
  m.addColorStop(1, "rgba(170,160,255,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ──────────────────────── The summit (floor 20) ────────────────────────

/**
 * Floor 20 keeps Tidelotl's lagoon court; painted over it once, a summit
 * grade of its own: a deep night sea (cool and dim, abyssal blue pressing
 * in from the edges) under a moon at the upper right, its light rippling
 * across the water. Warnings are drawn live on top, so they keep their
 * colours.
 */
export function paintLagoonSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#6a86b4";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.32,
    W / 2,
    H / 2,
    H * 1.02,
  );
  v.addColorStop(0, "rgba(2,12,34,0)");
  v.addColorStop(1, "rgba(2,12,34,0.58)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Moonlight from the upper right, and its path rippling across the court.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(W, 0, 40, W, 0, 950);
  m.addColorStop(0, "rgba(160,205,255,0.26)");
  m.addColorStop(1, "rgba(160,205,255,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  reseed(20801);
  c.strokeStyle = "rgba(190,225,255,0.10)";
  c.lineCap = "round";
  for (let k = 0; k < 46; k++) {
    // Along the diagonal from the moon toward the lower left.
    const d = R(),
      x = W - d * W * 0.9 + (R() - 0.5) * 260,
      y = d * H * 0.9 + (R() - 0.5) * 120;
    c.lineWidth = 2 + R() * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + 26 + R() * 40, y + (R() - 0.5) * 3);
    c.stroke();
  }
  c.restore();
}

// ──────────────────────── The summit (floor 30) ────────────────────────

/**
 * Floor 30 keeps Inkpurr's Lantern Yard; painted over it once, a summit
 * grade of its own: a deeper, violet midnight (a soft multiply), ink
 * creeping in from the edges and a cold moon at the upper left. The middle
 * of the yard, where the lanterns' light falls, stays nearly as bright as
 * the raid's own picture, so its dark ink warnings (hands, the pulse band,
 * blobs) still read; the lanterns, their light and the night closing in are
 * drawn live on top, as in the raid. No warm light is baked in (a snuffed
 * lantern must look dark).
 */
export function paintLanternSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#d8d0f4";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.5,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(10,4,26,0)");
  v.addColorStop(1, "rgba(10,4,26,0.62)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Ink creeping in along the edges: soft dark tongues, never past the
  // edge band (the lanterns stand well inside it).
  reseed(30801);
  for (let k = 0; k < 34; k++) {
    const side = k % 4,
      along = R(),
      reach = 40 + R() * 70,
      wide = 40 + R() * 70;
    const x =
        side === 0 ? along * W : side === 1 ? W : side === 2 ? along * W : 0,
      y = side === 0 ? 0 : side === 1 ? along * H : side === 2 ? H : along * H;
    const g = c.createRadialGradient(x, y, 0, x, y, Math.max(reach, wide));
    g.addColorStop(0, "rgba(14,6,34,0.5)");
    g.addColorStop(1, "rgba(14,6,34,0)");
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(
      x,
      y,
      side % 2 ? reach : wide,
      side % 2 ? wide : reach,
      0,
      0,
      Math.PI * 2,
    );
    c.fill();
  }
  // Thin violet ink veins in the edge band.
  c.strokeStyle = "rgba(138,63,192,0.32)";
  c.lineWidth = 2;
  c.lineCap = "round";
  for (let k = 0; k < 16; k++) {
    const side = k % 4,
      along = 0.08 + R() * 0.84;
    let x = side === 1 ? W : side === 3 ? 0 : along * W,
      y = side === 0 ? 0 : side === 2 ? H : along * H;
    const ix = side === 1 ? -1 : side === 3 ? 1 : 0,
      iy = side === 0 ? 1 : side === 2 ? -1 : 0;
    c.beginPath();
    c.moveTo(x, y);
    for (let i = 0; i < 5; i++) {
      x += ix * (10 + R() * 12) + (R() - 0.5) * 16;
      y += iy * (8 + R() * 10) + (R() - 0.5) * 16;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  // A cold moon at the upper left.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(0, 0, 40, 0, 0, 900);
  m.addColorStop(0, "rgba(186,172,255,0.2)");
  m.addColorStop(1, "rgba(186,172,255,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ──────────────────────── The summit (floor 40) ────────────────────────

/**
 * A star's outline (`n` points; the inner corners at `inner` of the
 * radius) round (x, y), squashed by `flat` (K lays it on the ground).
 */
function starPath(
  c: Ctx,
  x: number,
  y: number,
  r: number,
  n = 4,
  inner = 0.38,
  flat = 1,
) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n,
      rr = i % 2 ? r * inner : r;
    const px = x + Math.cos(a) * rr,
      py = y + Math.sin(a) * rr * flat;
    if (i) c.lineTo(px, py);
    else c.moveTo(px, py);
  }
  c.closePath();
}
/**
 * Floor 40 keeps Snoozaku's Cloud Deck; painted over it once, a summit
 * grade of its own: a deep twilight (a soft periwinkle multiply), indigo
 * night pressing in from the edges, dream clouds banked along the deck's
 * rim with a few gold stars in them, and the big moon's light from the
 * upper right. The middle, where the rune pads, the constellation ring
 * and every warning are, keeps nearly the raid's own light; the pads, their
 * glyphs and the Dream Tide's rings are drawn live on top, so they keep
 * their colours (and its pale rings gain against the deeper floor).
 */
export function paintDreamSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#d0ccf4";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.46,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(14,10,52,0)");
  v.addColorStop(1, "rgba(14,10,52,0.6)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Dream clouds banked along the rim (never past the edge band: the pads
  // and their rings stand well inside it): lavender, their tops rose.
  reseed(40801);
  const soft = (x: number, y: number, r: number, col: string, a: number) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(0.6, `rgba(${col},${a * 0.6})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.beginPath();
    c.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
    c.fill();
  };
  for (let k = 0; k < 30; k++) {
    const side = k % 4,
      along = R(),
      r = 50 + R() * 40;
    const x =
        side === 0
          ? along * W
          : side === 1
            ? W + 6
            : side === 2
              ? along * W
              : -6,
      y =
        side === 0
          ? -6
          : side === 1
            ? along * H
            : side === 2
              ? H + 6
              : along * H;
    soft(x, y, r, "150,136,214", 0.5);
    soft(x, y - r * 0.2, r * 0.7, "255,214,238", 0.32);
  }
  // A few gold stars in the clouds.
  for (let k = 0; k < 12; k++) {
    const side = k % 4,
      along = 0.06 + R() * 0.88,
      inset = 10 + R() * 26,
      s = 3 + R() * 3;
    const x = side === 1 ? W - inset : side === 3 ? inset : along * W,
      y = side === 0 ? inset : side === 2 ? H - inset : along * H;
    c.fillStyle = "rgba(255,226,140,0.85)";
    starPath(c, x, y, s, 4, 0.36);
    c.fill();
  }
  // The moon's light from the upper right.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(W, 0, 40, W, 0, 900);
  m.addColorStop(0, "rgba(255,240,226,0.18)");
  m.addColorStop(1, "rgba(255,240,226,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ──────────────────────── The summit (floor 50) ────────────────────────

/**
 * Floor 50 keeps Prismell's Sun Atrium; painted over it once, a summit
 * grade of its own: the sanctum at golden hour. A soft pale-gold multiply
 * (the pale marble turns champagne, so the relay's gold and cyan beams,
 * the skylight's cream ring and the chimes stand brighter than the floor
 * under them; red and green stay level, so the scramble's pink keeps its
 * distance), a warm umber dusk pressing in from the edges, prism light
 * glinting in rainbow flecks along the rim, and the low sun's warmth from
 * the upper left. The middle, where the mirrors, the relay and every
 * warning are, keeps most of the raid's own light; the mirrors, beams and
 * shield are drawn live on top, so they keep their colours.
 */
export function paintRadiantSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#e9e9cc";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.46,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(54,32,26,0)");
  v.addColorStop(1, "rgba(54,32,26,0.55)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Prism light along the rim (never past the edge band: the mirrors and
  // the skylight's ring stand well inside it): small rainbow flecks.
  reseed(50801);
  const prism = ["#ff8fa8", "#ffbe5c", "#fff07a", "#8ef0a8", "#78d6ff"];
  c.lineCap = "round";
  for (let k = 0; k < 28; k++) {
    const side = k % 4,
      along = 0.05 + R() * 0.9,
      inset = 12 + R() * 22,
      len = 14 + R() * 16,
      a = (R() - 0.5) * 0.8 + (side % 2 ? Math.PI / 2 : 0);
    const x = side === 1 ? W - inset : side === 3 ? inset : along * W,
      y = side === 0 ? inset : side === 2 ? H - inset : along * H;
    const nx = -Math.sin(a) * 2,
      ny = Math.cos(a) * 2;
    c.lineWidth = 2.2;
    prism.forEach((col, i) => {
      const o = i - 2;
      c.strokeStyle = rgba(col, 0.42);
      c.beginPath();
      c.moveTo(x + nx * o, y + ny * o);
      c.lineTo(x + nx * o + Math.cos(a) * len, y + ny * o + Math.sin(a) * len);
      c.stroke();
    });
  }
  // The low sun's warmth from the upper left.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(0, 0, 40, 0, 0, 950);
  m.addColorStop(0, "rgba(255,236,186,0.16)");
  m.addColorStop(1, "rgba(255,236,186,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ──────────────────────── The summit (floor 60) ────────────────────────

/** A paper lantern: its paper (deep, lit) and its caps. */
const LANTERN = { paper: ["#c8322a", "#ff8a4c"], gold: "#eaa83c" };
/**
 * A round paper lantern centered at (x, y), hanging from a hook: its warm
 * glow (painted, not a live light), the lit paper with its ribs, gold caps
 * and a red tassel.
 */
function paperLantern(c: Ctx, x: number, y: number, s = 1, glow = 1) {
  const e = LANTERN;
  const w = 8 * s,
    h = 9.5 * s;
  c.save();
  if (glow > 0) {
    const g = c.createRadialGradient(x, y, 1, x, y, 28 * s);
    g.addColorStop(0, rgba(e.paper[1], 0.5 * glow));
    g.addColorStop(1, rgba(e.paper[1], 0));
    c.fillStyle = g;
    c.fillRect(x - 28 * s, y - 28 * s, 56 * s, 56 * s);
  }
  // The hook and cord above it.
  c.strokeStyle = "#1c0f0c";
  c.lineWidth = 1.4 * s;
  c.beginPath();
  c.moveTo(x, y - h - 2 * s);
  c.lineTo(x, y - h - 7 * s);
  c.stroke();
  const p = c.createRadialGradient(x - w * 0.25, y - h * 0.2, 1, x, y, w * 1.2);
  p.addColorStop(0, "#ffe9b8");
  p.addColorStop(0.45, e.paper[1]);
  p.addColorStop(1, e.paper[0]);
  c.fillStyle = p;
  ell(c, x, y, w, h);
  c.fill();
  // Its ribs, and a dark outline (reads at a glance).
  c.strokeStyle = "rgba(90,16,10,0.5)";
  c.lineWidth = 0.9 * s;
  ell(c, x, y, w * 0.5, h);
  c.stroke();
  c.beginPath();
  c.moveTo(x, y - h);
  c.lineTo(x, y + h);
  c.stroke();
  c.strokeStyle = "rgba(60,10,6,0.85)";
  c.lineWidth = 1.2 * s;
  ell(c, x, y, w, h);
  c.stroke();
  // Gold caps and the tassel.
  c.fillStyle = e.gold;
  c.fillRect(x - w * 0.5, y - h - 2 * s, w, 3 * s);
  c.fillRect(x - w * 0.5, y + h - 1 * s, w, 3 * s);
  c.strokeStyle = e.paper[0];
  c.lineWidth = 2 * s;
  c.beginPath();
  c.moveTo(x, y + h + 2 * s);
  c.lineTo(x, y + h + 8 * s);
  c.stroke();
  c.restore();
}
/**
 * Floor 60 keeps Lumiwick's Sky Terrace; painted over it once, a summit
 * grade of its own: the lantern festival at nightfall. A soft rose-crimson
 * multiply (green drops most, so the braziers' teal rings and progress
 * arcs stand further from the warm stone, and the slabs deepen, so the
 * gold time-left arcs, the flame ring's pale edge and the burning
 * ground's outline gain on them), a crimson night pressing in from the
 * edges, red paper lanterns strung along the rim and the volcano's glow
 * from the lower right. The middle, where the braziers, the dive lanes and
 * every warning are, keeps most of the raid's own light; the braziers,
 * flames and rings are drawn live on top, so they keep their colours (and
 * an unlit brazier still looks dark: no light is baked on it).
 */
export function paintEmberSummitGrade(c: Ctx) {
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#e6c6c8";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.46,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(40,6,16,0)");
  v.addColorStop(1, "rgba(40,6,16,0.58)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Paper lanterns strung along the rim (never past the edge band: the
  // braziers and their rings stand well inside it), a cord between them.
  reseed(60801);
  const strings: [number, number][][] = [
    Array.from(
      { length: 8 },
      (_, i) => [140 + i * 189, 26] as [number, number],
    ),
    Array.from(
      { length: 8 },
      (_, i) => [140 + i * 189, H - 22] as [number, number],
    ),
    Array.from(
      { length: 4 },
      (_, i) => [22, 170 + i * 186] as [number, number],
    ),
    Array.from(
      { length: 4 },
      (_, i) => [W - 22, 170 + i * 186] as [number, number],
    ),
  ];
  for (const row of strings) {
    c.strokeStyle = "rgba(28,12,10,0.7)";
    c.lineWidth = 1.6;
    c.beginPath();
    row.forEach(([x, y], i) => {
      if (!i) return c.moveTo(x, y - 18);
      const [px, py] = row[i - 1];
      c.quadraticCurveTo((px + x) / 2, (py + y) / 2 - 6, x, y - 18);
    });
    c.stroke();
    for (const [x, y] of row) paperLantern(c, x, y, 1.1 + R() * 0.2, 0.9);
  }
  // The volcano's glow from the lower right, and the last of the dusk at
  // the upper left.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(W, H, 40, W, H, 950);
  m.addColorStop(0, "rgba(255,120,60,0.16)");
  m.addColorStop(1, "rgba(255,120,60,0)");
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  const d = c.createRadialGradient(0, 0, 40, 0, 0, 800);
  d.addColorStop(0, "rgba(255,170,120,0.1)");
  d.addColorStop(1, "rgba(255,170,120,0)");
  c.fillStyle = d;
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ──────────────────────── The summit (floor 70) ────────────────────────

/**
 * Floor 70 keeps the Storm Twins' Conductor Ring; painted over it once, a
 * summit grade of its own: the storm's eye at the top of the Spire. A cool
 * steel-blue multiply (the slate and its copper deepen, so the twins'
 * cues, all light colours: the yellow + and blue − marks and pad, the
 * gold and cyan beam, the pink Link Beam and rush lanes, the blue static
 * fields and thunderclap rings, gain on them), a storm night pressing in
 * from the edges, thunderclouds massed in the corners (outside the ring's
 * rush box) and baked lightning crackling along the rim (never under a
 * phone's touch controls, never inside the edge band), and a cold flash
 * from the upper left. The middle, where the posts, the beam and every
 * warning are, keeps most of the raid's own light; the posts, fields, pad
 * and beam are drawn live on top, so they keep their colours.
 */
export function paintStormSummitGrade(c: Ctx) {
  /** The light its lightning throws ("r,g,b"). */
  const flash = "196,200,255";
  c.save();
  c.globalCompositeOperation = "multiply";
  c.fillStyle = "#c2c8de";
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const v = c.createRadialGradient(
    W / 2,
    H / 2,
    H * 0.46,
    W / 2,
    H / 2,
    H * 1.05,
  );
  v.addColorStop(0, "rgba(6,8,24,0)");
  v.addColorStop(1, "rgba(6,8,24,0.6)");
  c.fillStyle = v;
  c.fillRect(0, 0, W, H);
  // Thunderclouds massed in the corners (beyond the rush box's corners).
  reseed(70801);
  for (const [cx, cy] of [
    [0, 0],
    [W, 0],
    [0, H],
    [W, H],
  ])
    for (let k = 0; k < 6; k++) {
      const x = cx + (cx ? -1 : 1) * R() * 90,
        y = cy + (cy ? -1 : 1) * R() * 60,
        r = 80 + R() * 50;
      const p = c.createRadialGradient(x, y, r * 0.1, x, y, r);
      p.addColorStop(0, "rgba(14,16,32,0.5)");
      p.addColorStop(1, "rgba(14,16,32,0)");
      c.fillStyle = p;
      c.beginPath();
      c.ellipse(x, y, r, r * 0.6, 0, 0, Math.PI * 2);
      c.fill();
    }
  // Lightning crackling along the rim: short forked arcs inside the edge
  // band (none where a phone's touch controls sit).
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let k = 0; k < 32; k++) {
    const side = k % 4,
      along = 0.04 + R() * 0.92,
      inset = 8 + R() * 14;
    const x = side === 1 ? W - inset : side === 3 ? inset : along * W,
      y = side === 0 ? inset : side === 2 ? H - inset : along * H;
    const horizontal = side % 2 === 0,
      len = 30 + R() * 30;
    const pts: [number, number][] = [[x, y]];
    for (let i = 1; i <= 5; i++) {
      const f = (i / 5) * len,
        j = (R() - 0.5) * 9;
      pts.push(horizontal ? [x + f, y + j] : [x + j, y + f]);
    }
    if (pts.some(([px, py]) => spireUnderControls(px, py, 30))) continue;
    for (const [w, col] of [
      [6, `rgba(${flash},0.18)`],
      [1.6, "rgba(244,240,255,0.7)"],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
      c.stroke();
    }
  }
  // A cold lightning flash from the upper left.
  c.globalCompositeOperation = "screen";
  const m = c.createRadialGradient(0, 0, 40, 0, 0, 900);
  m.addColorStop(0, `rgba(${flash},0.16)`);
  m.addColorStop(1, `rgba(${flash},0)`);
  c.fillStyle = m;
  c.fillRect(0, 0, W, H);
  c.restore();
}
