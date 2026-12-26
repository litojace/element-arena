/**
 * The Vale's far land (docs/story-scenery.md): a blue-violet range far
 * off, the red-rock mesas either side with their strata, buttresses,
 * cracks, scree and amber seams, and the Coliseum small on the horizon
 * with its gate shut (03-chapter-1.md, panel 1). Everything here is far:
 * the air pales it toward the haze, more at its foot.
 */
import { ridge, ridgeAt } from "../../../../lobby-dens/scenery";
import { FRAME, HORIZON } from "../vale-frame";
import {
  bloom,
  clamp01,
  css,
  fbm,
  grain,
  hash01,
  hazed,
  ink,
  mix,
  pen,
  rng,
  tone,
  trace,
  valueNoise,
  veil,
  type Ctx,
  type RGB,
} from "./brush";
import { crystalCluster } from "./crystals";
import { VALE } from "./palette";
import { pineTree } from "./vale-props";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The far range: two ridges of hazy hills, their west slopes lit. */
export function farRange(c: Ctx) {
  const ranges = [
    {
      base: HY - 150,
      amp: 150,
      freq: 520,
      seed: 5,
      col: VALE.hazeBlue,
      k: 0.55,
    },
    {
      base: HY - 95,
      amp: 110,
      freq: 380,
      seed: 9,
      col: mix(VALE.hazeBlue, VALE.rockShade, 0.3),
      k: 0.38,
    },
  ];
  for (const r of ranges) {
    const body = hazed(r.col, r.k, VALE.haze);
    ridge(c, 0, W, HY + 10, r.base, r.amp, r.freq, r.seed, css(body));
    // Its slopes, lit where they face the low western sun (rising to the
    // east), in shade where they fall away, with gullies in the noise.
    c.beginPath();
    c.moveTo(0, HY + 10);
    for (let x = 0; x <= W + 2; x += 2)
      c.lineTo(x, ridgeAt(x, r.base, r.amp, r.freq, r.seed));
    c.lineTo(W, HY + 10);
    c.closePath();
    grain(
      c,
      { x: 0, y: r.base - r.amp, w: W, h: HY - r.base + r.amp + 10 },
      3,
      (x, y) => {
        const top = ridgeAt(x, r.base, r.amp, r.freq, r.seed);
        const slope =
          ridgeAt(x - 6, r.base, r.amp, r.freq, r.seed) -
          ridgeAt(x + 6, r.base, r.amp, r.freq, r.seed);
        const gully = fbm(x / 60, y / 140, r.seed + 3, 3) - 0.5;
        const lit = clamp01(0.5 + slope * 0.05 + gully * 0.6);
        const depth = clamp01((y - top) / 120);
        const col =
          lit > 0.5
            ? tone(body, (lit - 0.5) * 0.35)
            : tone(body, -(0.5 - lit) * 0.3);
        // The foot of the range sinks into the morning haze.
        return [...hazed(col, depth * 0.5, VALE.haze), 255] as [
          number,
          number,
          number,
          number,
        ];
      },
    );
  }
}

/** One mesa's outline: a broken flat top, a sheer west face, steps east. */
function mesaOutline(x0: number, x1: number, top: number, seed: number) {
  const r = rng(seed);
  const d = x1 - x0;
  const pts: [number, number][] = [[x0, HY + 6]];
  // The west face climbs in two steps.
  pts.push([x0 + d * 0.03, top + 120 + r() * 20]);
  pts.push([x0 + d * 0.07, top + 96]);
  pts.push([x0 + d * 0.1, top + 30 + r() * 10]);
  // The cap, worn and uneven.
  for (let k = 0.12; k <= 0.78; k += 0.03)
    pts.push([x0 + d * k, capAt(top, k, seed)]);
  // The east side breaks down in ledges.
  pts.push([x0 + d * 0.82, top + 40]);
  pts.push([x0 + d * 0.86, top + 46]);
  pts.push([x0 + d * 0.9, top + 110]);
  pts.push([x0 + d * 0.95, top + 120]);
  pts.push([x1, HY + 6]);
  return pts;
}

