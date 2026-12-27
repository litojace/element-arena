/**
 * Space deck (3,500 coins, the dearest, so the most lavish): the bridge of a
 * little starship. A plain ribbed ceiling, two pipes on straps with a
 * red valve wheel, riveted wall panels with vents and hatches, a winged-star
 * crest in gold high in the middle, a light strip and a skirting
 * of floor lights. Two flanged, bolted portholes: an ocean world with
 * continents and clouds under a pink nebula, and a ringed planet in the
 * den's colour with its moon. On the left a hazard-striped airlock door
 * with its round window, status lamp and keypad, then the console: a radar
 * tower, a graph screen, buttons, sliders and a lever, a mug, a sticky
 * note, a sprout under a glass dome, and a swivel chair pulled up to it. On the
 * right a robot buddy hovering on its jet, a helmet on a hook, two oxygen
 * tanks strapped to the wall; a little porthole with a moon further right,
 * a red emergency locker far left. Plates and a lit grate walkway on the
 * floor, and a glowing hex pad in the middle that the party stands on
 * (owner, 6 Dec). What stands on the floor waits past its ends, by the wall
 * (owner, 4 and 6 Dec): the swivel chair by the airlock and a cargo case
 * with a toolbox and a wrench at the left; the cleaning bot, the hologram
 * projector and the plush alien at the right.
 *
 * The liveliest den: stars stream past both portholes, the ocean world's
 * clouds turn, a comet crosses, the ringed planet's moon orbits, light
 * runs along the pipes, the radar sweeps, the graph draws, the buttons
 * blink, the door lamp and the robot's antenna blink, the strip and the
 * walkway pulse, the robot hovers, winks and waves, the hologram turns and
 * scans, the sprout's grow light breathes and the mug steams.
 */
import {
  GOLD,
  HOT,
  INK,
  K,
  LIT,
  MINT,
  PAPER,
  SKY,
  floorShade,
  ground,
  placed,
  moves,
  n,
  rng,
  shadow,
  svg,
  wallShade,
  WIDE,
  X0,
  X1,
  Y0,
  Y1,
  paintSlot,
  fallback,
  type PaintRect,
} from "../kit";
import { ceilingRect } from "../ceilings/geometry";

/** A path with an ink outline. */
const P = (d: string, fill: string, sw = 4, extra = "") =>
  `<path d="${d}" fill="${fill}" ${K} stroke-width="${sw}" stroke-linejoin="round"${extra ? ` ${extra}` : ""}/>`;
/** Strokes only (one path for many lines). */
const L = (d: string, stroke: string, sw: number, op = 1, extra = "") =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}"${op < 1 ? ` stroke-opacity="${op}"` : ""} stroke-linecap="round" stroke-linejoin="round"${extra ? ` ${extra}` : ""}/>`;
/** A flat shade or glint. */
const F = (d: string, fill: string, op: number) =>
  `<path d="${d}" fill="${fill}" opacity="${op}"/>`;
/** Many dots in one path (rivets, bolts, stars). */
const dots = (pts: number[][], r: number) =>
  pts
    .map(
      ([x, y]) =>
        `M${n(x - r)} ${n(y)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
    )
    .join("");

const HULL = "#2c2d42",
  PANEL = "#34364f",
  METAL = "#55576f",
  STEEL = "#8a8ca8",
  DARK = "#1b1c2c",
  GLASS = "#0b0b1e";

/** The portholes' space and planets, painted (paint/space.ts). */
export const PORTS = {
  p1: [420, 262, 96],
  p2: [1180, 262, 96],
  p3: [1830, 262, 62],
} as const;
export const SKIES: PaintRect = { x: 396, y: 238, w: 148, h: 148 };
export const WORLD: PaintRect = { x: 394, y: 236, w: 152, h: 152 };
export const RINGED: PaintRect = { x: 1130, y: 212, w: 112, h: 112 };

/**
 * The console's graph: a sine wave, 60 px a wave, 7 px either side of the
 * screen's middle, 360 px long so the 232 px screen is always full. It
 * scrolls 120 px a loop, two whole waves, so the loop has no seam (owner,
 * 8 Dec: the old zigzag rose 3 px a loop and jumped back).
 */
const GRAPH = `M${Array.from(
  { length: 181 },
  (_, i) => `${i * 2} ${n(15 - 7 * Math.sin((i * 2 * Math.PI) / 30))}`,
).join("L")}`;

export default function space() {
  const r = rng(17);

  // --- Ceiling: plain ribs behind the top bar (nothing there it would
  // hide); two pipes on straps.
  let ribs = "";
  // On past the old box (the camera shows it with a party), up to Y0.
  for (let x = 100 - 220 * 2; x < X1; x += 220) ribs += `M${x} ${Y0}V96`;
  const ceiling = `${fallback(
    "ceiling",
    `<rect ${WIDE} y="${Y0}" height="${100 - Y0}" fill="#23243a"/>${L(ribs, INK, 6)}${L(
      ribs.replace(/M(-?\d+) /g, (_m, x) => `M${+x + 5} `),
      "#fff",
      2,
      0.08,
    )}${L(`M${X0} -150H${X1}`, INK, 10, 0.5)}${L(`M${X0} -144H${X1}`, "#fff", 2, 0.06)}`,
  )}${paintSlot("ceiling", ceilingRect("space"))}
<rect ${WIDE} y="94" height="8" fill="${INK}" opacity=".5"/>`;
  const straps = [150, 560, 1040, 1470, -250, 1790];
  // The light runs start a whole number of dashes (78) left of 0, so the
  // dashes inside the old box stay where they were, and one dash further
  // than the drawing's edge: they flow by sliding one dash to the right
  // (lobby-dens.css den-flow, a transform the compositor runs), never
  // showing their start.
  const pipes = `${P(`M${X0 - 10} 104H${X1 + 10}V120H${X0 - 10}Z`, METAL, 3.5)}${P(`M${X0 - 10} 124H${X1 + 10}V134H${X0 - 10}Z`, STEEL, 3)}${L(`M${X0} 108H${X1}M${X0} 127H${X1}`, "#fff", 2.5, 0.3)}
<path class="den-m den-flow" d="M-546 112H${X1}" stroke="${GOLD}" stroke-width="4" stroke-dasharray="18 60" stroke-linecap="round" opacity=".85"/><path class="den-m den-flow" d="M-546 129H${X1}" stroke="${SKY}" stroke-width="3" stroke-dasharray="10 68" stroke-linecap="round" opacity=".7" style="--d:-0.7s"/>
${[330, 960, 1300, -90, 1640].map((x) => P(`M${x} 100h12v38h-12Z`, STEEL, 3)).join("")}
${straps.map((x) => `${P(`M${x - 12} 98h24v40h-24Z`, "#6a6c88", 3)}${L(`M${x} 98V92`, INK, 6)}`).join("")}<path d="${dots(
    straps.flatMap((x) => [
      [x, 106],
      [x, 130],
    ]),
    2.5,
  )}" fill="${INK}"/>
