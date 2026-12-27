/**
 * Snow cabin (level 15): walls of round logs with light chinking, knots
 * and cut log ends at the corners, under a dark ceiling beam. Left, a
 * fieldstone fireplace whose chimney climbs to the ceiling: an arched
 * firebox with a voussoir ring and keystone, logs on andirons over glowing
 * embers, a raised stone hearth, a fire-tool stand and a wicker log basket.
 * On its timber mantel, under a pine garland with berries: a steaming mug, a
 * photo with a heart, a snow globe and a candle; a wreath hangs on the
 * chimney and two knitted stockings on brass hooks. High across the middle,
 * a twine of knitted mittens on clothespins between two nails, with only the
 * armchair low under it. Right, a frosted window on a snowy pine wood
 * at dusk (far mountains, a tiny cabin with a lit window, a snowman in the
 * gold scarf) between plaid curtains on a brass rod, a side table with an
 * oil lantern and books under it; a peg rail with a beanie and a scarf,
 * crossed snowshoes on the wall past them. The party stands on a big
 * braided rug in the middle of the floor (owner, 6 Dec), and what stands on
 * the floor waits out past its ends, by the wall (owner, 4 and 6 Dec): at
 * the right the side table under the peg rail and a tufted leather armchair
 * with a knitted throw, a cushion and the cat asleep on its seat, its yarn
 * rolled off; at the left the log basket by the fire tools and the skis
 * under a shelf of jam jars. Over it all, dark ceiling boards and round
 * crossbeams, the chimney whole before them all the way up.
 * The most alive of the paid dens' start: the fire dances and its light
 * breathes on the wall and the floor, sparks rise, two layers of snow fall
 * outside, smoke rises from the far chimney, a star twinkles, steam curls off
 * the mug, the candle and the lanterns waver, the mittens sway, the cat
 * breathes and dreams.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  LIT,
  MINT,
  PAPER,
  falling,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
  woodFloor,
  ground,
  placed,
  WIDE,
  X0,
  X1,
  Y0,
  paintSlot,
  fallback,
  type PaintRect,
} from "../kit";

const CHINK = "#e8d8b8",
  CUT = "#dcae74",
  MORTAR = "#6c625a",
  GREYS = ["#a89e92", "#bcb2a5", "#958b80", "#c8bcaa"],
  PINE = "#2f6a4a",
  PINE_L = "#4b8a5f",
  BRASS = "#e2b04a",
  CREAM = "#f6ecd6";

/** Round logs stacked up the wall, the chinking showing between them. */
function logWall() {
  const r = rng(7);
  let logs = "",
    tone = "",
    lit = "",
    dark = "",
    grain = "",
    knots = "",
    knotIn = "",
    ends = "",
    rings = "";
  for (let row = 0; row < 10; row++) {
    const y = 34 + row * 43;
    logs += `<rect x="${X0 - 40}" y="${y + 2}" width="${X1 - X0 + 80}" height="40" rx="20" class="wo" ${K} stroke-width="3.5"/>`;
    if (row % 2) tone += `M${X0} ${y + 4}H${X1}v36H${X0}Z`;
    lit += `M${X0} ${y + 7}H${X1}v6H${X0}Z`;
    dark += `M${X0} ${y + 30}H${X1}v10H${X0}Z`;
    for (let x = r() * 120; x < 1600; x += 120 + r() * 170) {
      const L = 40 + r() * 70,
        yy = n(y + 16 + r() * 12);
      grain += `M${n(x)} ${yy}q${n(L / 2)} ${r() > 0.5 ? 3 : -3} ${n(L)} 0`;
    }
    for (let k = 0; k < 2; k++) {
      const x = n(80 + r() * 1440),
        yy = n(y + 18 + r() * 8);
      if (x > 170 && x < 560) continue;
      knots += `M${x - 9} ${yy}a9 6 0 1 0 18 0a9 6 0 1 0 -18 0Z`;
      knotIn += `M${x - 3} ${yy}a3 2 0 1 0 6 0a3 2 0 1 0 -6 0Z`;
    }
    // The cut log ends mark the room's corners, out past the old box
    // (the camera shows the wall running on with a party).
    for (const x of [X0 + 4, X1 - 4]) {
      ends += `M${x - 21} ${y + 22}a21 20 0 1 0 42 0a21 20 0 1 0 -42 0Z`;
      rings += `M${x - 11} ${y + 22}a11 10 0 1 0 22 0a11 10 0 1 0-22 0Z`;
    }
  }
  // The grain and knots repeat a box to each side, so the wall's pattern
  // inside the old box stays as it was.
  const thrice = (attrs: string, d: string) =>
    [0, -1600, 1600]
      .map(
        (dx) =>
          `<path${dx ? ` transform="translate(${dx} 0)"` : ""} d="${d}" ${attrs}/>`,
      )
      .join("");
  return `<rect ${WIDE} y="0" height="460" fill="${CHINK}"/><path d="M${X0} 40H${X1}" ${K} stroke-opacity=".2" stroke-width="2"/>${logs}
<path d="${tone}" class="wo2" opacity=".22"/><path d="${lit}" fill="#fff" opacity=".2"/><path d="${dark}" fill="${INK}" opacity=".16"/>
${thrice(`fill="none" ${K} stroke-opacity=".28" stroke-width="2" stroke-linecap="round"`, grain)}
${thrice(`class="wo2" ${K} stroke-width="2"`, knots)}${thrice(`fill="${INK}" opacity=".5"`, knotIn)}
<path d="${ends}" fill="${CUT}" ${K} stroke-width="3.5"/><path d="${rings}" fill="none" ${K} stroke-opacity=".4" stroke-width="2"/>
${ceiling()}
<rect ${WIDE} y="0" height="36" class="wo2" ${K} stroke-width="4"/><path d="M${X0} 9H${X1}" stroke="#fff" stroke-opacity=".14" stroke-width="3"/>${thrice(`fill="none" ${K} stroke-opacity=".3" stroke-width="2"`, "M60 22q300-6 600 0t600 0 340 0")}<rect ${WIDE} y="36" height="12" fill="${INK}" opacity=".16"/>`;
}

/**
 * The ceiling over the top beam, seen when the camera pulls back: dark
 * boards running at you (the floor's seams, mirrored) under two round
 * crossbeams.
 */
