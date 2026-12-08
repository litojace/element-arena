/**
 * Rooftop (2,500 coins): a deck on a city roof at night. Behind the brick
 * parapet and its railing: a full moon with craters, a far skyline, towers
 * with setbacks, cornices, tanks and antennas, a neighbour's wooden water
 * tower with its ladder and a satellite dish, and a neon billboard on its
 * scaffold (a bolt in the den's colour, a pink star and a mint heart, a
 * marquee of bulbs), and further right a neon cat on another; a mast with a
 * beacon far left. On the roof: the stairwell hut with its painted door,
 * caged lamp, vent, an air-con unit with stickers and a lantern on its
 * roof, a heart tag, sneakers and a pole for the string lights; a pizza
 * box on the parapet's ledge. The party stands on a big striped rug in the
 * middle of the decking (owner, 6 Dec), and what stands on the roof waits
 * past its ends, against the parapet (owner, 4 and 6 Dec): left of the
 * hut a telescope on its tripod beside a crate with a star chart and a
 * thermos, and a big pilea in a pot; at the right an iron bench with a
 * cushion, a mug, a sleeping cat and a balloon tied to it, a skateboard
 * leaning on it, and a planter of tomatoes and basil with a watering can.
 *
 * Very lively for its price: stars twinkle, a shooting star crosses now and
 * then, windows light up and go dark, the neon buzzes and the marquee
 * chases, a plane blinks its way across, clouds slide over the moon, the
 * lights breathe, beacons pulse, the air-con fan turns, the vent smokes,
 * the mug steams, the lantern flickers, the cat sleeps, the balloon and the
 * plants sway and fireflies drift over the planter.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  bulbs,
  floorShade,
  ground,
  placed,
  leaf,
  moves,
  n,
  rng,
  shadow,
  svg,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  paintSlot,
  fallback,
  type PaintRect,
} from "../kit";

const BOLT = "M110 18 70 74h34l-14 46 50-64h-34l14-38Z";
/** A path with an ink outline. */
const P = (d: string, fill: string, sw = 4, extra = "") =>
  `<path d="${d}" fill="${fill}" ${K} stroke-width="${sw}" stroke-linejoin="round"${extra ? ` ${extra}` : ""}/>`;