<g transform="translate(720 112)">${L("M0 0V-14", INK, 5)}<circle r="16" fill="none" ${K} stroke-width="8"/><circle r="16" fill="none" stroke="${HOT}" stroke-width="4"/>${L("M-14 0H14M0 -14V14", INK, 3)}<circle r="4" fill="${HOT}" ${K} stroke-width="2"/></g>`;

  // --- Wall: panels with bevels; seams, rivets and highlights in one path each.
  let seams = "",
    rivets: number[][] = [],
    glints = "",
    shades = "";
  const cols = [
    -480, -320, -160, 0, 160, 320, 480, 640, 800, 960, 1120, 1280, 1440, 1600,
    1760, 1920, 2080,
  ];
  const rows = [138, 260, 384, 404, 460];
  for (let c = 0; c < cols.length - 1; c++)
    for (let rw = 0; rw < rows.length - 1; rw++) {
      if (rw === 2) continue;
      const x = cols[c] + 4,
        y = rows[rw] + 4,
        w = 152,
        h = rows[rw + 1] - rows[rw] - 8;
      seams += `M${x + 6} ${y}h${w - 12}a6 6 0 0 1 6 6v${h - 12}a6 6 0 0 1-6 6h${-(w - 12)}a6 6 0 0 1-6-6v${-(h - 12)}a6 6 0 0 1 6-6Z`;
      glints += `M${x + 8} ${y + 4}h${w - 16}M${x + 4} ${y + 8}v${h - 16}`;
      shades += `M${x + 10} ${y + h - 3}h${w - 18}M${x + w - 3} ${y + 10}v${h - 18}`;
      if (h > 40)
        rivets.push(
          [x + 12, y + 12],
          [x + w - 12, y + 12],
          [x + 12, y + h - 12],
          [x + w - 12, y + h - 12],
        );
    }
  // A few panels with something on them: vent slots, a hatch, a hazard tag.
  let vents = "";
  for (const [vx, vy] of [
    [660, 290],
    [980, 160],
  ])
    for (let i = 0; i < 6; i++) vents += `M${vx} ${vy + i * 12}h${100}`;
  const wall = `<rect ${WIDE} y="100" height="360" fill="${HULL}"/><path d="${seams}" fill="${PANEL}" ${K} stroke-width="4"/><rect ${WIDE} y="138" height="322" fill="url(#den-ht)" opacity=".5"/>${L(glints, "#fff", 2.5, 0.12)}${L(shades, INK, 3, 0.3)}<path d="${dots(rivets, 3)}" fill="#6a6c88" ${K} stroke-width="1.2"/>
${L(vents, INK, 5, 0.75)}${L(
    vents.replace(/M(\d+) (\d+)/g, (_m, x, y) => `M${x} ${+y + 3}`),
    "#fff",
    1.5,
    0.12,
  )}
<g transform="rotate(6 548 196)">${P("M524 164h48v58h-48Z", PAPER, 3)}${P("M530 170h36v36h-36Z", "#7b5cff", 2)}<circle cx="558" cy="178" r="4" fill="${GOLD}"/>${P("M542 202l4-18 4 18Z", "#fff", 1.5)}${P("M543 202h6l-3 5Z", HOT, 0)}${F("M540 160h16v8h-16Z", "#ffe08a", 0.9)}</g>
${P("M1030 300h50v26h-50Z", "url(#den-haz)", 3)}`;

  // --- The crest high in the middle, the light strip, the skirting.
  const crest = `<g transform="translate(800 206)"><circle r="90" fill="url(#den-tint)" opacity=".35"/>${P("M0 -44 38 -22V22L0 44-38 22V-22Z", METAL, 4)}${P("M0 -34 29 -17V17L0 34-29 17V-17Z", DARK, 2.5)}${P("M-30 4c-26-4-40-14-46-26 14 2 30 4 46 14ZM30 4c26-4 40-14 46-26-14 2-30 4-46 14Z", STEEL, 3)}${L("M-40 -6c-10-2-18-6-24-12M40 -6c10-2 18-6 24-12", INK, 1.5, 0.5)}${P("M0 -20l6 13 14 2-10 10 2 14-12-7-12 7 2-14-10-10 14-2Z", GOLD, 3)}${L("M-4 -10l3-5", "#fff", 2.5, 0.7)}</g>`;
  let skirt = "";
  for (let x = 40 - 80 * 5; x < X1; x += 80)
    skirt += `<circle cx="${x}" cy="447" r="3.5"/>`;
  const strip = `<rect ${moves("den-glow")} y="370" width="1600" height="46" fill="url(#den-tint)" opacity=".4"/><rect ${WIDE} y="386" height="14" fill="${GOLD}"/><rect ${WIDE} y="386" height="5" fill="#fff" opacity=".35"/>${L(cols.map((x) => `M${x} 386v14`).join(""), INK, 3, 0.6)}${L(`M${X0} 386H${X1}M${X0} 400H${X1}`, INK, 3)}
