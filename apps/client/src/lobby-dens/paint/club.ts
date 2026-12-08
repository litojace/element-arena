/**
 * Clubhouse, painted (paint-kit.ts; owner, 8 Dec: paint the Lobby like the
 * new PvP courts): the wall's paper and its wainscot's grain, oak planks,
 * the afternoon sun through the window and the lamp's pool, and every
 * prop's soft shadow, cast down and to the right like the courts' (light
 * from the window, upper left). The ink-drawn props, the rug and the moving
 * pieces stay in the SVG (dens/club.ts), over these.
 *
 * Quiet behind the stage: the paper and the planks vary by a few percent
 * where the party stands, and the light is warm, never a spot on a fighter.
 */
import {
  CLOUD_RECT,
  FLOOR_RECT,
  VIEW_RECT,
  WALL_RECT,
  X0,
  X1,
  Y0,
  Y1,
} from "../kit";
import {
  band,
  blob,
  fbm,
  hash01,
  hex,
  mix,
  quad,
  rng,
  shade,
  softLight,
  softShade,
  texture,
  textureStrips,
  valueNoise,
  type Ctx,
  type DenPaint,
} from "../paint-kit";

const OAK = hex("#9a6440"),
  OAK_D = hex("#6e4229"),
  OAK_L = hex("#b8794a"),
  WARM = hex("#fff0c8");
const WIDTH = X1 - X0;

/** The window (dens/club.ts): its glass, and where its light falls. */
const GLASS = { x0: 238, x1: 510, top: 144, sill: 322 };
/** Light through the window: glass (u across, v up from the sill) to floor. */
function sunOnFloor(u: number, v: number): [number, number] {
  const near = [300 + u * 304, 466] as const,
    far = [380 + u * 390, 646] as const;
  return [near[0] + (far[0] - near[0]) * v, near[1] + (far[1] - near[1]) * v];
}

/** The wainscot's oak: wavy grain along the boards (a strip, full density). */
async function oak(c: Ctx) {
  await textureStrips(c, X0, 338, WIDTH, 122, 2, (x, y) => {
    const wave = fbm(x / 240, y / 16, 21, 2) * 30;
    const ring = Math.sin(
      (y + wave) * 1.15 + valueNoise(x / 60, y / 4, 22) * 2,
    );
    const streak = valueNoise(x / 420, y / 3, 23) - 0.5;
    const dark = Math.max(0, ring - 0.72) * 3.2 + Math.max(0, -streak) * 0.6;
    const lite = Math.max(0, streak) * 0.5;
    return dark > lite
      ? [50, 26, 12, Math.min(90, dark * 70)]
      : [255, 236, 200, lite * 60];
  });
}