/** A ridge of noise: near 1 along a thin, wandering line (a crack, a gully). */
const ridged = (x: number, y: number, seed: number) =>
  1 - Math.abs(2 * fbm(x, y, seed, 3) - 1);

/**
 * Rock, per texel, in the three beds a mesa shows: a pale, hard cap with a
 * shadow under its lip; a sheer cliff of massive sandstone split by
 * wandering vertical joints, faces turned a little to or from the sun,
 * dark streaks of desert varnish down from the cap; below, thin-bedded
 * strata eroded into a slope, cut by gullies, gathering scree toward the
 * plain. Everything paled by distance (`far`), more toward the plain.
 */
function rockAt(
  x: number,
  y: number,
  top: number,
  seed: number,
  far: number,
): RGB {
  const f = clamp01((y - top) / (HY - top));
  const yy = y + (fbm(x / 420, y / 300, seed, 3) - 0.5) * 14;
  // Strata colour: soft bands that wander.
  const bandN = fbm(x / 900, yy / 16, seed + 1, 2);
  let col = mix(VALE.rockMid, VALE.rockLit, clamp01(bandN * 1.4 - 0.2));
  if (hash01(Math.floor(yy / 23), seed) > 0.72)
    col = mix(col, VALE.rockBand, 0.5);
  if (f < 0.12) {
    // The cap.
    col = tone(mix(col, VALE.rockBand, 0.55), 0.14);
    if (f > 0.1) col = tone(col, -0.42);
  } else if (f < 0.55) {
    // The cliff: broad faces turned to or from the sun.
    col = tone(col, (fbm(x / 80, y / 600, seed + 4, 2) - 0.5) * 0.5);
    // Vertical joints: one every 50 to 110 px, wobbling a little, broken
    // where the rock holds (they start and stop down the face).
    const jx = x + (fbm(y / 90, x / 400, seed + 5, 2) - 0.5) * 10;
    const column = Math.floor(jx / 80);
    const at = (column + 0.2 + hash01(column, seed + 6) * 0.6) * 80;
    const off = jx - at;
    const runs = fbm(column * 3.1, y / 110, seed + 7, 2) > 0.42;
    if (runs && Math.abs(off) < 1.3) col = tone(VALE.rockDeep, -0.05);
    else if (runs && off > 0 && off < 7) col = tone(col, -0.14 * (1 - off / 7));
    // Faint cross-bedding.
    if (Math.abs(((yy + x * 0.08) % 9) - 4.5) < 0.5) col = tone(col, -0.07);
    // Desert varnish: dark drips down from under the cap, each its own
    // length, fading as it runs.
    const drip = valueNoise(x / 5, seed + 7, seed);
    const run = 30 + 240 * valueNoise(x / 23, seed + 8, seed);
    const from = y - top - (HY - top) * 0.12;
    if (drip > 0.62 && from > 0 && from < run)
      col = mix(col, VALE.rockDeep, (drip - 0.62) * 1.5 * (1 - from / run));
  } else {
    // The slope: thin beds, gullies, scree.
    const bed = Math.abs((((yy % 11) + 11) % 11) - 5.5) / 5.5;
    col = tone(col, (bed - 0.5) * 0.22);
    const gully = ridged(
      x / 45 + fbm(y / 80, 1, seed + 8, 2),
      y / 260,
      seed + 9,
    );
    col = tone(
      col,
      gully > 0.8
        ? -(gully - 0.8) * 1.6
        : (fbm(x / 30, y / 60, seed + 10, 2) - 0.5) * 0.25,
    );
    const scree = clamp01((f - 0.65) / 0.35);
    col = mix(
      col,
      tone(VALE.talus, (fbm(x / 3, y / 3, seed + 11, 2) - 0.5) * 0.6),
      scree * 0.8,
    );
  }
  col = tone(col, (fbm(x / 4, y / 4, seed + 12, 2) - 0.5) * 0.16);
  return hazed(col, far + f * f * 0.32, VALE.haze);
}