<rect ${WIDE} y="434" height="26" fill="${DARK}"/>${L(`M${X0} 434H${X1}`, INK, 3)}<g fill="${GOLD}" opacity=".8">${skirt}</g>`;

  // --- Portholes: bolted flange, bevel, glass glare; stars stream by.
  const port = (
    cx: number,
    cy: number,
    rad: number,
    inner: string,
    id: string,
  ) => {
    let field = "";
    for (let i = 0; i < 28; i++)
      field += `M${n(cx - rad + r() * rad * 2)} ${n(cy - rad + r() * rad * 2)}h.1`;
    const bolts = Array.from({ length: 12 }, (_, i) => [
      cx + Math.cos((i / 12) * 6.283) * (rad + 14),
      cy + Math.sin((i / 12) * 6.283) * (rad + 14),
    ]);
    const R = rad + 26;
    return `<circle cx="${cx + 8}" cy="${cy + 10}" r="${R}" fill="${INK}" opacity=".25"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="#4a4c66" ${K} stroke-width="5"/>${L(`M${n(cx - R * 0.8)} ${n(cy - R * 0.45)}A${R - 6} ${R - 6} 0 0 1 ${n(cx + R * 0.3)} ${n(cy - R * 0.88)}`, "#fff", 4, 0.3)}${L(`M${n(cx + R * 0.86)} ${n(cy + R * 0.3)}A${R - 6} ${R - 6} 0 0 1 ${n(cx - R * 0.2)} ${n(cy + R * 0.9)}`, INK, 6, 0.35)}<path d="${dots(bolts, 4.5)}" fill="${STEEL}" ${K} stroke-width="2"/>
<circle cx="${cx}" cy="${cy}" r="${rad + 6}" fill="#2a2b40" ${K} stroke-width="3"/><clipPath id="den-${id}"><circle cx="${cx}" cy="${cy}" r="${rad}"/></clipPath><g clip-path="url(#den-${id})"><rect x="${cx - rad}" y="${cy - rad}" width="${rad * 2}" height="${rad * 2}" fill="${GLASS}"/>${paintSlot(`space-${id}`, { x: cx - rad, y: cy - rad, w: rad * 2, h: rad * 2 })}${fallback(`space-${id}`, `<circle cx="${cx - rad * 0.3}" cy="${cy - rad * 0.4}" r="${rad * 0.9}" fill="url(#den-neb)"/>`)}<g class="den-m den-stream" style="--x:${rad * 2}px;--t:24s"><g><path d="${field}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g><g transform="translate(${-rad * 2} 0)"><path d="${field}" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></g>${inner}</g>
<circle cx="${cx}" cy="${cy}" r="${rad}" fill="none" ${K} stroke-width="6"/><circle cx="${cx}" cy="${cy}" r="${rad - 5}" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".12"/>${L(`M${n(cx - rad * 0.72)} ${n(cy - rad * 0.36)}a${n(rad * 0.85)} ${n(rad * 0.85)} 0 0 1 ${n(rad * 0.5)} ${n(-rad * 0.45)}`, "#fff", 7, 0.32, LIT)}${L(`M${n(cx - rad * 0.5)} ${n(cy - rad * 0.08)}l${n(rad * 0.3)} ${n(-rad * 0.3)}`, "#fff", 4, 0.2, LIT)}`;
  };
  // The ocean world, low in the left porthole, its clouds turning.
  const WX = 470,
    WY = 312;
  const world = `<circle cx="${WX}" cy="${WY}" r="74" fill="#3a9fd8" ${K} stroke-width="4"/><clipPath id="den-world"><circle cx="${WX}" cy="${WY}" r="72"/></clipPath><g clip-path="url(#den-world)">${paintSlot("world", WORLD)}${fallback("world", `${P(`M${WX - 60} ${WY - 30}c20-14 40-6 46 8s30 10 34 26-20 28-44 20-40-8-46-24 0-20 10-30Z`, "#5fae5a", 3)}${P(`M${WX + 20} ${WY - 60}c20 0 40 12 36 26s-20 10-30 4-24-24-6-30Z`, "#7cc46a", 3)}`)}<g class="den-m den-stream" style="--x:-148px;--t:16s">${fallback("skies", [0, 148].map((dx) => L(`M${WX - 70 + dx} ${WY - 22}q30-20 60 0t40 10q30-12 60 4M${WX - 50 + dx} ${WY + 18}q24-14 50 0t50 0`, "#f2fbff", 10, 0.8)).join(""))}${paintSlot("skies", SKIES)}<g transform="translate(148 0)">${paintSlot("skies", SKIES)}</g></g>${F(`M${WX - 74} ${WY}a74 74 0 0 0 148 0c-20 50-128 50-148 0Z`, INK, 0.22)}${F(`M${WX - 70} ${WY - 30}a74 74 0 0 1 60-44c-30 14-50 30-60 44Z`, "#fff", 0.3)}</g><circle ${LIT} cx="${WX}" cy="${WY}" r="78" fill="none" stroke="${SKY}" stroke-width="4" stroke-opacity=".35"/>`;
  // The comet crosses down to the left (lobby-dens.css den-comet), its
  // tail behind it, thinning to nothing.
  const comet = `<g class="den-m den-comet"><path ${LIT} d="M1.7 4.7L96 -35L-1.7 -4.7Z" fill="#cfe6ff" opacity=".75"/><path ${LIT} d="M2.2 6.1L50 -18.5L-2.2 -6.1Z" fill="${GOLD}" opacity=".5"/><circle ${LIT} r="6" fill="#fff"/></g>`;
  const ringed = (cx: number, cy: number) =>
    `<path d="M${n(cx - 110.6)} ${n(cy + 27.6)}a114 24 -14 0 1 221.2 -55.2" fill="none" ${K} stroke-width="12"/><path d="M${n(cx - 110.6)} ${n(cy + 27.6)}a114 24 -14 0 1 221.2 -55.2" fill="none" stroke="${PAPER}" stroke-width="7"/>
