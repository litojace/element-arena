/**
 * Space deck (3,500 coins, the dearest): riveted panels, a light strip in
 * the den's colour, pipes, two portholes (a green world and a ringed planet
 * in the den's colour), a console, a hologram, a grate floor and a little
 * robot buddy. The liveliest den: stars stream past the portholes, the green
 * world's clouds turn, the ringed planet's moon orbits, a comet crosses,
 * the console blinks and draws its graph, light runs along the pipes, the
 * hologram turns, the strip pulses and the robot hovers and blinks.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  floorShade,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
} from "../kit";

export default function space() {
  const r = rng(17);
  let panels = "";
  for (let row = 0; row < 4; row++)
    for (let c = 0; c < 9; c++) {
      const x = c * 180,
        y = 20 + row * 108;
      panels += `<rect x="${x + 4}" y="${y}" width="172" height="100" rx="6" fill="#2c2d40" ${K} stroke-width="4"/><path d="M${x + 10} ${y + 6}h160" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>${[
        [12, 12],
        [164, 12],
        [12, 88],
        [164, 88],
      ]
        .map(
          ([dx, dy]) =>
            `<circle cx="${x + dx}" cy="${y + dy}" r="3" fill="#6a6c88"/>`,
        )
        .join("")}`;
    }
  /** A porthole: its stars stream by (two copies side by side, sliding one width). */
  const port = (
    cx: number,
    cy: number,
    rad: number,
    inner: string,
    id: string,
  ) => {
    let field = "";
    for (let i = 0; i < 26; i++)
      field += `<circle cx="${n(cx - rad + r() * rad * 2)}" cy="${n(cy - rad + r() * rad * 2)}" r="${n(0.8 + r() * 2)}" fill="#fff"/>`;
    return `<circle cx="${cx}" cy="${cy}" r="${rad + 22}" fill="#4a4c66" ${K} stroke-width="5"/>${Array.from({ length: 10 }, (_, i) => `<circle cx="${n(cx + Math.cos((i / 10) * 6.283) * (rad + 11))}" cy="${n(cy + Math.sin((i / 10) * 6.283) * (rad + 11))}" r="4" fill="#8a8ca8"/>`).join("")}<clipPath id="den-${id}"><circle cx="${cx}" cy="${cy}" r="${rad}"/></clipPath><g clip-path="url(#den-${id})"><rect x="${cx - rad}" y="${cy - rad}" width="${rad * 2}" height="${rad * 2}" fill="#0b0b1e"/><g class="den-m den-stream" style="--x:${rad * 2}px">${field}<g transform="translate(${-rad * 2} 0)">${field}</g></g>${inner}</g><circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" ${K} stroke-width="6"/><path d="M${n(cx - rad * 0.7)} ${n(cy - rad * 0.4)}a${n(rad * 0.85)} ${n(rad * 0.85)} 0 0 1 ${n(rad * 0.5)} ${n(-rad * 0.45)}" fill="none" stroke="#fff" stroke-width="6" opacity=".35"/>`;
  };
  const world = `<circle cx="470" cy="300" r="70" fill="#5fae5a" ${K} stroke-width="4"/><clipPath id="den-world"><circle cx="470" cy="300" r="68"/></clipPath><g clip-path="url(#den-world)"><g class="den-m den-stream" style="--x:-140px;--t:16s">${[0, 140].map((dx) => `<path d="M${400 + dx} 280q30-20 60 0t40 10q30-12 60 4M${420 + dx} 320q24-14 50 0t50 0" fill="none" stroke="#e9f8ff" stroke-width="10" stroke-linecap="round" opacity=".75"/>`).join("")}</g><path d="M400 300a70 70 0 0 0 140 0" fill="${INK}" opacity=".18"/></g>`;
  const ringed = (cx: number, cy: number) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="110" ry="22" fill="none" stroke="${PAPER}" stroke-width="8" transform="rotate(-14 ${cx} ${cy})"/><circle cx="${cx}" cy="${cy}" r="56" fill="var(--fighter)" ${K} stroke-width="4"/><path d="M${cx - 56} ${cy + 4}a56 56 0 0 0 112 0" fill="${INK}" opacity=".25"/><path d="M${cx - 56} ${cy - 10}q56 16 112 0" fill="none" ${K} stroke-opacity=".3" stroke-width="5"/><path d="M${cx - 108} ${cy + 26}a110 22 -14 0 0 216 -52" fill="none" stroke="${PAPER}" stroke-width="8" transform="rotate(-2 ${cx} ${cy})"/><g class="den-m den-orbit"><circle cx="${cx - 90}" cy="${cy - 70}" r="14" fill="#b3ada4" ${K} stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="114" fill="none"/></g>`;
  const comet = `<g class="den-m den-comet"><path d="M0 0l-90 30" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><path d="M0 0l-50 24" stroke="var(--fighter)" stroke-width="9" stroke-linecap="round" opacity=".5"/><circle r="6" fill="#fff"/></g>`;
  let grate = "";
  for (let i = -12; i <= 12; i++)
    grate += `<path d="M${800 + i * 70} 460 L${800 + i * 240} 720" stroke="${INK}" stroke-opacity=".5" stroke-width="3"/>`;
  for (let y = 476; y < 720; y += 22 + (y - 460) * 0.12)
    grate += `<path d="M0 ${n(y)}H1600" stroke="${INK}" stroke-opacity=".45" stroke-width="3"/>`;
  const robot = `<g transform="translate(1370 204)"><g class="den-m den-hover">${shadow(0, 296, 50, 8)}<ellipse cx="0" cy="40" rx="20" ry="8" fill="var(--fighter)" opacity=".5"/><rect x="-46" y="-40" width="92" height="74" rx="30" fill="${PAPER}" ${K} stroke-width="5"/><rect x="-34" y="-26" width="68" height="40" rx="18" fill="#1e1e22" ${K} stroke-width="3"/><g ${moves("den-wink")}><circle cx="-14" cy="-6" r="7" fill="var(--fighter)"/><circle cx="14" cy="-6" r="7" fill="var(--fighter)"/></g><path d="M0 -40v-20" ${K} stroke-width="4"/><circle ${moves("den-blink", -0.3)} cx="0" cy="-64" r="7" fill="${HOT}" ${K} stroke-width="2"/><path d="M-46 0c-16 4-20 14-16 24M46 0c16 4 20 14 16 24" fill="none" ${K} stroke-width="5" stroke-linecap="round"/><path d="M-30 -32c10-6 24-8 36-6" fill="none" stroke="#fff" stroke-width="5" opacity=".7" stroke-linecap="round"/></g></g>`;
  // The portholes sit under the pipes, the console left of the green
  // world, and the robot hovers in the free wall between the ringed planet
  // and the hologram.
  return svg(
    `
