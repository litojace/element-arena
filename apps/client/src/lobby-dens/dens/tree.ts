/**
 * Treehouse (free): grained planks, a leafy canopy, string lights, a round
 * window, firefly jars, a rope ladder and the trunk coming through. Moves a
 * little: leaves sway, fireflies glow in their jars, the lights breathe.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  bulbs,
  floorShade,
  leaf,
  moves,
  plant,
  rng,
  shadow,
  svg,
  wallShade,
} from "../kit";

export default function tree() {
  const r = rng(3);
  let pl = "";
  for (let i = 0; i < 24; i++) {
    const x = i * 68;
    pl += `<rect x="${x}" width="68" height="460" class="${i % 3 === 1 ? "wo2" : "wo"}" ${K} stroke-opacity=".55" stroke-width="3"/>`;
    pl += `<path d="M${x + 20} 0 C${x + 30} 120 ${x + 10} 240 ${x + 22} 460M${x + 46} 0 C${x + 52} 160 ${x + 38} 300 ${x + 48} 460" fill="none" ${K} stroke-opacity=".12" stroke-width="2"/>`;
    if (r() > 0.55) {
      const y = Math.round(60 + r() * 330);
      pl += `<ellipse cx="${x + 34}" cy="${y}" rx="9" ry="14" fill="none" ${K} stroke-opacity=".3" stroke-width="3"/>`;
    }
    pl += `<circle cx="${x + 12}" cy="30" r="3.5" fill="${INK}" opacity=".45"/><circle cx="${x + 12}" cy="430" r="3.5" fill="${INK}" opacity=".45"/>`;
  }
  let canopy = "";
  for (let i = 0; i < 16; i++)
    canopy += `<g ${moves("den-sway-slow", -i * 0.6)}>${leaf(-20 + r() * 300, -10 + r() * 120, 0.8 + r() * 0.6, i % 2 ? "#5fae5a" : "#7cc46a")}</g>`;
  let jars = "";
  [0, 1, 2].forEach((k) => {
    const x = 30 + k * 64;
    let flies = "";
    for (let f = 0; f < 4; f++)
      flies += `<circle ${moves("den-twinkle", -(k * 4 + f) * 0.55)} cx="${Math.round(x + 12 + r() * 28)}" cy="${Math.round(-50 + r() * 36)}" r="4" fill="${GOLD}"/>`;
    jars += `<circle ${moves("den-glow", -k * 0.9)} cx="${x + 26}" cy="-34" r="40" fill="url(#den-glow)"/><rect x="${x}" y="-66" width="52" height="66" rx="10" fill="#cdeef0" fill-opacity=".55" ${K} stroke-width="4"/><rect x="${x + 6}" y="-76" width="40" height="12" class="wo2" ${K} stroke-width="3"/>${flies}`;
  });
  // The lights hang between two nails, clear of the canopy, the round
  // window and the planter's ropes; the jars stand clear of its vines.
  return svg(
    `
${pl}<rect width="1600" height="460" class="w" opacity=".3"/>${wallShade}
<g transform="translate(-20 -10)">${canopy}</g>
${bulbs(320, 960, 96, 12, 8, undefined, true)}<circle cx="320" cy="96" r="6" fill="${INK}"/><circle cx="960" cy="96" r="6" fill="${INK}"/>
<g transform="translate(470 292)">
<path d="M-40 140 L-230 360 H230 L40 140Z" fill="url(#den-beam)" transform="translate(0 80)"/>
<circle r="140" fill="${INK}"/><circle r="122" fill="url(#den-sky)"/>
<circle cx="-60" cy="50" r="64" fill="#4f9c4b" ${K} stroke-width="4"/><circle cx="46" cy="76" r="72" fill="#7cc46a" ${K} stroke-width="4"/><circle cx="76" cy="-40" r="44" fill="#8fd27a" ${K} stroke-width="4"/>
<g class="den-m den-bob"><path d="M-10 -60l14 6 14-6" fill="none" ${K} stroke-width="4" stroke-linecap="round"/></g>
<path d="M-122 0H122M0 -122V122" ${K} stroke-width="11"/><circle r="122" fill="none" stroke="${PAPER}" stroke-width="5"/><path d="M-90 -70a116 116 0 0 1 60-38" fill="none" stroke="#fff" stroke-width="7" opacity=".6"/>
</g>
<g transform="translate(1040 56)"><g ${moves("den-sway-slow", -0.8)}>
<path d="M-40 -56v176M40 -56v176" ${K} stroke-width="3"/>
<path d="M-56 118h112l-14 60h-84Z" fill="${PAPER}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M-60 112h120" ${K} stroke-width="6"/>
${leaf(-110, 130, 1, "#7cc46a")}${leaf(40, 146, 1, "#5fae5a")}<path d="M-30 176c-10 50-30 80-50 110M20 176c6 40 20 70 40 96" fill="none" stroke="#4f9c4b" stroke-width="6"/>${leaf(-104, 270, 0.7, "#8fd27a")}${leaf(50, 256, 0.7, "#7cc46a")}
</g></g>
<g transform="translate(660 330)">${shadow(110, 8, 140, 10)}<rect width="230" height="16" class="wo2" ${K} stroke-width="4"/><path d="M20 16l20 26M210 16l-20 26" ${K} stroke-width="5"/>${jars}<g transform="translate(206 0)"><path d="M-12 0v-26h24V0Z" fill="${PAPER}" ${K} stroke-width="3"/><path d="M-30 -24a30 22 0 0 1 60 0Z" fill="${HOT}" ${K} stroke-width="4"/><circle cx="-10" cy="-34" r="5" fill="${PAPER}"/><circle cx="12" cy="-30" r="4" fill="${PAPER}"/></g></g>
<g transform="translate(1330 0)">
<path d="M0 0h150v460H0Z" class="wo2" ${K} stroke-width="6"/><path d="M30 0c-6 140 10 300-4 460M80 0c10 160-8 300 6 460M120 0c-4 140 6 300-6 460" fill="none" ${K} stroke-opacity=".3" stroke-width="4"/>
<ellipse cx="74" cy="250" rx="18" ry="26" fill="${INK}"/><path d="M0 170c-60-10-110-40-140-66" fill="none" ${K} stroke-width="14"/><path d="M0 170c-60-10-110-40-140-66" fill="none" stroke="var(--den-wo2)" stroke-width="8"/>
<g ${moves("den-sway-slow", -1.9)}>${leaf(-190, 104, 1.1, "#7cc46a")}${leaf(-130, 130, 0.9, "#5fae5a")}</g>
</g>
<g transform="translate(150 0)"><path d="M0 0V440M70 0V440" ${K} stroke-width="6"/><path d="M0 0V440M70 0V440" stroke="#c9a46a" stroke-width="3"/>${[60, 130, 200, 270, 340, 410].map((y) => `<rect x="-6" y="${y}" width="82" height="14" class="wo" ${K} stroke-width="3"/>`).join("")}</g>
<rect class="wo2" y="460" width="1600" height="260"/>${[480, 516, 560, 612, 672].map((y) => `<path d="M0 ${y}H1600" ${K} stroke-opacity=".24" stroke-width="3"/>`).join("")}
${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 173) % 1600}" cy="${490 + ((i * 37) % 210)}" r="3" fill="${INK}" opacity=".35"/>`).join("")}${floorShade}
${plant(1500, 690, 0.9, "#c97a3d", -1.1)}`,
    {
      w: "#e2cfa2",
      wd: "#8a6a3c",
      wh: "#f4e8c8",
      wo: "#a06b3c",
      wo2: "#74472a",
    },
  );
}