/** The wall's light and shade, over the paper and the oak (half density). */
async function wall(c: Ctx) {
  // Paper: a slow mottle, a few percent either way.
  await textureStrips(c, X0, Y0, WIDTH, 338 - Y0, 4, (x, y) => {
    const v = fbm(x / 110, y / 110, 11, 2) - 0.5;
    return v > 0 ? [255, 250, 236, v * 40] : [70, 44, 20, -v * 40];
  });

  // The chair rail's cap stands out: a shade under it, a lit lip over it.
  band(c, X0, 354, WIDTH, 26, 0, 354, 0, 380, [
    [0, "rgba(40,22,10,.32)"],
    [1, "rgba(40,22,10,0)"],
  ]);
  band(c, X0, 318, WIDTH, 20, 0, 338, 0, 318, [
    [0, "rgba(40,22,10,.16)"],
    [1, "rgba(40,22,10,0)"],
  ]);
  band(c, X0, 416, WIDTH, 18, 0, 434, 0, 416, [
    [0, "rgba(40,22,10,.18)"],
    [1, "rgba(40,22,10,0)"],
  ]);

  // The room falls into shade away from the window, on both sides.
  band(c, X0, Y0, WIDTH, 460 - Y0, 560, 0, X1, 0, [
    [0, "rgba(60,34,16,0)"],
    [1, "rgba(60,34,16,.09)"],
  ]);
  band(c, X0, Y0, 500, 460 - Y0, X0, 0, X0 + 500, 0, [
    [0, "rgba(60,34,16,.12)"],
    [1, "rgba(60,34,16,0)"],
  ]);

  // Every prop's shadow on the wall, down and to the right of it.
  softShade(
    c,
    (s) => {
      const r = (x: number, y: number, w: number, h: number) =>
        s.fillRect(x + 14, y + 16, w, h);
      r(190, 112, 372, 250); // the window, its curtains and rod
      r(208, 322, 332, 18); // the sill
      r(1040, 166, 250, 166); // the cork board
      s.beginPath();
      s.arc(812, 240, 46, 0, Math.PI * 2); // the clock
      s.fill();
      r(1514, 178, 236, 18); // the shelf and its brackets
      r(1530, 196, 26, 30);
      r(1712, 196, 26, 30);
      r(1544, 110, 200, 70); // the cup, books and the pot on it
      r(1548, 221, 118, 280); // the arcade
      r(-14, 174, 108, 64); // the lamp's shade
      r(36, 238, 8, 250); // its pole
      r(-300, 160, 150, 118); // the framed pennant
      r(1764, 330, 30, 150); // the skateboard
      r(1830, 360, 120, 140); // the plant
      r(-215, 380, 170, 118); // the beanbag
    },
    0.3,
    22,
  );

  // Light: the window spills on the paper round it, the lamp glows.
  softLight(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(374, 230, 330, 210, 0, 0, Math.PI * 2);
      s.fill();
    },
    0.28,
    120,
  );
  blob(c, 40, 196, 250, 200, WARM, 0.32);
  softLight(
    c,
    (s) =>
      quad(s, [
        [-10, 238],
        [90, 238],
        [190, 460],
        [-110, 460],
      ]),
    0.16,
    40,
  );
}

/** How much of a texel `cell` wide a line `half` either side of 0 covers. */
const cover = (d: number, half: number, cell: number) =>
  Math.max(0, Math.min(1, (half + cell / 2 - d) / cell));
/**
 * Oak planks running from the wall straight at you (as dens/kit woodFloor),
 * for texels `cell` wide: seams and joints are shaded by how much of the
 * texel they cover, so far off, where they are thinner than a texel, they
 * stay smooth lines rather than steps (owner, 8 Dec: "răng cưa").
 */
const planks =
  (cell: number) =>
  (x: number, y: number): [number, number, number] => {
    const t = (y - 460) / 260,
      w = 66 + 170 * t;
    const u = (x - 800) / w,
      id = Math.floor(u),
      fr = u - id;
    // Depth along the planks: equal steps further away look shorter.
    const along = 900 / (y - 359);
    const off = hash01(id, 7);
    const row = Math.floor(along + off),
      rowFr = along + off - row;
    const tone = hash01(id, row) - 0.5;
    // Grain: long wavy lines along each plank, and a soft figure.
    const g = fbm(fr * 3 + id * 3.7, along * 1.2 + row * 2, 31, 2);
    const line = Math.sin((fr * (6 + w / 30) + g * 1.3) * Math.PI * 2);
    const figure = valueNoise(fr * 2 + id * 5, along * 0.6, 32) - 0.5;
    let col =
      tone > 0 ? mix(OAK, OAK_L, tone * 0.7) : mix(OAK, OAK_D, -tone * 0.6);
    col = shade(col, figure * 0.16 - Math.max(0, line - 0.55) * 0.2);
    // A knot now and then.
    if (hash01(id * 13, row * 5) > 0.93) {
      const kx = 0.3 + hash01(id, row * 3) * 0.4,
        ky = 0.3 + hash01(row, id) * 0.4;
      const d = Math.hypot((fr - kx) * w * 0.12, (rowFr - ky) * 3.2);
      if (d < 1) col = shade(col, -0.3 * (1 - d));
    }
    // Seams between planks and the joints where boards meet, shaded.
    const px = Math.min(fr, 1 - fr) * w;
    const py = (Math.min(rowFr, 1 - rowFr) * ((y - 359) * (y - 359))) / 900;
    const seam = cover(px, 1.1, cell),
      joint = cover(py, 0.7, cell);
    if (seam > 0) col = shade(col, -0.42 * seam);
    else if (fr < 0.5 && px < 6) col = shade(col, 0.06);
    if (joint > 0) col = shade(col, -0.32 * joint);
    return col;
  };