function ceiling() {
  const wide = -Y0 / 260;
  let seams = "";
  for (let i = -19; i <= 19; i++)
    seams += `M${800 + i * 66} 0L${n(800 + i * (66 + 170 * wide))} ${Y0}`;
  const beam = (y: number, h: number) =>
    `<rect x="${X0 - 40}" y="${y}" width="${X1 - X0 + 80}" height="${h}" rx="${h / 2}" class="wo" ${K} stroke-width="3.5"/><path d="M${X0} ${y + 6}H${X1}" stroke="#fff" stroke-opacity=".2" stroke-width="5"/><path d="M${X0} ${y + h - 7}H${X1}" ${K} stroke-opacity=".2" stroke-width="7"/>`;
  return `<rect class="wo2" ${WIDE} y="${Y0}" height="${-Y0}"/><rect ${WIDE} y="${Y0}" height="${-Y0}" fill="${INK}" opacity=".22"/><path d="${seams}" ${K} stroke-opacity=".35" stroke-width="3"/>${beam(-128, 44)}${beam(-268, 52)}`;
}

/** Fieldstones in rows, mortar between, each lit on its upper edge. */
function masonry(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  seed: number,
  arch = false,
) {
  const top = (x: number) =>
      352 - Math.sqrt(Math.max(0, 110 ** 2 - (x - 360) ** 2)),
    hidden = (a: number, b: number, y: number) =>
      arch && a > 252 && b < 468 && y > top(a) && y > top(b);
  const r = rng(seed),
    st = ["", "", "", ""];
  let hi = "";
  for (let y = y0, row = 0; y < y1; y += 32, row++) {
    const h = Math.min(32, y1 - y);
    let x = x0 - (row % 2 ? 14 + r() * 18 : 0);
    while (x < x1) {
      const w = 46 + r() * 38,
        xa = Math.max(x, x0),
        xb = Math.min(x + w, x1);
      if (xb - xa > 14 && h > 12 && !hidden(xa, xb, y)) {
        const w2 = n(xb - xa - 18),
          h2 = h - 18;
        st[Math.floor(r() * 4)] +=
          `M${n(xa + 9)} ${y + 2}h${w2}a7 7 0 0 1 7 7v${h2}a7 7 0 0 1-7 7h${-w2}a7 7 0 0 1-7-7v${-h2}a7 7 0 0 1 7-7Z`;
        // The light stops at the stone's round corner, on the narrow ones too.
        hi += `M${n(xa + 9)} ${y + 7}h${n(Math.max(0, Math.min((xb - xa) * 0.4, xb - xa - 18)))}`;
      }
      x += w;
    }
  }
  return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${MORTAR}" ${K} stroke-width="5"/>${st.map((d, i) => `<path d="${d}" fill="${GREYS[i]}" ${K} stroke-width="2.5"/>`).join("")}<path d="${hi}" stroke="#fff" stroke-opacity=".4" stroke-width="3" stroke-linecap="round"/><rect x="${x1 - 26}" y="${y0}" width="26" height="${y1 - y0}" fill="${INK}" opacity=".14"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="url(#den-ht)" opacity=".5"/><rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" ${K} stroke-width="5"/>`;
}

/**
 * The chimney: one stack of stone from behind the mantel (y 194 to 228) up
 * past the top of the drawing, before the wall's top beam and every beam of
 * the ceiling alike. Drawn in two with the beam between, it looked cut
 * through once the camera pulled back. Its shadow falls on all it passes.
 */
function chimney() {
  const [x0, x1] = [214, 506];
  return `<rect x="${x1}" y="${Y0}" width="14" height="${196 - Y0}" fill="${INK}" opacity=".16"/><g data-whole="chimney">${masonry(x0, x1, Y0, 212, 3)}</g>`;
}

