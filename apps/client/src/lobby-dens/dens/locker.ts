/**
 * Locker room (free): white subway tiles with a team stripe, a bank of ten
 * steel lockers on a dark plinth under a crown cap (louvred vents, name
 * cards, latches, hinges, a couple of padlocks and stickers), one
 * locker open with a gold door: a jersey with a star on its hook, a cap
 * and a spray can on the shelf, sneakers and a ball inside, a mirror on the
 * door. A play drawn on the whiteboard (dots, triangles and arrows, no
 * letters), two pendant lamps, the clock over the lockers, a hook rail with
 * a towel, a cap and a whistle over a water cooler, a slatted bench with a
 * folded towel and a bottle, and a cone, a ball and a kit bag by the wall
 * at its ends (nothing on the tiles in front of the party, owner 4 Dec).
 * Moves a little: the lamps hum, the clock ticks, the open door
 * swings, the jersey sways on its hook.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  SKY,
  clock,
  floorShade,
  ground,
  placed,
  moves,
  n,
  shadow,
  svg,
  wallShade,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
} from "../kit";

const STEEL = "#b9bcc6",
  PLINTH = "#39434f",
  INSIDE = "#262a33",
  CONE = "#ff7a2f";

const defs = `<defs>
<pattern id="den-lt" width="80" height="40" patternUnits="userSpaceOnUse"><path d="M0 .75H80M0 20.75H80M.75 0V20M40.75 0V20M20.75 20V40M60.75 20V40" stroke="${INK}" stroke-opacity=".1" stroke-width="1.5"/><path d="M3 3.5H36M43 3.5H76M23 23.5H56" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/></pattern>
</defs>`;

/** Ten lockers from x 330, 96 wide; the ninth (index 8) stands open. */
const L0 = 330,
  LW = 96,
  OPEN = 8;

function lockers() {
  let doors = "",
    lit = "",
    dark = "",
    slots = "",
    lips = "",
    hinge = "",
    latch = "",
    lever = "",
    card = "",
    cardFrame = "",
    scrib = "",
    rivet = "";
  for (let i = 0; i < 10; i++) {
    if (i === OPEN) continue;
    const x = L0 + i * LW,
      a = x + 5,
      b = x + LW - 5;
    doors += `M${a} 166H${b}V436H${a}Z`;
    lit += `M${a + 5} 170V432`;
    dark += `M${b - 6} 170V432H${a + 4}`;
    for (let k = 0; k < 5; k++) {
      const y = 184 + k * 9;
      slots += `M${a + 16} ${y}h${LW - 42}v4h-${LW - 42}Z`;
      lips += `M${a + 16} ${y + 5.5}h${LW - 42}`;
    }
    for (let k = 0; k < 3; k++) {
      const y = 398 + k * 9;
      slots += `M${a + 16} ${y}h${LW - 42}v4h-${LW - 42}Z`;
      lips += `M${a + 16} ${y + 5.5}h${LW - 42}`;
    }
    hinge += `M${a - 3} 190h5v18h-5ZM${a - 3} 392h5v18h-5Z`;
    latch += `M${b - 22} 282h12v46h-12Z`;
    lever += `M${b - 16} 292v26`;
    cardFrame += `M${a + 22} 246h${LW - 54}v20h-${LW - 54}Z`;
    card += `M${a + 25} 249h${LW - 60}v14h-${LW - 60}Z`;
    scrib += `M${a + 30} 256c4-3 8 3 12 0s8-3 ${LW - 76} 0`;
    rivet += `M${a + 6} 176h.1M${b - 6} 176h.1M${a + 6} 426h.1M${b - 6} 426h.1`;
  }
  return `<path d="${doors}" class="w" ${K} stroke-width="4" stroke-linejoin="round"/>
<path d="${lit}" stroke="#fff" stroke-opacity=".45" stroke-width="4"/><path d="${dark}" fill="none" ${K} stroke-opacity=".16" stroke-width="5"/>
<path d="${slots}" fill="${INK}" fill-opacity=".72"/><path d="${lips}" stroke="#fff" stroke-opacity=".55" stroke-width="2"/>
<path d="${hinge}" fill="${STEEL}" ${K} stroke-width="2"/><path d="${latch}" fill="${INK}" fill-opacity=".8"/><path d="${lever}" stroke="${STEEL}" stroke-width="5" stroke-linecap="round"/>
<path d="${cardFrame}" fill="${STEEL}" ${K} stroke-width="2"/><path d="${card}" fill="${PAPER}"/><path d="${scrib}" fill="none" ${K} stroke-opacity=".45" stroke-width="1.8" stroke-linecap="round"/>
<path d="${rivet}" ${K} stroke-opacity=".5" stroke-width="4" stroke-linecap="round"/>`;
}