/** A mesa from x0 to x1 with its top at `top`. */
export function mesa(
  c: Ctx,
  x0: number,
  x1: number,
  top: number,
  seed: number,
  far = 0.18,
) {
  const pts = mesaOutline(x0, x1, top, seed);
  trace(c, pts);
  c.fillStyle = css(VALE.rockMid);
  c.fill();
  trace(c, pts);
  grain(c, { x: x0, y: top - 30, w: x1 - x0, h: HY - top + 40 }, 2, (x, y) => [
    ...rockAt(x, y, top, seed, far),
    255,
  ]);
  // The morning haze lying along its foot.
  c.save();
  trace(c, pts);
  c.clip();
  veil(
    c,
    x0,
    x1 - x0,
    HY - 90,
    HY + 6,
    mix(VALE.talus, VALE.haze, 0.5),
    0,
    0.5,
  );
  c.restore();
  // The pen along its skyline only (its foot sinks into the haze).
  c.beginPath();
  pts
    .slice(1, -1)
    .forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
  ink(c, 2.2, 0.55);
  amberSeams(c, x0, x1, top, seed, far);
  // Pines on the cap, small with distance.
  const tr = rng(seed + 3);
  for (let i = 0; i < 6; i++) {
    const k = 0.16 + tr() * 0.58;
    const x = x0 + (x1 - x0) * k;
    const y = capAt(top, k, seed) + 3;
    pineTree(c, x, y, 34 + tr() * 22, seed + i, far + 0.25);
  }
}

/** Where a mesa's cap runs at `k` of its width (as mesaOutline draws it). */
const capAt = (top: number, k: number, seed: number) =>
  top + (fbm(k * 9, 0.5, seed, 3) - 0.5) * 26;

/**
 * Amber in the mesa:
 * a thin mineral vein along one stratum of the face, dull and following its
 * bed (a vein, not a light); crystal clusters growing out of the cap,
 * never stuck on the sheer face (owner, an earlier round of this comic).
 * They are stone in daylight: a glow round them read as a campfire. (The
 * foot lies behind the hills.)
 */
function amberSeams(
  c: Ctx,
  x0: number,
  x1: number,
  top: number,
  seed: number,
  far: number,
) {
  const r = rng(seed + 7);
  const d = x1 - x0;
  // The vein: a hairline that wanders with its bed, in and out of sight.
  const y0 = top + 90 + r() * 40;
  c.beginPath();
  let drawing = false;
  for (let x = x0 + d * 0.14; x < x0 + d * 0.84; x += 4) {
    const y = y0 + (fbm(x / 420, y0 / 300, seed, 3) - 0.5) * 14;
    const shows = fbm(x / 160, 3, seed + 21, 2) > 0.48;
    if (shows && !drawing) c.moveTo(x, y);
    else if (shows) c.lineTo(x, y);
    drawing = shows;
  }
  c.lineWidth = pen(1.4);
  c.strokeStyle = css(mix(VALE.amber, VALE.rockDeep, 0.45), 0.75);
  c.lineCap = "round";
  c.stroke();
  // Each grows up from behind the cap's rim, which hides its foot.
  const cluster = (k: number, i: number) => {
    c.save();
    c.beginPath();
    for (let q = k - 0.06; q <= k + 0.06; q += 0.01)
      c.lineTo(x0 + d * q, capAt(top, q, seed));
    c.lineTo(x0 + d * (k + 0.06), top - 120);
    c.lineTo(x0 + d * (k - 0.06), top - 120);
    c.closePath();
    c.clip();
    crystalCluster(
      c,
      x0 + d * k,
      capAt(top, k, seed) + 8,
      36 + r() * 14,
      seed * 13 + i,
      far * 0.5,
      VALE.haze,
    );
    c.restore();
  };
  for (const [k, i] of [
    [0.3 + r() * 0.06, 0],
    [0.62 + r() * 0.06, 1],
  ] as const)
    cluster(k, i);
}

/** How a place sees the Coliseum: from the Vale's road, small and hazy. */
export interface ColiseumView {
  /** Its size: 1 is how the opening's road sees it. */
  k: number;
  /** The air before it, 0 to 1. */
  far: number;
  gate: "shut" | "open";
  /** The dust round its foot while the Vale shivers, 0 to 1. */
  dust: number;
}
const FROM_THE_ROAD: ColiseumView = {
  k: 1,
  far: 0.22,
  gate: "shut",
  dust: 0.55,
};