function fireplace() {
  const r = rng(11);
  const cx = 360,
    cy = 352,
    R0 = 88,
    R1 = 110;
  let ring = "";
  for (let a = 180; a <= 360; a += 15) {
    const t = (a * Math.PI) / 180;
    ring += `M${n(cx + Math.cos(t) * R0)} ${n(cy + Math.sin(t) * R0)}L${n(cx + Math.cos(t) * R1)} ${n(cy + Math.sin(t) * R1)}`;
  }
  let soot = "";
  for (let y = 300; y < 446; y += 16) soot += `M300 ${y}H420`;
  for (let y = 300, k = 0; y < 446; y += 16, k++)
    for (let x = 316 + (k % 2) * 16; x < 420; x += 32) soot += `M${x} ${y}v16`;
  let sparks = "";
  for (let i = 0; i < 6; i++)
    sparks += `<circle ${moves("den-spark", -i * 0.4)} cx="${n(326 + r() * 70)}" cy="${n(410 + r() * 20)}" r="${n(2.5 + r() * 2)}" fill="${GOLD}"/>`;
  const log = (x: number, y: number, len: number, rot: number) =>
    `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="${-len / 2}" y="-11" width="${len}" height="22" rx="10" fill="#6e4229" ${K} stroke-width="3"/><path d="M${-len / 2 + 14} -4h${len * 0.4}M${-len / 2 + 30} 4h${len * 0.5}" ${K} stroke-opacity=".4" stroke-width="2"/><ellipse cx="${len / 2 - 4}" cy="0" rx="8" ry="11" fill="${CUT}" ${K} stroke-width="3"/><ellipse cx="${len / 2 - 4}" cy="0" rx="3.5" ry="5" fill="none" ${K} stroke-opacity=".5" stroke-width="1.5"/><path d="M${-len / 2 + 6} 5h${len - 20}" stroke="#ff7a2f" stroke-opacity=".7" stroke-width="3"/></g>`;
  const fire = `<path d="M${cx - R0} 460V${cy}a${R0} ${R0} 0 0 1 ${2 * R0} 0V460Z" fill="#221a1c"/>
<path d="M300 446V362a60 60 0 0 1 120 0V446Z" fill="#352a2b"/><path d="${soot}" stroke="#4a3b3a" stroke-width="2"/><path d="M272 460l28-14h120l28 14Z" fill="#45352f"/><path d="M300 446L272 460M420 446l28 14M300 362v84M420 362v84" ${K} stroke-opacity=".5" stroke-width="2"/>
<ellipse cx="${cx}" cy="448" rx="74" ry="10" fill="#ff7a2f"/><path d="M312 446h6M336 450h8M372 447h6M396 450h8" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
<g ${moves("den-flicker")}><path d="M296 446c-14-40 14-58 12-96 28 28 22 50 34 62 2-44 26-62 22-104 34 42 50 84 36 112 10-12 12-26 10-40 22 22 24 48 10 66Z" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/></g>
<g ${moves("den-flicker", -0.37)}><path d="M318 446c-6-26 14-38 12-60 18 16 18 32 20 40 4-26 18-36 18-58 22 30 30 56 22 78Z" fill="#ff9d4a"/></g>
<g ${moves("den-flicker", -0.81)}><path d="M336 446c-2-16 10-24 8-38 12 10 14 22 12 30 4-10 10-16 10-26 12 16 14 26 8 34Z" fill="${GOLD}"/></g>
${sparks}
${log(346, 440, 120, -6)}${log(376, 446, 112, 7)}
<path d="M300 456v-20M420 456v-20" ${K} stroke-width="7" stroke-linecap="round"/><path d="M290 452h140" ${K} stroke-width="6" stroke-linecap="round"/><circle cx="300" cy="432" r="6" fill="${INK}"/><circle cx="420" cy="432" r="6" fill="${INK}"/>
<path d="M${cx - R1} ${cy}A${R1} ${R1} 0 0 1 ${cx + R1} ${cy}H${cx + R0}A${R0} ${R0} 0 0 0 ${cx - R0} ${cy}Z" fill="#b9b0a3" ${K} stroke-width="4" stroke-linejoin="round"/><path d="${ring}" ${K} stroke-width="2.5"/><path d="M${cx - 100} ${cy - 8}A100 100 0 0 1 ${cx - 40} ${cy - 92}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
<path d="M${cx - 14} ${cy - R1 - 6}h28l-5 30h-18Z" fill="#cfc6b8" ${K} stroke-width="3.5" stroke-linejoin="round"/>
<path d="M${cx - R0} 460V${cy}M${cx + R0} 460V${cy}" ${K} stroke-width="4"/>`;
  // Mantel, garland and what stands on it.
  let garland = "",
    berries = "";
  for (let x = 152; x < 572; x += 22) {
    garland += `M${x} 196q11-16 22 0`;
    if ((x / 22) % 2 < 1) berries += `M${x + 8} 190a3.5 3.5 0 1 0 0.1 0`;
  }
  const stocking = (x: number, c: string, flip: number) =>
    `<g transform="translate(${x} 228) scale(${flip} 1)"><path d="M0 0v8" ${K} stroke-width="3"/><path d="M-15 18h30v44c0 10-4 14-12 18l-24 12c-14 6-22-12-8-18l14-6Z" fill="${c}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M3 66c0 8-3 10-9 13l-15 7c-8 3-11-6-5-9" fill="${CREAM}" opacity=".9"/><path d="M-12 36h24M-12 48h24" stroke="${CREAM}" stroke-width="3" stroke-dasharray="4 4"/><rect x="-19" y="6" width="38" height="16" rx="7" fill="${CREAM}" ${K} stroke-width="3"/><path d="M-12 10v8M-4 10v8M4 10v8M12 10v8" ${K} stroke-opacity=".25" stroke-width="2"/></g>`;
  const mantel = `<rect x="146" y="226" width="428" height="10" fill="${INK}" opacity=".25"/>
<path d="M170 226h28v8q0 22-14 32q-14-10-14-32ZM522 226h28v8q0 22-14 32q-14-10-14-32Z" class="wo2" ${K} stroke-width="3.5" stroke-linejoin="round"/>
<rect x="146" y="194" width="428" height="34" rx="3" class="wo2" ${K} stroke-width="5"/><path d="M152 200H568" stroke="#fff" stroke-opacity=".22" stroke-width="3"/><path d="M160 212q120-6 240 0t160 0M180 220q100 4 200 0" fill="none" ${K} stroke-opacity=".35" stroke-width="2"/><ellipse cx="452" cy="214" rx="7" ry="4" fill="none" ${K} stroke-opacity=".45" stroke-width="2"/>
${stocking(222, HOT, 1)}${stocking(498, GOLD, -1)}
<g transform="translate(200 194)"><rect x="-15" y="-36" width="30" height="36" rx="4" fill="${CREAM}" ${K} stroke-width="3"/><path d="M15 -28a10 10 0 0 1 0 18" fill="none" ${K} stroke-width="3.5"/><path d="M-15 -22h30" stroke="${HOT}" stroke-width="5"/><path d="M-15 -24.5h30M-15 -19.5h30" ${K} stroke-width="1.5"/><path d="M-9 -32v24" stroke="#fff" stroke-width="3" opacity=".6"/><g ${moves("den-steam")}><path d="M-5 -44c4-6-4-10 0-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><g ${moves("den-steam", -1.1)}><path d="M6 -44c4-6-4-10 0-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>
<g transform="translate(272 194) rotate(-4)"><rect x="-24" y="-52" width="48" height="52" rx="3" fill="${BRASS}" ${K} stroke-width="3"/><rect x="-17" y="-45" width="34" height="38" fill="#a8e1f6" ${K} stroke-width="2"/><path d="M0 -14c-12-8-12-20-4-21 3 0 4 2 4 4 0-2 1-4 4-4 8 1 8 13-4 21Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M-17 -12q10-10 34-4V-7h-34Z" fill="#fff" opacity=".8"/></g>
<g transform="translate(446 194)"><circle cx="0" cy="-26" r="20" fill="#d6f1fb" opacity=".75"/><path d="M0 -40l8 14h-5l7 10h-20l7-10h-5Z" fill="${PINE}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M-12 -12q12-6 24 0" fill="#fff" ${K} stroke-width="1.5"/><circle cx="-6" cy="-32" r="1.6" fill="#fff"/><circle cx="8" cy="-36" r="1.6" fill="#fff"/><circle cx="6" cy="-20" r="1.6" fill="#fff"/><circle cx="0" cy="-26" r="20" fill="none" ${K} stroke-width="3"/><path d="M-11 -38a14 14 0 0 1 8-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M-18 -8h36l-4 8h-28Z" class="wd" ${K} stroke-width="3" stroke-linejoin="round"/></g>
<g transform="translate(524 194)"><path d="M-14 0h28l-4-8h-20Z" fill="${BRASS}" ${K} stroke-width="3" stroke-linejoin="round"/><rect x="-7" y="-46" width="14" height="38" fill="${CREAM}" ${K} stroke-width="3"/><path d="M-7 -40q4 4 3 12" fill="none" stroke="#fff" stroke-width="2.5" opacity=".8"/><circle ${moves("den-glow", -0.4)} cx="0" cy="-58" r="30" fill="url(#den-glow)"/><g ${moves("den-flicker", -0.2)}><path d="M0 -46c-8-10 0-20 0-26 8 8 8 18 0 26Z" fill="${GOLD}" ${K} stroke-width="2"/></g></g>
<path d="${garland}" fill="${PINE}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="${garland}" fill="none" stroke="${PINE_L}" stroke-width="2" transform="translate(0 -3) scale(1 1)" opacity=".8"/><path d="${berries}" fill="${HOT}" ${K} stroke-width="1.5"/>`;
  // A wreath on the chimney, hung from a nail by a ribbon.
  const wreathArt = `<circle cx="360" cy="100" r="4" fill="${INK}"/><path d="M360 100l-8 16M360 100l8 16" stroke="${HOT}" stroke-width="4"/><circle cx="366" cy="150" r="40" fill="${INK}" opacity=".18"/><circle cx="360" cy="144" r="30" fill="none" ${K} stroke-width="26"/><circle cx="360" cy="144" r="30" fill="none" stroke="${PINE}" stroke-width="20"/><circle cx="360" cy="144" r="36" fill="none" stroke="${PINE_L}" stroke-width="6" stroke-dasharray="7 9"/><circle cx="360" cy="144" r="25" fill="none" stroke="${PINE_L}" stroke-width="5" stroke-dasharray="6 8" stroke-dashoffset="4"/><circle cx="360" cy="144" r="30" fill="none" ${K} stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 9"/><circle cx="338" cy="164" r="4" fill="${HOT}" ${K} stroke-width="1.5"/><circle cx="384" cy="160" r="4" fill="${HOT}" ${K} stroke-width="1.5"/><circle cx="378" cy="170" r="4" fill="${HOT}" ${K} stroke-width="1.5"/><circle cx="346" cy="120" r="4" fill="${GOLD}" ${K} stroke-width="1.5"/><path d="M360 116l-16-8v18ZM360 116l16-8v18Z" fill="${HOT}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M356 118l-6 22 6-4 4 6 0-24ZM364 118l6 22-6-4-4 6 0-24Z" fill="${HOT}" ${K} stroke-width="2" stroke-linejoin="round"/><circle cx="360" cy="116" r="5" fill="${HOT}" ${K} stroke-width="2.5"/>`;
  return `<circle ${moves("den-glow")} cx="360" cy="400" r="320" fill="url(#den-fire)"/>
${chimney()}${masonry(168, 552, 226, 460, 5, true)}
${fire}${mantel}${wreathArt}`;
}