/** A padlock hanging from a locker's latch. */
const padlock = (i: number, c: string) => {
  const x = L0 + i * LW + LW - 21;
  return `<path d="M${x - 6} 332v-8a6 6 0 0 1 12 0v8" fill="none" stroke="${STEEL}" stroke-width="4"/><path d="M${x - 6} 332v-8a6 6 0 0 1 12 0v8" fill="none" ${K} stroke-width="1.2"/><rect x="${x - 10}" y="330" width="20" height="18" rx="3" fill="${c}" ${K} stroke-width="2.5"/><circle cx="${x}" cy="338" r="2.2" fill="${INK}"/><path d="M${x - 6} 334v10" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
};

export default function locker() {
  const xo = L0 + OPEN * LW;
  // The open locker: shelf, hook, the jersey (a star, never a number),
  // sneakers and a ball; its gold door swings on the left.
  const open = `<rect x="${xo + 5}" y="166" width="${LW - 10}" height="270" fill="${INSIDE}" ${K} stroke-width="4"/><path d="M${xo + 5} 166h${LW - 10}l-8 8h-${LW - 26}v254l-8 8Z" fill="#000" opacity=".3"/>
<rect x="${xo + 8}" y="206" width="${LW - 16}" height="6" fill="${STEEL}" ${K} stroke-width="2"/>
<path d="M${xo + 18} 206v-14h22v14Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M${xo + 14} 206h30" ${K} stroke-width="3" stroke-linecap="round"/><path d="M${xo + 21} 202v-6" stroke="#fff" stroke-opacity=".45" stroke-width="2"/>
<rect x="${xo + 58}" y="178" width="12" height="28" rx="3" fill="${MINT}" ${K} stroke-width="2.5"/><rect x="${xo + 60}" y="172" width="8" height="7" fill="${STEEL}" ${K} stroke-width="2"/><path d="M${xo + 61} 184v16" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
<path d="M${xo + 12} 226h${LW - 24}" ${K} stroke-width="4" stroke-linecap="round"/><path d="M${xo + 48} 226v10" ${K} stroke-width="3"/>
<g ${moves("den-sway-slow", -1.4)}><path d="M${xo + 26} 236h44l12 22-12 6v64H${xo + 26}v-64l-12-6Z" fill="${PAPER}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M${xo + 40} 236q8 10 16 0" fill="none" ${K} stroke-width="3"/><path d="M${xo + 26} 316h44v12H${xo + 26}Z" fill="${GOLD}"/><path d="M${xo + 14} 252l12 6M${xo + 82} 252l-12 6" stroke="${GOLD}" stroke-width="5"/><path d="M${xo + 48} 270l5 10 11 1.5-8 7.5 2 11-10-5.5-10 5.5 2-11-8-7.5 11-1.5Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M${xo + 30} 260v52" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M${xo + 62} 262v66h8v-66Z" fill="${INK}" opacity=".12"/><path d="M${xo + 26} 236h44l12 22-12 6v64H${xo + 26}v-64l-12-6Z" fill="none" ${K} stroke-width="3.5" stroke-linejoin="round"/></g>
<circle cx="${xo + 62}" cy="404" r="22" fill="${PAPER}" ${K} stroke-width="3.5"/><path d="M${xo + 42} 396q20 10 40 0M${xo + 42} 412q20-10 40 0" fill="none" ${K} stroke-width="2.5"/><path d="M${xo + 52} 392a12 12 0 0 1 8-4" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<path d="M${xo + 22} 434v-9q0-7 7-7h5q5 0 9 5l5 3q4 2 4 8Z" fill="${HOT}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M${xo + 10} 434v-9q0-7 7-7h5q5 0 9 5l5 3q4 2 4 8Z" fill="${HOT}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M${xo + 10} 430h30" stroke="#fff" stroke-width="3"/><path d="M${xo + 20} 420l4 4M${xo + 24} 418l4 4" ${K} stroke-width="1.5"/>`;
  // The gold door, drawn after the lamps: under the lamp's beam its ink
  // edge washed out and the door looked cut off (owner, 5 Dec).
  // Its top stays at the cap's lower edge (y 166) in every frame of the
  // swing: rising into the cap, its outer corner read as cut off (owner,
  // 6 Dec). The perspective stays: the outer edge, nearer you, is taller.
  const door = `<g ${moves("den-door")}><path d="M${xo + 5} 174L${xo - 36} 166V444L${xo + 5} 432Z" fill="${GOLD}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M${xo - 2} 180L${xo - 30} 174V436L${xo - 2} 426Z" fill="${INK}" opacity=".18"/><path d="M${xo - 32} 172L${xo + 1} 179" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-linecap="round"/><path d="M${xo - 24} 190l18 4v60l-18-4Z" fill="${SKY}" ${K} stroke-width="2"/><path d="M${xo - 20} 200l8 2M${xo - 20} 212l12 3" stroke="#fff" stroke-width="2.5"/><path d="M${xo - 24} 300l18 3v26l-18-3Z" fill="${PAPER}" ${K} stroke-width="2"/><circle cx="${xo - 15}" cy="312" r="4" fill="${HOT}"/><path d="M${xo - 32} 172v268" stroke="#fff" stroke-opacity=".35" stroke-width="3"/></g>`;

  const stickers = `<g transform="translate(${L0 + 18} 300) rotate(-6)"><rect x="2" y="3" width="40" height="34" fill="${INK}" opacity=".2"/><rect width="40" height="34" fill="#fff" ${K} stroke-width="2"/><rect x="4" y="4" width="32" height="22" fill="${SKY}"/><circle cx="14" cy="18" r="5" fill="${GOLD}" ${K} stroke-width="1.5"/><circle cx="26" cy="19" r="4" fill="${HOT}" ${K} stroke-width="1.5"/><path d="M12 -3h16v6H12Z" fill="#fff6d8" opacity=".85"/></g>
<g transform="translate(${L0 + 52} 352) rotate(-12)"><path d="M12 0l3.6 7.4 8.2 1.2-6 5.8 1.4 8.2L12 18.8 4.8 22.6l1.4-8.2-6-5.8 8.2-1.2Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/></g>
<g transform="translate(${L0 + LW + 22} 366) rotate(10)"><path d="M14 22C2 14-2 8 2 3c3-4 9-3 12 2 3-5 9-6 12-2 4 5 0 11-12 19Z" fill="${HOT}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M6 6a4 4 0 0 1 4-2" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>
<path d="M${L0 + LW + 60} 210q8 6 4 16" fill="none" ${K} stroke-opacity=".25" stroke-width="2"/><ellipse cx="${L0 + LW + 62}" cy="218" rx="7" ry="9" fill="#fff" opacity=".2"/>
<g transform="translate(${L0 + 9 * LW + 22} 344) rotate(-8)"><path d="M14 0L2 20h10l-4 16 18-22H16l6-14Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/></g>
${padlock(1, HOT)}${padlock(5, STEEL)}`;

  // A towel hung over the last locker's latch, folded at the top.
  const tx = L0 + 9 * LW + 58;
  const towel = `<path d="M${tx} 288q0-10 12-10h12q12 0 12 10v60l-6-3-6 4-6-4-6 4-6-4-6 3Z" fill="#fff" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M${tx} 298h36" ${K} stroke-opacity=".35" stroke-width="2"/><path d="M${tx} 326h36M${tx} 334h36" stroke="${GOLD}" stroke-width="3.5"/><path d="M${tx + 26} 300v44h8v-44Z" fill="${INK}" opacity=".1"/><path d="M${tx + 4} 302v38" stroke="${SKY}" stroke-opacity=".5" stroke-width="2"/>`;

  // Pendants hang from the ceiling, their shades clear of the lockers' cap.
  const lamp = (x: number, delay: number) =>
    `<path ${moves("den-hum", delay)} d="M${x - 38} 140 L${x - 150} 470 H${x + 150} L${x + 38} 140Z" fill="url(#den-beam)" opacity=".7"/><path d="M${x} ${Y0}V104" ${K} stroke-width="3"/><rect x="${x - 6}" y="100" width="12" height="10" fill="${INK}"/><path d="M${x - 42} 140Q${x - 40} 110 ${x} 108Q${x + 40} 110 ${x + 42} 140Z" fill="${PLINTH}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M${x - 30} 132Q${x - 28} 116 ${x - 8} 114" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round"/><ellipse cx="${x}" cy="140" rx="34" ry="5" fill="${GOLD}" ${K} stroke-width="2.5"/><circle cx="${x}" cy="148" r="34" fill="url(#den-glow)"/>`;

  const board = `<rect x="112" y="178" width="196" height="148" fill="${INK}" opacity=".14"/>
<rect x="100" y="166" width="196" height="148" rx="4" fill="${STEEL}" ${K} stroke-width="5"/><rect x="110" y="176" width="176" height="128" fill="#fbfcfd" ${K} stroke-width="2"/><path d="M114 180h168" stroke="${INK}" stroke-opacity=".08" stroke-width="4"/><path d="M230 182l40 40M250 182l30 30" stroke="${SKY}" stroke-opacity=".5" stroke-width="5" stroke-linecap="round"/>
<path d="M124 188h148v104H124ZM198 188v104" fill="none" stroke="${MINT}" stroke-opacity=".9" stroke-width="2.5"/><circle cx="198" cy="240" r="16" fill="none" stroke="${MINT}" stroke-opacity=".9" stroke-width="2.5"/>
<circle cx="146" cy="214" r="6" fill="${HOT}" ${K} stroke-width="1.5"/><circle cx="150" cy="264" r="6" fill="${HOT}" ${K} stroke-width="1.5"/><circle cx="174" cy="240" r="6" fill="${HOT}" ${K} stroke-width="1.5"/>
<path d="M236 214l6 10h-12ZM230 256l6 10h-12ZM254 238l6 10h-12Z" fill="${SKY}" ${K} stroke-width="1.5" stroke-linejoin="round"/>
<path d="M156 210Q196 186 226 206M182 236h36" fill="none" stroke="${HOT}" stroke-width="3" stroke-dasharray="6 5" stroke-linecap="round"/><path d="M218 200l9 6-10 4M210 230l9 6-9 6" fill="none" stroke="${HOT}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M158 270q30 22 60 6" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/><path d="M212 272l8 4-6 6" fill="none" ${K} stroke-width="2.5" stroke-linecap="round"/>
<circle cx="120" cy="184" r="4" fill="${GOLD}" ${K} stroke-width="1.5"/><circle cx="276" cy="296" r="4" fill="${GOLD}" ${K} stroke-width="1.5"/>
<path d="M104 314h188l-6 12H110Z" fill="${STEEL}" ${K} stroke-width="3" stroke-linejoin="round"/><rect x="128" y="306" width="32" height="8" rx="3" fill="${HOT}" ${K} stroke-width="2"/><rect x="164" y="306" width="30" height="8" rx="3" fill="${SKY}" ${K} stroke-width="2"/><path d="M226 304h34v10h-34Z" fill="${PLINTH}" ${K} stroke-width="2"/><path d="M226 304h34v4h-34Z" fill="${GOLD}"/>`;

  // The hook rail on the right wall: a towel, a cap and a whistle, all
  // clear of the water cooler below.
  const right = `<g transform="translate(0 -26)"><rect x="1338" y="206" width="180" height="16" fill="${INK}" opacity=".12"/><rect x="1330" y="198" width="180" height="16" rx="2" class="wo" ${K} stroke-width="4"/><path d="M1334 202h172" stroke="#fff" stroke-opacity=".3" stroke-width="2.5"/><circle cx="1340" cy="206" r="2.2" fill="${STEEL}" ${K} stroke-width="1"/><circle cx="1500" cy="206" r="2.2" fill="${STEEL}" ${K} stroke-width="1"/>
${[1370, 1420, 1470].map((x) => `<path d="M${x} 210v12q0 8 8 8" fill="none" ${K} stroke-width="4" stroke-linecap="round"/>`).join("")}
<path d="M1360 224h30c4 0 6 4 6 8v50l-7-3-6 5-6-5-6 5-6-5-6 5-6-5-6 3v-50c0-4 2-8 6-8Z" fill="#fff" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1354 262h42M1354 270h42" stroke="${GOLD}" stroke-width="4"/><path d="M1384 228v48" ${K} stroke-opacity=".18" stroke-width="3"/><path d="M1360 232v40" stroke="#fff" stroke-opacity=".8" stroke-width="2"/><path d="M1358 284v6M1366 286v6M1374 284v6M1382 286v6M1390 284v6" ${K} stroke-opacity=".5" stroke-width="1.5"/>
<path d="M1406 238a20 16 0 0 1 40 0Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M1440 238h18q2 6-6 6h-12Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/><circle cx="1426" cy="222" r="3" fill="${PAPER}" ${K} stroke-width="1.5"/><path d="M1414 232a12 10 0 0 1 8-8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/>
<path d="M1478 230l-6 40M1478 230l6 40" fill="none" stroke="${MINT}" stroke-width="2.5"/><path d="M1468 270h22l2 10h-26Z" fill="${STEEL}" ${K} stroke-width="2.5" stroke-linejoin="round"/><circle cx="1482" cy="276" r="5" fill="${STEEL}" ${K} stroke-width="2"/></g>`;

  let tiles = "";
  for (let row = 0; row < 8; row++) {
    const y0 = 460 + row * row * 6 + row * 26,
      y1 = 460 + (row + 1) * (row + 1) * 6 + (row + 1) * 26;
    // Tiles on past the old box (i -20 to 20, row 7), for the camera.
    for (let i = -20; i < 20; i++) {
      if ((i + row) % 2) continue;
      const t0 = (y0 - 460) / 260,
        t1 = (y1 - 460) / 260;
      const w0 = 62 + 150 * t0,
        w1 = 62 + 150 * t1;
      tiles += `M${Math.round(800 + i * w0)} ${y0}L${Math.round(800 + (i + 1) * w0)} ${y0}L${Math.round(800 + (i + 1) * w1)} ${y1}L${Math.round(800 + i * w1)} ${y1}Z`;
    }
  }
  let grout = "";
  for (let i = -14; i <= 14; i++)
    grout += `M${800 + i * 62} 460L${800 + i * 212} 720`;
  // The same lines on down to Y1, and more of them to the sides.
  const far = (Y1 - 460) / 260;
  for (let i = -20; i <= 20; i++)
    grout += `M${800 + i * 212} 720L${n(800 + i * (62 + 150 * far))} ${Y1}`;
  for (let i = 15; i <= 20; i++)
    for (const k of [-i, i])
      grout += `M${800 + k * 62} 460L${800 + k * 212} 720`;
  for (let row = 1; row < 8; row++) {
    const y = 460 + row * row * 6 + row * 26;
    if (y < Y1) grout += `M${X0} ${y}H${X1}`;
  }
  // The rubber mat the party stands on (owner, 6 Dec): slate ribs running
  // at you and a gold team stripe round it, from y 505 (clear of the
  // props at the wall) to 705, x 132 to 1468 at y 600.
  const mx = (t: number, y: number) =>
    n(800 + t * (580 + ((y - 505) / 200) * 180));
  let ribs = "";
  for (let k = -11; k <= 11; k++)
    ribs += `M${mx(k / 12, 516)} 516L${mx(k / 12, 694)} 694`;
  const mat = `<path d="M${mx(-1, 505)} 505H${mx(1, 505)}L${mx(1, 705)} 705H${mx(-1, 705)}Z" fill="${INK}" opacity=".18" transform="translate(6 8)"/><path d="M${mx(-1, 505)} 505H${mx(1, 505)}L${mx(1, 705)} 705H${mx(-1, 705)}Z" class="den-rug wd" ${K} stroke-width="5" stroke-linejoin="round"/><path d="${ribs}" ${K} stroke-opacity=".3" stroke-width="3"/><path d="M${mx(-0.96, 514)} 514H${mx(0.96, 514)}L${mx(0.96, 696)} 696H${mx(-0.96, 696)}Z" fill="none" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round"/><path d="M${mx(-0.9, 509)} 509H${mx(0.9, 509)}" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>`;
  const floor = `<rect class="wh" ${WIDE} y="460" height="${Y1 - 460}"/><path d="${tiles}" fill="${INK}" opacity=".06"/><path d="${grout}" ${K} stroke-opacity=".16" stroke-width="2"/>
<ellipse cx="800" cy="580" rx="560" ry="60" fill="#fff" opacity=".2"/><path d="M380 470h150M700 470h200M1080 470h140" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/>
<path d="M612 624c10 4 24 3 32-1M984 560c8 2 18 2 24-1M520 700c12 4 26 3 36-2M1120 664c10 3 22 2 30-2" fill="none" ${K} stroke-opacity=".18" stroke-width="2.5" stroke-linecap="round"/><g transform="translate(800 820)"><ellipse rx="40" ry="10" fill="${STEEL}" ${K} stroke-width="3"/><path d="M-26 -4h52M-30 1h60M-24 6h48" ${K} stroke-opacity=".55" stroke-width="2"/></g>${mat}${floorShade}`;

  // The water cooler, a few drips pooled on the tiles under its taps.
  const cooler = `<path d="M1396 494c12-4 34-4 46 0 10 3 8 9-2 11-12 3-34 3-46 0-10-3-8-8 2-11Z" fill="${SKY}" ${K} stroke-opacity=".45" stroke-width="2" stroke-linejoin="round"/><path d="M1404 497q8-3 18-3" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><path d="M1414 503q12 2 24-1" fill="none" stroke="#2fa6c9" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/><ellipse cx="1454" cy="503" rx="5" ry="1.8" fill="${SKY}" ${K} stroke-opacity=".45" stroke-width="1.5"/>${shadow(1440, 478, 54, 7)}<path d="M1476 372h14v98h-14ZM1462 290c10 6 14 18 14 32 0 20-4 32-12 38h-2c6-8 8-20 8-38 0-14-4-26-8-32Z" fill="${INK}" opacity=".12"/>
<rect x="1404" y="370" width="72" height="106" rx="4" fill="#f2f4f6" ${K} stroke-width="4"/><path d="M1410 376v94" stroke="#fff" stroke-width="3"/><path d="M1466 376v94" ${K} stroke-opacity=".14" stroke-width="5"/><rect x="1416" y="420" width="48" height="40" rx="3" fill="${INK}" fill-opacity=".08" ${K} stroke-opacity=".35" stroke-width="2"/>
<rect x="1422" y="384" width="12" height="10" rx="2" fill="${SKY}" ${K} stroke-width="2"/><rect x="1446" y="384" width="12" height="10" rx="2" fill="${HOT}" ${K} stroke-width="2"/><path d="M1420 404h40" ${K} stroke-width="3"/><path d="M1428 394v8M1452 394v8" ${K} stroke-width="3"/>
<path d="M1410 370h60l-4-10h-52Z" fill="${STEEL}" ${K} stroke-width="3" stroke-linejoin="round"/>
<path d="M1418 360v-8c-14-2-18-14-18-40 0-24 6-36 20-38v-10h28v10c14 2 20 14 20 38 0 26-4 38-18 40v8Z" fill="${SKY}" fill-opacity=".85" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M1402 300c10 3 20-3 34 0s22 3 32 0" fill="none" stroke="#2fa6c9" stroke-width="3"/><path d="M1404 302c0 30 4 46 16 50h40c10-4 14-20 14-50-10 3-22-3-32 0s-26 3-38 0Z" fill="#2fa6c9" opacity=".35"/><path d="M1412 290v44" stroke="#fff" stroke-opacity=".7" stroke-width="5" stroke-linecap="round"/><path d="M1402 318h68" ${K} stroke-opacity=".25" stroke-width="2"/>
<rect x="1478" y="384" width="12" height="40" rx="2" fill="#fff" ${K} stroke-width="2.5"/><path d="M1480 392h8M1480 400h8M1480 408h8" ${K} stroke-opacity=".3" stroke-width="1.5"/>`;

  // The bench: two slats on steel legs from x a to b, a towel and a bottle
  // at its ends. It stands right of the party now, past the cooler (owner,
  // 6 Dec: a prop on the floor where the fighters stand looks stood on).
  const benchAt = (a: number, b: number) =>
    `${shadow((a + b) / 2, 532, (b - a) / 2 + 14, 12)}<path d="M${a + 46} 500v32M${b - 46} 500v32" ${K} stroke-width="9" stroke-linecap="round"/><path d="M${a + 46} 522H${b - 46}" ${K} stroke-width="4"/>
<path d="M${a + 6} 478H${b - 6}L${b} 488H${a}Z" class="wo" ${K} stroke-width="4" stroke-linejoin="round"/><rect x="${a}" y="488" width="${b - a}" height="14" class="wo2" ${K} stroke-width="4"/><path d="M${a + 6} 483H${b - 6}" ${K} stroke-opacity=".35" stroke-width="2"/><path d="M${a + 10} 481H${b - 10}" stroke="#fff" stroke-opacity=".3" stroke-width="2"/><path d="M${a + 126} 494h${b - a - 252}" ${K} stroke-opacity=".25" stroke-width="1.5"/>
<g transform="translate(${a - 294} 0)"><path d="M356 478v-10q0-6 6-6h72q6 0 6 6v10Z" fill="#fff" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M356 470h84" ${K} stroke-opacity=".3" stroke-width="2"/><path d="M372 462v16M384 462v16" stroke="${GOLD}" stroke-width="4"/><path d="M362 466h70" stroke="${SKY}" stroke-opacity=".5" stroke-width="2"/><path d="M362 462v-8q0-5 5-5h60q5 0 5 5v8Z" fill="${GOLD}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M368 454h30" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/></g>
<g transform="translate(${b - 1306} 0)"><rect x="1250" y="444" width="18" height="34" rx="5" fill="${SKY}" fill-opacity=".9" ${K} stroke-width="3"/><rect x="1252" y="436" width="14" height="9" rx="2" fill="${HOT}" ${K} stroke-width="2.5"/><path d="M1254 450v22" stroke="#fff" stroke-width="3" stroke-opacity=".7"/><path d="M1250 462h18" ${K} stroke-opacity=".3" stroke-width="2"/></g>`;

  const ball = `<g transform="translate(262 646)">${shadow(0, 28, 44, 8)}<circle r="30" fill="${PAPER}" ${K} stroke-width="4"/><path d="M-26 -12q26 14 52 0M-26 12q26-14 52 0" ${K} stroke-width="3" fill="none"/><path d="M-12 -20a22 22 0 0 1 14-6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M14 -18a26 26 0 0 1 4 40" fill="none" ${K} stroke-opacity=".18" stroke-width="7"/></g>`;
  const cone = `${shadow(150, 640, 46, 8)}<path d="M108 640h84l-4-10H112Z" fill="${CONE}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M122 630l20-72h16l20 72Z" fill="${CONE}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M134 588h32l4 16h-40Z" fill="#fff" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M144 564l-12 60" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round"/><path d="M158 562l14 66h6l-20-72Z" fill="${INK}" opacity=".16"/>`;
  const bag = `<g transform="translate(1440 612)">${shadow(0, 30, 112, 14)}<path d="M-60 -40q60-62 120 0" fill="none" ${K} stroke-width="7" stroke-linecap="round"/><path d="M-60 -40q60-62 120 0" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>
<path d="M-96 26Q-104 -40 -40 -46H40Q104 -40 96 26Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M-98 4h196" stroke="${GOLD}" stroke-width="10"/><path d="M-98 -1h196M-98 9h196" ${K} stroke-width="2"/>
<path d="M-60 -44Q0 -50 60 -44" fill="none" ${K} stroke-width="3" stroke-dasharray="3 3"/><path d="M48 -46l8 10" ${K} stroke-width="3" stroke-linecap="round"/><circle cx="57" cy="-34" r="3" fill="${STEEL}" ${K} stroke-width="1.5"/>
<path d="M-74 -26q0-10 10-12" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="5" stroke-linecap="round"/><path d="M60 -36Q96 -30 94 20" fill="none" ${K} stroke-opacity=".2" stroke-width="10"/><path d="M-30 14h40v12h-40Z" fill="${INK}" fill-opacity=".2" ${K} stroke-width="2"/>
<path d="M-108 26q-2-14 8-18l12 4-4 14Z" fill="#fff" ${K} stroke-width="2.5" stroke-linejoin="round"/></g>`;

  // Past the old box's left edge (the camera shows it with a party): a
  // framed team jersey on the tiles.
  const jersey = `<rect x="-292" y="168" width="150" height="182" fill="${INK}" opacity=".14"/><rect x="-300" y="160" width="150" height="182" rx="3" class="wo2" ${K} stroke-width="5"/><rect x="-288" y="172" width="126" height="158" fill="${PAPER}" ${K} stroke-width="2.5"/><g transform="translate(-273 -46)"><path d="M26 236h44l12 22-12 6v64H26v-64l-12-6Z" fill="${HOT}" ${K} stroke-width="3.5" stroke-linejoin="round"/><path d="M40 236q8 10 16 0" fill="none" ${K} stroke-width="3"/><path d="M26 316h44v12H26Z" fill="${GOLD}"/><path d="M14 252l12 6M82 252l-12 6" stroke="${GOLD}" stroke-width="5"/><path d="M48 270l5 10 11 1.5-8 7.5 2 11-10-5.5-10 5.5 2-11-8-7.5 11-1.5Z" fill="${GOLD}" ${K} stroke-width="2.5" stroke-linejoin="round"/><path d="M30 260v52" stroke="#fff" stroke-opacity=".45" stroke-width="3"/></g><path d="M-284 176h118" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="-225" cy="150" r="4" fill="${INK}"/><path d="M-225 150L-290 160M-225 150L-160 160" ${K} stroke-width="2"/>`;

  return svg(
    `${defs}
<rect class="wh" ${WIDE} y="${Y0}" height="${460 - Y0}"/><rect ${WIDE} y="${Y0}" height="${460 - Y0}" fill="url(#den-lt)"/>
<rect class="w" ${WIDE} y="60" height="26"/><path d="M${X0} 72H${X1}" stroke="${GOLD}" stroke-width="6"/><path d="M${X0} 60H${X1}M${X0} 86H${X1}" ${K} stroke-width="3"/>
<g transform="translate(150 112)"><rect x="3" y="4" width="96" height="34" fill="${INK}" opacity=".12"/><rect width="96" height="34" rx="3" fill="${STEEL}" ${K} stroke-width="3.5"/><path d="M10 9h76M10 17h76M10 25h76" ${K} stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/><path d="M4 4h88" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></g>
<rect class="w" ${WIDE} y="372" height="88"/><rect ${WIDE} y="372" height="88" fill="url(#den-lt)"/><path d="M${X0} 366H${X1}" stroke="${GOLD}" stroke-width="5"/><path d="M${X0} 362H${X1}M${X0} 372H${X1}" ${K} stroke-width="3"/>
${wallShade}${clock(800, 126, 22)}
<rect x="330" y="150" width="972" height="310" fill="${INK}" opacity=".12"/>
<rect x="324" y="160" width="972" height="282" class="wd" ${K} stroke-width="5"/>
${lockers()}${open}${stickers}${towel}
<path d="M318 146H1302L1296 160H324Z" class="wd" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M322 150H1298" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
<rect x="320" y="440" width="980" height="20" fill="${PLINTH}" ${K} stroke-width="4"/><path d="M324 444H1296" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>
${board}${right}${jersey}
${ground(floor)}
${lamp(470, 0)}${lamp(1130, -1.7)}${door}
${placed(cooler, [0, 0], [80, 0])}${placed(benchAt(1600, 1860), [0, 532], [0, 496])}${placed(cone, [150, 640], [140, 498], 0.8)}${placed(ball, [262, 674], [1900, 500], 0.8)}${placed(bag, [1440, 642], [10, 500], 0.6)}`,
    {
      w: "#c4d0d8",
      wd: "#56677a",
      wh: "#e6ecef",
      wo: "#8a6a4a",
      wo2: "#5e4430",
    },
  );
}