async function floor(c: Ctx) {
  // Finer texels at the back, where the planks are narrow and far.
  await textureStrips(c, X0, 460, WIDTH, 180, 1, planks(1));
  await textureStrips(c, X0, 640, WIDTH, Y1 - 640, 2.5, planks(2.5));
  // The floor's shine falls off away from the window, and darker toward you.
  band(c, X0, 460, WIDTH, Y1 - 460, 500, 0, X1, 0, [
    [0, "rgba(40,20,8,0)"],
    [1, "rgba(40,20,8,.12)"],
  ]);
  band(c, X0, 460, 520, Y1 - 460, X0, 0, X0 + 520, 0, [
    [0, "rgba(40,20,8,.14)"],
    [1, "rgba(40,20,8,0)"],
  ]);
  // A faint sheen of the window along the planks.
  softLight(
    c,
    (s) => {
      s.beginPath();
      s.ellipse(560, 540, 520, 70, 0, 0, Math.PI * 2);
      s.fill();
    },
    0.12,
    60,
  );
}

/**
 * Over the rug and under the props: the sun through the window's four panes,
 * the lamp's pool, the rug's weave and every standing prop's cast shadow.
 */
function light(c: Ctx) {
  // The rug's weave and its edge in shade (dens/club.ts: 800, 610, 684 × 108).
  c.save();
  c.beginPath();
  c.ellipse(800, 610, 684, 108, 0, 0, Math.PI * 2);
  c.clip();
  // A slow mottle only: the stage stands here, so it stays quiet.
  texture(c, 116, 502, 1368, 216, 6, (x, y) => {
    const v = fbm(x / 90, y / 34, 42, 2) - 0.5;
    return v > 0 ? [255, 244, 222, v * 40] : [60, 30, 14, -v * 44];
  });
  const rim = c.createRadialGradient(
    800,
    610 / 0.158,
    0,
    800,
    610 / 0.158,
    684,
  );
  c.save();
  c.scale(1, 0.158);
  rim.addColorStop(0.72, "rgba(50,24,10,0)");
  rim.addColorStop(1, "rgba(50,24,10,.22)");
  c.fillStyle = rim;
  c.fillRect(100, 610 / 0.158 - 700, 1400, 1400);
  c.restore();
  c.restore();

  // The afternoon sun through the window's panes (its bars cast lines).
  softLight(
    c,
    (s) => {
      const bar = { u: (369 - GLASS.x0) / (GLASS.x1 - GLASS.x0), v: 0.5 };
      const pane = (u0: number, u1: number, v0: number, v1: number) =>
        quad(s, [
          sunOnFloor(u0, v0),
          sunOnFloor(u1, v0),
          sunOnFloor(u1, v1),
          sunOnFloor(u0, v1),
        ]);
      const gap = 0.025;
      pane(0, bar.u - gap, 0, bar.v - gap);
      pane(bar.u + gap * 1.6, 1, 0, bar.v - gap);
      pane(0, bar.u - gap, bar.v + gap, 1);
      pane(bar.u + gap * 1.6, 1, bar.v + gap, 1);
    },
    0.3,
    14,
  );
  // The lamp's pool round its foot.
  blob(c, 60, 508, 230, 56, WARM, 0.3);

  // Standing props' shadows, long to the right and a little toward you.
  softShade(
    c,
    (s) => {
      const lean = (x0: number, x1: number, foot: number, len: number) =>
        quad(s, [
          [x0, foot - 4],
          [x1, foot - 4],
          [x1 + len, foot + 8],
          [x0 + len * 0.7, foot + 10],
        ]);
      lean(1548, 1666, 500, 110); // the arcade
      lean(1866, 1936, 500, 70); // the plant
      lean(1768, 1800, 482, 50); // the skateboard
      lean(-215, -44, 496, 80); // the beanbag
      lean(26, 54, 498, 60); // the lamp's foot
      lean(-330, -250, 498, 40); // the comic
    },
    0.34,
    16,
  );
}