function mittens() {
  const at = [640, 720, 800, 880, 960],
    cols = [HOT, CREAM, GOLD, MINT, HOT],
    sag = (x: number) => 112 + Math.sin(((x - 600) / 400) * Math.PI) * 26;
  return `<path d="M600 112Q800 164 1000 112" fill="none" ${K} stroke-width="5"/><path d="M600 112Q800 164 1000 112" fill="none" stroke="${CUT}" stroke-width="2.5"/><circle cx="600" cy="112" r="5" fill="${INK}"/><circle cx="1000" cy="112" r="5" fill="${INK}"/>
${at
  .map((x, i) => {
    const y = n(sag(x)),
      f = i % 2 ? -1 : 1;
    return `<g ${moves("den-sway", -i * 0.45)}><g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M-14 8h28v32c0 14-6 22-15 22-12 0-17-8-17-18v-10c-6 0-12-6-10-12 2-5 8-6 12-2Z" fill="${cols[i]}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-6 30l4 4 4-4M-6 40l4 4 4-4" fill="none" stroke="${i === 1 ? HOT : CREAM}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="-15" y="4" width="30" height="12" rx="3" fill="${i === 1 ? HOT : CREAM}" ${K} stroke-width="2.5"/><path d="M-9 6v8M-3 6v8M3 6v8M9 6v8" ${K} stroke-opacity=".3" stroke-width="1.5"/><path d="M8 22v22" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/><path d="M-3 -6h6l2 14h-10Z" fill="${CUT}" ${K} stroke-width="2" stroke-linejoin="round"/></g></g>`;
  })
  .join("")}`;
}

/** A snow-laden pine (outside), at the size s. */
const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 8h8v12h-8Z" fill="#5a3a24" ${K} stroke-width="${n(2.5 / s)}"/><path d="M0 -92l30 50h-14l30 48h-92l30-48h-14Z" fill="${PINE}" ${K} stroke-width="${n(2.5 / s)}" stroke-linejoin="round"/><path d="M0 -92l12 20q-6 5-12 0-6 5-12 0ZM-16 -42h32l6 10q-8 6-14 0-6 6-12 0-6 6-12 0ZM-46 6h92l-4-6q-10 6-20 0-10 6-22 0-10 6-22 0-10 6-20 0Z" fill="#fff" ${K} stroke-width="${n(1.8 / s)}" stroke-linejoin="round"/><path d="M-6 -60l-10 14M-12 -18l-14 18" stroke="${PINE_L}" stroke-width="${n(3 / s)}" stroke-linecap="round"/></g>`;

