/**
 * Clubhouse (free): striped wallpaper, a cork board of snaps, a trophy shelf,
 * an arcade cabinet and the afternoon sun on the floor. Moves a little: the
 * flags swing, dust drifts in the sunbeam, the clock ticks, the arcade blinks.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  MINT,
  PAPER,
  clock,
  moves,
  pennants,
  shadow,
  svg,
  wallShade,
  woodFloor,
} from "../kit";

const polaroid = (x: number, y: number, a: number, fill: string) =>
  `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-6" y="-4" width="74" height="86" fill="${INK}" opacity=".2"/><rect x="-10" y="-8" width="74" height="86" fill="${PAPER}" ${K} stroke-width="3"/><rect x="-2" width="58" height="54" fill="${fill}"/><circle cx="27" cy="-8" r="6" fill="${HOT}" ${K} stroke-width="2"/></g>`;

export default function club() {
  let stripes = "";
  for (let x = 0; x < 1600; x += 64)
    stripes += `<rect x="${x}" width="30" height="352" fill="#fff" opacity=".07"/>`;
  let panels = "";
  for (let i = 0; i < 12; i++)
    panels += `<rect x="${12 + i * 134}" y="380" width="112" height="64" fill="none" ${K} stroke-opacity=".28" stroke-width="3"/><path d="M${14 + i * 134} 382h108" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>`;
  let dust = "";
  [
    [330, 520],
    [410, 580],
    [500, 540],
    [450, 620],
    [560, 600],
    [380, 640],
  ].forEach(
    ([x, y], i) =>
      (dust += `<circle ${moves("den-mote", -i * 1.3)} cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="#fff6d8"/>`),
  );
  // The flags run from the curtain rod's end to a nail by the shelf, clear
  // of the window, the clock and the board; the shelf sits above the arcade.
  return svg(
    `
<rect class="w" width="1600" height="460"/>${stripes}<rect width="1600" height="352" fill="url(#den-ht)" opacity=".55"/>
<rect class="wd" y="352" width="1600" height="108"/>${panels}<rect class="wo" y="344" width="1600" height="14" ${K} stroke-width="4"/>
${wallShade}
${clock(800, 214, 46)}
<g transform="translate(250 142) scale(.88)">
<rect x="-16" y="-16" width="332" height="262" fill="${INK}"/><rect width="300" height="230" fill="url(#den-sky)"/>
<circle cx="222" cy="64" r="30" fill="${GOLD}" ${K} stroke-width="4"/><circle cx="222" cy="64" r="48" fill="${GOLD}" opacity=".25"/>
<g class="den-m den-drift"><path d="M30 70h80a20 20 0 0 0-34-24 24 24 0 0 0-46 24Z" fill="#fff" ${K} stroke-width="3"/></g>
<path d="M0 150 Q 80 108 160 140 T 300 120 V230 H0Z" fill="#5fae5a" ${K} stroke-width="4"/><path d="M0 186 Q 110 150 220 180 T 300 170 V230 H0Z" fill="#8fd27a" ${K} stroke-width="4"/>
<path d="M70 160v-40" ${K} stroke-width="6"/><circle cx="70" cy="112" r="22" fill="#4f9c4b" ${K} stroke-width="4"/>
<path d="M150 0V230M0 115H300" ${K} stroke-width="10"/><path d="M8 8l40 40M14 30l20 20" stroke="#fff" stroke-width="6" opacity=".55"/>
<rect x="-34" y="238" width="368" height="18" fill="${PAPER}" ${K} stroke-width="4"/>
<path d="M-44 -34H344" ${K} stroke-width="8" stroke-linecap="round"/><circle cx="-48" cy="-34" r="9" fill="${GOLD}" ${K} stroke-width="3"/><circle cx="348" cy="-34" r="9" fill="${GOLD}" ${K} stroke-width="3"/>
<g ${moves("den-sway-slow")}><path d="M-40 -32h70c-4 90 10 180 30 270h-100Z" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M-14 -30c0 90 6 180 20 266M10 -30c-2 90 6 180 24 266" ${K} stroke-opacity=".35" stroke-width="3" fill="none"/></g>
<g ${moves("den-sway-slow", -2.1)}><path d="M340 -32h-70c4 90-10 180-30 270h100Z" fill="${HOT}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M314 -30c0 90-6 180-20 266M290 -30c2 90-6 180-24 266" ${K} stroke-opacity=".35" stroke-width="3" fill="none"/></g>
</g>
${pennants(560, 1290, 102, 7, 11)}<circle cx="1290" cy="102" r="6" fill="${INK}"/>
<g transform="translate(1000 158) rotate(1.5)">
<rect x="8" y="8" width="270" height="186" fill="${INK}" opacity=".22"/><rect width="270" height="186" class="wo2" ${K} stroke-width="5"/><rect x="12" y="12" width="246" height="162" fill="#c99a62"/><rect x="12" y="12" width="246" height="162" fill="url(#den-ht)"/>
${polaroid(30, 30, -6, "#a8e1f6")}${polaroid(112, 26, 4, "var(--fighter)")}${polaroid(184, 40, -3, "#8fd27a")}
<g transform="translate(40 126) rotate(-4)"><rect width="64" height="44" fill="${GOLD}" ${K} stroke-width="3"/><path d="M10 14h44M10 26h30" ${K} stroke-width="3"/></g>
<g transform="translate(150 124) rotate(5)"><rect width="64" height="44" fill="${MINT}" ${K} stroke-width="3"/><path d="M10 14h40M10 26h44" ${K} stroke-width="3"/></g>
</g>
<g transform="translate(1300 190)">${shadow(110, 50, 120, 10)}
<rect width="230" height="16" class="wo" ${K} stroke-width="4"/><path d="M24 16l16 28M206 16l-16 28" ${K} stroke-width="5"/>
<path d="M34 0v-30h-14v-26h60v26h-14v30Z" fill="${GOLD}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M20 -52a14 14 0 0 1-14-14M80 -52a14 14 0 0 0 14-14" fill="none" ${K} stroke-width="4"/><path d="M36 -50v18" stroke="#fff" stroke-width="5" opacity=".6"/>
<rect x="110" y="-64" width="20" height="64" fill="${HOT}" ${K} stroke-width="4"/><rect x="130" y="-54" width="20" height="54" fill="${PAPER}" ${K} stroke-width="4"/><rect x="150" y="-68" width="20" height="68" fill="${INK}"/><path d="M172 0l24-58 16 6-24 52Z" class="wd" ${K} stroke-width="4"/>
</g>
<circle cx="140" cy="250" r="120" fill="url(#den-glow)"/>
<g transform="translate(96 214)"><path d="M0 0h90l-18 64h-54Z" fill="${PAPER}" ${K} stroke-width="5" stroke-linejoin="round"/><path d="M45 64v330M15 394h60" ${K} stroke-width="7"/></g>
${woodFloor(7)}
<path d="M260 470 L560 470 L720 650 L330 650Z" fill="#fff6d8" opacity=".16"/>${dust}

<g transform="translate(1436 236)">${shadow(76, 404, 100, 14)}
<path d="M0 0h150v404H0Z" class="wd" ${K} stroke-width="5"/><path d="M150 0l20 14v390l-20-0Z" fill="${INK}" opacity=".5"/>
<rect x="10" y="10" width="130" height="34" fill="${GOLD}" ${K} stroke-width="4"/><rect x="10" y="10" width="130" height="34" fill="url(#den-htl)"/>
<rect x="18" y="58" width="114" height="86" fill="#1e1e22" ${K} stroke-width="4"/><g ${moves("den-blink")}><path d="M40 112h12v-12h12v12h12v-12h12v12h12" stroke="var(--fighter)" stroke-width="7" fill="none"/></g><circle ${moves("den-blink", -0.8)} cx="110" cy="76" r="5" fill="${GOLD}"/><path d="M28 70h30" stroke="#fff" stroke-width="4" opacity=".4"/>
<path d="M0 160h150l-14 40H14Z" fill="${PAPER}" ${K} stroke-width="4" stroke-linejoin="round"/><path d="M44 176v-16" ${K} stroke-width="5"/><circle cx="44" cy="158" r="8" fill="${HOT}" ${K} stroke-width="3"/><circle cx="92" cy="180" r="8" fill="${GOLD}" ${K} stroke-width="3"/><circle cx="116" cy="174" r="8" fill="${MINT}" ${K} stroke-width="3"/>
</g>`,
    {
      w: "#efe2c6",
      wd: "#b8875a",
      wh: "#fff4dc",
      wo: "#9a6440",
      wo2: "#6e4229",
    },
  );
}
