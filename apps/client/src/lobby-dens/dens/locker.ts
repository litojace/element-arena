/**
 * Locker room (free): a row of lockers in the den's colour, one open with a
 * number 7 jersey and a ball, a play drawn on the whiteboard, a bench and a
 * kit bag. Moves a little: the lamps hum, the clock ticks, the open door
 * swings, the jersey sways on its hook.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  PAPER,
  clock,
  floorShade,
  moves,
  shadow,
  svg,
  wallShade,
} from "../kit";

export default function locker() {
  let grid = "";
  for (let y = 40; y < 460; y += 40)
    grid += `<path d="M0 ${y}H1600" ${K} stroke-opacity=".07" stroke-width="2"/>`;
  for (let x = 0; x < 1600; x += 40)
    grid += `<path d="M${x} 0V460" ${K} stroke-opacity=".05" stroke-width="2"/>`;
  let lk = "";
  for (let i = 0; i < 12; i++) {
    const x = 210 + i * 98,
      cls = i % 2 ? "wd" : "w";
    if (i === 8) {
      // The open locker: jersey 7 on its hook (a drawn seven, no words), a ball.
      lk += `<g transform="translate(${x} 150)"><rect width="98" height="300" fill="#2a2a30" ${K} stroke-width="5"/><path d="M12 40h74" ${K} stroke-width="4"/><g ${moves("den-sway-slow", -1.4)}><path d="M26 60h46l10 24-12 6v80H28v-80l-12-6Z" class="w" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M38 104h22l-12 36" fill="none" stroke="${PAPER}" stroke-width="8" stroke-linejoin="round"/><path d="M38 104h22l-12 36" fill="none" ${K} stroke-width="2"/></g><circle cx="49" cy="250" r="26" fill="${PAPER}" ${K} stroke-width="4"/><path d="M27 240q22 10 44 0M27 260q22-10 44 0" ${K} stroke-width="3" fill="none"/><g ${moves("den-door")}><path d="M0 0l-40 16v268l40 16Z" class="${cls}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M-30 30v240" stroke="#fff" stroke-opacity=".2" stroke-width="4"/></g></g>`;
      continue;
    }
    lk += `<g transform="translate(${x} 150)"><rect width="98" height="300" class="${cls}" ${K} stroke-width="5"/><rect x="86" y="3" width="9" height="294" fill="${INK}" opacity=".18"/><rect x="3" y="3" width="8" height="294" fill="#fff" opacity=".2"/><path d="M24 30h50M24 44h50M24 58h50" ${K} stroke-width="4"/><rect x="72" y="140" width="10" height="34" fill="${INK}"/><rect x="30" y="236" width="38" height="22" fill="${PAPER}" ${K} stroke-width="3"/><path d="M38 247h22" ${K} stroke-width="3"/></g>`;
  }
  const sticker = `<g transform="translate(${210 + 2 * 98 + 30} 250) rotate(-12)"><path d="m20 0 6 13 14 2-10 10 2 14-12-7-12 7 2-14L0 15l14-2Z" fill="${GOLD}" ${K} stroke-width="3"/></g><g transform="translate(${210 + 5 * 98 + 22} 300) rotate(8)"><circle r="16" fill="${HOT}" ${K} stroke-width="3"/><circle r="6" fill="${PAPER}"/></g><g transform="translate(${210 + 10 * 98 + 26} 210) rotate(-6)"><path d="M0 0h40l-8 14 8 14H0Z" fill="var(--fighter)" ${K} stroke-width="3" stroke-linejoin="round"/></g>`;
  let tiles = "";
  for (let row = 0; row < 7; row++) {
    const y0 = 460 + row * row * 6 + row * 26,
      y1 = 460 + (row + 1) * (row + 1) * 6 + (row + 1) * 26;
    for (let i = -14; i < 14; i++) {
      if ((i + row) % 2) continue;
      const t0 = (y0 - 460) / 260,
        t1 = (y1 - 460) / 260;
      const w0 = 62 + 150 * t0,
        w1 = 62 + 150 * t1;
      tiles += `<path d="M${Math.round(800 + i * w0)} ${y0}L${Math.round(800 + (i + 1) * w0)} ${y0}L${Math.round(800 + (i + 1) * w1)} ${y1}L${Math.round(800 + i * w1)} ${y1}Z" fill="${INK}" opacity=".06"/>`;
    }
  }
  for (let i = -14; i <= 14; i++)
    tiles += `<path d="M${800 + i * 62} 460 L${800 + i * 212} 720" ${K} stroke-opacity=".16" stroke-width="2"/>`;
  // The lamps' shades hang just above the lockers, and the clock sits
  // between the rail and the lockers, so neither covers a locker's top.
  const lamp = (x: number, delay: number) =>
    `<path d="M${x} 0v114" ${K} stroke-width="4"/><path ${moves("den-hum", delay)} d="M${x - 46} 148 L${x - 190} 470 H${x + 190} L${x + 46} 148Z" fill="url(#den-beam)"/><path d="M${x - 48} 148 Q${x} 98 ${x + 48} 148Z" fill="${INK}"/><ellipse cx="${x}" cy="150" rx="26" ry="6" fill="${GOLD}"/>`;
  return svg(
    `
<rect class="wh" width="1600" height="460"/>${grid}
<rect class="w" y="70" width="1600" height="22"/><path d="M0 70H1600M0 92H1600" ${K} stroke-width="3"/>
${wallShade}${clock(800, 121, 24)}
${shadow(800, 452, 620, 12)}${lk}${sticker}${lamp(470, 0)}${lamp(1130, -1.7)}
<g transform="translate(40 150)"><rect x="8" y="8" width="150" height="200" fill="${INK}" opacity=".2"/><rect width="150" height="200" fill="#fff" ${K} stroke-width="5"/><path d="M30 50l20 20m0-20-20 20M104 64a14 14 0 1 0 .1 0M40 150 Q80 90 110 120" fill="none" stroke="${HOT}" stroke-width="5" stroke-linecap="round"/><path d="m104 116 8 4-2 8" fill="none" stroke="${HOT}" stroke-width="5"/><rect x="20" y="200" width="110" height="10" fill="${INK}"/></g>
<rect class="wh" y="460" width="1600" height="260"/>${tiles}<ellipse cx="800" cy="560" rx="520" ry="60" fill="#fff" opacity=".18"/>${floorShade}
${shadow(800, 520, 520, 14)}<rect x="290" y="472" width="1020" height="22" class="wo" ${K} stroke-width="5"/><path d="M292 476h1016" stroke="#fff" stroke-opacity=".3" stroke-width="3"/><path d="M340 494v34M1260 494v34M800 494v34" ${K} stroke-width="9"/>
<g transform="translate(1470 600)">${shadow(0, 26, 100, 14)}<path d="M-90 20 Q-96 -40 -40 -46 H40 Q96 -40 90 20Z" class="wd" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M-50 -46q50-50 100 0" fill="none" ${K} stroke-width="6"/><path d="M-90 -6h180" ${K} stroke-width="4"/><path d="M-70 -30h60" stroke="#fff" stroke-width="5" opacity=".35"/></g>
<g transform="translate(120 650)">${shadow(0, 16, 50, 8)}<circle r="30" fill="${PAPER}" ${K} stroke-width="4"/><path d="M-26 -12q26 14 52 0M-26 12q26-14 52 0" ${K} stroke-width="3" fill="none"/></g>`,
    {
      w: "#c4d0d8",
      wd: "#56677a",
      wh: "#e6ecef",
      wo: "#8a6a4a",
      wo2: "#5e4430",
    },
  );
}