<rect width="1600" height="460" fill="#202131"/>${panels}
<rect y="366" width="1600" height="16" fill="var(--fighter)"/><rect y="366" width="1600" height="16" fill="#fff" opacity=".25"/><path d="M0 366H1600M0 382H1600" ${K} stroke-width="3"/><rect ${moves("den-glow")} y="350" width="1600" height="48" fill="url(#den-tint)" opacity=".4"/>
<rect y="0" width="1600" height="62" fill="#3a3c55" ${K} stroke-width="4"/>
${[
  [0, 74],
  [0, 100],
]
  .map(
    ([x, y], k) =>
      `<rect x="${x}" y="${y}" width="1600" height="16" rx="8" fill="${k ? "#6a6c88" : "#55576f"}" ${K} stroke-width="3"/><path class="den-m den-flow" d="M0 ${y + 8}H1600" stroke="var(--fighter)" stroke-width="4" stroke-dasharray="18 60" stroke-linecap="round" opacity=".8" style="--d:${-k * 0.7}s"/>`,
  )
  .join(
    "",
  )}${[200, 640, 1080, 1460].map((x) => `<rect x="${x}" y="66" width="26" height="58" rx="4" fill="#8a8ca8" ${K} stroke-width="3"/>`).join("")}
${wallShade}
${port(420, 240, 100, world + comet, "p1")}
${port(1180, 242, 100, ringed(1180, 248), "p2")}
<g transform="translate(100 300)">${shadow(90, 160, 120, 12)}<path d="M0 0h190l20 60v100H-20V60Z" fill="#3a3c55" ${K} stroke-width="5" stroke-linejoin="round"/><rect x="20" y="10" width="150" height="40" fill="#0b0b1e" ${K} stroke-width="3"/><svg x="20" y="10" width="150" height="40" overflow="hidden"><g class="den-m den-stream" style="--x:-120px;--t:6s"><path d="M0 30l20-16 20 10 20-20 20 14 20-6 20 12 20-16 20 10 20-20 20 14 20-6 20 12 20-16" fill="none" stroke="var(--fighter)" stroke-width="4"/></g></svg>${[0, 1, 2, 3, 4, 5].map((i) => `<circle ${moves("den-blink", -i * 0.47)} cx="${10 + i * 32}" cy="${84 + (i % 2) * 22}" r="9" fill="${[HOT, GOLD, MINT, "var(--fighter)", PAPER, HOT][i]}" ${K} stroke-width="3"/>`).join("")}</g>
${robot}
<rect y="460" width="1600" height="260" fill="#3a3c55"/>${grate}
<path ${moves("den-glow", -0.8)} d="M0 470H1600" stroke="var(--fighter)" stroke-width="6" opacity=".8"/>${floorShade}
<g transform="translate(1440 650)"><ellipse cx="0" cy="0" rx="80" ry="18" fill="#55576f" ${K} stroke-width="4"/><path d="M-60 -6 L-120 -330 H120 L60 -6Z" fill="url(#den-holo)"/><g class="den-m den-spin"><circle cx="0" cy="-230" r="56" fill="none" stroke="var(--fighter)" stroke-width="4" opacity=".9"/><ellipse cx="0" cy="-230" rx="56" ry="18" fill="none" stroke="var(--fighter)" stroke-width="3" opacity=".9"/><ellipse cx="0" cy="-230" rx="20" ry="56" fill="none" stroke="var(--fighter)" stroke-width="3" opacity=".9"/></g><rect class="den-m den-scan" x="-70" y="-290" width="140" height="6" fill="#fff" opacity=".5"/><ellipse ${moves("den-glow", -0.3)} cx="0" cy="-2" rx="50" ry="10" fill="var(--fighter)" opacity=".7"/></g>`,
    {
      w: "#2b3150",
      wd: "#151a30",
      wh: "#4b5480",
      wo: "#5a5f78",
      wo2: "#33374a",
    },
  );
}