function windowArt() {
  const r = rng(29);
  let big = "",
    small = "";
  for (let i = 0; i < 16; i++) big += `M${n(r() * 232)} ${n(r() * 200)}h.1`;
  for (let i = 0; i < 18; i++) small += `M${n(r() * 232)} ${n(r() * 200)}h.1`;
  big = `<path d="${big}" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
  small = `<path d="${small}" stroke="#fff" stroke-opacity=".8" stroke-width="3" stroke-linecap="round"/>`;
  const view = `<rect width="232" height="200" fill="url(#den-snow)"/>${paintSlot("view", CABIN_VIEW)}
${fallback("view", `<path d="M30 30h2M70 18h2M120 40h2M210 24h2M96 64h2" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>`)}<path ${moves("den-twinkle", -1)} d="M150 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff"/>
${fallback(
  "view",
  `<circle cx="186" cy="48" r="34" fill="#fff" opacity=".18"/><circle cx="186" cy="48" r="18" fill="${PAPER}" ${K} stroke-width="3"/><circle cx="180" cy="44" r="4" fill="${INK}" opacity=".1"/><circle cx="192" cy="54" r="3" fill="${INK}" opacity=".1"/>
<path d="M0 122L36 82l22 22 40-48 36 40 26-24 30 30 42-14V200H0Z" fill="#c4d4ee" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M36 82l-10 12 10-2 6 6 6-6ZM98 56l-14 18 12-4 6 6 8-6ZM160 74l-8 9 8 0 6 4Z" fill="#fff"/>
<path d="M0 150Q70 118 140 136T232 128V200H0Z" fill="#f4f8ff" ${K} stroke-width="3"/><path d="M20 146q50-20 100-12" fill="none" stroke="#a9c6e8" stroke-width="3" stroke-linecap="round"/>
<g transform="translate(168 132)"><rect x="-12" y="-12" width="24" height="14" class="wo" ${K} stroke-width="2"/><rect x="-4" y="-8" width="8" height="7" fill="${GOLD}" ${K} stroke-width="1.5"/><path d="M-16 -12l16-12 16 12Z" fill="#fff" ${K} stroke-width="2" stroke-linejoin="round"/><rect x="6" y="-24" width="5" height="9" fill="#7a4a2c" ${K} stroke-width="1.5"/><circle ${moves("den-smoke")} cx="9" cy="-30" r="4" fill="#fff" opacity=".8"/></g>
${pine(40, 168, 0.95)}${pine(214, 166, 0.75)}${pine(100, 170, 0.55)}`,
)}
<g transform="translate(140 176)"><circle cy="0" r="14" fill="#fff" ${K} stroke-width="2.5"/><circle cy="-20" r="10" fill="#fff" ${K} stroke-width="2.5"/><path d="M-9 -12h18v5h-18Z" fill="${GOLD}" ${K} stroke-width="1.5"/><path d="M4 -10l3 12h-5Z" fill="${GOLD}" ${K} stroke-width="1.5"/><circle cx="-3" cy="-22" r="1.6" fill="${INK}"/><circle cx="3" cy="-22" r="1.6" fill="${INK}"/><path d="M0 -19l7 2-7 1Z" fill="#ff8a3a"/><path d="M-13 -2l-12-8M13 -2l12-8" ${K} stroke-width="2"/><circle cy="-2" r="1.6" fill="${INK}"/><circle cy="5" r="1.6" fill="${INK}"/></g>
<path d="M0 186q60-12 120-2t112-6V200H0Z" fill="#fff" ${K} stroke-width="3"/>
${falling(small, 200, 15)}${falling(big, 200, 9)}`;
  const frost = (x: number, y: number, sx: number, sy: number) =>
    `<path ${LIT} transform="translate(${x} ${y}) scale(${sx} ${sy})" d="M0 0h30q-6 6-14 4 4 8-2 14-6-4-6-10-8 6-8 0Z" fill="#fff" opacity=".75"/>`;
  return `<rect x="1060" y="148" width="264" height="232" fill="${INK}" opacity=".16"/>
<g transform="translate(1068 156)"><svg width="232" height="200" overflow="hidden">${view}</svg></g>
${frost(1068, 156, 1, 1)}${frost(1300, 156, -1, 1)}${frost(1189, 156, 1, 1)}${frost(1179, 156, -1, 1)}${frost(1068, 261, 1, 1)}${frost(1300, 261, -1, 1)}
<path d="M1068 156h232v8H1076v192h-8Z" fill="${INK}" opacity=".22"/>
<path d="M1052 140h264v232H1052ZM1068 156v200h232V156Z" fill-rule="evenodd" class="wo2" ${K} stroke-width="5"/><path d="M1184 156V356M1068 256H1300" ${K} stroke-width="11"/><path d="M1184 156V356M1068 256H1300" stroke="var(--den-wo2)" stroke-width="5"/><path d="M1182 158v196M1070 254h228" stroke="#fff" stroke-opacity=".2" stroke-width="2"/><path d="M1056 144h256" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
<path d="M1068 352q30-14 58-2t58-4 58 2 58-4V356H1068Z" fill="#fff" ${K} stroke-width="2.5"/>
<rect x="1036" y="370" width="296" height="16" rx="3" class="wo" ${K} stroke-width="4"/><path d="M1040 375h288" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M1052 386h264v14H1052Z" class="wo2" ${K} stroke-width="3.5"/><rect x="1052" y="400" width="264" height="6" fill="${INK}" opacity=".18"/>
<g transform="translate(1126 370)"><path d="M-12 -18h24l-3 18h-18Z" fill="#c4643c" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M0 -60l12 20h-6l10 16h-32l10-16h-6Z" fill="${PINE}" ${K} stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-34" r="3" fill="${GOLD}" ${K} stroke-width="1.2"/><circle cx="6" cy="-26" r="3" fill="${HOT}" ${K} stroke-width="1.2"/><path d="M0 -66l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z" fill="${GOLD}" ${K} stroke-width="1.2"/></g>
<g transform="translate(1244 370)"><path d="M-14 0c-4-10 2-20 10-20 6 0 10 4 10 10l6-4c2 6-2 12-8 14Z" fill="#8a5a2a" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M-8 -14l4 4M-10 -6l4 2M0 -16l2 4" ${K} stroke-opacity=".5" stroke-width="1.5"/><path d="M8 0c-2-8 2-14 8-14 6 0 8 6 6 14Z" fill="#a06a36" ${K} stroke-width="2.5"/></g>`;
}

function curtains() {
  const side = (f: number) =>
    `<g transform="translate(1184 0) scale(${f} 1)"><path d="M-160 128h82c-4 40-10 110-34 168 14 30 18 70 20 106h-74c-2-50 4-80 14-108-12-50-12-120-8-166Z" fill="url(#den-plaid)" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-138 134c-2 50 0 110 10 160M-114 134c0 50-4 110-14 160M-136 300c-6 30-10 60-10 100M-118 300c4 30 6 60 4 100" fill="none" ${K} stroke-opacity=".3" stroke-width="2.5"/><path d="M-150 136c-2 50 0 110 8 160" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/><path d="M-148 290q24 12 46 2l2 12q-24 10-48-2Z" fill="${CREAM}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-104 298v18" ${K} stroke-width="2.5"/><path d="M-108 316h8l2 14h-12Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/>${[-152, -136, -120, -104, -88].map((x) => `<circle cx="${x}" cy="128" r="6" fill="none" stroke="${BRASS}" stroke-width="3"/>`).join("")}</g>`;
  return `${side(1)}${side(-1)}<path d="M1020 124h328" ${K} stroke-width="11" stroke-linecap="round"/><path d="M1020 124h328" stroke="${BRASS}" stroke-width="5" stroke-linecap="round"/><path d="M1024 122h320" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/><circle cx="1014" cy="124" r="9" fill="${BRASS}" ${K} stroke-width="3"/><circle cx="1354" cy="124" r="9" fill="${BRASS}" ${K} stroke-width="3"/><path d="M1034 118v-8h10v8M1324 118v-8h10v8" fill="none" ${K} stroke-width="3"/>`;
}