/** The Coliseum standing on the horizon at `cx`, seen from the front. */
export function coliseum(c: Ctx, cx: number, view = FROM_THE_ROAD) {
  const { k, far } = view;
  const cw = 470 * k,
    ch = 104 * k,
    top = HY - ch,
    rise = ch * 0.2;
  const drum = () => {
    c.beginPath();
    c.moveTo(cx - cw / 2, HY + 4);
    c.lineTo(cx - cw / 2, top + rise);
    c.quadraticCurveTo(cx, top - rise, cx + cw / 2, top + rise);
    c.lineTo(cx + cw / 2, HY + 4);
    c.closePath();
  };
  const rimAt = (x: number) =>
    top + rise - rise * 2 * (1 - ((x - cx) / (cw / 2)) ** 2) * 0.5;
  // Its walls: sandstone blocks, lit from the west, its curve turning
  // into shade on the east.
  drum();
  c.fillStyle = css(VALE.stone);
  c.fill();
  drum();
  grain(
    c,
    { x: cx - cw / 2, y: top - rise, w: cw, h: ch + rise * 2 + 6 },
    1.5,
    (x, y) => {
      const u = (x - (cx - cw / 2)) / cw;
      const course = Math.floor((y - top) / (9 * k));
      const block = Math.floor((x + (course % 2) * 9 * k) / (18 * k));
      const joint =
        (y - top) % (9 * k) < 1.1 * k ||
        (x + (course % 2) * 9 * k) % (18 * k) < 1.1 * k;
      let col = tone(
        VALE.stone,
        0.22 - u * 0.75 + (hash01(block, course) - 0.5) * 0.12,
      );
      if (joint) col = tone(col, -0.18);
      return [...hazed(col, far, VALE.haze), 255] as [
        number,
        number,
        number,
        number,
      ];
    },
  );
  // The upper gallery's shadow under the rim.
  c.save();
  drum();
  c.clip();
  c.fillStyle = css(hazed(VALE.stoneShade, far, VALE.haze), 0.7);
  c.beginPath();
  c.moveTo(cx - cw / 2, top + rise + 12 * k);
  c.quadraticCurveTo(cx, top - rise + 12 * k, cx + cw / 2, top + rise + 12 * k);
  c.lineTo(cx + cw / 2, top - rise);
  c.lineTo(cx - cw / 2, top - rise);
  c.closePath();
  c.fill();
  // Two rows of arches, deep inside, the lit jamb on each one's east side.
  const arches = 11;
  for (const [row, depth] of [
    [0.36, 0.5],
    [0.66, 0.62],
  ] as const)
    for (let i = 0; i < arches; i++) {
      const ax = cx - cw / 2 + (cw / arches) * (i + 0.5);
      if (row > 0.5 && Math.abs(i - (arches - 1) / 2) < 1.2) continue;
      const ay = rimAt(ax) + ch * row - rise * 0.4;
      const aw = (cw / arches) * 0.5,
        ah = ch * 0.21;
      const u = (ax - (cx - cw / 2)) / cw;
      c.fillStyle = css(
        hazed(
          mix(VALE.stoneDeep, [40, 26, 18], depth - u * 0.2),
          far,
          VALE.haze,
        ),
      );
      const opening = (x: number) => {
        c.moveTo(x - aw / 2, ay + ah);
        c.lineTo(x - aw / 2, ay + aw / 2);
        c.arc(x, ay + aw / 2, aw / 2, Math.PI, 0);
        c.lineTo(x + aw / 2, ay + ah);
        c.closePath();
      };
      c.beginPath();
      opening(ax);
      c.fill();
      // Light through the arch onto its far jamb: the opening less itself
      // a little to the west, so it follows the arch's own curve.
      c.save();
      c.clip();
      c.beginPath();
      c.rect(ax - aw, ay - aw, aw * 2, ah + aw * 2);
      opening(ax - aw * 0.24);
      c.fillStyle = css(hazed(VALE.stone, far, VALE.haze), 0.5);
      c.fill("evenodd");
      c.restore();
    }
  c.restore();
  drum();
  ink(c, 2, 0.6);
  greatGate(c, cx, (cw / arches) * 1.8, ch * 0.5, view);
  // Pennants on the rim, the Coliseum's blue and gold.
  [cx - cw * 0.34, cx - cw * 0.12, cx + cw * 0.12, cx + cw * 0.34].forEach(
    (px, i) => {
      const py = rimAt(px) - 4 * k;
      c.beginPath();
      c.moveTo(px, py);
      c.lineTo(px, py - 44 * k);
      ink(c, 1.6, 0.7);
      c.beginPath();
      c.moveTo(px, py - 44 * k);
      c.quadraticCurveTo(px + 16 * k, py - 42 * k, px + 30 * k, py - 34 * k);
      c.quadraticCurveTo(px + 16 * k, py - 32 * k, px, py - 26 * k);
      c.closePath();
      c.fillStyle = css(
        hazed(i % 2 ? [255, 214, 91] : [78, 95, 136], far * 0.6, VALE.haze),
      );
      c.fill();
    },
  );
  // Dust hanging round its foot (the Vale shivers: 03-chapter-1.md).
  bloom(
    c,
    cx,
    HY - 10,
    cw * 0.75,
    40 * k,
    mix(VALE.haze, VALE.talus, 0.3),
    view.dust,
  );
}