// Cumulus: many soft puffs over a flat, shaded base, lit from the sun
// (upper right); each puff a soft blob, so the cloud has no hard rims.
function cumulus(c: Ctx, cx: number, cy: number, sz: number, seed: number) {
  const r = rng(seed);
  const puffs: [number, number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const t = r() * 2 - 1;
    const top = Math.cos((t * Math.PI) / 2);
    puffs.push([
      cx + t * sz * 1.5,
      cy - r() * top * sz * 0.9,
      sz * (0.25 + top * 0.3 + r() * 0.15),
    ]);
  }
  blob(c, cx, cy + sz * 0.05, sz * 1.6, sz * 0.32, hex("#b4c4d8"), 0.7);
  for (const [px, py, pr] of puffs)
    blob(c, px, py, pr * 1.25, pr * 1.15, hex("#dfe7f1"), 0.85);
  for (const [px, py, pr] of puffs)
    blob(c, px + pr * 0.25, py - pr * 0.3, pr, pr * 0.9, [255, 255, 255], 0.9);
}

/** The cloud drifting across the window, painted like the others (cotton). */
function cloud(c: Ctx) {
  cumulus(c, 316, 172, 13, 13);
}

/**
 * The view through the window (owner, 8 Dec: more detailed and real): a
 * summer afternoon. Sky from deep blue to a hazy horizon, the sun with its
 * bloom, cumulus with lit tops and blue-grey bellies, three ridges paling
 * into the distance, fields and a village on the middle hill, a leafy oak,
 * and a meadow with a fence up close. Small and seen up close, so baked at
 * twice the den's density (`dense`).
 */