function armchair() {
  let tufts = "";
  for (let row = 0; row < 3; row++)
    for (let c = 0; c < 4 - (row % 2); c++) {
      const x = 1176 + c * 34 + (row % 2) * 17,
        y = 372 + row * 28;
      tufts += `M${x - 8} ${y - 8}l8 8 8-8`;
    }
  return `<g transform="translate(1230 604) scale(.9) translate(-1230 -562)">${shadow(1230, 566, 140, 14)}
<path d="M1146 470V356q0-28 28-30h110q28 2 28 30V470Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M1158 356q0-18 18-20" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="5" stroke-linecap="round"/><path d="${tufts}" fill="none" ${K} stroke-opacity=".5" stroke-width="2" stroke-linejoin="round"/>
<path d="M1150 470h160l8 50h-176Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M1142 460q88-16 176 0l-2 22q-86-12-172 0Z" class="wd" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1150 466q80-10 160 0" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>
<path d="M1112 418q0-16 20-16h22q16 0 16 16v122h-58Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><ellipse cx="1141" cy="412" rx="30" ry="12" class="wd" ${K} stroke-width="4"/><path d="M1122 410q18-8 38 0" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
<path d="M1290 418q0-16 20-16h22q16 0 16 16v122h-58Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><ellipse cx="1319" cy="412" rx="30" ry="12" class="wd" ${K} stroke-width="4"/><rect x="1290" y="420" width="58" height="120" fill="${INK}" opacity=".18"/>
<path d="M1120 540h220" ${K} stroke-width="5"/><path d="M1124 540l4 22h12l4-22M1316 540l4 22h12l4-22" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/>
<g transform="translate(1186 444) rotate(-10)"><rect x="-30" y="-30" width="60" height="56" rx="12" fill="${CREAM}" ${K} stroke-width="3.5"/><path d="M0 8c-14-9-14-22-5-23 3 0 5 2 5 5 0-3 2-5 5-5 9 1 9 14-5 23Z" fill="${GOLD}" ${K} stroke-width="2" stroke-linejoin="round"/><path d="M-24 -24l4 4M24 -24l-4 4M-24 20l4-4M24 20l-4-4" ${K} stroke-opacity=".35" stroke-width="2"/></g>
<path d="M1284 404q36-12 70 4l-4 120q-30 8-60 0Z" fill="${CREAM}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1300 410v112M1316 408v118M1332 410v116" stroke="#d9c6a0" stroke-width="5"/><path d="M1300 410v112M1316 408v118M1332 410v116" fill="none" ${K} stroke-opacity=".25" stroke-width="1.5" stroke-dasharray="5 4"/><path d="M1288 470q30 8 64 0l-1 14q-32 8-63 0Z" fill="${GOLD}" ${K} stroke-width="2.5"/><path d="M1294 528v12M1304 529v12M1314 530v12M1324 530v12M1334 529v12M1344 528v12" ${K} stroke-width="2.5" stroke-linecap="round"/></g>`;
}

function sideTable() {
  return `${shadow(1404, 534, 54, 8)}<path d="M1372 452v80M1436 452v80" ${K} stroke-width="7" stroke-linecap="round"/><path d="M1372 452v80M1436 452v80" class="wo" stroke="${CUT}" stroke-width="3" stroke-linecap="round"/><path d="M1372 500h64" ${K} stroke-width="5"/><rect x="1358" y="440" width="92" height="14" rx="3" class="wo" ${K} stroke-width="4"/><path d="M1362 445h84" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
<rect x="1366" y="428" width="48" height="12" rx="2" fill="${HOT}" ${K} stroke-width="3"/><rect x="1370" y="416" width="40" height="12" rx="2" fill="${MINT}" ${K} stroke-width="3"/><path d="M1408 430v8M1404 418v8" stroke="${CREAM}" stroke-width="2.5"/>
<circle ${moves("den-glow", -1.3)} cx="1424" cy="384" r="70" fill="url(#den-fire)"/>
<g transform="translate(1426 440)"><path d="M-14 0h28l-4-8h-20Z" fill="${INK}"/><path d="M-12 -8h24v-34h-24Z" fill="#fff6d8" opacity=".85"/><g ${moves("den-flicker", -0.6)}><path d="M0 -14c-6-8 0-16 0-20 6 6 6 14 0 20Z" fill="${GOLD}" ${K} stroke-width="1.5"/></g><path d="M-12 -8h24v-34h-24ZM-6 -8v-34M6 -8v-34" fill="none" ${K} stroke-width="3"/><path d="M-16 -42h32l-6-10h-20Z" fill="${INK}"/><path d="M-6 -52q6-14 12 0" fill="none" ${K} stroke-width="3"/><path d="M-9 -38v24" stroke="#fff" stroke-width="2.5" opacity=".7"/></g>`;
}

function pegs() {
  return `<rect x="1426" y="178" width="96" height="14" rx="3" class="wo2" ${K} stroke-width="3.5"/><path d="M1430 182h88" stroke="#fff" stroke-opacity=".25" stroke-width="2.5"/><circle cx="1452" cy="185" r="5" class="wo" ${K} stroke-width="2.5"/><circle cx="1496" cy="185" r="5" class="wo" ${K} stroke-width="2.5"/>
<path d="M1480 186q-4 70 4 150h24q-8-80-2-150Z" fill="${HOT}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M1481 210h26M1482 232h25M1484 300h26M1485 318h26" stroke="${CREAM}" stroke-width="7"/><path d="M1484 336v14M1491 336v16M1498 336v14M1505 336v15" ${K} stroke-width="2.5" stroke-linecap="round"/><path d="M1486 180q10-8 20 0l-4 12h-12Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/>
<g transform="translate(1452 196)"><path d="M-24 22c0-20 10-32 24-32s24 12 24 32Z" fill="${GOLD}" ${K} stroke-width="3.5"/><path d="M-12 -6v24M0 -9v28M12 -6v24" ${K} stroke-opacity=".25" stroke-width="2"/><rect x="-27" y="16" width="54" height="14" rx="5" fill="${CREAM}" ${K} stroke-width="3"/><circle cx="0" cy="-14" r="9" fill="${CREAM}" ${K} stroke-width="3"/><path d="M-14 0q4-8 10-10" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/></g>`;
}