<circle cx="${cx}" cy="${cy}" r="56" fill="${GOLD}" ${K} stroke-width="4"/><clipPath id="den-ring"><circle cx="${cx}" cy="${cy}" r="54"/></clipPath><g clip-path="url(#den-ring)">${paintSlot("ringed", { x: cx - 56, y: cy - 56, w: 112, h: 112 })}${fallback("ringed", `${L(`M${cx - 60} ${cy - 22}q60 14 120 0M${cx - 60} ${cy + 8}q60 16 120 0M${cx - 60} ${cy + 30}q60 12 120 0`, INK, 6, 0.18)}${F(`M${cx - 10} ${cy - 60}a56 56 0 0 1 66 70c-10 40-60 60-90 46 50-10 70-70 24-116Z`, INK, 0.28)}`)}</g>${L(`M${cx - 38} ${cy - 30}a44 44 0 0 1 24-14`, "#fff", 5, 0.6)}
<path d="M${n(cx - 110.6)} ${n(cy + 27.6)}a114 24 -14 0 0 221.2 -55.2" fill="none" ${K} stroke-width="12"/><path d="M${n(cx - 110.6)} ${n(cy + 27.6)}a114 24 -14 0 0 221.2 -55.2" fill="none" stroke="${PAPER}" stroke-width="7"/><path d="M${n(cx - 100.9)} ${n(cy + 25.2)}a104 19 -14 0 0 201.8 -50.4" fill="none" stroke="${GOLD}" stroke-width="2" stroke-opacity=".7"/>
<g class="den-m den-orbit"><circle cx="${cx - 58}" cy="${cy - 58}" r="12" fill="#c3bdb2" ${K} stroke-width="3"/><circle cx="${cx - 62}" cy="${cy - 61}" r="3" fill="${INK}" opacity=".2"/><circle cx="${cx}" cy="${cy}" r="112" fill="none"/></g>`;

  // --- Airlock door, keypad.
  const door = `${P("M14 146H200V462H14Z", "url(#den-haz)", 5)}${P("M30 162H184V462H30Z", "#3e4058", 4)}
