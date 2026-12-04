/**
 * Rooftop (2,500 coins): a city at night under the moon, a water tower, a
 * neon bolt in the den's colour, string lights, a railing, a telescope,
 * plants and a bench. Very lively for its price: stars twinkle, a shooting
 * star crosses now and then, windows light up and go dark, the neon buzzes,
 * a plane blinks its way across, clouds slide over the moon, the lights
 * breathe and an antenna beacon pulses.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  bulbs,
  floorShade,
  moves,
  n,
  plant,
  rng,
  shadow,
  svg,
} from "../kit";

const BOLT = "M110 18 70 74h34l-14 46 50-64h-34l14-38Z";

export default function roof() {
  const r = rng(5);
  let stars = "";
  for (let i = 0; i < 70; i++) {
    const star = `cx="${n(r() * 1600)}" cy="${n(r() * 260)}" r="${n(1 + r() * 2.4)}" fill="#fff" opacity="${n(0.4 + r() * 0.6)}"`;
    stars +=
      i % 4 === 0
        ? `<circle ${moves("den-twinkle", -i * 0.29)} ${star}/>`
        : `<circle ${star}/>`;
  }
  // Two rows of buildings; some windows go on and off.
  const block = (y0: number, col: string, win: number, seed: number) => {
    const q = rng(seed);
    let s = "",
      x = -20,
      k = 0;
    while (x < 1620) {
      const w = 70 + q() * 110,
        h = 80 + q() * 200,
        top = y0 - h;
      s += `<rect x="${n(x)}" y="${n(top)}" width="${n(w)}" height="${n(h + 40)}" fill="${col}" ${K} stroke-width="3"/>`;
      for (let wy = top + 16; wy < y0 - 10; wy += 26)
        for (let wx = x + 12; wx < x + w - 16; wx += 22)
          if (q() < win) {
            const lit = `x="${n(wx)}" y="${n(wy)}" width="10" height="14" fill="${q() < 0.15 ? "var(--fighter)" : GOLD}" opacity=".9"`;
            s +=
              ++k % 7 === 0
                ? `<rect ${moves("den-window", -k * 0.83)} ${lit}/>`
                : `<rect ${lit}/>`;
          }
      x += w + 6;
    }
    return s;
  };
  const city = block(400, "#2b2a58", 0.18, 9) + block(430, "#1d1c3e", 0.3, 13);
  let rail = `<rect y="392" width="1600" height="12" fill="#3a3a52" ${K} stroke-width="4"/>`;
  for (let x = 10; x < 1600; x += 46)
    rail += `<rect x="${x}" y="404" width="8" height="56" fill="#3a3a52" ${K} stroke-width="2"/>`;
  let tiles = "";
  for (let i = -10; i <= 10; i++)
    tiles += `<path d="M${800 + i * 90} 460 L${800 + i * 300} 720" ${K} stroke-opacity=".3" stroke-width="3"/>`;
  [500, 560, 650].forEach(
    (y) =>
      (tiles += `<path d="M0 ${y}H1600" ${K} stroke-opacity=".3" stroke-width="3"/>`),
  );
  const cloud = (x: number, y: number, s: number) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30h120a26 26 0 0 0-34-30 34 34 0 0 0-62 6A22 22 0 0 0 0 30Z" fill="#3b3466" ${K} stroke-width="3" opacity=".92"/>`;
  return svg(
    `
<rect width="1600" height="460" fill="url(#den-night)"/>${stars}
<g class="den-m den-shoot"><path d="M0 0l-160 50" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><circle r="5" fill="#fff"/></g>
<circle ${moves("den-glow")} cx="1330" cy="172" r="80" fill="url(#den-glow)" opacity=".6"/><circle cx="1330" cy="172" r="44" fill="${PAPER}" ${K} stroke-width="4"/><circle cx="1352" cy="160" r="40" fill="#1b1a3a"/>
<g class="den-m den-cross" style="--t:70s;--x:2000px">${cloud(-260, 70, 1)}${cloud(-900, 120, 0.8)}</g>
<g class="den-m den-cross" style="--t:38s;--x:2000px;--d:-12s"><g transform="translate(-120 150)"><path d="M0 0h40l10-6h-6l-14 6M14 0l-6 8h6l10-8" fill="#c9c9d9" ${K} stroke-width="2"/><circle ${moves("den-blink")} cx="44" cy="-2" r="3" fill="${HOT}"/></g></g>
<circle cx="800" cy="420" r="420" fill="url(#den-tint)" opacity=".5"/>
${city}
<g transform="translate(1520 236)"><path d="M0 0v-120M-20 -60h40M-14 -90h28" ${K} stroke-width="4"/><circle ${moves("den-beacon")} cx="0" cy="-124" r="14" fill="${HOT}" opacity=".5"/><circle cx="0" cy="-124" r="6" fill="${HOT}" ${K} stroke-width="2"/></g>
<g transform="translate(330 150)"><path d="M0 0h80v90H0Z" fill="#3a3a52" ${K} stroke-width="4"/><path d="M-6 0h92l-46-34Z" fill="#2b2a58" ${K} stroke-width="4"/><path d="M10 90l-10 70M70 90l10 70M40 90v70" ${K} stroke-width="5"/><path d="M8 20h64M8 44h64M8 68h64" ${K} stroke-opacity=".4" stroke-width="3"/></g>
<g transform="translate(1010 170)"><rect x="-10" y="-10" width="240" height="150" fill="#1e1e22" ${K} stroke-width="5"/><g ${moves("den-neon")}><path d="${BOLT}" fill="none" stroke="var(--fighter)" stroke-width="18" stroke-linejoin="round" opacity=".35"/><path d="${BOLT}" fill="none" stroke="var(--fighter)" stroke-width="7" stroke-linejoin="round"/><path d="${BOLT}" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></g>${[30, 190].map((x, i) => `<circle ${moves("den-blink", -i * 0.5)} cx="${x}" cy="30" r="10" fill="${HOT}" opacity=".9"/><circle ${moves("den-blink", -i * 0.5 - 0.25)} cx="${x}" cy="100" r="10" fill="${GOLD}" opacity=".9"/>`).join("")}<path d="M40 140v60M180 140v60" ${K} stroke-width="6"/></g>
${[100, 1268].map((x) => `<path d="M${x} 90V396" ${K} stroke-width="6"/><circle cx="${x}" cy="90" r="7" fill="${INK}"/>`).join("")}${bulbs(100, 1268, 96, 14, 15, [GOLD, "#ff9d8a", PAPER, "#9fe8ff"], true)}
${rail}
<rect y="460" width="1600" height="260" fill="#4c4a66"/><rect y="460" width="1600" height="260" class="w" opacity=".1"/>${tiles}
<ellipse ${moves("den-glow", -1)} cx="800" cy="600" rx="600" ry="80" fill="url(#den-tint)" opacity=".35"/>${floorShade}
<g transform="translate(300 470)">${shadow(0, 6, 60, 10)}<path d="M0 0l-34 -2M0 0l30 -4M0 0l2 -6" ${K} stroke-width="5" stroke-linecap="round"/><path d="M-34 -2L0 -90 30 -4M0 -90v84" fill="none" ${K} stroke-width="5"/><g transform="translate(0 -96) rotate(-24)"><rect x="-60" y="-14" width="110" height="28" rx="6" class="wd" ${K} stroke-width="4"/><rect x="48" y="-18" width="16" height="36" rx="4" fill="${INK}"/><path d="M-50 -6h70" stroke="#fff" stroke-width="4" opacity=".35"/></g></g>
${plant(150, 700, 1.1, "#3a3a52", -0.6)}${plant(1480, 690, 1, HOT, -2.3)}
<g transform="translate(1340 520)">${shadow(0, 60, 80, 10)}<rect x="-60" y="-10" width="120" height="16" class="wo" ${K} stroke-width="4"/><path d="M-50 6v54M50 6v54" ${K} stroke-width="7"/><circle cx="-20" cy="-26" r="16" fill="${GOLD}" ${K} stroke-width="3"/><path d="M-30 -26h20" stroke="#fff" stroke-width="3" opacity=".6"/><path d="M14 -10v-30h26v30" fill="${PAPER}" ${K} stroke-width="3"/><g ${moves("den-steam", -0.6)}><path d="M26 -46c4-6-4-10 0-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>`,
    {
      w: "#2a2f4a",
      wd: "#171a2c",
      wh: "#4a5175",
      wo: "#6b5a4a",
      wo2: "#3e342b",
    },
  );
}