/** Skis and poles leaning on the wall, drawn with their foot at y 470. */
function skis() {
  return `${shadow(1560, 470, 44, 7)}<path d="M1534 470l14-330M1574 470l-2-330" stroke="${HOT}" stroke-width="14" stroke-linecap="round"/><path d="M1534 470l14-330M1574 470l-2-330" ${K} stroke-width="2"/><path d="M1541 150q4-24 16-12M1566 150q6-24 16-10" fill="none" ${K} stroke-width="5" stroke-linecap="round"/><path d="M1531 380h22M1561 380h22" ${K} stroke-width="7" stroke-linecap="round"/><path d="M1520 470l12-300M1590 470l-6-300" ${K} stroke-width="4"/><circle cx="1521" cy="452" r="7" fill="none" ${K} stroke-width="3"/>`;
}

function hearthAndFloorProps() {
  const hearth = `<path d="M156 452H564L540 466H82Z" fill="#b6ac9f" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M164 456H556" stroke="#fff" stroke-opacity=".35" stroke-width="3"/><path d="M82 466H540V488H82Z" fill="#958b80" ${K} stroke-width="4"/><path d="M150 466v22M230 466v22M314 466v22M396 466v22M470 466v22" ${K} stroke-opacity=".5" stroke-width="2.5"/><rect x="82" y="482" width="458" height="6" fill="${INK}" opacity=".2"/>`;
  const tools = `${shadow(64, 488, 30, 6)}<path d="M64 486v-150" ${K} stroke-width="5"/><path d="M48 488h32" ${K} stroke-width="6" stroke-linecap="round"/><circle cx="64" cy="332" r="7" fill="none" ${K} stroke-width="3"/><path d="M52 342v110M64 342v116M76 342v108" ${K} stroke-width="3.5"/><path d="M46 452h12l2 22h-16Z" fill="#7a4a2c" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M58 458h12l-2 20h-8Z" fill="${INK}"/><path d="M72 448q8 6 4 16l-6-4" fill="none" ${K} stroke-width="3"/>`;
  // A braided oval rug the party stands on, in the middle of the floor
  // (owner, 6 Dec): rings of colour, each one plaited. Its back edge at
  // y 505, clear of what stands at the wall; its front at 695.
  const sx = 680 / 210,
    sy = 95 / 48;
  const rings = [
    [210, 48, HOT],
    [184, 41, CREAM],
    [158, 35, GOLD],
    [132, 28, HOT],
    [104, 22, CREAM],
    [76, 16, MINT],
  ] as const;
  const rug = `<ellipse cx="806" cy="608" rx="684" ry="95" fill="${INK}" opacity=".2"/>${rings.map(([rx, ry, c]) => `<ellipse${rx === 210 ? ` class="den-rug"` : ""} cx="800" cy="600" rx="${n(rx * sx)}" ry="${n(ry * sy)}" fill="${c}" ${K} stroke-width="${rx === 210 ? 4 : 2}"/><ellipse cx="800" cy="600" rx="${n((rx - 13) * sx)}" ry="${n((ry - 3.4) * sy)}" fill="none" ${K} stroke-opacity=".28" stroke-width="2" stroke-dasharray="5 6"/>`).join("")}`;
  const cat = `<g transform="translate(410 556)">${shadow(0, 18, 76, 10)}<g ${moves("den-breathe")}><path d="M-60 12c0-32 32-48 64-44 34 4 56 22 56 44Z" fill="#f2a65a" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-6 -30q4 12-2 22M14 -30q2 12-4 22M32 -24q0 10-6 18" fill="none" stroke="#c86f2c" stroke-width="5" stroke-linecap="round"/><path d="M58 8c22-2 30 8 18 16-10 6-40 6-58 2" fill="#f2a65a" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M70 10q6 4 2 10" fill="none" stroke="#c86f2c" stroke-width="4" stroke-linecap="round"/><path d="M-64 12c-6-14-4-26 4-32l-2-17 14 10q8-3 16 0l14-10-2 17c8 6 10 18 4 32Z" fill="#f2a65a" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-58 -24l5 4-5 2ZM-22 -24l-5 4 5 2Z" fill="#ffb3a8"/><path d="M-52 0q4 4 8 0M-36 0q4 4 8 0" fill="none" ${K} stroke-width="2.5" stroke-linecap="round"/><path d="M-42 6l2 2 2-2" fill="#ff8fa0" ${K} stroke-width="1.5"/><path d="M-58 7h-12M-58 10l-11 4M-22 7h12M-22 10l11 4" ${K} stroke-opacity=".5" stroke-width="1.5"/><path d="M-50 -14q10-8 22-2" fill="none" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/><path d="M-20 12c4-8 14-8 18 0" fill="#fff3e2" ${K} stroke-width="2.5"/></g><path ${moves("den-zz")} d="M-10 -60h12l-12 12h12" fill="none" ${K} stroke-width="3" stroke-linejoin="round"/></g>`;
  let weave = "";
  for (let x = 72; x < 210; x += 14) weave += `M${x} 618v52`;
  const basket = `<g>${shadow(140, 676, 84, 10)}<g transform="translate(112 600) rotate(-8)"><rect x="-14" y="-10" width="80" height="24" rx="11" fill="#7a4a2c" ${K} stroke-width="3"/><ellipse cx="66" cy="2" rx="9" ry="12" fill="${CUT}" ${K} stroke-width="3"/><ellipse cx="66" cy="2" rx="3.5" ry="5" fill="none" ${K} stroke-opacity=".5" stroke-width="1.5"/></g><g transform="translate(150 596) rotate(14)"><rect x="-10" y="-10" width="72" height="22" rx="10" fill="#8a5a34" ${K} stroke-width="3"/><ellipse cx="62" cy="1" rx="8" ry="11" fill="${CUT}" ${K} stroke-width="3"/><path d="M0 -2h40" ${K} stroke-opacity=".4" stroke-width="2"/></g>
<path d="M60 612h164l-14 62H74Z" fill="#c9924f" ${K} stroke-width="4" stroke-linejoin="round"/><path d="${weave}" ${K} stroke-opacity=".3" stroke-width="2"/><path d="M64 630h156M67 646h150M70 662h144" stroke="#a87436" stroke-width="5"/><path d="M64 630h156M67 646h150M70 662h144" ${K} stroke-opacity=".25" stroke-width="1.5"/><rect x="54" y="606" width="176" height="14" rx="6" fill="#d9a35e" ${K} stroke-width="4"/><path d="M196 620l-10 54" stroke="${INK}" stroke-opacity=".14" stroke-width="20"/></g>`;
  // Out past the party's ends (owner, 6 Dec: a prop where the fighters
  // stand looked stood on): the log basket left of the fire tools; the cat
  // goes to the armchair, at the right, and its yarn to the floor by it.
  return {
    back: `${hearth}${tools}${ground(`${rug}<ellipse ${moves("den-glow", -0.6)} cx="380" cy="540" rx="260" ry="50" fill="#ffb347" opacity=".26"/>`)}${placed(basket, [140, 676], [-34, 496], 0.75)}`,
    cat,
    yarn: `<g transform="translate(590 612)">${shadow(0, 16, 22, 4)}<circle r="18" fill="${GOLD}" ${K} stroke-width="3.5"/><path d="M-14 -8q14 6 26-6M-16 2q16 8 32-8M-10 12q12-2 24-14M-4 -16q-8 14-4 32" fill="none" ${K} stroke-opacity=".4" stroke-width="2"/><path d="M-8 -10a10 10 0 0 1 8-4" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/></g>`,
  };
}