${P("M38 172H106V462H38Z", METAL, 3.5)}${P("M108 172H176V462H108Z", METAL, 3.5)}${F("M140 174H174V460H140Z", INK, 0.18)}${L("M44 230H100M44 340H100M114 340H170M44 400H100M114 400H170", INK, 3, 0.45)}${L("M44 176V456M114 176V456", "#fff", 2.5, 0.18)}
<circle cx="107" cy="262" r="34" fill="#3e4058" ${K} stroke-width="4"/><circle cx="107" cy="262" r="24" fill="${SKY}" ${K} stroke-width="3"/>${F("M88 258a20 20 0 0 1 22-20l-22 22Z", "#fff", 0.6)}<path d="M107 238v48" ${K} stroke-width="3"/>
<g ${moves("den-blink", -0.2)}>${P("M90 162h34a5 5 0 0 1 0 10h-34a5 5 0 0 1 0-10Z", MINT, 3)}</g>${P("M60 300l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1Z", GOLD, 2)}${P("M146 376c-10-7-12-13-8-16 3-2 6-1 8 2 2-3 5-4 8-2 4 3 2 9-8 16Z", "#ff5fa2", 2)}
${P("M210 296H238V346H210Z", DARK, 3)}<rect x="214" y="300" width="20" height="10" fill="${MINT}" opacity=".85"/><path d="${dots(
    [
      [218, 318],
      [226, 318],
      [218, 326],
      [226, 326],
      [218, 334],
      [226, 334],
    ],
    2,
  )}" fill="${STEEL}"/>`;

  // --- Console: radar tower, graph screen, buttons, a mug, a dome sprout.
  const btn = (pts: number[][], c: string, d: number) =>
    `<path ${moves("den-blink", d)} d="${dots(pts, 6)}" fill="${c}" ${K} stroke-width="2.5"/>`;
  const console = `${shadow(420, 476, 190, 10)}
${P("M244 330H300V474H244Z", "#3e4058", 5)}${F("M286 334H298V472H286Z", INK, 0.2)}<circle cx="272" cy="364" r="22" fill="#062a24" ${K} stroke-width="3.5"/><circle cx="272" cy="364" r="13" fill="none" stroke="${MINT}" stroke-width="1.5" stroke-opacity=".5"/>${L("M250 364h44M272 342v44", MINT, 1.2, 0.4)}<g class="den-m den-spin"><path d="M272 364L272 344A20 20 0 0 1 288 352Z" fill="${MINT}" opacity=".55"/><path d="M272 364V343" stroke="${MINT}" stroke-width="2.5"/></g><circle cx="280" cy="354" r="2.5" fill="${HOT}"/>
${L("M254 400h36M254 412h36M254 424h36", INK, 3, 0.5)}${P("M256 444h32v18h-32Z", METAL, 2.5)}
${P("M300 384H556V474H300Z", "#3e4058", 5)}${P("M312 392H544V422H312Z", "#062a24", 3.5)}<svg x="312" y="392" width="232" height="30" overflow="hidden"><g class="den-m den-stream" style="--x:-120px;--t:6s"><path d="${GRAPH}" fill="none" stroke="${GOLD}" stroke-width="3.5" stroke-linejoin="round"/></g></svg>${L("M318 400h220M318 414h220", MINT, 1, 0.25)}
${P("M292 430H564L556 422H300Z", "#4a4c66", 3)}${P("M292 430H564V474H292Z", "#3a3c55", 4)}${F("M292 448H564V474H292Z", INK, 0.15)}
${btn(
  [
    [314, 444],
    [342, 444],
  ],
  HOT,
  0,
)}${btn(
    [
      [370, 444],
      [314, 462],
    ],
    GOLD,
    -0.53,
  )}${btn(
    [
      [342, 462],
      [370, 462],
    ],
    MINT,
    -1.07,
  )}
${L("M400 440v28M420 440v28M440 440v28", INK, 3)}${P("M394 448h12v6h-12ZM414 458h12v6h-12ZM434 444h12v6h-12Z", PAPER, 2)}
${L("M488 452l14-20", INK, 5)}<circle cx="502" cy="432" r="8" fill="${HOT}" ${K} stroke-width="3"/>${P("M478 452h22v10h-22Z", METAL, 2.5)}<circle cx="530" cy="452" r="10" fill="${DARK}" ${K} stroke-width="3"/>${L("M530 452l5-6", GOLD, 2.5)}
${P("M322 384v-22h22v22Z", PAPER, 3)}${L("M344 368c8 0 8 10 0 10", INK, 3)}<path d="M322 370h22" stroke="${GOLD}" stroke-width="4"/><g ${moves("den-steam", -0.4)}>${L("M332 354c4-6-4-10 0-16", "#fff", 3)}</g>
${P("M500 392l26-2 2 22-26 2Z", "#ff9de0", 2)}${L("M508 398a5 5 0 0 1 9 0 5 5 0 0 1 0 8l-4 4-5-4a5 5 0 0 1 0-8Z", INK, 1.6, 0.7)}
<circle ${moves("den-glow", -0.5)} cx="530" cy="358" r="40" fill="url(#den-tint)"/>${P("M512 384H548V378H512Z", METAL, 2.5)}${L("M530 378c0-10-6-14-12-18M530 378c0-10 6-16 12-18M530 378v-16", "#3f8a3e", 3)}<path d="M518 360c-6-4-6-10 0-12 4 2 4 8 0 12ZM542 360c6-4 6-10 0-12-4 2-4 8 0 12Z" fill="${MINT}" ${K} stroke-width="1.5"/>${P("M512 378a18 22 0 0 1 36 0Z", "#bfe9ff", 3, `fill-opacity=".35"`)}${L("M518 366a12 14 0 0 1 8-8", "#fff", 2.5, 0.7)}`;
  const chair = `<g transform="translate(436 584)">${shadow(0, 2, 62, 9)}${L("M0 -6-50 4M0 -6 50 4M0 -6-26 12M0 -6 26 12", INK, 8)}${L("M0 -6-50 4M0 -6 50 4M0 -6-26 12M0 -6 26 12", METAL, 3.5)}<path d="${dots(
    [
      [-50, 6],
      [50, 6],
      [-26, 14],
      [26, 14],
    ],
    5,
  )}" fill="${DARK}" ${K} stroke-width="2"/>
${P("M-6 -62h12v56h-12Z", STEEL, 3)}${P("M-48 -76h96l-8 14h-80Z", "#3e4058", 4)}${P("M-58 -104h10v30h-10ZM48 -104h10v30H48Z", "#3e4058", 3)}${P("M-62 -110h18v8h-18ZM44 -110h18v8H44Z", METAL, 3)}
${P("M-44 -168c0-8 6-12 12-12h64c6 0 12 4 12 12v86c0 6-4 8-10 8h-68c-6 0-10-2-10-8Z", "#3e4058", 5)}${P("M-34 -164h68c4 0 6 2 6 6v70H-40v-70c0-4 2-6 6-6Z", "#4f5272", 3)}${P("M-10 -164h20v76h-20Z", GOLD, 2.5)}${F("M14 -162h20c4 0 6 2 6 6v68H14Z", INK, 0.22)}${L("M-34 -140h68M-34 -114h68", INK, 2, 0.4)}${L("M-30 -158c10-3 30-3 40 0", "#fff", 3, 0.35)}</g>`;

  // --- Right side: robot, helmet on a hook, oxygen tanks, hologram.
  const robot = `<g transform="translate(1388 196)"><g class="den-m den-hover"><g ${moves("den-flicker", -0.2)}>${P("M-11 44c0 14 6 22 11 32 5-10 11-18 11-32Z", GOLD, 2.5, `fill-opacity=".85"`)}${F("M-5 46c0 8 2 13 5 20 3-7 5-12 5-20Z", "#fff", 0.75)}</g>${P("M-18 34h36l-6 12h-24Z", METAL, 3)}
${P("M-46 -32c0-14 10-22 24-22h44c14 0 24 8 24 22v38c0 18-12 30-30 30h-32c-18 0-30-12-30-30Z", PAPER, 5)}${F("M30 -40c10 6 16 14 16 26v20c0 18-12 30-30 30h-6c18-6 28-20 28-40Z", INK, 0.14)}${L("M-30 -46c10-4 26-6 38-4", "#fff", 5, 0.7)}
${P("M-34 -36h68c4 0 6 2 6 6v26c0 8-6 12-12 12h-56c-6 0-12-4-12-12v-26c0-4 2-6 6-6Z", "#1e1e22", 3)}<g ${moves("den-wink")}><path d="M-22 -18a8 9 0 0 1 16 0v2h-16ZM6 -18a8 9 0 0 1 16 0v2H6Z" fill="${GOLD}"/></g>${L("M-8 -6q8 6 16 0", GOLD, 3)}<circle cx="-28" cy="2" r="4" fill="#ff9db0" opacity=".7"/><circle cx="28" cy="2" r="4" fill="#ff9db0" opacity=".7"/>
${L("M-20 22h40", INK, 2, 0.35)}<circle cx="0" cy="22" r="5" fill="${GOLD}" ${K} stroke-width="2"/>${L("M0 -54v-18", INK, 4)}<circle ${moves("den-blink", -0.3)} cx="0" cy="-76" r="7" fill="${HOT}" ${K} stroke-width="2.5"/>
${P("M-46 -6c-14 2-20 10-18 22l8 0c0-6 4-12 10-14Z", STEEL, 3)}${P("M-66 16h12l-2 10h-8Z", METAL, 2.5)}<g ${moves("den-sway", -1.1)}>${P("M46 -6c14-6 22-20 20-34l-8 0c0 10-6 20-12 24Z", STEEL, 3)}${P("M54 -50c0-6 12-6 12 0v10h-12Z", METAL, 2.5)}</g></g></g>`;
  const helmet = `${L("M1418 292v-10h-14", INK, 5)}${P("M1398 280h20v6h-20Z", METAL, 2)}
<g transform="translate(1410 330)">${P("M-14 -42l10 14M14 -42l-10 14", "none", 4)}${P("M0 -40c-26 0-42 18-42 40 0 18 10 30 22 34h40c12-4 22-16 22-34 0-22-16-40-42-40Z", PAPER, 5)}${F("M24 -26c10 8 16 18 16 26 0 18-10 30-22 34h-6c14-8 20-26 12-60Z", INK, 0.14)}${P("M-28 -8c0-14 12-20 28-20s28 6 28 20-12 20-28 20-28-6-28-20Z", GOLD, 3.5)}${F("M-22 -12c4-8 14-10 22-10-10 4-16 10-18 18Z", "#fff", 0.6)}${F("M-28 -8c0 14 12 20 28 20s28-6 28-20c-6 10-50 10-56 0Z", INK, 0.25)}${P("M-24 30h48v10h-48Z", STEEL, 3)}<circle cx="-30" cy="12" r="6" fill="${HOT}" ${K} stroke-width="2"/>${P("M28 4l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1Z", GOLD, 1.5)}</g>`;
  const tank = (x: number, c: string) =>
    `${P(`M${x - 22} 466V286c0-14 10-22 22-22s22 8 22 22v180Z`, c, 4.5)}${F(`M${x + 8} 270c8 4 14 10 14 18v176h-14Z`, INK, 0.18)}${L(`M${x - 12} 290v160`, "#fff", 4, 0.4)}${P(`M${x - 8} 264v-14h16v14Z`, STEEL, 3)}${P(`M${x - 12} 250h24v-6h-24Z`, METAL, 2.5)}<circle cx="${x}" cy="300" r="9" fill="${PAPER}" ${K} stroke-width="2.5"/>${L(`M${x} 300l4-5`, HOT, 2)}`;
  const tanks = `${shadow(1532, 468, 66, 7)}${tank(1508, HOT)}${tank(1556, PAPER)}${P("M1478 330h108v12h-108ZM1478 410h108v12h-108Z", METAL, 3)}<path d="${dots(
    [
      [1484, 336],
      [1580, 336],
      [1484, 416],
      [1580, 416],
    ],
    2.2,
  )}" fill="${INK}"/>`;
  const holo = `<g transform="translate(1430 486) scale(.8)">${shadow(0, 6, 90, 12)}<path d="M-56 -10 L-96 -248 H96 L56 -10Z" fill="url(#den-holo)"/>
<g class="den-m den-spin"><circle cx="0" cy="-196" r="50" fill="none" stroke="${GOLD}" stroke-width="4" opacity=".9"/><ellipse cx="0" cy="-196" rx="50" ry="16" fill="none" stroke="${GOLD}" stroke-width="3" opacity=".9"/><ellipse cx="0" cy="-196" rx="18" ry="50" fill="none" stroke="${GOLD}" stroke-width="3" opacity=".9"/><circle cx="0" cy="-246" r="5" fill="#fff"/></g><circle cx="0" cy="-196" r="50" fill="${GOLD}" opacity=".12"/>
${L("M-88 -150h28M-88 -140h18M-88 -130h24M-84 -228h26M-84 -218h16", GOLD, 3, 0.6)}<path d="M-94 -158h40v36h-40ZM-90 -236h40v26h-40Z" fill="none" stroke="${GOLD}" stroke-width="2" stroke-opacity=".5"/>
<rect class="den-m den-scan" x="-64" y="-252" width="128" height="5" fill="#fff" opacity=".5"/>
${P("M-82 4c0-18 36-24 82-24s82 6 82 24-36 20-82 20-82-2-82-20Z", METAL, 4.5)}${P("M-58 -10c0-8 26-12 58-12s58 4 58 12-26 12-58 12-58-4-58-12Z", "#3e4058", 3.5)}<ellipse ${moves("den-glow", -0.3)} cx="0" cy="-12" rx="44" ry="8" fill="${GOLD}" opacity=".85"/>${L("M-74 8c30 10 118 10 148 0", "#fff", 2.5, 0.25)}<path d="${dots(
    [
      [-60, 10],
      [-30, 14],
      [0, 15],
      [30, 14],
      [60, 10],
    ],
    3,
  )}" fill="${GOLD}" ${K} stroke-width="1.2"/></g>`;

  // --- Floor: plates converging to x 800, a grate walkway with lights.
  const VP = 300;
  const fx = (i: number, y: number) => 800 + i * 80 * ((y - VP) / (460 - VP));
  const ys = [460, 496, 542, 600, 674, 760];
  let lines = "",
    frv: number[][] = [];
  // Plates on past the old box: seams to Y1 at the same slope, more rows
  // nearer you (760, 870), rivets on the new plates.
  for (let i = -16; i <= 16; i++)
    if (Math.abs(i) > 1) lines += `M${n(fx(i, 460))} 460L${n(fx(i, Y1))} ${Y1}`;
  for (const y of [...ys.slice(1, 5), 760, 870]) lines += `M${X0} ${y}H${X1}`;
  for (let i = -15; i <= 15; i++)
    for (const y of [...ys.slice(1, 5), 760, 870])
      if (Math.abs(i) > 1 && (Math.abs(i) > 9 || y > 700))
        frv.push([fx(i, y) + (i < 0 ? 10 : -10), y - 7]);
  for (let i = -9; i <= 9; i++)
    for (const y of ys.slice(1, 5))
      if (Math.abs(i) > 1) frv.push([fx(i, y) + (i < 0 ? 10 : -10), y - 7]);
  let grate = "";
  for (let i = -1.5; i <= 1.51; i += 0.5)
    grate += `M${n(fx(i, 460))} 460L${n(fx(i, Y1))} ${Y1}`;
  for (let y = 472; y < Y1; y += 10 + (y - 460) * 0.14)
    grate += `M${n(fx(-1.5, y))} ${n(y)}H${n(fx(1.5, y))}`;
  const walk = `M${n(fx(-1.5, 460))} 460H${n(fx(1.5, 460))}L${n(fx(1.5, Y1))} ${Y1}H${n(fx(-1.5, Y1))}Z`;
  let guide: number[][] = [];
  for (const y of [478, 520, 570, 636, 712, 820, 950])
    guide.push([fx(-1.62, y), y], [fx(1.62, y), y]);
  let scuffs = "";
  for (let i = 0; i < 14; i++) {
    const x = r() * 1600,
      y = 480 + r() * 220;
    if (Math.abs(x - 800) > 240)
      scuffs += `M${n(x)} ${n(y)}l${n(20 + r() * 30)} ${n(r() * 4 - 2)}`;
  }
  // The glowing hex pad the party stands on (owner, 6 Dec), over the
  // walkway: from y 505 (clear of what stands at the wall) to 695, and
  // x 120..1480 at its middle.
  const pad = `<ellipse cx="806" cy="608" rx="684" ry="95" fill="${INK}" opacity=".25"/><ellipse class="den-rug" cx="800" cy="600" rx="680" ry="95" fill="#2e3046" ${K} stroke-width="5"/><ellipse cx="800" cy="600" rx="680" ry="95" fill="url(#den-hex)"/><ellipse cx="800" cy="600" rx="680" ry="95" fill="url(#den-ht)" opacity=".5"/><ellipse ${moves("den-glow", -1.2)} cx="800" cy="600" rx="600" ry="80" fill="url(#den-tint)" opacity=".35"/><ellipse cx="800" cy="600" rx="664" ry="86" fill="none" stroke="${GOLD}" stroke-width="4" stroke-opacity=".8"/><ellipse cx="800" cy="600" rx="640" ry="78" fill="none" ${K} stroke-width="3" stroke-opacity=".5"/><ellipse cx="800" cy="600" rx="380" ry="46" fill="none" stroke="${GOLD}" stroke-width="2.5" stroke-opacity=".45" stroke-dasharray="14 12"/><path d="M128 600h40M1432 600h40M800 509v14M800 677v14" stroke="${GOLD}" stroke-width="5" stroke-linecap="round"/><path d="M200 568c160-40 500-56 760-50" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".12" stroke-linecap="round"/>`;
  const floor = `<rect ${WIDE} y="460" height="${Y1 - 460}" fill="#3a3c55"/><rect ${WIDE} y="460" height="${Y1 - 460}" fill="url(#den-dia)"/>${L(lines, INK, 3, 0.5)}${L(
    lines.replace(/M(-?[\d.]+) (\d+)/g, (_m, x, y) => `M${+x + 3} ${+y + 3}`),
    "#fff",
    1.5,
    0.07,
  )}<path d="${dots(frv, 2.5)}" fill="${INK}" opacity=".45"/>${L(scuffs, "#fff", 2, 0.1)}
<path d="${walk}" fill="#2e3046"/><path d="${walk}" fill="url(#den-ht)"/>${L(grate, "#6a6c88", 2.5, 0.45)}<path d="${walk}" fill="none" ${K} stroke-width="4"/>
<path ${moves("den-glow", -0.8)} d="${dots(guide, 5)}" fill="${GOLD}"/><ellipse cx="800" cy="476" rx="520" ry="22" fill="url(#den-tint)" opacity=".5"/>${pad}${floorShade}`;

  // --- The cargo case with a toolbox and a wrench, front left.
  const cargo = `<g transform="translate(128 498) scale(.76)">${shadow(0, 0, 130, 10)}${P("M-110 -96H110L120 -114H-96Z", "#5d5f7c", 4.5)}${L("M-100 -105H112", "#fff", 2, 0.2)}${P("M-110 -96H110V0H-110Z", "#4a4c66", 5)}<rect x="-108" y="-94" width="216" height="92" fill="url(#den-ht)" opacity=".6"/>${F("M-108 -94H-88V-2H-108Z", INK, 0.2)}${L("M-100 -60H100M-100 -30H100", INK, 2.5, 0.4)}${L("M-100 -88H100", "#fff", 3, 0.3)}
${P("M-110 -96h28v18h-28ZM82 -96h28v18H82ZM-110 -18h28V0h-28ZM82 -18h28V0H82Z", "url(#den-haz)", 3)}${P("M-24 -66h48v26h-48Z", DARK, 3)}${P("M0 -62l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1Z", GOLD, 1.5)}
<g transform="translate(0 -8)">${P("M-84 -96v-40h96v40Z", HOT, 4.5)}${F("M-6 -134h18v38h-18Z", INK, 0.18)}${P("M-88 -136h104v-10h-104Z", "#ff5470", 3.5)}${L("M-56 -146v-14h40v14", INK, 5)}${L("M-56 -146v-14h40v14", STEEL, 2)}${P("M-44 -122h20v10h-20Z", STEEL, 2.5)}${L("M-78 -128h20", "#fff", 3, 0.4)}</g>
<g transform="translate(62 -104) rotate(-6)">${P("M-30 -4h46v8h-46Z", STEEL, 3)}${P("M16 -10c10-4 18 2 18 10s-8 14-18 10l4-6c4 1 6-1 6-4s-2-5-6-4Z", STEEL, 3)}${P("M-40 -7a7 7 0 1 0 12 0 7 7 0 0 0-12 0Z", STEEL, 3)}</g></g>`;

  // --- Cables and conduits, porthole light on the floor, a floor cable,
  // the cleaning bot and a plush alien.
  const conduits = `${L("M640 138V434M960 138V434", INK, 13)}${L("M640 138V434M960 138V434", METAL, 7)}${L("M637 142V430M957 142V430", "#fff", 2, 0.25)}${[180, 300, 420].map((y) => P(`M630 ${y}h20v10h-20ZM950 ${y}h20v10h-20Z`, STEEL, 2.5)).join("")}
${L("M572 136C690 160 910 160 1028 136", INK, 8)}${L("M572 136C690 160 910 160 1028 136", GOLD, 4)}${L("M572 136C700 150 900 150 1028 136", INK, 7)}${L("M572 136C700 150 900 150 1028 136", HOT, 3)}${P("M566 130h14v12h-14ZM1020 130h14v12h-14Z", "#6a6c88", 2.5)}`;
  const lightPools = `<ellipse cx="430" cy="500" rx="170" ry="20" fill="#bfe9ff" opacity=".07"/><ellipse cx="1190" cy="500" rx="170" ry="20" fill="${GOLD}" opacity=".08"/>${L("M556 466c22 10 44 10 58 0s12-14 16-22", INK, 8)}${L("M556 466c22 10 44 10 58 0s12-14 16-22", HOT, 3.5)}${P("M622 434h22v14h-22Z", METAL, 2.5)}`;
  const bot = `<g transform="translate(1150 616)"><g ${moves("den-scuttle", -1.5)}>${shadow(0, 14, 46, 7)}${P("M-42 0v8c0 10 18 14 42 14s42-4 42-14V0Z", METAL, 3.5)}${P("M-42 0c0-12 18-20 42-20s42 8 42 20-18 12-42 12-42 0-42-12Z", PAPER, 3.5)}${P("M-16 -8c0-4 8-6 16-6s16 2 16 6-8 6-16 6-16-2-16-6Z", "#1e1e22", 2.5)}<path d="M-8 -9h4M4 -9h4" stroke="${GOLD}" stroke-width="3" stroke-linecap="round"/>${L("M28 -6v-26", INK, 2.5)}${P("M28 -32l14 5-14 5Z", HOT, 2)}${L("M-32 -6c8-6 20-8 30-8", "#fff", 3, 0.5)}<circle cx="-30" cy="12" r="2.5" fill="${GOLD}"/></g></g>`;
  const plush = `<g transform="translate(296 706)">${shadow(0, 0, 30, 5)}${P("M-24 0c-4-30 4-48 24-48s28 18 24 48Z", "#8fd27a", 4)}${F("M10 -44c10 8 14 24 14 44h-12c4-18 2-32-2-44Z", INK, 0.15)}${L("M0 -48c0-10 6-16 12-18", INK, 3)}<circle cx="12" cy="-66" r="5" fill="${HOT}" ${K} stroke-width="2"/><circle cx="0" cy="-28" r="10" fill="#fff" ${K} stroke-width="2.5"/><circle cx="2" cy="-27" r="4.5" fill="${INK}"/><circle cx="4" cy="-29" r="1.5" fill="#fff"/>${L("M-6 -12q6 5 12 0", INK, 2.5)}<circle cx="-14" cy="-16" r="3.5" fill="#ff9db0" opacity=".7"/><circle cx="14" cy="-16" r="3.5" fill="#ff9db0" opacity=".7"/>${L("M-16 -40c4-4 8-6 12-6", "#fff", 3, 0.5)}</g>`;

  // --- A route map on the wall, the console's conduit.
  let route = "";
  for (let i = 0; i < 14; i++)
    route += `M${n(1474 + r() * 100)} ${n(162 + r() * 60)}h.1`;
  const monitor = `${P("M1462 150h124v84h-124Z", "#3e4058", 4)}${P("M1470 158h108v68h-108Z", "#071d33", 2.5)}<path d="${route}" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-opacity=".7"/>${L("M1486 212c20-4 30-30 52-26s22-20 18-28", SKY, 2.5, 0.9, `stroke-dasharray="3 6"`)}<circle cx="1556" cy="176" r="10" fill="${GOLD}" ${K} stroke-width="2"/>${L("M1546 178q10 4 20 -4", INK, 1.5, 0.4)}${P("M1480 216l12-6-4 12Z", MINT, 1.5)}${L("M1474 160h100", "#fff", 2, 0.15)}<path d="${dots(
    [
      [1468, 154],
      [1580, 154],
      [1468, 230],
      [1580, 230],
    ],
    1.8,
  )}" fill="${INK}"/>`;
  const extraWall = `${L("M272 138V330", INK, 12)}${L("M272 138V330", METAL, 6)}${L("M269 142V326", "#fff", 2, 0.22)}${P("M262 196h20v10h-20ZM262 280h20v10h-20Z", STEEL, 2.5)}${monitor}`;
  // Past the old box's edges (the camera shows them with a party): a
  // little porthole on the right wall, an emergency locker on the left.
  const port3 = port(
    1830,
    262,
    62,
    `<circle cx="1846" cy="250" r="20" fill="#c3bdb2" ${K} stroke-width="3"/><circle cx="1840" cy="244" r="5" fill="${INK}" opacity=".18"/><circle cx="1852" cy="258" r="3.5" fill="${INK}" opacity=".18"/>${L("M1832 238a18 18 0 0 1 10-6", "#fff", 3, 0.6)}`,
    "p3",
  );
  const locker = `<rect x="-330" y="182" width="104" height="112" fill="${INK}" opacity=".25" transform="translate(6 6)"/>${P("M-330 182h104v112h-104Z", HOT, 4.5)}${P("M-320 192h84v92h-84Z", "#c0102f", 2.5)}${F("M-250 194h12v88h-12Z", INK, 0.18)}${P("M-292 214h12v18h18v12h-18v18h-12v-18h-18v-12h18Z", PAPER, 2.5)}${L("M-322 196h40", "#fff", 3, 0.35)}${P("M-238 228h6v24h-6Z", STEEL, 2)}<g ${moves("den-blink", -0.9)}><circle cx="-278" cy="174" r="6" fill="${GOLD}" ${K} stroke-width="2"/></g>${L("M-278 168v-8", INK, 3)}<path d="${dots(
    [
      [-324, 188],
      [-232, 188],
      [-324, 288],
      [-232, 288],
    ],
    2,
  )}" fill="${INK}"/>`;
  return svg(
    `<defs><pattern id="den-haz" width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="18" height="18" fill="${GOLD}"/><rect width="9" height="18" fill="${INK}"/></pattern><pattern id="den-dia" width="26" height="22" patternUnits="userSpaceOnUse"><path d="M4 8l7-4M17 19l7-4" stroke="#fff" stroke-opacity=".12" stroke-width="3" stroke-linecap="round"/><path d="M5 10l7-4M18 21l7-4" stroke="${INK}" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/></pattern><pattern id="den-hex" width="36" height="20.8" patternUnits="userSpaceOnUse" patternTransform="translate(800 600) scale(1 .6)"><path d="M0 10.4l6-10.4h12l6 10.4-6 10.4H6ZM24 10.4h12" fill="none" stroke="${GOLD}" stroke-opacity=".22" stroke-width="2"/></pattern><radialGradient id="den-neb"><stop offset="0" stop-color="#ff6fc8" stop-opacity=".45"/><stop offset=".55" stop-color="#7b5cff" stop-opacity=".22"/><stop offset="1" stop-color="#7b5cff" stop-opacity="0"/></radialGradient></defs>
${wall}${extraWall}${ceiling}${pipes}${wallShade}
${conduits}${crest}${strip}
${port(420, 262, 96, world + comet, "p1")}
${port(1180, 262, 96, ringed(1186, 268), "p2")}
${port3}${locker}
${door}${console}${tanks}${helmet}${robot}
${ground(floor + lightPools)}${placed(bot, [1150, 637], [1500, 497], 0.85)}${placed(chair, [436, 595], [-56, 497], 0.88)}${placed(holo, [1430, 492], [1664, 492])}${placed(cargo, [128, 498], [-236, 498])}${placed(plush, [296, 706], [1772, 497], 0.85)}`,
    {
      w: "#2b3150",
      wd: "#151a30",
      wh: "#4b5480",
      wo: "#5a5f78",
      wo2: "#33374a",
    },
  );
}
