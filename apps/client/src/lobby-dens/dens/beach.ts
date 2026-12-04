/**
 * Beach hut (level 15): bamboo walls, a wide window on the sea with a palm
 * islet, a thatch fringe, a life ring, shell chimes, a surfboard, a tiki
 * torch and a sandy floor. More moves than a free den: the waves roll, clouds
 * and gulls cross the sky, the palm and the chimes sway in the breeze, a crab
 * potters about the islet and the torch flickers.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  floorShade,
  moves,
  n,
  shadow,
  svg,
  wallShade,
} from "../kit";

const shell = (x: number, y: number, c: string) =>
  `<path d="M${x} ${y}c-14 0-20 14-14 26h28c6-12 0-26-14-26Z" fill="${c}" ${K} stroke-width="3"/><path d="M${x} ${y + 2}v22M${x - 8} ${y + 6}l4 18M${x + 8} ${y + 6}l-4 18" ${K} stroke-width="2"/>`;
const cloud = (x: number, y: number, s: number) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30h100a24 24 0 0 0-30-30 30 30 0 0 0-56 6A20 20 0 0 0 0 30Z" fill="#fff" ${K} stroke-width="3"/>`;

export default function beach() {
  let bamboo = "";
  for (let y = 0; y < 460; y += 30) {
    bamboo += `<rect y="${y}" width="1600" height="30" class="${(y / 30) % 2 ? "wo" : "wo2"}" ${K} stroke-opacity=".5" stroke-width="3"/><path d="M0 ${y + 8}H1600" stroke="#fff" stroke-opacity=".18" stroke-width="3"/>`;
    for (let x = ((y / 30) % 3) * 70; x < 1600; x += 210)
      bamboo += `<path d="M${x} ${y + 2}v26" ${K} stroke-opacity=".5" stroke-width="4"/>`;
  }
  let fringe = "";
  for (let x = 260; x < 880; x += 30)
    fringe += `<g ${moves("den-sway-slow", -x / 90)}><path d="M${x} 118 L${x + 15} 160 L${x + 30} 118Z" fill="#c9a050" ${K} stroke-width="3" stroke-linejoin="round"/></g>`;
  // Waves: a run twice the window wide, sliding left by one period.
  let waves = "";
  for (let k = 0; k < 2; k++)
    [176, 200, 228].forEach((y, i) => {
      for (let x = -40 + i * 50 + k * 280; x < 600 + k * 280; x += 140)
        waves += `<path d="M${x} ${y}q20-10 40 0t40 0" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/>`;
    });
  return svg(
    `
${bamboo}<rect width="1600" height="460" class="w" opacity=".3"/>${wallShade}
<g transform="translate(290 150)">
<rect x="-18" y="-18" width="596" height="296" class="wo2" ${K} stroke-width="5"/>
<svg width="560" height="260" overflow="hidden"><rect width="560" height="260" fill="url(#den-sky)"/>
<circle ${moves("den-glow")} cx="420" cy="132" r="66" fill="${GOLD}" opacity=".3"/><circle cx="420" cy="132" r="40" fill="${GOLD}" ${K} stroke-width="4"/>
<g class="den-m den-cross" style="--t:46s;--x:700px">${cloud(-180, 40, 0.9)}${cloud(-460, 76, 0.7)}</g>
<g class="den-m den-cross" style="--t:62s;--x:760px;--d:-30s">${cloud(-120, 20, 0.6)}</g>
<rect y="150" width="560" height="110" fill="url(#den-sea)"/><path d="M0 150H560" ${K} stroke-width="4"/>
<g class="den-m den-wave" style="--x:-280px">${waves}</g>
<path d="M60 150q50-40 110 0Z" fill="#e8cf8f" ${K} stroke-width="4"/>
<g transform="translate(112 132)"><g ${moves("den-sway den-from-foot")}><path d="M0 0c-4-40 6-70 16-90" fill="none" ${K} stroke-width="7"/><path d="M16 -92c-30-10-60 0-74 20M16 -92c30-14 60-6 72 14M16 -92c-10-24-30-34-50-34M16 -92c14-24 36-30 54-26" fill="none" stroke="#4f9c4b" stroke-width="11" stroke-linecap="round"/><circle cx="10" cy="-84" r="6" fill="#8a5a2a" ${K} stroke-width="2"/><circle cx="22" cy="-82" r="6" fill="#8a5a2a" ${K} stroke-width="2"/></g></g>
<g class="den-m den-scuttle"><g transform="translate(140 138)"><ellipse rx="9" ry="6" fill="${HOT}" ${K} stroke-width="2"/><path d="M-8 -2l-6-6M8 -2l6-6M-6 4l-6 4M6 4l6 4" ${K} stroke-width="2"/><circle cx="-3" cy="-7" r="2" fill="${INK}"/><circle cx="3" cy="-7" r="2" fill="${INK}"/></g></g>
<g class="den-m den-cross" style="--t:24s;--x:720px;--d:-6s"><g class="den-m den-bob"><path d="M-40 60l12 8 12-8M-10 44l10 6 10-6" fill="none" ${K} stroke-width="3" stroke-linecap="round"/></g></g>
</svg>
<path d="M280 0V260" ${K} stroke-width="10"/><path d="M12 12l50 50M20 40l24 24" stroke="#fff" stroke-width="6" opacity=".5"/>
</g>
<path d="M240 82h660l-30 40H270Z" fill="#c9a050" ${K} stroke-width="4" stroke-linejoin="round"/>${fringe}
<g transform="translate(1100 262)"><g ${moves("den-sway-slow", -1.2)}>${shadow(6, 74, 70, 10)}<path d="M0 -64c-20-30 30-50 10-80" fill="none" ${K} stroke-width="4"/><circle cx="10" cy="-144" r="6" fill="${INK}"/><circle r="64" fill="${PAPER}" ${K} stroke-width="5"/><circle r="30" class="w" ${K} stroke-width="5"/>${[0, 1, 2, 3].map((k) => `<path d="M${n(Math.cos((k * Math.PI) / 2 + 0.4) * 32)} ${n(Math.sin((k * Math.PI) / 2 + 0.4) * 32)} L${n(Math.cos((k * Math.PI) / 2 + 0.4) * 62)} ${n(Math.sin((k * Math.PI) / 2 + 0.4) * 62)} A 62 62 0 0 1 ${n(Math.cos((k * Math.PI) / 2 + 1.1) * 62)} ${n(Math.sin((k * Math.PI) / 2 + 1.1) * 62)} L${n(Math.cos((k * Math.PI) / 2 + 1.1) * 32)} ${n(Math.sin((k * Math.PI) / 2 + 1.1) * 32)}Z" fill="${HOT}"/>`).join("")}<circle r="64" fill="none" ${K} stroke-width="5"/><circle r="30" fill="none" ${K} stroke-width="5"/></g></g>
<g transform="translate(960 0)"><path d="M0 0v104M-40 104h80" ${K} stroke-width="4"/>${[-30, -10, 10, 30].map((x, i) => `<g ${moves("den-sway", -i * 0.5)}><path d="M${x} 104v${60 + i * 18}" ${K} stroke-width="2"/>${shell(x, 164 + i * 18, [PAPER, "#ffb3a8", GOLD, "#a8e1f6"][i])}</g>`).join("")}</g>
<g transform="translate(1380 470) rotate(-10)">${shadow(0, 30, 70, 10)}<ellipse cx="0" cy="-170" rx="60" ry="210" class="w" ${K} stroke-width="5"/><path d="M0 -380V40" stroke="${HOT}" stroke-width="16"/><path d="M0 -380V40" ${K} stroke-width="2" fill="none"/><ellipse cx="-24" cy="-250" rx="12" ry="60" fill="#fff" opacity=".35"/><path d="M-6 -20l-20 30h40Z" fill="${INK}"/></g>
<g transform="translate(200 470)">${shadow(0, 6, 40, 8)}<path d="M-6 0l-4-250h20l-4 250Z" fill="#8a5a2a" ${K} stroke-width="4"/><path d="M-24 -250h48l-8-36h-32Z" fill="#c9a050" ${K} stroke-width="4" stroke-linejoin="round"/><circle ${moves("den-glow")} cx="0" cy="-300" r="70" fill="url(#den-fire)"/><g ${moves("den-flicker")}><path d="M-14 -286c-6-20 8-30 6-50 14 14 26 30 20 50Z" fill="${HOT}" ${K} stroke-width="3" stroke-linejoin="round"/><path d="M-6 -288c0-12 6-18 6-28 8 10 10 18 6 28Z" fill="${GOLD}"/></g></g>
<rect y="460" width="1600" height="260" fill="#e9cf9c"/><rect y="460" width="1600" height="260" class="w" opacity=".12"/>
${Array.from({ length: 70 }, (_, i) => `<circle cx="${(i * 233) % 1600}" cy="${470 + ((i * 53) % 245)}" r="${2 + (i % 3)}" fill="#b08a50" opacity=".5"/>`).join("")}
${[-6, -3, 0, 3, 6].map((i) => `<path d="M${800 + i * 140} 460 L${800 + i * 480} 720" ${K} stroke-opacity=".12" stroke-width="3"/>`).join("")}${floorShade}
<g transform="translate(1490 620)">${shadow(0, 50, 100, 14)}<rect x="-80" y="-50" width="160" height="96" fill="#a8e1f6" ${K} stroke-width="5"/><rect x="-86" y="-70" width="172" height="26" fill="${PAPER}" ${K} stroke-width="5"/><path d="M-40 -70v-20h80v20" fill="none" ${K} stroke-width="6"/><path d="M-70 -30h50" stroke="#fff" stroke-width="5" opacity=".5"/></g>
<g transform="translate(130 650)"><path d="m0-30 8 18 20 2-14 14 4 20-18-10-18 10 4-20-14-14 20-2Z" fill="#ff9d6a" ${K} stroke-width="4" stroke-linejoin="round"/></g>`,
    {
      w: "#f2dfb4",
      wd: "#4aa0b8",
      wh: "#fff3d8",
      wo: "#c79a62",
      wo2: "#8f6a3e",
    },
  );
}