/**
 * Past the old box's right edge, over the armchair: a pair of snowshoes
 * hung crossed on a peg. Seen when the camera pulls back with a party.
 */
function snowshoes() {
  const shoe = (rot: number) => {
    let lace = "";
    for (let y = -62; y <= 62; y += 14) lace += `M-26 ${y}H26`;
    for (let x = -18; x <= 18; x += 12) lace += `M${x} -74V74`;
    return `<g transform="rotate(${rot})"><clipPath id="den-shoe${rot < 0 ? "l" : "r"}"><ellipse rx="27" ry="78"/></clipPath><ellipse rx="27" ry="78" fill="${INK}" opacity=".16" transform="translate(6 6)"/><ellipse rx="27" ry="78" fill="#3a2a22" opacity=".5"/><path d="${lace}" clip-path="url(#den-shoe${rot < 0 ? "l" : "r"})" stroke="${CREAM}" stroke-opacity=".75" stroke-width="2"/><ellipse rx="33" ry="84" fill="none" ${K} stroke-width="11"/><ellipse rx="33" ry="84" fill="none" stroke="var(--den-wo)" stroke-width="7"/><path d="M-22 -56a33 84 0 0 1 14-24" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/><path d="M-30 8h60" ${K} stroke-width="5"/><rect x="-14" y="-6" width="28" height="22" rx="4" fill="${HOT}" ${K} stroke-width="3"/><path d="M-30 8h60" stroke="${CUT}" stroke-width="2"/></g>`;
  };
  return `<g transform="translate(1690 212) scale(.85)">${shoe(-16)}${shoe(16)}<path d="M0 -112v30" ${K} stroke-width="3"/><circle cx="0" cy="-114" r="7" class="wo2" ${K} stroke-width="3"/><path d="M-12 -90l12 8 12-8" fill="none" stroke="${HOT}" stroke-width="5" stroke-linecap="round"/><path d="M-12 -90l12 8 12-8" fill="none" ${K} stroke-width="1.5"/></g>`;
}

/**
 * Past the old box's left edge: a small shelf of jam jars and a tin
 * lantern, over the skis.
 */
function jarShelf() {
  const jar = (x: number, h: number, c: string) =>
    `<g transform="translate(${x} 214)"><rect x="-14" y="${-h}" width="28" height="${h}" rx="5" fill="${c}" ${K} stroke-width="3"/><rect x="-16" y="${-h - 8}" width="32" height="10" rx="2" fill="${CREAM}" ${K} stroke-width="2.5"/><path d="M-16 ${-h - 4}h32" stroke="${HOT}" stroke-width="2"/><path d="M-8 ${-h + 6}v${h - 14}" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round"/></g>`;
  return `<rect x="-352" y="220" width="164" height="10" fill="${INK}" opacity=".16"/><path d="M-336 228l20 22h8v-22M-212 228l-20 22h-8v-22" class="wo2" ${K} stroke-width="3" stroke-linejoin="round"/><rect x="-356" y="214" width="164" height="14" rx="3" class="wo" ${K} stroke-width="4"/><path d="M-352 219h156" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
${jar(-330, 34, HOT)}${jar(-296, 26, GOLD)}${jar(-264, 40, "#a13a5a")}
<circle ${moves("den-glow", -0.9)} cx="-218" cy="186" r="44" fill="url(#den-fire)"/><g transform="translate(-218 214)"><path d="M-12 0h24l-3-6h-18Z" fill="${INK}"/><path d="M-10 -6h20v-28h-20Z" fill="#fff6d8" opacity=".85"/><g ${moves("den-flicker", -1.4)}><path d="M0 -12c-5-7 0-13 0-17 5 5 5 11 0 17Z" fill="${GOLD}" ${K} stroke-width="1.5"/></g><path d="M-10 -6h20v-28h-20ZM0 -6v-28" fill="none" ${K} stroke-width="2.5"/><path d="M-13 -34h26l-5-8h-16Z" fill="${INK}"/><path d="M-5 -42q5-11 10 0" fill="none" ${K} stroke-width="2.5"/></g>`;
}

/** The snowy wood through the window, painted (paint/cabin.ts). */
export const CABIN_VIEW: PaintRect = { x: 0, y: 0, w: 232, h: 200 };

export default function cabin() {
  const defs = `<defs><pattern id="den-plaid" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="${HOT}"/><path d="M0 7h28M7 0v28" stroke="#9e0c2a" stroke-width="7" stroke-opacity=".7"/><path d="M0 20h28M20 0v28" stroke="${CREAM}" stroke-width="1.6" stroke-opacity=".8"/><path d="M0 7h28M7 0v28" stroke="${INK}" stroke-width="1" stroke-opacity=".35"/></pattern></defs>`;
  const floor = hearthAndFloorProps();
  return svg(
    `${defs}
${logWall()}<rect ${WIDE} y="${Y0}" height="${460 - Y0}" class="w" opacity=".18"/>${wallShade}
${fireplace()}
${mittens()}
${windowArt()}${curtains()}
${pegs()}
${snowshoes()}${jarShelf()}
${woodFloor(23, "wo2")}
${floor.back}${placed(skis(), [1560, 470], [-130, 470])}
${placed(sideTable(), [1404, 534], [1490, 497], 0.9)}${placed(armchair(), [1230, 608], [1652, 495], 0.85)}${placed(floor.cat, [410, 568], [1648, 428], 0.5)}${placed(floor.yarn, [590, 628], [1782, 494], 0.7)}`,
    {
      w: "#e9cfa6",
      wd: "#7a4a2c",
      wh: "#f6e6c8",
      wo: "#a5683c",
      wo2: "#6b3f24",
    },
  );
}
