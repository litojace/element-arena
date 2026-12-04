/**
 * Snow cabin (1,500 coins): log walls, a stone fireplace with a mantel, a
 * mitten garland, a snowy window on a pine wood, skis, a log basket and a
 * cat asleep on the rug by the fire. Lively for its price: the fire dances
 * and throws its light on the room, sparks rise, snow falls outside, steam
 * curls off the mug, the candle wavers, the cat breathes.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  falling,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
  woodFloor,
} from "../kit";

const pine = (x: number, y: number, s: number) =>
  `<path d="M${x} ${n(y - 90 * s)}l${n(36 * s)} ${n(60 * s)}h${n(-14 * s)}l${n(30 * s)} ${n(46 * s)}H${n(x - 30 * s)}l${n(30 * s)} ${n(-46 * s)}h${n(-14 * s)}Z" fill="#2f6a4a" ${K} stroke-width="3"/><path d="M${x} ${n(y - 90 * s)}l${n(16 * s)} ${n(26 * s)}h${n(-32 * s)}Z" fill="#fff"/>`;

export default function cabin() {
  let logs = "";
  for (let y = 0; y < 460; y += 46)
    logs += `<rect y="${y}" width="1600" height="46" rx="20" class="${(y / 46) % 2 ? "wo" : "wo2"}" ${K} stroke-width="4"/><path d="M10 ${y + 10}H1590" stroke="#fff" stroke-opacity=".2" stroke-width="4"/><path d="M10 ${y + 38}H1590" ${K} stroke-opacity=".2" stroke-width="4"/>`;
  // Log ends at the corners.
  for (let y = 0; y < 460; y += 46)
    [6, 1594].forEach(
      (x) =>
        (logs += `<circle cx="${x}" cy="${y + 23}" r="20" fill="#c9965e" ${K} stroke-width="4"/><circle cx="${x}" cy="${y + 23}" r="10" fill="none" ${K} stroke-opacity=".4" stroke-width="3"/>`),
    );
  let stones = "";
  const r = rng(11);
  const greys = ["#9a948c", "#b3ada4", "#857f78"];
  for (let row = 0; row < 8; row++)
    for (let c = 0; c < 6; c++) {
      const x = 196 + c * 56 + (row % 2) * 28,
        y = 204 + row * 34;
      stones += `<rect x="${x}" y="${y}" width="${n(48 + r() * 6)}" height="${n(28 + r() * 4)}" rx="12" fill="${greys[Math.floor(r() * 3)]}" ${K} stroke-width="3"/>`;
    }
  let flakes = "";
  for (let i = 0; i < 26; i++)
    flakes += `<circle cx="${n(r() * 260)}" cy="${n(r() * 210)}" r="${n(2 + r() * 3)}" fill="#fff"/>`;
  let sparks = "";
  for (let i = 0; i < 7; i++)
    sparks += `<circle ${moves("den-spark", -i * 0.6)} cx="${n(320 + r() * 90)}" cy="420" r="${n(2.5 + r() * 2)}" fill="${GOLD}"/>`;
  const fire = `<circle ${moves("den-glow")} cx="364" cy="420" r="260" fill="url(#den-fire)"/>
<path d="M270 460V350a94 94 0 0 1 188 0V460Z" fill="#1e1e22" ${K} stroke-width="5"/>
<g ${moves("den-flicker")}><path d="M300 460c-10-50 20-60 20-100 30 30 20 50 40 60 4-40 30-60 30-90 30 40 40 80 30 130Z" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/></g>
<g ${moves("den-flicker", -0.37)}><path d="M330 460c0-30 20-40 24-64 18 24 30 40 24 64Z" fill="${GOLD}"/></g>
<g ${moves("den-flicker", -0.81)}><path d="M398 460c-4-20 8-30 6-48 12 14 18 30 12 48Z" fill="#ff9d4a"/></g>
${sparks}<path d="M290 456h150" stroke="#6e4229" stroke-width="12" stroke-linecap="round"/><path d="M300 446l60 12M380 446l-50 12" stroke="#8a5a2a" stroke-width="10" stroke-linecap="round"/>`;
  const cat = `<g transform="translate(420 520)">${shadow(0, 16, 70, 10)}<g ${moves("den-breathe")}><path d="M-56 10c0-30 30-44 60-40 30 4 50 20 50 40Z" fill="#f2a65a" ${K} stroke-width="4"/><path d="M-60 10c-6-20 10-36 26-30l6-14 8 12c10 2 16 12 14 24Z" fill="#f2a65a" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-50 2q4 4 8 0M-34 2q4 4 8 0" fill="none" ${K} stroke-width="2.5" stroke-linecap="round"/><path d="M40 6c20-2 30 8 22 16" fill="none" ${K} stroke-width="4" stroke-linecap="round"/><path d="M-10 -24c8 6 16 6 24 0" fill="none" ${K} stroke-opacity=".3" stroke-width="3"/></g><path ${moves("den-zz")} d="M-20 -40h12l-12 12h12" fill="none" ${K} stroke-width="3" stroke-linejoin="round"/></g>`;
  return svg(
    `
${logs}<rect width="1600" height="460" class="w" opacity=".24"/>${wallShade}
<g transform="translate(530 104)"><path d="M0 20 Q230 70 460 20" fill="none" ${K} stroke-width="3"/><circle cy="20" r="6" fill="${INK}"/><circle cx="460" cy="20" r="6" fill="${INK}"/>${[60, 160, 260, 360, 420].map((x, i) => `<g ${moves("den-sway", -i * 0.45)}><path d="M${x - 16} ${n(30 + Math.sin((x / 480) * Math.PI) * 24)}h32v30a16 16 0 0 1-32 0Z" fill="${[HOT, PAPER, "var(--fighter)", GOLD, HOT][i]}" ${K} stroke-width="3"/><path d="M${x - 16} ${n(36 + Math.sin((x / 480) * Math.PI) * 24)}h32" stroke="#fff" stroke-width="4" opacity=".6"/></g>`).join("")}</g>
<g>${stones}<rect x="186" y="192" width="356" height="18" class="wo2" ${K} stroke-width="4"/>
${fire}
<rect x="150" y="168" width="428" height="26" class="wo2" ${K} stroke-width="5"/><path d="M152 172h424" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>
<g transform="translate(220 168)"><path d="M0 0v-34h28V0Z" fill="${PAPER}" ${K} stroke-width="3"/><path d="M28 -26a10 10 0 0 1 0 16" fill="none" ${K} stroke-width="3"/><g ${moves("den-steam")}><path d="M6 -42c4-6-4-10 0-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><g ${moves("den-steam", -1.1)}><path d="M18 -42c4-6-4-10 0-16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>
<g transform="translate(320 168)"><rect x="-30" y="-50" width="60" height="50" rx="6" class="wd" ${K} stroke-width="3"/><circle cx="0" cy="-26" r="14" fill="${PAPER}" ${K} stroke-width="3"/><path d="M-6 -28q6 6 12 0" fill="none" ${K} stroke-width="2"/></g>
<g transform="translate(470 168)"><rect x="-8" y="-44" width="16" height="44" fill="${PAPER}" ${K} stroke-width="3"/><circle ${moves("den-glow", -0.4)} cx="0" cy="-56" r="26" fill="url(#den-glow)"/><g ${moves("den-flicker", -0.2)}><path d="M0 -44c-8-10 0-20 0-26 8 8 8 18 0 26Z" fill="${GOLD}" ${K} stroke-width="2"/></g></g>
</g>
<g transform="translate(1010 124)">
<rect x="-16" y="-16" width="292" height="242" class="wo2" ${K} stroke-width="5"/>
<svg width="260" height="210" overflow="hidden"><rect width="260" height="210" fill="url(#den-snow)"/>
<circle cx="200" cy="44" r="22" fill="${PAPER}" ${K} stroke-width="3"/><circle cx="200" cy="44" r="36" fill="#fff" opacity=".2"/>
<path d="M0 170 Q 80 140 160 160 T 260 150 V210 H0Z" fill="#fff" ${K} stroke-width="3"/>
${pine(60, 172, 1)}${pine(130, 180, 0.7)}${pine(210, 176, 0.9)}${pine(250, 168, 0.6)}
${falling(flakes, 210, 9)}
</svg>
<path d="M130 0V210M0 105H260" ${K} stroke-width="10"/>
<path d="M-24 226h308v14h-308Z" class="wo" ${K} stroke-width="4"/><path d="M-20 226q40-26 80 0 50-22 100 0 50-26 100 0" fill="#fff" ${K} stroke-width="3"/>
<path d="M-16 -16h292v20q-36 16-72 0-36 16-74 0-36 16-74 0-36 16-72 0Z" fill="#fff" ${K} stroke-width="3" opacity=".9"/>
</g>
<g transform="translate(1440 132)">${shadow(60, 360, 80, 10)}<path d="M20 0l20 360M80 0l-10 360" stroke="${HOT}" stroke-width="16" stroke-linecap="round"/><path d="M20 0l20 360M80 0l-10 360" ${K} stroke-width="2"/><path d="M8 -10q12-20 24 6M70 -10q12-20 22 6" fill="none" ${K} stroke-width="5"/><path d="M110 40l-6 320M130 40l6 320" ${K} stroke-width="5"/></g>
${woodFloor(23, "wo2")}
<ellipse ${moves("den-glow", -0.6)} cx="380" cy="530" rx="240" ry="42" fill="#ffb347" opacity=".26"/>
<ellipse cx="420" cy="540" rx="140" ry="30" fill="${HOT}" ${K} stroke-width="4"/><ellipse cx="420" cy="540" rx="110" ry="20" fill="none" stroke="${PAPER}" stroke-width="4" stroke-dasharray="10 8"/>
${cat}
<g transform="translate(130 640)">${shadow(0, 20, 70, 10)}<rect x="-50" y="-40" width="100" height="60" class="wo" ${K} stroke-width="4"/>${[-30, -6, 18].map((x) => `<rect x="${x}" y="-58" width="20" height="20" rx="8" class="wo2" ${K} stroke-width="3"/>`).join("")}</g>`,
    {
      w: "#e9cfa6",
      wd: "#7a4a2c",
      wh: "#f6e6c8",
      wo: "#a5683c",
      wo2: "#6b3f24",
    },
  );
}