function view(c: Ctx) {
  const { x, y, w, h } = VIEW_RECT;
  const x1 = x + w,
    y1 = y + h;
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  // Sky.
  band(c, x, y, w, h, 0, y, 0, y + 110, [
    [0, "#4f95d6"],
    [0.55, "#8cc3ea"],
    [1, "#e4f1f4"],
  ]);
  blob(c, 426, 170, 110, 90, hex("#fff3cf"), 0.55);
  blob(c, 426, 170, 30, 30, hex("#fffbe8"), 0.9);
  c.beginPath();
  c.arc(426, 170, 11, 0, Math.PI * 2);
  c.fillStyle = "#fffdf2";
  c.fill();
  // Thin high streaks, then two cumulus.
  c.save();
  c.globalAlpha = 0.35;
  c.fillStyle = "#fff";
  for (const [cx, cy, l] of [
    [300, 158, 70],
    [420, 152, 50],
    [350, 168, 40],
  ])
    blob(c, cx, cy, l, 3, [255, 255, 255], 0.8);
  c.restore();
  cumulus(c, 408, 216, 17, 5);
  cumulus(c, 384, 182, 7, 9);

  // A ridge: its top line from noise, filled down to the bottom.
  const ridge = (
    base: number,
    amp: number,
    freq: number,
    seed: number,
    fill: string | CanvasGradient,
  ) => {
    c.beginPath();
    c.moveTo(x, y1);
    for (let px = x; px <= x1 + 2; px += 2)
      c.lineTo(px, base - (fbm(px / freq, 0.5, seed, 4) - 0.35) * amp);
    c.lineTo(x1, y1);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  // Far mountains, blue with the air between.
  ridge(246, 50, 70, 61, "#a9c3d8");
  ridge(252, 30, 40, 62, "#93b3c4");
  band(c, x, 225, w, 40, 0, 225, 0, 262, [
    [0, "rgba(228,241,244,0)"],
    [1, "rgba(228,241,244,.55)"],
  ]);
  // The middle hill: fields in strips along its slope, hedges between.
  ridge(262, 22, 90, 63, "#86b86c");
  const fields = ["#9cc773", "#b9c978", "#7fb566", "#cfc884", "#8fc06e"];
  for (let i = 0; i < 5; i++) {
    const top = 258 + i * 6.5;
    c.beginPath();
    c.moveTo(x, y1);
    for (let px = x; px <= x1 + 2; px += 3)
      c.lineTo(
        px,
        top -
          (fbm(px / 90, 0.5, 63, 4) - 0.35) * 22 * (1 - i * 0.12) +
          Math.sin(px / 23 + i) * 1.2,
      );
    c.lineTo(x1, y1);
    c.closePath();
    c.fillStyle = fields[i];
    c.fill();
    c.strokeStyle = "rgba(48,90,40,.6)";
    c.lineWidth = 1;
    c.stroke();
  }
  // The village on the hill: walls lit on the right, red roofs, a steeple.
  const house = (hx: number, hy: number, hw: number) => {
    c.fillStyle = "#f3ead8";
    c.fillRect(hx, hy - hw * 0.6, hw, hw * 0.6);
    c.fillStyle = "rgba(90,70,60,.25)";
    c.fillRect(hx, hy - hw * 0.6, hw * 0.35, hw * 0.6);
    c.fillStyle = "#c2523e";
    quad(c, [
      [hx - 1, hy - hw * 0.6],
      [hx + hw + 1, hy - hw * 0.6],
      [hx + hw * 0.5, hy - hw * 1.05],
    ]);
  };
  house(398, 258, 7);
  house(408, 257, 6);
  house(417, 259, 8);
  c.fillStyle = "#efe6d4";
  c.fillRect(428, 244, 3.5, 14);
  c.fillStyle = "#7a4f3e";
  quad(c, [
    [427.5, 244],
    [432, 244],
    [429.8, 236],
  ]);
  // Little trees along the hedges, small with the distance.
  const r = rng(71);
  for (let i = 0; i < 34; i++) {
    const tx = x + r() * w,
      band_ = Math.floor(r() * 4),
      ty =
        259 +
        band_ * 6.5 -
        (fbm(tx / 90, 0.5, 63, 4) - 0.35) * 22 * (1 - band_ * 0.12);
    const tr = 1.1 + r() * 1.1 + band_ * 0.25;
    c.fillStyle = "rgba(40,78,38,.85)";
    c.beginPath();
    c.ellipse(tx, ty - tr * 0.6, tr, tr * 1.1, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "rgba(160,205,110,.6)";
    c.beginPath();
    c.arc(tx + tr * 0.35, ty - tr, tr * 0.45, 0, Math.PI * 2);
    c.fill();
  }
  // The near meadow, with a grassy texture and a path.
  const meadow = c.createLinearGradient(0, 270, 0, y1);
  meadow.addColorStop(0, "#6db354");
  meadow.addColorStop(1, "#3f8a3a");
  ridge(290, 26, 120, 64, meadow);
  c.save();
  c.beginPath();
  c.rect(x, 270, w, y1 - 270);
  c.clip();
  texture(c, x, 270, w, y1 - 270, 0.75, (tx, ty) => {
    const v =
      valueNoise(tx / 1.2, ty / 3.5, 81) -
      0.5 +
      (fbm(tx / 30, ty / 12, 82, 2) - 0.5) * 0.8;
    const top = ty < 290 - (fbm(tx / 120, 0.5, 64, 4) - 0.35) * 26 ? 0 : 1;
    return v > 0 ? [190, 230, 120, top * v * 90] : [20, 60, 20, top * -v * 110];
  });
  c.fillStyle = "rgba(214,190,140,.8)";
  c.beginPath();
  c.moveTo(330, y1);
  c.bezierCurveTo(350, 300, 395, 296, 420, 284);
  c.lineTo(424, 285);
  c.bezierCurveTo(404, 300, 372, 306, 356, y1);
  c.closePath();
  c.fill();
  // Wildflowers.
  for (let i = 0; i < 40; i++) {
    const fx = x + r() * w,
      fy = 296 + r() * 26;
    c.fillStyle = ["#fff6f0", "#ffd65b", "#ff9db5"][i % 3];
    c.fillRect(fx, fy, 1.4, 1.4);
  }
  c.restore();

  // The oak, up close on the left: trunk, then the canopy's leaf clusters,
  // dark inside, lit toward the sun.
  softShade(
    c,
    (sh) => {
      sh.beginPath();
      sh.ellipse(318, 300, 34, 5, 0, 0, Math.PI * 2);
      sh.fill();
    },
    0.45,
    6,
  );
  const bark = c.createLinearGradient(310, 0, 328, 0);
  bark.addColorStop(0, "#4a3220");
  bark.addColorStop(0.6, "#6e4c30");
  bark.addColorStop(1, "#8a6440");
  c.fillStyle = bark;
  c.beginPath();
  c.moveTo(310, 302);
  c.bezierCurveTo(314, 280, 313, 262, 316, 236);
  c.lineTo(323, 236);
  c.bezierCurveTo(324, 262, 324, 282, 330, 302);
  c.closePath();
  c.fill();
  c.strokeStyle = "#5b3e27";
  c.lineWidth = 2.4;
  c.beginPath();
  c.moveTo(318, 252);
  c.quadraticCurveTo(304, 240, 296, 222);
  c.moveTo(321, 248);
  c.quadraticCurveTo(336, 236, 344, 220);
  c.stroke();
  const lr = rng(91);
  const greens = ["#2f6b33", "#3d7f3a", "#4f9444", "#62a64e"];
  for (let pass = 0; pass < 3; pass++)
    for (let i = 0; i < 70; i++) {
      const a = lr() * Math.PI * 2,
        d = Math.sqrt(lr());
      const lx = 319 + Math.cos(a) * d * 40,
        ly = 212 + Math.sin(a) * d * 30;
      const lit = ((lx - 319) / 40) * 0.5 - ((ly - 212) / 30) * 0.5;
      const k = Math.max(0, Math.min(3, Math.round(pass + lit * 1.2)));
      c.fillStyle = greens[k];
      c.beginPath();
      c.arc(lx, ly, 3 + lr() * 3.5 - pass * 0.6, 0, Math.PI * 2);
      c.fill();
    }
  for (let i = 0; i < 18; i++) {
    const a = lr() * Math.PI * 2,
      d = Math.sqrt(lr());
    c.fillStyle = "rgba(190,230,130,.4)";
    c.beginPath();
    c.arc(
      326 + Math.cos(a) * d * 26,
      200 + Math.sin(a) * d * 18,
      2.4,
      0,
      Math.PI * 2,
    );
    c.fill();
  }

  // The fence up close: posts and two rails, lit on the right.
  const posts = [404, 430, 456, 482, 508];
  c.fillStyle = "#7a5a3a";
  for (const px of posts) c.fillRect(px - 2, 270, 4, 22);
  c.fillStyle = "#b9946a";
  for (const px of posts) c.fillRect(px, 270, 1.6, 22);
  for (const ry of [276, 284]) {
    c.fillStyle = "#8a6646";
    c.fillRect(400, ry, 112, 3);
    c.fillStyle = "rgba(255,240,210,.5)";
    c.fillRect(400, ry, 112, 1);
  }
  // A whisper of the glass: the sky's light across it.
  band(c, x, y, w, h, x, y, x1, y1, [
    [0, "rgba(255,255,255,.08)"],
    [0.5, "rgba(255,255,255,0)"],
    [1, "rgba(255,255,255,.05)"],
  ]);
  c.restore();
}

const CLUB: DenPaint = {
  oak: { ...WALL_RECT, y: 338, h: 122, paint: oak },
  wall: { ...WALL_RECT, soft: true, paint: wall },
  floor: { ...FLOOR_RECT, opaque: true, paint: floor },
  light: { ...FLOOR_RECT, soft: true, paint: light },
  view: { ...VIEW_RECT, dense: 2, paint: view },
  cloud: { ...CLOUD_RECT, dense: 2, paint: cloud },
};
export default CLUB;