/** Lines without fill (one path for many strokes). */
const L = (d: string, stroke: string, sw: number, op = 1, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${op < 1 ? ` stroke-opacity="${op}"` : ""} stroke-linecap="round" stroke-linejoin="round"${extra ? ` ${extra}` : ""}/>`;
/** A flat shade or glint without outline. */
const F = (d: string, fill: string, op: number) =>
  `<path d="${d}" fill="${fill}" opacity="${op}"/>`;

const IRON = "#2d2b3f",
  STEEL = "#8f8db0",
  TOWER = "#2b2a58",
  NEAR = "#25234b",
  WARM = "#ffe3a0";

/** The night sky behind the skyline, painted (paint/roof.ts). */
export const ROOF_SKY: PaintRect = { x: X0, y: Y0, w: X1 - X0, h: 430 - Y0 };
/** A cotton cloud, moonlit, that drifts across (paint/roof.ts). */
export const ROOF_CLOUD: PaintRect = { x: -6, y: -30, w: 170, h: 72 };

export default function roof() {
  const r = rng(5);

  // --- Sky: stars, sparkles, the moon, clouds, a plane, a shooting star.
  let stars = "";
  for (let i = 0; i < 64; i++) {
    const star = `cx="${n(r() * 1600)}" cy="${n(r() * 290)}" r="${n(0.9 + r() * 2.2)}" fill="#fff" opacity="${n(0.35 + r() * 0.65)}"`;
    stars +=
      i % 4 === 0
        ? `<circle ${moves("den-twinkle", -i * 0.29)} ${star}/>`
        : `<circle ${star}/>`;
  }
  const sparkle = (x: number, y: number, s: number, d: number) => {
    const c = s * 0.2;
    return `<path ${moves("den-twinkle", d)} d="M${x} ${y - s}Q${x + c} ${y - c} ${x + s} ${y}Q${x + c} ${y + c} ${x} ${y + s}Q${x - c} ${y + c} ${x - s} ${y}Q${x - c} ${y - c} ${x} ${y - s}Z" fill="#fff"/>`;
  };
  stars += [
    [470, 64, 10, -0.4],
    [760, 40, 8, -1.3],
    [1180, 70, 11, -2.1],
    [180, 150, 8, -0.9],
    [1530, 60, 9, -1.7],
  ]
    .map(([x, y, s, d]) => sparkle(x, y, s, d))
    .join("");
  // More sky past the old box (the camera shows it with a party): its own
  // run of stars, none inside the box, so the old sky stays as it was.
  {
    const q = rng(57);
    for (let i = 0; i < 150; i++) {
      const x = X0 + q() * (X1 - X0),
        y = Y0 + q() * (290 - Y0),
        rr = 0.9 + q() * 2.2,
        op = 0.35 + q() * 0.65;
      if (x > 0 && x < 1600 && y > 0) continue;
      const star = `cx="${n(x)}" cy="${n(y)}" r="${n(rr)}" fill="#fff" opacity="${n(op)}"`;
      stars +=
        i % 5 === 0
          ? `<circle ${moves("den-twinkle", -i * 0.31)} ${star}/>`
          : `<circle ${star}/>`;
    }
    stars += [
      [-220, 120, 9, -0.6],
      [1830, 90, 10, -1.9],
      [300, -120, 9, -2.6],
      [1250, -200, 8, -0.2],
    ]
      .map(([x, y, s, d]) => sparkle(x, y, s, d))
      .join("");
  }

  const MX = 1385,
    MY = 170;
  const moon = `<circle cx="${MX}" cy="${MY}" r="122" fill="${PAPER}" opacity=".05"/><circle cx="${MX}" cy="${MY}" r="84" fill="${PAPER}" opacity=".08"/><circle ${moves("den-glow")} cx="${MX}" cy="${MY}" r="96" fill="url(#den-glow)" opacity=".55"/>
<circle cx="${MX}" cy="${MY}" r="46" fill="${PAPER}" ${K} stroke-width="4"/>${F(`M${MX - 40} ${MY + 22}a46 46 0 0 0 66 18 50 50 0 0 1-66-18Z`, INK, 0.12)}
<g fill="#d9caa6" ${K} stroke-width="2" stroke-opacity=".35"><circle cx="${MX - 14}" cy="${MY - 12}" r="9"/><circle cx="${MX + 16}" cy="${MY + 14}" r="6"/><circle cx="${MX - 20}" cy="${MY + 18}" r="4.5"/><circle cx="${MX + 20}" cy="${MY - 20}" r="3.5"/><circle cx="${MX + 4}" cy="${MY + 2}" r="2.5"/></g>${L(`M${MX - 32} ${MY - 22}a38 38 0 0 1 26-18`, "#fff", 5, 0.8)}`;

  const CLOUD =
    "M6 34H150a16 16 0 0 0-6-30 24 24 0 0 0-40-12 30 30 0 0 0-54 4 18 18 0 0 0-30 16 14 14 0 0 0-14 22Z";
  // Cotton clouds, moonlit grey-white, drifting slowly across and off the
  // far edge (owner, 8 Dec: "đám mây kiểu bông gòn trắng (hơi tối xíu) ...
  // bay nhẹ nhàng từ từ"): 2700 px in 180 s, each on its own delay.
  const cloud = (x: number, y: number, s: number, d: number) =>
    `<g class="den-m den-cross" style="--t:180s;--x:2700px;--d:${d}s"><g transform="translate(${x} ${y}) scale(${s})">${fallback("cloud", `<path d="${CLOUD}" fill="#9a9abd" ${K} stroke-width="3"/>${L("M60 -2a26 26 0 0 1 38-6M112 0a20 20 0 0 1 26 4", "#fff", 3, 0.6)}${F("M10 34H148c4-6 4-10 2-14-40 10-100 10-140 0-4 4-4 10-2 14Z", "#5d5a8e", 0.35)}`)}${paintSlot("cloud", ROOF_CLOUD)}</g></g>`;
  const clouds = `${cloud(-620, 120, 1.1, 0)}${cloud(-620, 58, 0.8, -62)}${cloud(-620, 178, 0.9, -124)}`;
  // The plane crosses clear sky, above the string lights and the moon
  // (owner, 8 Dec: "máy bay thì bay cao xíu").
  const plane = `<g class="den-m den-cross" style="--t:38s;--x:2000px;--d:-12s"><g transform="translate(-130 84)">${P("M0 0h44c8 0 12 3 12 5s-4 5-12 5H6L-4-6h6Z", "#c9c9de", 2)}${P("M18 2l-8 14h7l14-14M20 2 14-6h5l8 8", "#a9a9c6", 2)}<path d="M26 3h3M32 3h3M38 3h3" stroke="${INK}" stroke-width="2"/><circle ${moves("den-blink")} cx="56" cy="5" r="3" fill="${HOT}"/><circle ${moves("den-blink", -0.8)} cx="-3" cy="-5" r="2.5" fill="${MINT}"/></g></g>`;
  const shoot = `<g class="den-m den-shoot"><path d="M0 0l-160 50" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><path d="M0 0l-70 22" stroke="${GOLD}" stroke-width="7" stroke-linecap="round" opacity=".5"/><circle r="5" fill="#fff"/></g>`;

  // --- The far skyline: one silhouette, its lights a dot pattern.
  let far = "M-10 460V310";
  {
    const q = rng(21);
    let x = -10;
    while (x < 1610) {
      const w = 30 + q() * 70,
        h = 250 + q() * 80;
      if (q() < 0.14)
        far += `H${n(x)}V${n(h)}H${n(x + w * 0.38)}V${n(h - 30)}H${n(x + w * 0.46)}V${n(h - 74)}H${n(x + w * 0.54)}V${n(h - 30)}H${n(x + w * 0.62)}V${n(h)}H${n(x + w)}`;
      else far += `H${n(x)}V${n(h)}H${n(x + w)}`;
      x += w;
    }
    // On past the old box's right edge, with its own run.
    const q2 = rng(22);
    while (x < X1 + 10) {
      const w = 30 + q2() * 70,
        h = 250 + q2() * 80;
      far += `H${n(x)}V${n(h)}H${n(x + w)}`;
      x += w;
    }
    far += "V460Z";
  }
  // And left of it, ending where the old one starts (x -10).
  let farL = `M${X0 - 10} 460V300`;
  {
    const q = rng(23);
    let x = X0 - 10;
    while (x < -10) {
      const w = Math.min(30 + q() * 70, -10 - x),
        h = 250 + q() * 80;
      farL += `H${n(x)}V${n(h)}H${n(x + w)}`;
      x += w;
    }
    farL += "V310V460Z";
  }

  // --- Towers: snapped to the window pattern's 22×26 grid, so every
  // window lines up with its walls. Some lit windows go on and off.
  const lit = [GOLD, WARM, "#ff9d8a", GOLD, GOLD, "#9fe8ff"];
  let k = 0;
  const lights = (
    x: number,
    top: number,
    cols: number,
    p: number,
    q: () => number,
  ) => {
    let s = "";
    for (let wy = top + 6; wy < 392; wy += 26)
      for (let c = 0; c < cols; c++)
        if (q() < p) {
          const a = `x="${x + c * 22 + 6}" y="${wy}" width="10" height="13" fill="${lit[Math.floor(q() * lit.length)]}"`;
          s +=
            ++k % 6 === 0
              ? `<rect ${moves("den-window", -k * 0.83)} ${a}/>`
              : `<rect ${a}/>`;
        }
    return s;
  };
  let city = "",
    rims = "";
  {
    const q0 = rng(9),
      q1 = rng(41);
    let x = -44,
      b = 0,
      q = q0,
      kOld = -1;
    // The old box's towers, then on to the right with their own run.
    while (x < X1 + 20) {
      if (x >= 1640 && q === q0) {
        q = q1;
        kOld = k;
      }
      const cols = 3 + Math.floor(q() * 4),
        w = cols * 22,
        top = 26 * (6 + Math.floor(q() * 6)),
        kind = b++ % 5,
        calm = x > 520 && x < 1060;
      let s = `<rect x="${x}" y="${top}" width="${w}" height="${470 - top}" fill="${TOWER}" ${K} stroke-width="3"/><rect x="${x}" y="${top}" width="${w}" height="${460 - top}" fill="url(#den-rw)"/><rect x="${x + 1.5}" y="${top + 1.5}" width="9" height="${460 - top}" fill="${INK}" opacity=".22"/>`;
      if (kind === 0 || kind === 3)
        s += `<rect x="${x - 4}" y="${top - 8}" width="${w + 8}" height="10" fill="#3b3972" ${K} stroke-width="3"/>`;
      if (kind === 1 && cols > 3) {
        const ux = x + 22,
          uw = w - 44,
          ut = top - 52;
        s += `<rect x="${ux}" y="${ut}" width="${uw}" height="54" fill="${TOWER}" ${K} stroke-width="3"/><rect x="${ux}" y="${ut}" width="${uw}" height="52" fill="url(#den-rw)"/>${L(`M${ux + uw / 2} ${ut}v-46`, INK, 3)}<circle ${moves("den-beacon", -b * 0.6)} cx="${ux + uw / 2}" cy="${ut - 48}" r="9" fill="${HOT}" opacity=".5"/><circle cx="${ux + uw / 2}" cy="${ut - 48}" r="4" fill="${HOT}" ${K} stroke-width="1.5"/>`;
        s += lights(ux, ut, uw / 22, 0.2, q);
      }
      if (kind === 2) {
        const tx = x + w * 0.62;
        s += `${L(`M${tx - 10} ${top}l3-14M${tx + 10} ${top}l-3-14`, INK, 3)}${P(`M${tx - 14} ${top - 14}v-24h28v24Z`, "#4a3f52", 3)}${P(`M${tx - 16} ${top - 38}l16-10 16 10Z`, "#3b3449", 3)}`;
      }
      if (kind === 4)
        s += `${L(`M${x + 16} ${top}v-30M${x + 10} ${top - 20}h12M${x + w - 20} ${top}v-18`, INK, 3)}`;
      rims += `M${x + w - 3} ${top + 4}V400`;
      s += lights(x, top, cols, calm ? 0.1 : 0.17, q);
      city += s;
      x += w + (q() < 0.35 ? 22 : 0);
    }
    // Left of the old box: plain towers from X0 to the first one (x -44).
    const q2 = rng(43);
    x = X0 - 30;
    while (x < -44 - 66) {
      const cols = Math.min(
          3 + Math.floor(q2() * 4),
          Math.floor((-44 - x) / 22),
        ),
        w = cols * 22,
        top = 26 * (6 + Math.floor(q2() * 6)),
        kind = b++ % 5;
      let s = `<rect x="${x}" y="${top}" width="${w}" height="${470 - top}" fill="${TOWER}" ${K} stroke-width="3"/><rect x="${x}" y="${top}" width="${w}" height="${460 - top}" fill="url(#den-rw)"/><rect x="${x + 1.5}" y="${top + 1.5}" width="9" height="${460 - top}" fill="${INK}" opacity=".22"/>`;
      if (kind === 0 || kind === 3)
        s += `<rect x="${x - 4}" y="${top - 8}" width="${w + 8}" height="10" fill="#3b3972" ${K} stroke-width="3"/>`;
      if (kind === 4)
        s += `${L(`M${x + 16} ${top}v-30M${x + 10} ${top - 20}h12`, INK, 3)}`;
      rims += `M${x + w - 3} ${top + 4}V400`;
      s += lights(x, top, cols, 0.17, q2);
      city = s + city;
      x += w + (q2() < 0.35 ? 22 : 0);
    }
    // The neighbours' blinking windows count on from the old towers'.
    k = kOld;
  }

  // --- Neighbours just past our parapet: a water tower and a billboard.
  const nb = (x: number, top: number, w: number, seed: number) =>
    `<rect x="${x}" y="${top}" width="${w}" height="${470 - top}" fill="${NEAR}" ${K} stroke-width="4"/><rect x="${x}" y="${top}" width="${w}" height="${460 - top}" fill="url(#den-rw)"/><rect x="${x - 6}" y="${top - 6}" width="${w + 12}" height="12" fill="#3a3866" ${K} stroke-width="4"/>${lights(x, top + 26, w / 22, 0.25, rng(seed))}`;
  const ladder = Array.from(
    { length: 12 },
    (_, i) => `M440 ${300 - i * 12}h12`,
  ).join("");
  const tower = `${nb(264, 338, 264, 31)}
<g transform="translate(0 26)">${L("M342 258 332 312M426 258 436 312", INK, 6)}${L("M372 258V312M396 258V312", INK, 5)}${L("M338 272 430 302M338 302 430 272", INK, 2.5)}
${P("M320 250H448V262H320Z", "#3e3a5c", 4)}${L("M324 238H444M330 238V250M354 238V250M384 238V250M414 238V250M440 238V250", INK, 2.5)}
${P("M334 252C330 220 330 190 336 160H432C438 190 438 220 434 252Z", "var(--den-wo)", 5)}${F("M334 252C330 220 330 190 336 160H356V252Z", INK, 0.24)}<rect x="334" y="158" width="102" height="96" fill="${INK}" opacity=".14"/>
${L("M350 162V250M366 162V251M384 161V252M402 161V252M418 162V251", INK, 2, 0.35)}${L("M332 178Q384 186 436 178M331 208Q384 216 437 208M332 238Q384 246 436 238", INK, 4.5)}${L("M424 168V246", "#fff", 4, 0.28)}
${P("M326 162L384 112 442 162Z", "var(--den-wo2)", 5)}${F("M326 162L384 112V162Z", INK, 0.22)}${L("M384 118 432 158", "#fff", 3, 0.25)}<circle cx="384" cy="108" r="6" fill="${GOLD}" ${K} stroke-width="3"/>
${L("M440 312V160M452 312V160", INK, 3)}${L(ladder, INK, 2.5)}</g>
<g transform="translate(492 338)">${P("M-10 0v-14h20V0Z", STEEL, 3)}${L("M0 -14l-6-14", INK, 4)}<g transform="translate(-8 -34) rotate(-32)">${P("M-24 0a24 10 0 0 0 48 0Z", "#d9d6ea", 3)}${L("M0 4v-22", INK, 2.5)}<circle cy="-20" r="3" fill="${HOT}" ${K} stroke-width="1.5"/></g></g>`;

  let marquee = ["", ""];
  {
    let i = 0;
    const add = (x: number, y: number) =>
      (marquee[i++ % 2] += `<circle cx="${n(x)}" cy="${n(y)}" r="4.5"/>`);
    for (let x = 1014; x <= 1247; x += 26) add(x, 172);
    for (let y = 198; y <= 270; y += 24) add(1254, y);
    for (let x = 1247; x >= 1014; x -= 26) add(x, 292);
    for (let y = 270; y >= 198; y -= 24) add(1006, y);
  }
  const neonStar = (cx: number, cy: number, s: number) => {
    let d = "";
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2,
        rr = i % 2 ? s * 0.45 : s;
      d += `${i ? "L" : "M"}${n(cx + Math.cos(a) * rr)} ${n(cy + Math.sin(a) * rr)}`;
    }
    return d + "Z";
  };
  const STAR = neonStar(1066, 236, 24),
    HEART =
      "M1196 252c-22-14-28-26-22-36 5-8 17-8 22 2 5-10 17-10 22-2 6 10 0 22-22 36Z";
  const neon = (d: string, c: string, w: number) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 2.4}" stroke-linejoin="round" opacity=".3"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${n(w * 0.3)}" stroke-linejoin="round"/>`;
  const billboard = `${nb(968, 338, 330, 37)}
${L("M1040 300V340M1130 300V340M1220 300V340", INK, 9)}${L("M1040 300V340M1130 300V340M1220 300V340", "#55526f", 4)}${L("M1046 306 1124 334M1046 334 1124 306M1136 306 1214 334M1136 334 1214 306", INK, 2.5)}
${P("M1000 166H1260V298H1000Z", "#1c1b2e", 5)}${P("M1014 180H1246V284H1014Z", "#141327", 2.5, `stroke-opacity=".6"`)}<rect x="1014" y="180" width="232" height="104" fill="url(#den-ht)"/>${L("M1004 170H1256", "#fff", 2.5, 0.18)}
<g ${moves("den-neon")} transform="translate(1031 170) scale(.9)">${neon(BOLT, GOLD, 7)}</g><g ${moves("den-neon", -2.6)}>${neon(STAR, "#ff5fa2", 5)}${neon(HEART, MINT, 5)}</g>
<g ${moves("den-blink")} fill="${GOLD}" ${K} stroke-width="1.5">${marquee[0]}</g><g ${moves("den-blink", -0.8)} fill="${WARM}" ${K} stroke-width="1.5">${marquee[1]}</g>
${P("M986 298H1274V308H986Z", "#4a4766", 4)}${L("M992 286H1268M998 286V298M1062 286V298M1130 286V298M1198 286V298M1262 286V298", INK, 2.5)}`;

  // --- Past the old box's right edge (the camera shows it with a party):
  // another neighbour's roof with a neon cat on its scaffold.
  const CAT =
    "M1806 282V236L1814 204 1834 226H1858L1878 204 1886 236V282Q1846 300 1806 282Z";
  const catSign = `${nb(1724, 338, 242, 47)}
${L("M1790 300V340M1904 300V340", INK, 9)}${L("M1790 300V340M1904 300V340", "#55526f", 4)}${L("M1796 306 1898 334M1796 334 1898 306", INK, 2.5)}
${P("M1762 182H1932V300H1762Z", "#1c1b2e", 5)}<rect x="1774" y="194" width="146" height="94" fill="url(#den-ht)"/>${L("M1766 186H1928", "#fff", 2.5, 0.18)}
<g ${moves("den-neon", -1.3)}>${neon(CAT, "#9fe8ff", 5)}${neon("M1826 254q6-6 12 0M1854 254q6-6 12 0", "#9fe8ff", 4)}${neon("M1840 268l6 5 6-5", "#ff5fa2", 4)}</g>
${P("M1748 300H1946V310H1748Z", "#4a4766", 4)}`;
  // And past the left edge, a mast with a beacon on a far roof.
  const mast = `<g transform="translate(-250 330)">${L("M0 0V-170M-20 -60h40M-14 -100h28M-8 -136h16", INK, 4)}${L("M-20 0 0 -170 20 0", INK, 2.5, 0.6)}<circle ${moves("den-beacon", -1.7)} cx="0" cy="-174" r="14" fill="${HOT}" opacity=".5"/><circle cx="0" cy="-174" r="6" fill="${HOT}" ${K} stroke-width="2"/></g>`;

  // --- Our parapet: railing, coping, bricks.
  let posts = "";
  for (let x = 28 - 54 * 7; x < X1; x += 54) posts += `M${x} 358V398`;
  const rail = `${L(posts, INK, 8)}${L(posts, "#4a4868", 3.5)}${L(`M${X0} 378H${X1}`, INK, 4)}${P(`M${X0 - 10} 349H${X1 + 10}V359H${X0 - 10}Z`, "#55537a", 4)}${L(`M${X0} 352H${X1}`, "#fff", 2, 0.25)}`;
  let joints = "";
  for (let x = 44 - 88 * 5; x < X1; x += 88) joints += `M${x} 398v12`;
  const parapet = `<rect ${WIDE} y="410" height="52" fill="#5b4561"/><rect ${WIDE} y="410" height="52" fill="url(#den-brick)"/><rect ${WIDE} y="410" height="52" fill="url(#den-ht)" opacity=".5"/>
${[120, 390, 610, 880, 1150, 1330, -290, -40, 1720, 1910].map((x, i) => `<rect x="${x + (i % 2) * 11}" y="${421 + (i % 2) * 11}" width="20" height="9" fill="${i % 3 ? "#7a5b74" : "#4a3650"}"/>`).join("")}
<rect ${WIDE} y="396" height="14" fill="#8a86a8" ${K} stroke-width="4"/><rect ${WIDE} y="410" height="6" fill="${INK}" opacity=".3"/>${L(joints, INK, 2, 0.5)}${L(`M${X0} 400H${X1}`, "#fff", 2.5, 0.35)}`;

  // --- Decking (planks converge to x 800), a striped rug, light pools.
  const VP = 367;
  const px = (i: number, y: number) => 800 + i * 50 * ((y - VP) / (460 - VP));
  let seams = "",
    ends = "",
    grain = "";
  // Seams run from the parapet straight at you, on past the old box.
  for (let i = -24; i <= 24; i++)
    seams += `M${n(px(i, 460))} 460L${n(px(i, Y1))} ${Y1}`;
  for (let i = -17; i < 17; i++)
    for (let j = 0; j < 2; j++) {
      const y = 470 + r() * 240;
      ends += `M${n(px(i, y))} ${n(y)}L${n(px(i + 1, y))} ${n(y)}`;
      if (r() < 0.5) {
        const y2 = 470 + r() * 240,
          a = px(i + 0.3, y2),
          b2 = px(i + 0.7, y2 + 26);
        grain += `M${n(a)} ${n(y2)}L${n(b2)} ${n(y2 + 26)}`;
      }
    }
  // Plank ends and grain on the planks past the old box, with their own run.
  {
    const q = rng(61);
    for (let i = -24; i < 24; i++) {
      const old = i >= -17 && i < 17;
      for (let j = 0; j < (old ? 2 : 4); j++) {
        const y = old ? 730 + q() * (Y1 - 750) : 470 + q() * (Y1 - 490);
        ends += `M${n(px(i, y))} ${n(y)}L${n(px(i + 1, y))} ${n(y)}`;
        if (q() < 0.5) {
          const y2 = y + 20,
            a = px(i + 0.3, y2),
            b2 = px(i + 0.7, y2 + 26);
          grain += `M${n(a)} ${n(y2)}L${n(b2)} ${n(y2 + 26)}`;
        }
      }
    }
  }
  // The striped rug the party stands on (owner, 6 Dec): from y 505 (clear
  // of what stands at the parapet) to 695, x 150..1450 at y 600. Its
  // stripes keep their old places along its depth (Y maps old to new).
  const rugX = (t: number, y: number) => {
    const f = (y - VP) / (460 - VP);
    return 800 + t * f * 262;
  };
  const Y = (y: number) => n(505 + ((y - 548) * 190) / 128);
  const rugBand = (a: number, b: number) => {
    const y0 = Y(a),
      y1 = Y(b);
    return `M${n(rugX(-1, y0))} ${y0}L${n(rugX(1, y0))} ${y0}L${n(rugX(1, y1))} ${y1}L${n(rugX(-1, y1))} ${y1}Z`;
  };
  let fringe = "";
  for (let t = -1; t <= 1.001; t += 0.05) {
    fringe += `M${n(rugX(t, Y(548)))} ${Y(548)}l0-7M${n(rugX(t, Y(676)))} ${Y(676)}l0 9`;
  }
  const floor = `<rect class="wo" ${WIDE} y="460" height="${Y1 - 460}"/><rect ${WIDE} y="460" height="${Y1 - 460}" fill="#1d1a3a" opacity=".38"/>${L(seams, INK, 3, 0.45)}${L(ends, INK, 2.5, 0.35)}${L(grain, "#fff", 2, 0.1)}
<ellipse ${moves("den-glow", -1)} cx="800" cy="590" rx="620" ry="90" fill="url(#den-tint)" opacity=".3"/>
<path class="den-rug" d="${rugBand(548, 676)}" fill="${PAPER}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="${rugBand(598, 626)}" fill="${GOLD}"/><path d="${rugBand(566, 572)}${rugBand(652, 658)}" fill="${HOT}"/><path d="${rugBand(592, 595)}${rugBand(629, 632)}" fill="${INK}" opacity=".7"/><path d="${rugBand(548, 676)}" fill="url(#den-ht)"/><path d="${rugBand(548, 676)}" fill="#1d1a3a" opacity=".16"/>${L(fringe, PAPER, 2.5, 0.8)}${F(`M${n(rugX(0.62, Y(548)))} ${Y(548)}L${n(rugX(1, Y(548)))} ${Y(548)}L${n(rugX(1, Y(676)))} ${Y(676)}L${n(rugX(0.62, Y(676)))} ${Y(676)}Z`, INK, 0.1)}
${floorShade}`;

  // --- The stairwell hut, its lamp and the light pole on its roof.
  const hut = `${shadow(130, 482, 130, 10)}
<path d="M20 236H244V482H20Z" fill="#4a4470" ${K} stroke-width="5"/><rect x="22" y="238" width="220" height="242" fill="url(#den-ht)" opacity=".7"/>${F("M22 238H46V480H22Z", INK, 0.18)}${L("M24 300H242M24 380H242", INK, 2, 0.25)}
${P("M8 222H256V242H8Z", "#6b6592", 5)}${L("M14 226H250", "#fff", 2.5, 0.3)}<rect x="10" y="242" width="244" height="8" fill="${INK}" opacity=".3"/>
${P("M48 222V176H76V222Z", STEEL, 4)}${P("M42 176H82V166H42Z", "#6b6992", 4)}<g ${moves("den-smoke", -1.2)}>${L("M62 158c-8-10 8-16 0-26M66 132c6-8-4-12 2-18", "#c9c6e0", 4, 0.7)}</g>
${P("M226 222V100", "none", 8)}${L("M226 222V100", "#55537a", 3)}${P("M218 238H234V222H218Z", IRON, 3)}<circle cx="226" cy="100" r="7" fill="${INK}"/>
${P("M82 328H178V482H82Z", "#2a2742", 4)}${P("M92 338H168V482H92Z", GOLD, 4)}${F("M92 338H104V482H92Z", INK, 0.2)}
${P("M108 352H152V394H108Z", WARM, 3)}${L("M130 352V394M108 373H152", INK, 3)}${L("M114 358l10 10", "#fff", 3, 0.6)}
${P("M92 456H168V482H92Z", STEEL, 3)}<g fill="${INK}"><circle cx="98" cy="462" r="1.8"/><circle cx="162" cy="462" r="1.8"/><circle cx="98" cy="476" r="1.8"/><circle cx="162" cy="476" r="1.8"/></g>
<circle cx="156" cy="420" r="6" fill="${GOLD}" ${K} stroke-width="3"/>${P("M150 424h14v6h-14Z", GOLD, 2)}
${P(neonStar(122, 424, 11), PAPER, 2.5)}${P("M138 438l7 -4 3 8Z", HOT, 2)}
${P("M30 278H70V328H30Z", PAPER, 3)}${L("M40 300a10 10 0 1 0 20 0M44 292v2M56 292v2", INK, 2.5)}${F("M26 274h14v8h-14Z", "#ffe08a", 0.9)}
${P("M196 302H232V350H196Z", STEEL, 3)}${L("M214 350V482", INK, 7)}${L("M214 350V482", STEEL, 3)}${L("M202 314h24M202 324h24", INK, 1.5, 0.5)}
<circle ${moves("den-glow", -0.4)} cx="130" cy="316" r="70" fill="url(#den-glow)" opacity=".8"/>${L("M130 300V292", INK, 4)}${P("M118 292H142V298H118Z", IRON, 3)}${P("M120 298h20l-4 22h-12Z", WARM, 3)}${L("M122 304h16M121 312h18M130 298v22", INK, 2)}
<path d="M82 482H178L250 580H10Z" fill="url(#den-rsp)"/>${P("M94 488H166L178 508H82Z", HOT, 3)}${L("M90 498H170", PAPER, 3, 0.8)}`;

  // --- Telescope aimed at the moon, a crate with a star chart.
  const telescope = `<g transform="translate(420 548) scale(.84)">${shadow(0, 0, 76, 10)}
${L("M2 -116 14 -24", INK, 12)}${L("M2 -116 14 -24", "var(--den-wo2)", 6)}${L("M0 -116-60 0M4 -116 64 0", INK, 13)}${L("M0 -116-60 0M4 -116 64 0", "var(--den-wo)", 7)}${L("M-30 -56 32 -56", INK, 4)}
${L("M-58 -2v4M62 -2v4", INK, 6)}${P("M-14 -132H16V-108H-14Z", IRON, 4)}<circle cx="18" cy="-118" r="5" fill="${STEEL}" ${K} stroke-width="2"/>
<g transform="translate(2 -146) rotate(-18)">${P("M-14 14h28v10h-28Z", IRON, 3)}
${P("M-96 -17H70V17H-96Z", PAPER, 5)}${F("M-94 4H68V15H-94Z", INK, 0.14)}${L("M-86 -9H60", "#fff", 4, 0.6)}
${P("M70 -22H114V22H70Z", GOLD, 5)}${F("M70 8H114V20H70Z", INK, 0.2)}${P("M112 0a5 19 0 1 0 .1 0Z", "#1a1840", 3)}
${P("M-52 -19H-40V19H-52Z", GOLD, 3)}${P("M28 -19H40V19H28Z", GOLD, 3)}
${P("M-118 -12H-96V12H-118Z", "#3a3a52", 4)}${P("M-134 -7H-118V7H-134Z", INK, 2)}${P("M-110 12h8v10h-8Z", STEEL, 2)}
${L("M-18 -17v-9M18 -17v-9", INK, 3)}${P("M-34 -36H32V-26H-34Z", "#3a3a52", 3)}${L("M-28 -33H26", "#fff", 2, 0.3)}</g></g>
<g transform="translate(290 526)">${shadow(0, 0, 50, 8)}${P("M-42 -66H42V0H-42Z", "var(--den-wo)", 5)}${F("M-40 -64H-26V-2H-40Z", INK, 0.2)}${L("M-40 -44H40M-40 -22H40", INK, 2.5, 0.5)}${L("M-30 -56h18M6 -34h22M-24 -12h14", INK, 1.5, 0.3)}${P("M-42 -66H-30V0H-42ZM30 -66H42V0H30Z", "var(--den-wo2)", 3)}
${P("M-26 -66v28l10-4 10 4v-28Z", "#26285a", 3)}<g fill="#fff"><circle cx="-20" cy="-58" r="1.8"/><circle cx="-12" cy="-52" r="1.8"/><circle cx="-18" cy="-46" r="1.5"/></g>${L("M-20 -58l8 6-6 6", "#fff", 1.2, 0.7)}
${P("M2 -66v-30c0-4 2-6 6-6h8c4 0 6 2 6 6v30Z", HOT, 3.5)}${P("M4 -102h16v-8h-16Z", PAPER, 3)}${L("M7 -94v22", "#fff", 2.5, 0.45)}${L("M2 -80h20", INK, 2, 0.4)}${P("M22 -66v-12h18v12Z", "#3a3a52", 3)}<circle cx="38" cy="-72" r="4" fill="${WARM}" ${K} stroke-width="2"/></g>`;

  // --- The light pole on the right, the bench, its cat and balloon.
  const pole = `${shadow(1336, 490, 24, 5)}${L("M1336 486V100", INK, 10)}${L("M1336 486V100", "#55537a", 4)}${L("M1338 480V110", "#fff", 1.5, 0.3)}${P("M1324 482H1348V492H1324Z", IRON, 3)}${P("M1328 300H1344V312H1328Z", IRON, 3)}<circle cx="1336" cy="100" r="7" fill="${INK}"/>`;
  const legL = "M-104 -42C-106 -22-110 -10-124 0";
  const bench = `<g transform="translate(1180 566)">${shadow(0, 2, 132, 12)}
${L("M-86 -50V-4M86 -50V-4", INK, 9)}${L("M-86 -50V-4M86 -50V-4", IRON, 4)}
${L("M-91 -60V-136M91 -60V-136", INK, 11)}${L("M-91 -60V-136M91 -60V-136", IRON, 5)}<circle cx="-91" cy="-140" r="7" fill="${IRON}" ${K} stroke-width="3"/><circle cx="91" cy="-140" r="7" fill="${IRON}" ${K} stroke-width="3"/>
${P("M-106 -134H106V-116H-106ZM-106 -108H106V-90H-106Z", "var(--den-wo)", 4)}${L("M-90 -127h30M-20 -123h40M40 -127h44M-70 -100h36M10 -97h56", INK, 1.5, 0.3)}${F("M-104 -122H104V-118H-104ZM-104 -96H104V-92H-104Z", INK, 0.2)}
${P("M-110 -72H110L118 -52H-118Z", "var(--den-wo)", 4)}${L("M-114 -62H114", INK, 2, 0.5)}${L("M-96 -68h40M20 -68h50", "#fff", 2, 0.25)}${P("M-120 -52H120V-42H-120Z", "var(--den-wo2)", 4)}
${L(`${legL}M104 -42C106 -22 110 -10 124 0`, INK, 12)}${L(`${legL}M104 -42C106 -22 110 -10 124 0`, IRON, 5)}
${L("M-110 -90C-122 -78-120 -62-110 -52M110 -90C122 -78 120 -62 110 -52", INK, 10)}${L("M-110 -90C-122 -78-120 -62-110 -52M110 -90C122 -78 120 -62 110 -52", IRON, 4)}
${P("M-126 -100H-92V-90H-126ZM92 -100H126V-90H92Z", "var(--den-wo)", 3.5)}
<g transform="rotate(-8 -64 -90)">${P("M-98 -112q-6-6 2-6 32 6 64 0 8 0 2 6 4 18 0 36 6 6-2 6-32-6-64 0-8 0-2-6-4-18 0-36Z", GOLD, 4)}${F("M-98 -84q32-6 64 0l4 8q-34-6-70 0Z", INK, 0.2)}${L("M-90 -108q24-4 48 0", "#fff", 3, 0.5)}${L("M-90 -94l20 3M-42 -94l-20 3M-66 -112v14M-66 -78v-10", INK, 1.5, 0.35)}<circle cx="-66" cy="-92" r="3.5" fill="${PAPER}" ${K} stroke-width="1.5"/></g>
<g transform="translate(46 -72)">${P("M-30 0c-8-20 6-34 30-34s40 12 36 30c-2 6-6 6-10 4Z", "#f4a259", 4)}${L("M-2 -32c4 8 4 16 0 22M12 -32c4 8 4 16 1 22M24 -26c2 6 2 12 0 16", "#c9702f", 3)}
${P("M30 -2c14 2 16 10 4 12-14 2-40 2-60 -6", "#f4a259", 4)}${F("M-20 -2c10 4 30 6 50 2l-2 6c-16 4-36 2-48-3Z", "#fff", 0.35)}
${P("M-46 -10c-6-18 2-30 18-30 14 0 22 10 20 24-2 10-12 14-22 14s-14-2-16-8Z", "#f4a259", 4)}${P("M-44 -30l-4-16 14 8ZM-22 -36l6-14 6 14Z", "#f4a259", 3.5)}${F("M-44 -32l-2-8 6 4ZM-18 -38l3-7 3 7Z", "#ff9db0", 0.9)}
${L("M-40 -18q4 4 8 0M-26 -18q4 4 8 0", INK, 2.5)}<path d="M-30 -11l3 2 3-2Z" fill="#ff7a9a"/><circle cx="-44" cy="-10" r="3.5" fill="#ff9db0" opacity=".7"/><circle cx="-14" cy="-10" r="3.5" fill="#ff9db0" opacity=".7"/>
<g ${moves("den-zz", -0.7)} fill="#fff" ${K} stroke-width="2"><circle cx="-6" cy="-52" r="5"/><circle cx="6" cy="-66" r="3.5"/></g></g>
${P("M96 -100v-16h18v16Z", PAPER, 3)}${L("M114 -112c6 0 6 8 0 8", INK, 3)}${P("M96 -110h18v4h-18Z", GOLD, 0)}<g ${moves("den-steam", -0.6)}>${L("M105 -124c4-6-4-10 0-16", "#fff", 3)}</g></g>
<g ${moves("den-sway-slow den-from-foot", -1.4)}>${L("M1271 340c-6 16 6 30 0 44s6 28 0 42", INK, 2)}${P("M1271 266c-18 0-28 14-28 30 0 18 14 32 28 36 14-4 28-18 28-36 0-16-10-30-28-30Z", HOT, 4)}${P("M1265 340l6-8 6 8Z", HOT, 2.5)}${L("M1256 284c3-6 8-9 13-10", "#fff", 4, 0.7)}</g>`;

  // --- A lantern on a crate, the air-con unit.
  const crateT = `<g transform="translate(1446 418)"><circle cx="0" cy="-90" r="54" fill="url(#den-glow)" opacity=".7"/>${P("M-14 -60H14V-64H-14Z", IRON, 3)}${P("M-12 -64V-102H12V-64Z", WARM, 3.5)}<g ${moves("den-flicker", -0.3)}>${P("M0 -96c-6 8-6 14 0 18 6-4 6-10 0-18Z", "#ff9f3a", 2)}</g>${L("M-12 -83H12M0 -102V-64", INK, 2, 0.4)}${P("M-16 -102H16L10 -110H-10Z", IRON, 3)}${L("M-6 -110a6 6 0 0 1 12 0", INK, 3)}
</g>`;
  const fan = Array.from(
    { length: 3 },
    (_, i) =>
      `<path transform="rotate(${i * 120} 1516 420)" d="M1516 420c-4-14 2-30 14-34 6 10 2 26-14 34Z" fill="#c9c6e0" ${K} stroke-width="2.5"/>`,
  ).join("");
  let vents = "";
  for (let y = 382; y < 468; y += 11) vents += `M1414 ${y}H1464`;
  const ac = `${shadow(1494, 486, 110, 8)}${P("M1398 360H1592V484H1398Z", STEEL, 5)}<rect x="1400" y="362" width="190" height="120" fill="url(#den-ht)" opacity=".6"/>${F("M1400 362H1416V482H1400Z", INK, 0.2)}${L("M1404 366H1588", "#fff", 3, 0.4)}
${L(vents, INK, 3, 0.55)}${L(
    vents.replace(/(\d+)H1464/g, (_m, y) => `${+y + 3}H1464`),
    "#fff",
    1.5,
    0.3,
  )}
<circle cx="1516" cy="420" r="44" fill="#3a3854" ${K} stroke-width="4"/><g ${moves("den-spin")}>${fan}</g><circle cx="1516" cy="420" r="7" fill="${STEEL}" ${K} stroke-width="2.5"/>${L("M1472 420H1560M1516 376V464", INK, 2)}<circle cx="1516" cy="420" r="30" fill="none" ${K} stroke-width="2"/><circle cx="1516" cy="420" r="44" fill="none" ${K} stroke-width="4"/>
${P(neonStar(1440, 470, 9), GOLD, 2.5)}${P("M1574 378c-8-6-10-12-6-15 3-2 6-1 6 2 0-3 3-4 6-2 4 3 2 9-6 15Z", HOT, 2)}
${P("M1410 484v6h20v-6M1560 484v6h20v-6", IRON, 3)}${L("M1398 452h-22V484", INK, 9)}${L("M1398 452h-22V484", "#d08a4a", 4)}`;

  // --- The planter (with a watering can and fireflies), put back against
  // the parapet behind the party (placed); the monstera back in the far
  // corner, by the parapet too (owner, 5 Dec).
  const bush = (x: number, y: number, s: number, c: string) =>
    P(
      `M${x - 34 * s} ${y}c${-8 * s} ${-26 * s} ${8 * s} ${-44 * s} ${26 * s} ${-36 * s}c${6 * s} ${-18 * s} ${34 * s} ${-18 * s} ${38 * s} 0c${18 * s} ${-4 * s} ${30 * s} ${16 * s} ${22 * s} ${36 * s}Z`,
      c,
      3.5,
    );
  const tomato = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="11" fill="${HOT}" ${K} stroke-width="3"/>${P(`M${x - 6} ${y - 10}l6 4 6-4-3 6h-6Z`, "#3f8a3e", 1.5)}<circle cx="${x - 4}" cy="${y - 2}" r="3" fill="#fff" opacity=".6"/>`;
  const planter = `${shadow(170, 714, 150, 10)}
${L("M232 630V474", INK, 8)}${L("M232 630V474", "#c9a46a", 3)}
<g ${moves("den-sway-slow den-from-foot", -0.8)}>${L("M232 620c-20-30 10-60-6-100M232 590c24-20 8-50 22-70", "#3f8a3e", 4)}${leaf(176, 544, 0.8, "#5fae5a")}${leaf(236, 520, 0.7, "#7cc46a")}${leaf(196, 494, 0.6, "#5fae5a")}${leaf(240, 566, 0.7, "#7cc46a")}${tomato(214, 560)}${tomato(254, 538)}${tomato(226, 508)}</g>
${bush(90, 632, 1, "#4f9e4a")}${bush(144, 632, 0.8, "#6dbb5c")}${L("M70 620c8-6 16-6 22 0M120 614c6-4 12-4 18 0", INK, 1.5, 0.35)}
${P("M30 628H310V712H30Z", "var(--den-wo)", 5)}${P("M36 628H304L300 638H40Z", "#4a3326", 3)}${F("M32 630H50V710H32Z", INK, 0.2)}${L("M34 660H306M34 688H306", INK, 2.5, 0.5)}${L("M60 646h40M160 674h60M90 700h50M220 648h30", INK, 1.5, 0.3)}${L("M44 644H296", "#fff", 2.5, 0.25)}
${P("M30 628H46V712H30ZM294 628H310V712H294Z", "var(--den-wo2)", 3)}<g fill="${INK}"><circle cx="38" cy="644" r="2"/><circle cx="38" cy="698" r="2"/><circle cx="302" cy="644" r="2"/><circle cx="302" cy="698" r="2"/></g>
<g transform="translate(350 712)">${shadow(0, 0, 40, 6)}${P("M-26 0V-40c0-6 4-8 10-8h20c6 0 10 2 10 8V0Z", MINT, 4)}${P("M14 -30l30-26 4 6-28 26Z", MINT, 3.5)}${P("M42 -60l10-6 4 12-10 2Z", "#3f8a3e", 2.5)}${L("M-20 -48c0-20 30-20 30 0", INK, 5)}${F("M-24 -10H14V-2H-24Z", INK, 0.15)}${L("M-18 -40v30", "#fff", 3, 0.45)}</g>
${[
  [150, 560, 0],
  [250, 470, -2.4],
  [80, 520, -4.7],
]
  .map(
    ([x, y, d]) =>
      `<g ${moves("den-mote", d)}><circle cx="${x}" cy="${y}" r="16" fill="url(#den-glow)"/><circle cx="${x}" cy="${y}" r="4" fill="#fff4a0" ${K} stroke-width="1.5"/></g>`,
  )
  .join("")}`;
  const mleaf = (a: number, s: number, c: string) =>
    `<g transform="rotate(${a}) scale(${s})">${P("M0 0C-46 -10-62 -64-40 -100-20 -126 20 -126 40 -100 62 -64 46 -10 0 0Z", c, 4.5)}${L("M0 -4V-112M0 -30-32 -54M0 -54-38 -84M0 -30 32 -54M0 -54 38 -84M0 -80-20 -104M0 -80 20 -104", INK, 2, 0.4)}${L("M-30 -104c10-10 20-12 26-10", "#fff", 3, 0.4)}</g>`;
  const monstera = `<g transform="translate(1520 500) scale(.66)">${shadow(0, 0, 70, 9)}<g ${moves("den-sway-slow den-from-foot", -2.3)}><g transform="translate(0 -96)">${L("M0 0-50 -60M0 0 56 -50M0 0 6 -96M0 0-10 -40", "#3f8a3e", 5)}<g transform="translate(-50 -60)">${mleaf(-38, 0.9, "#4f9e4a")}</g><g transform="translate(56 -50)">${mleaf(42, 0.85, "#5fae5a")}</g><g transform="translate(6 -96)">${mleaf(4, 1, "#6dbb5c")}</g></g></g>
${P("M-58 -98H58L46 0H-46Z", "#c8643c", 5)}${P("M-64 -110H64V-92H-64Z", "#d97a4e", 5)}${F("M-56 -90H-34L-28 -2H-44Z", INK, 0.2)}${L("M30 -84 26 -14", "#fff", 5, 0.35)}${L("M-50 -60H50", INK, 2, 0.3)}<path d="M-52 -40h104" stroke="${GOLD}" stroke-width="8"/>${L("M-52 -44h104M-52 -36h104", INK, 2)}</g>`;

  // --- Little things: a skateboard, a pizza box, sneakers, a heart tag.
  const wheel = (x: number, y: number) =>
    `<circle cx="${x}" cy="${y}" r="6" fill="${GOLD}" ${K} stroke-width="2.5"/>`;
  const skate = `${shadow(1034, 574, 26, 5)}<g transform="translate(1040 518) rotate(-74)">${P("M-60 -13H60a13 13 0 0 1 0 26H-60a13 13 0 0 1 0-26Z", "#7c5cff", 4)}${F("M-60 4H64a10 10 0 0 1-4 9H-60a12 12 0 0 1-12-9Z", INK, 0.2)}${P(neonStar(0, 0, 9), GOLD, 2)}${L("M-20 -7h-26", "#fff", 3, 0.45)}${P("M-46 -6h12v12h-12ZM34 -6h12v12h-12Z", STEEL, 2.5)}${L("M-40 -17V17M40 -17V17", INK, 4)}${wheel(-40, -17)}${wheel(-40, 17)}${wheel(40, -17)}${wheel(40, 17)}</g>`;
  const pizza = `<g transform="translate(1262 646)">${shadow(0, 2, 64, 8)}${P("M-44 -28H44L40 -86H-40Z", "#d9a86a", 4)}${F("M-40 -82H40L41 -70H-41Z", INK, 0.12)}<circle cx="0" cy="-57" r="13" fill="none" stroke="${HOT}" stroke-width="4"/>${L("M-6 -60h12M-2 -52h4", HOT, 3)}${P("M-54 0H54L44 -28H-44Z", "#e6b97c", 4)}${P("M-38 -6H38L32 -24H-32Z", "#c98f52", 2.5, `stroke-opacity=".5"`)}${P("M-34 -10c4-14 64-14 68 0-10 4-58 4-68 0Z", GOLD, 3)}${P("M0 -15 30 -11 26 -7Z", "#c98f52", 0)}<g fill="${HOT}"><circle cx="-18" cy="-12" r="3.5"/><circle cx="4" cy="-17" r="3"/><circle cx="-4" cy="-9" r="3"/></g>${L("M-50 -2H50", "#fff", 2, 0.3)}</g>
<g transform="translate(1340 640) rotate(-14)">${P("M0 0L34 -10 30 6Z", GOLD, 3)}${L("M33 -10l-1 16", "#c98f52", 5)}<circle cx="14" cy="-1" r="3" fill="${HOT}"/></g>`;
  const shoe = (x: number, y: number) =>
    `<g transform="translate(${x} ${y})">${P("M0 0V-12c0-4 4-6 8-6 4 6 14 8 22 10 6 2 8 6 8 8Z", "#f6f2ea", 3)}${P("M-1 0H39V4H-1Z", GOLD, 2.5)}${L("M10 -12l6 4M13 -15l6 4", INK, 1.5, 0.6)}</g>`;
  const extras = `${shoe(26, 498)}${shoe(40, 510)}
${L("M40 418c-10-10-12-18-6-22 4-3 8-1 10 3 2-4 6-6 10-3 6 4 4 12-14 22ZM34 420v12M48 418v18", "#ff5fa2", 4)}`;
  return svg(
    `<defs><pattern id="den-rw" width="22" height="26" patternUnits="userSpaceOnUse"><rect x="6" y="6" width="10" height="13" fill="#141331"/><rect x="6" y="6" width="10" height="3" fill="#fff" fill-opacity=".08"/></pattern><pattern id="den-brick" width="44" height="22" y="410" patternUnits="userSpaceOnUse"><path d="M0 .5H44M0 11.5H44M11 0V11M33 11V22" fill="none" stroke="${INK}" stroke-opacity=".38" stroke-width="2.5"/><path d="M1 2.5H10M23 13.5H32" stroke="#fff" stroke-opacity=".12" stroke-width="2"/></pattern><pattern id="den-rdot" width="17" height="19" patternUnits="userSpaceOnUse"><rect x="4" y="5" width="3" height="4" fill="${GOLD}" fill-opacity=".35"/><rect x="11" y="13" width="3" height="4" fill="${GOLD}" fill-opacity=".18"/></pattern><linearGradient id="den-rnight" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="460"><stop offset="0" stop-color="#14152e"/><stop offset=".7" stop-color="#2c2453"/><stop offset="1" stop-color="#4a3470"/></linearGradient><linearGradient id="den-rhz" gradientUnits="userSpaceOnUse" x1="0" y1="190" x2="0" y2="430"><stop offset="0" stop-color="#ff6fa3" stop-opacity="0"/><stop offset="1" stop-color="#ff9b73" stop-opacity=".42"/></linearGradient><linearGradient id="den-rsp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a" stop-opacity=".45"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></linearGradient></defs>
<rect ${WIDE} y="${Y0}" height="${460 - Y0}" fill="url(#den-rnight)"/>${fallback("sky", `<rect ${WIDE} y="190" height="240" fill="url(#den-rhz)"/>`)}${paintSlot("sky", ROOF_SKY)}${stars}${shoot}
${moon}${clouds}${plane}
<path d="${far}${farL}" fill="#3a3072"/><path d="${far}${farL}" fill="url(#den-rdot)"/>
<circle cx="800" cy="430" r="420" fill="url(#den-tint)" opacity=".35"/>
${city}${L(rims, "#fff", 3, 0.12)}${tower}${billboard}${catSign}${mast}
<g transform="translate(1548 330)">${L("M0 0V-150M-18 -70h36M-12 -108h24", INK, 4)}<circle ${moves("den-beacon", -0.9)} cx="0" cy="-154" r="14" fill="${HOT}" opacity=".5"/><circle cx="0" cy="-154" r="6" fill="${HOT}" ${K} stroke-width="2"/></g>
${rail}${parapet}${placed(pizza, [1262, 652], [700, 396], 0.78)}${ground(floor)}
${hut}${placed(ac + crateT, [1494, 490], [156, 222], 0.58)}${placed(telescope, [420, 556], [-110, 497], 0.92)}${pole}${placed(bench + skate, [1180, 578], [1616, 497], 0.9)}${extras}
${bulbs(226, 1336, 104, 22, 15, [GOLD, "#ff9d8a", PAPER, "#9fe8ff"], true)}
${placed(planter, [170, 724], [1830, 497], 0.68)}${placed(monstera, [1520, 500], [-320, 500])}`,
    {
      w: "#2a2f4a",
      wd: "#171a2c",
      wh: "#4a5175",
      wo: "#6b5a4a",
      wo2: "#3e342b",
    },
  );
}
