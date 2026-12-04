/**
 * Dojo (level 8): glowing shoji screens between dark pillars, a scroll with
 * an ensō circle, red lanterns, a staff rack, a bonsai, a taiko drum, a
 * blossom branch and tatami underfoot. More moves than a free den: the
 * lanterns swing, petals drift down across the room, incense curls up, the
 * screens glow as if the sun moved behind them.
 */
import {
  HOT,
  INK,
  K,
  PAPER,
  floorShade,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
} from "../kit";

const BLOSSOM = "#ffb7c9";
const blossom = (x: number, y: number, s = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-9" rx="7" ry="10" fill="${BLOSSOM}" ${K} stroke-width="2" transform="rotate(${a})"/>`).join("")}<circle r="4" fill="#ffd65b" ${K} stroke-width="1.5"/></g>`;
const petal = (x: number, y: number, a: number) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="7" ry="10" fill="${BLOSSOM}" ${K} stroke-width="2" transform="rotate(${n(a)} ${n(x)} ${n(y)})"/>`;

export default function dojo() {
  const r = rng(41);
  let shoji = "";
  for (let i = 0; i < 10; i++) {
    const x = i * 160;
    let lat = "";
    for (let gx = 1; gx < 4; gx++)
      lat += `<path d="M${x + 12 + gx * 34} 160V430" ${K} stroke-opacity=".55" stroke-width="3"/>`;
    for (let gy = 1; gy < 6; gy++)
      lat += `<path d="M${x + 12} ${160 + gy * 45}H${x + 148}" ${K} stroke-opacity=".55" stroke-width="3"/>`;
    shoji += `<rect x="${x + 12}" y="160" width="136" height="270" fill="#fbf3df"/><rect ${moves("den-glow", -i * 0.7)} x="${x + 12}" y="160" width="136" height="270" fill="url(#den-glow)" opacity=".5"/>${lat}<rect x="${x + 6}" y="154" width="148" height="282" fill="none" stroke="var(--den-wo)" stroke-width="12"/><rect x="${x + 6}" y="154" width="148" height="282" fill="none" ${K} stroke-width="3"/>`;
  }
  // A shadow of a bamboo stalk on two screens, as if a garden were outside.
  const bamboo = `<g opacity=".14">${[338, 362].map((x) => `<path d="M${x} 160V430" ${K} stroke-width="10"/>`).join("")}${[200, 270, 340].map((y) => `<path d="M330 ${y}h40" ${K} stroke-width="6"/>`).join("")}<path d="M370 230c30-10 50-30 70-50M362 300c-30-6-50-24-66-44" fill="none" ${K} stroke-width="8" stroke-linecap="round"/></g>`;
  const lantern = (x: number, y: number, delay: number) =>
    `<g ${moves("den-sway", delay)}><path d="M${x} 0V${y - 50}" ${K} stroke-width="3"/><circle ${moves("den-glow", delay)} cx="${x}" cy="${y}" r="90" fill="url(#den-glow)"/><rect x="${x - 22}" y="${y - 58}" width="44" height="12" fill="${INK}"/><ellipse cx="${x}" cy="${y}" rx="44" ry="52" fill="${HOT}" ${K} stroke-width="4"/><path d="M${x - 40} ${y - 18}h80M${x - 44} ${y}h88M${x - 40} ${y + 18}h80" ${K} stroke-opacity=".45" stroke-width="3"/><ellipse cx="${x - 14}" cy="${y - 14}" rx="10" ry="18" fill="#fff" opacity=".35"/><rect x="${x - 18}" y="${y + 46}" width="36" height="10" fill="${INK}"/><path d="M${x} ${y + 56}v24" ${K} stroke-width="4"/><path d="M${x - 6} ${y + 80}h12l-2 26h-8Z" fill="#ffd65b" ${K} stroke-width="2"/></g>`;
  let tatami = "";
  for (let i = -6; i <= 6; i++)
    tatami += `<path d="M${800 + i * 150} 460 L${800 + i * 520} 720" stroke="#2f4a2a" stroke-width="7"/>`;
  [540, 640].forEach(
    (y) =>
      (tatami += `<path d="M0 ${y}H1600" stroke="#2f4a2a" stroke-width="7"/>`),
  );
  let straw = "";
  for (let y = 470; y < 720; y += 12)
    straw += `<path d="M0 ${y}H1600" stroke="#8a7a3a" stroke-opacity=".18" stroke-width="2"/>`;
  // Petals: each drifts down and sideways on its own loop.
  let petals = "";
  for (let i = 0; i < 12; i++)
    petals += `<g class="den-m den-petal" style="--d:${n(-i * 1.15)}s;--x:${n(-60 - r() * 120)}px">${petal(200 + r() * 1300, -20 - r() * 60, r() * 180)}</g>`;
  // The blossom branch, top right, over the screens; the staff rack stands
  // forward on the mats, left of it and right of the lantern.
  let branch = `<path d="M1600 40c-80 10-150 40-210 90-30 26-60 40-90 44M1450 84c-20-30-30-50-60-64M1360 140c10 24 6 44-6 60" fill="none" stroke="#5a3a24" stroke-width="12" stroke-linecap="round"/><path d="M1600 40c-80 10-150 40-210 90-30 26-60 40-90 44" fill="none" ${K} stroke-width="2"/>`;
  [
    [1310, 172],
    [1352, 196],
    [1388, 22],
    [1420, 70],
    [1470, 92],
    [1520, 60],
    [1560, 46],
    [1350, 140],
    [1300, 150],
  ].forEach(([x, y], i) => (branch += blossom(x, y, 0.9 + (i % 3) * 0.15)));
  return svg(
    `
<rect class="wh" width="1600" height="150"/><rect width="1600" height="150" fill="url(#den-ht)" opacity=".5"/>
<rect y="150" width="1600" height="310" class="wo2"/>${shoji}${bamboo}
<rect y="128" width="1600" height="28" class="wo2" ${K} stroke-width="4"/><path d="M0 132H1600" stroke="#fff" stroke-opacity=".2" stroke-width="3"/>
${[0, 480, 960, 1440].map((x) => `<rect x="${x - 16}" y="0" width="32" height="460" class="wo2" ${K} stroke-width="4"/><rect x="${x - 10}" width="6" height="460" fill="#fff" opacity=".18"/>`).join("")}
${wallShade}
<g transform="translate(800 104)"><rect x="-74" y="0" width="148" height="12" class="wo2" ${K} stroke-width="3"/><rect x="-60" y="12" width="120" height="150" fill="${PAPER}" ${K} stroke-width="4"/><rect x="-60" y="12" width="120" height="150" fill="url(#den-ht)" opacity=".5"/><path d="M-30 78a32 32 0 1 0 50-24" fill="none" ${K} stroke-width="11" stroke-linecap="round"/><circle cx="30" cy="132" r="7" fill="${HOT}"/><rect x="-70" y="160" width="140" height="12" class="wo2" ${K} stroke-width="3"/></g>
${lantern(470, 196, 0)}${lantern(1130, 196, -1.6)}
<g transform="translate(0 64)"><g ${moves("den-sway-slow", -0.5)}>${branch}</g></g>
<g transform="translate(1180 300)">${shadow(70, 224, 100, 12)}<rect x="0" y="0" width="140" height="14" class="wo" ${K} stroke-width="4"/><rect x="0" y="150" width="140" height="14" class="wo" ${K} stroke-width="4"/>${[22, 58, 94, 122].map((x, i) => `<path d="M${x} -40 L${x + 6} 224" stroke="${i % 2 ? "var(--den-wo2)" : "var(--den-wo)"}" stroke-width="12" stroke-linecap="round"/><path d="M${x} -40 L${x + 6} 224" ${K} stroke-width="2" fill="none"/>`).join("")}</g>
<g transform="translate(260 452)">${shadow(0, 8, 110, 12)}<rect x="-100" y="-30" width="200" height="30" class="wo2" ${K} stroke-width="4"/><path d="M-30 -30h60l-8 -30h-44Z" fill="#5a4a8a" ${K} stroke-width="4"/><path d="M0 -60c-4-30-20-50-10-80M0 -100c20-10 40-6 56 10M-6 -120c-24-10-46-6-62 8" fill="none" stroke="#5a3a24" stroke-width="9" stroke-linecap="round"/><ellipse cx="-58" cy="-118" rx="40" ry="20" fill="#4f9c4b" ${K} stroke-width="4"/><ellipse cx="52" cy="-94" rx="36" ry="18" fill="#5fae5a" ${K} stroke-width="4"/><ellipse cx="-6" cy="-150" rx="44" ry="22" fill="#7cc46a" ${K} stroke-width="4"/>
<g transform="translate(80 -30)"><rect x="-14" y="-22" width="28" height="22" rx="6" fill="#3a3a52" ${K} stroke-width="3"/><path d="M-4 -22v-46M4 -22v-40" ${K} stroke-width="2"/><circle cx="-4" cy="-68" r="3" fill="${HOT}"/><circle cx="4" cy="-62" r="3" fill="${HOT}"/>
<g ${moves("den-smoke")}><path d="M-4 -74c-10-14 8-22-2-36s10-24 0-40" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g><g ${moves("den-smoke", -2.2)}><path d="M4 -68c10-12-6-22 4-34s-8-22 2-36" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".45"/></g></g></g>
<rect y="460" width="1600" height="260" fill="#cfc48a"/><rect y="460" width="1600" height="260" class="w" opacity=".18"/>${straw}${tatami}${floorShade}
<g transform="translate(1480 610)">${shadow(0, 70, 110, 16)}<path d="M-80 -60h160v120h-160Z" fill="${HOT}" ${K} stroke-width="5"/><ellipse cx="0" cy="-60" rx="80" ry="22" fill="${PAPER}" ${K} stroke-width="5"/>${[-60, -30, 0, 30, 60].map((x) => `<circle cx="${x}" cy="-36" r="4" fill="${INK}"/>`).join("")}<path d="M-80 0h160" ${K} stroke-width="4"/><path d="M40 -100l60 -40M60 -96l50 -30" ${K} stroke-width="7" stroke-linecap="round"/></g>
${petals}`,
    {
      w: "#efe4c8",
      wd: "#7d3a2a",
      wh: "#fbf6e8",
      wo: "#a8744a",
      wo2: "#6e4229",
    },
  );
}
