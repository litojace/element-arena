/**
 * Draws the language sign's wood (themes/poster/language-sign.css):
 *   node scripts/language-picker/draw-sign.mjs
 * sign.svg, the planks on their two ropes; spar.svg, the spar they hang
 * from; board.svg, the list that opens. Light from above, the scenery's
 * thin warm pen (docs/scenery-style.md). The same numbers give the same
 * files.
 */
import { writeFileSync } from "node:fs";

const OUT = new URL(
  "../../apps/client/src/themes/poster/language-sign/",
  import.meta.url,
);
const PEN = "#3a1d1a";
const n = (v) => Number(v.toFixed(1));

/** Numbers that look random and never change. */
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Long, slightly bent fibers within a plank. */
function grain(rnd, x, y, w, h, count) {
  let dark = "";
  let light = "";
  for (let i = 0; i < count; i++) {
    const at = y + 2 + ((i + rnd() * 0.7) / count) * (h - 4);
    const from = x + 3 + rnd() * w * 0.5;
    const long = w * (0.2 + rnd() * 0.3);
    const to = Math.min(x + w - 3, from + long);
    const bend = (rnd() - 0.5) * 1.8;
    const d = `M${n(from)} ${n(at)}q${n((to - from) / 2)} ${n(bend)} ${n(to - from)} ${n(bend / 3)}`;
    if (i % 3 === 0) light += d;
    else dark += d;
  }
  return `<path d="${dark}" stroke="#4c241f" stroke-width=".7" opacity=".5"/><path d="${light}" stroke="#e0a271" stroke-width=".6" opacity=".45"/>`;
}

/** A plank with hand-cut ends, its lit upper edge and its shaded foot. `lit`
 *  is low where the edge runs behind the words. */
function plank(rnd, x, y, w, h, fill, fibers, lit = 0.8) {
  const r = () => (rnd() - 0.5) * 2;
  const X = x + w;
  const d = `M${n(x + 1.2)} ${n(y)}L${n(X - 1.2)} ${n(y)}L${X} ${n(y + h * 0.3)}l${n(-1.2 + r() * 0.4)} ${n(h * 0.22)}l${n(1 + r() * 0.3)} ${n(h * 0.24)}L${n(X - 1)} ${n(y + h)}L${n(x + 1.4)} ${n(y + h)}L${x} ${n(y + h * 0.7)}l${n(1.2 + r() * 0.4)} ${n(-h * 0.24)}L${n(x + 0.2)} ${n(y + h * 0.22)}z`;
  return `<path d="${d}" fill="url(#${fill})" stroke="${PEN}" stroke-width="1.2" stroke-linejoin="round"/>${grain(rnd, x, y, w, h, fibers)}<path d="M${x + 2.4} ${n(y + 1.2)}H${X - 2.4}" stroke="#f0bd88" stroke-width=".9" opacity="${lit}"/><path d="M${x + 2.4} ${n(y + h - 1.3)}H${X - 2.4}" stroke="#3f1c1c" stroke-width="1.2" opacity=".4"/>`;
}

const wood = (id, top, middle, foot) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".2" stop-color="${middle}"/><stop offset="1" stop-color="${foot}"/></linearGradient>`;

/** A twisted rope: its edge, its light side, its strands. */
const rope = (d, w) =>
  `<path d="${d}" stroke="${PEN}" stroke-width="${w + 1.2}"/><path d="${d}" stroke="#c9935e" stroke-width="${w}"/><path d="${d}" stroke="#7c4a34" stroke-width="${w}" stroke-dasharray=".9 2"/><path d="${d}" stroke="#f3d09a" stroke-width="${n(w * 0.3)}" stroke-dasharray="1.5 1.4"/>`;

const svg = (w, h, body, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"${extra} fill="none">${body}</svg>\n`;

function sign() {
  const rnd = seeded(41);
  // 10 px round the spar, 10 px of rope, 36 px of wood.
  const at = [9, 151];
  const ropes = at
    .map((x) => {
      const down = `M${x} 7V25`;
      // Three turns round the spar, over its front.
      const turns = [-3, 0, 3]
        .map((dx) => rope(`M${x + dx - 0.7} .9q-1.3 4.6 .9 9`, 2.1))
        .join("");
      return rope(down, 2.2) + turns;
    })
    .join("");
  const iron = at
    .map(
      (x) =>
        `<circle cx="${x}" cy="25.2" r="3.5" fill="#6a5a66" stroke="#2c1a22"/><path d="M${x - 2.4} 24.2a2.9 2.9 0 0 1 4.8 0" stroke="#d9cbd0" stroke-width=".9"/><circle cx="${x}" cy="25.4" r="1.8" fill="#2a1216"/><circle cx="${x}" cy="49" r="1.6" fill="#5b4d5a" stroke="#2c1a22" stroke-width=".8"/><circle cx="${x - 0.5}" cy="48.5" r=".5" fill="#e6dadd"/>`,
    )
    .join("");
  return svg(
    160,
    56,
    `<defs>${wood("a", "#ad6a46", "#92543c", "#874a38")}${wood("b", "#905040", "#804437", "#5b2e2f")}</defs>${plank(rnd, 2, 38, 156, 17.2, "b", 7, 0.25)}${plank(rnd, 1, 20, 158, 18, "a", 7)}<path d="M5 47.5l6 .5M155 30l-6 .8" stroke="${PEN}" stroke-width=".9"/>${iron}${ropes}`,
  );
}

function spar() {
  const rnd = seeded(7);
  // Comes in from the screen's edge on the right; its worn end on the left.
  return svg(
    240,
    12,
    `<defs>${wood("s", "#b0745a", "#7f4a48", "#472634")}</defs><path d="M6 2.2Q2.4 2.6 1.6 6t4 4.2L240 11V1.4z" fill="url(#s)" stroke="${PEN}" stroke-width="1.1" stroke-linejoin="round"/>${grain(rnd, 20, 1, 216, 10, 6)}<path d="M7 3.2L240 2.5" stroke="#efbf94" stroke-width=".8" opacity=".7"/><path d="M9.5 1.7h5.5v9.1H9.5z" fill="#6a5a66" stroke="#2c1a22" stroke-width=".9"/><path d="M10.2 3.3h4.1" stroke="#d9cbd0" stroke-width=".9"/>`,
  );
}

function board() {
  const rnd = seeded(23);
  const rows = 6;
  const h = 41;
  let body = "";
  for (let i = 0; i < rows; i++)
    body += `${`<rect x="-4" y="${i * h}" width="448" height="${h}" fill="url(#${i % 2 ? "b" : "a"})" stroke="${PEN}" stroke-width="1.4"/>`}${grain(rnd, 0, i * h, 440, h, 12)}<path d="M0 ${i * h + 1.3}H440" stroke="#d99a6b" opacity=".55"/><path d="M0 ${(i + 1) * h - 1.5}H440" stroke="#3f1c1c" stroke-width="1.6" opacity=".35"/>`;
  return svg(
    440,
    rows * h,
    `<defs>${wood("a", "#925440", "#7d4638", "#6a3933")}${wood("b", "#89503f", "#744035", "#61342f")}</defs>${body}`,
    ' preserveAspectRatio="none"',
  );
}

for (const [name, draw] of Object.entries({ sign, spar, board }))
  writeFileSync(new URL(`${name}.svg`, OUT), draw());