/**
 * Its great gate under a deep arch, `gw` wide and `gh` high: two studded
 * leaves, shut; or open, folded back on their jambs, the sunlit sand
 * inside.
 */
function greatGate(
  c: Ctx,
  cx: number,
  gw: number,
  gh: number,
  { far, gate }: ColiseumView,
) {
  const air = (col: RGB) => css(hazed(col, far, VALE.haze));
  const arch = () => {
    c.beginPath();
    c.moveTo(cx - gw / 2, HY + 4);
    c.lineTo(cx - gw / 2, HY - gh + gw / 2);
    c.arc(cx, HY - gh + gw / 2, gw / 2, Math.PI, 0);
    c.lineTo(cx + gw / 2, HY + 4);
    c.closePath();
  };
  arch();
  if (gate === "shut") {
    const leaves = c.createLinearGradient(cx - gw / 2, 0, cx + gw / 2, 0);
    leaves.addColorStop(0, air(VALE.woodLit));
    leaves.addColorStop(1, air(VALE.woodShade));
    c.fillStyle = leaves;
    c.fill();
    ink(c, 2, 0.7);
    c.beginPath();
    c.moveTo(cx, HY - gh);
    c.lineTo(cx, HY + 4);
    ink(c, 1.6, 0.7);
    return;
  }
  // The passage's dark vault, and through it the seats and the bright sand.
  const inside = c.createLinearGradient(0, HY - gh, 0, HY + 4);
  inside.addColorStop(0, air([72, 48, 38]));
  inside.addColorStop(0.5, air(VALE.stoneShade));
  inside.addColorStop(0.62, air(VALE.roadLit));
  inside.addColorStop(1, air(VALE.road));
  c.fillStyle = inside;
  c.fill();
  c.save();
  arch();
  c.clip();
  for (const d of [-1, 1]) {
    trace(c, [
      [cx + (d * gw) / 2, HY - gh],
      [cx + d * gw * 0.29, HY - gh * 0.86],
      [cx + d * gw * 0.29, HY - gh * 0.05],
      [cx + (d * gw) / 2, HY + 4],
    ]);
    c.fillStyle = air(d < 0 ? VALE.woodShade : VALE.wood);
    c.fill();
    ink(c, 1.6, 0.7);
  }
  c.restore();
  arch();
  ink(c, 2, 0.7);
}

/** The far layer's plain under the horizon (the middle layer covers most). */
export function farPlain(c: Ctx) {
  const g = c.createLinearGradient(0, HY, 0, H);
  g.addColorStop(0, css(hazed(VALE.hillFar, 0.3, VALE.haze)));
  g.addColorStop(1, css(VALE.hillMid));
  c.fillStyle = g;
  c.fillRect(0, HY, W, H - HY);
}
