import type { CharacterId } from "../../packages/shared/src/index";
import { fighterPortrait } from "../../apps/client/src/fighter-art";
import { shelfFrame } from "./gifts";
import { ORNAMENTS, type OrnamentId } from "./title-ornaments";

/**
 * Rough sketches of the frames the sections and milestones give, round a
 * portrait of radius 50 in the game's frame box (-70 to 70): what each is
 * and its silhouette, not final drawings.
 */
const INK = "#0d0d0f";
const R = 57;
const round = <T>(
  n: number,
  draw: (x: number, y: number, deg: number, i: number) => T,
  from = -90,
) =>
  Array.from({ length: n }, (_, i) => {
    const deg = from + (i * 360) / n,
      a = (deg * Math.PI) / 180;
    return draw(R * Math.cos(a), R * Math.sin(a), deg, i);
  }).join("");
/** A ring of one material: rim, body, its lit upper half and its shade. */
const ring = (base: string, lit: string, dark: string, w = 12, r = R) =>
  `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="${w + 3.5}"/><circle r="${r}" fill="none" stroke="${base}" stroke-width="${w}"/><path d="M${-(r + w / 2 - 2)} 0a${r + w / 2 - 2} ${r + w / 2 - 2} 0 0 1 ${2 * (r + w / 2 - 2)} 0" fill="none" stroke="${lit}" stroke-width="2.600"/><circle r="${r - w / 2 + 1}" fill="none" stroke="${dark}" stroke-width="2"/>`;
const arc = (r: number, a: number, b: number, color: string, w: number) => {
  const p = (d: number) =>
    `${(r * Math.cos((d * Math.PI) / 180)).toFixed(1)} ${(r * Math.sin((d * Math.PI) / 180)).toFixed(1)}`;
  return `<path d="M${p(a)}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${p(b)}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
};
const piece = (id: OrnamentId, x: number, y: number, k = 1.3, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -k : k} ${k}) translate(-14 -13)">${ORNAMENTS[id]}</g>`;
const line = `stroke="${INK}" stroke-width="2" stroke-linejoin="round"`;
const dot = (x: number, y: number, r: number, fill: string, w = 1.8) =>
  `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/><path d="M${(x - r * 0.55).toFixed(1)} ${(y - r * 0.15).toFixed(1)}a${r * 0.6} ${r * 0.6} 0 0 1 ${(r * 0.9).toFixed(1)}-${(r * 0.4).toFixed(1)}" fill="none" stroke="#fff" stroke-width="${(r * 0.28).toFixed(1)}" stroke-linecap="round"/>`;
const cloud = (x: number, y: number, k: number) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 7c-6 0-6-8-.5-8.500C-13-8-5-10-2-5 2-9.500 10-7 9.500-1 15.500-1 15 7 10 7Z" fill="#fff" ${line}/><path d="M-15 4C-6 6 6 6 13 3.500 12.500 6 11.500 6 10 6h-23c-1 0-1.800-.7-2-2Z" fill="#b9c6ee"/></g>`;
const balloon = (x: number, y: number, c: string, lit: string, to: string) =>
  `<path d="M${x} ${y + 11}Q${to}" fill="none" stroke="${INK}" stroke-width="1.400"/><path d="M${x - 2.5} ${y + 13}h5l-2.500-4Z" fill="${c}" ${line}/><ellipse cx="${x}" cy="${y}" rx="9" ry="10.800" fill="${c}" ${line}/><path d="M${x - 5} ${y - 2}c0-4 2-6 4.500-6.500" fill="none" stroke="${lit}" stroke-width="2.200" stroke-linecap="round"/>`;

const COURTS = [
  "#8db86a",
  "#4fb7a6",
  "#ff9ab5",
  "#ffc24d",
  "#a07bea",
  "#ff5fae",
  "#8fd8ff",
  "#e0a45e",
];
const BOSSES = [
  "#b9a58a",
  "#ff8660",
  "#7a63c7",
  "#9db6f2",
  "#8fe0ff",
  "#ff9a3c",
  "#ffe062",
];
export interface FrameSketch {
  id: string;
  vi: string;
  tier: string;
  from: string;
  wearer: CharacterId;
  draw: string;
}
const f = (
  id: string,
  vi: string,
  tier: string,
  from: string,
  wearer: CharacterId,
  draw: string,
): FrameSketch => ({ id, vi, tier, from, wearer, draw });

export const FRAMES: readonly FrameSketch[] = [
  f("trophy-shelf-frame", "Kệ Cúp", "rare", "Mốc 30", "voltkit", ""),
  f(
    "packed-bag-frame",
    "Balô Gói Ghém",
    "epic",
    "Xong Khởi động",
    "wombolder",
    `<path d="M-38-66h76c7 0 7 17 0 17h-76c-7 0-7-17 0-17Z" fill="#d8654f" ${line}/><path d="M-38-63.500h76" stroke="#ffb3a0" stroke-width="3"/><circle cx="39" cy="-57.500" r="8" fill="#f2a08c" ${line}/><path d="M39-57.500m-4 0a4 4 0 1 1 4 4" fill="none" stroke="#a33c2a" stroke-width="1.800"/>${ring("#7d9a55", "#c6dc9a", "#4b6230", 13)}<circle r="${R}" fill="none" stroke="#e6eecb" stroke-width="1.500" stroke-dasharray="4 4"/>${[-28, 28].map((x) => `<path d="M${x - 5}-68h10v22h-10Z" fill="#8a5a2b" ${line}/><path d="M${x - 6.5}-55h13v8h-13Z" fill="#ffc93f" ${line}/>`).join("")}<path d="M-24 46h48v16c0 7-48 7-48 0Z" fill="#94b266" ${line}/><path d="M-26 44h52v9c-14 6-38 6-52 0Z" fill="#b3cf82" ${line}/><path d="M-5 50h10v9H-5Z" fill="#ffc93f" ${line}/>`,
  ),
  f(
    "eight-courts-frame",
    "Tám Sân",
    "epic",
    "Xong Sân đấu",
    "tidefin",
    `<circle r="${R}" fill="none" stroke="${INK}" stroke-width="17"/>${COURTS.map((c, i) => arc(R, -90 + i * 45 + 2, -90 + (i + 1) * 45 - 2, c, 13) + arc(R + 4.5, -90 + i * 45 + 2, -90 + (i + 1) * 45 - 2, "rgba(255,255,255,.55)", 2.4)).join("")}<path d="M0-46c-9-9-13-14-13-19.500a13 13 0 0 1 26 0C13-60 9-55 0-46Z" fill="#a24be0" ${line}/><circle cy="-65" r="5.500" fill="#fff" ${line}/><path d="M-9-66c1-4 4-7 8-7.500" fill="none" stroke="#e7c6ff" stroke-width="2.200" stroke-linecap="round"/>`,
  ),
  f(
    "whole-crew-frame",
    "Đủ Mặt Anh Em",
    "legendary",
    "Xong Tướng",
    "pangrove",
    `${ring("#e9a11c", "#fff0b5", "#8a4d05", 13)}${round(9, (x, y, d, i) => (i === 4 || i === 5 ? "" : `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${d + 90}) scale(.36) translate(-14 -13)">${ORNAMENTS.paw.replaceAll("#f2b32a", "#7a4203").replaceAll("#fff3c0", "#b86a12")}</g>`))}${piece("paw", 0, 54, 1.55)}`,
  ),
  f(
    "seven-bosses-frame",
    "Bảy Trùm",
    "legendary",
    "Xong Raid",
    "cindrake",
    `<g transform="translate(-52 -44) rotate(30) scale(-1.350 1.350) scale(-1 1) translate(-14 -13)">${ORNAMENTS.horn}</g><g transform="translate(52 -44) rotate(-30) scale(-1.350 1.350) translate(-14 -13)">${ORNAMENTS.horn}</g>${ring("#5b4a6e", "#b7a2cf", "#2c2238", 13)}${round(7, (x, y, _d, i) => dot(x, y, i ? 7 : 9, BOSSES[i]), 90)}`,
  ),
  f(
    "storybook-frame",
    "Truyện Tranh",
    "legendary",
    "Xong Cốt truyện",
    "lumoth",
    `<circle r="${R}" fill="none" stroke="${INK}" stroke-width="17"/><circle r="${R}" fill="none" stroke="#fff6df" stroke-width="13"/>${round(12, (_x, _y, d, i) => arc(R, d + 3, d + 27, ["#8fd0ff", "#ffb7d2", "#ffd86b", "#a9dd8b"][i % 4], 7.5))}<g transform="translate(0 53) scale(2) translate(-14 -13)">${ORNAMENTS.book}</g>${piece("note", 45, -43, 1.25)}`,
  ),
  f(
    "plaza-mayor-frame",
    "Thị Trưởng",
    "legendary",
    "Xong Plaza",
    "mossloth",
    `${ring("#3f8f5a", "#a9e3b4", "#1d4f30", 12)}${round(18, (x, y, _d, i) => (i === 9 ? "" : `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="none" stroke="#ffc93f" stroke-width="2"/>`))}<circle cy="56" r="17" fill="#ffc93f" ${line}/><circle cy="56" r="12.500" fill="#2c6b42" ${line}/><path d="M-13 50a14 14 0 0 1 12-8" fill="none" stroke="#fff6cf" stroke-width="2.400" stroke-linecap="round"/><g transform="translate(0 56) rotate(-90) scale(.78) translate(-14.500 -14)">${ORNAMENTS.key}</g>`,
  ),
  f(
    "heart-of-the-party-frame",
    "Linh Hồn Bữa Tiệc",
    "legendary",
    "Xong Bạn bè",
    "astrabun",
    `${balloon(-52, -48, "#5fb8ff", "#e0f3ff", "-46 -30 -50 -14")}${balloon(-34, -61, "#ffc93f", "#fff6cf", "-40 -36 -52 -20")}${balloon(52, -48, "#a24be0", "#f0dcff", "46 -30 50 -14")}${balloon(34, -61, "#ff7fb2", "#ffe3ee", "40 -36 52 -20")}${ring("#ff9fc8", "#ffe6f1", "#b84a80", 11)}${round(12, (_x, _y, d) => arc(R, d, d + 14, "#fff", 11))}${piece("popper", -36, 50, 1.25)}${piece("popper", 36, 50, 1.25, true)}`,
  ),
  f(
    "museum-piece-frame",
    "Hiện Vật Bảo Tàng",
    "legendary",
    "Mốc 180",
    "auralynx",
    `<path fill-rule="evenodd" d="M-64-64H64V64H-64ZM0-50a50 50 0 1 0 0 100 50 50 0 0 0 0-100Z" fill="#e9a11c" ${line}/><path d="M-61 61V-61H61" fill="none" stroke="#fff0b5" stroke-width="3"/><path d="M61-61V61H-61" fill="none" stroke="#8a4d05" stroke-width="3"/><circle r="51.500" fill="none" stroke="#8a4d05" stroke-width="2.500"/>${[
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]
      .map(
        ([x, y]) =>
          `<g transform="translate(${x * 52} ${y * 52}) scale(${x} ${y})"><path d="M14 14C2 14-6 8-8-2-2 2 2 1 2-3-3-3-5-6-3-10 3-9 13 0 14 14Z" fill="#ffcf5c" ${line}/><path d="M10 10C4 8 0 5-3 1" stroke="#8a4d05" stroke-width="1.600" fill="none"/></g>`,
      )
      .join(
        "",
      )}<path d="M-25 54h50v14h-50Z" fill="#fff0b5" ${line}/><path d="M-17 59h34M-11 63.500h22" stroke="#8a4d05" stroke-width="2"/>`,
  ),
  f(
    "undisputed-frame",
    "Khỏi Bàn Cãi",
    "mythic",
    "Xong Đấu trường",
    "pyranda",
    `<circle r="${R + 1}" fill="none" stroke="${INK}" stroke-width="18"/><circle r="${R + 1}" fill="none" stroke="#3a1f4d" stroke-width="14"/>${[
      ["#ff8bdc", 63.5],
      ["#fff", 58],
      ["#9fd0ff", 52.5],
    ]
      .map(
        ([c, r]) =>
          `<circle r="${r}" fill="none" stroke="${INK}" stroke-width="4.600"/><circle r="${r}" fill="none" stroke="${c}" stroke-width="2.600"/>`,
      )
      .join(
        "",
      )}${[-135, -45, 45, 135].map((d) => `<g transform="rotate(${d}) translate(58 0)"><path d="M-10-7h21v14h-21Z" fill="#ffc93f" ${line}/><path d="M-9-6h19v4h-19Z" fill="#fff6cf"/></g>`).join("")}${piece("glove", -15, 55, 1.35)}${piece("glove", 15, 55, 1.35, true)}<g transform="translate(-17 -76) scale(1.420)"><path d="M3.500 15 1.500 5l6 4L12 1.500 16.500 9l6-4-2 10Z" fill="#ffc93f" stroke="${INK}" stroke-width="1.700" stroke-linejoin="round"/><path d="M4.800 13.500 3.400 7.600 8 10.700 12 4.500v9Z" fill="#fff0b5"/><circle cx="12" cy="11.500" r="1.800" fill="#ff6fd0"/></g>`,
  ),
  f(
    "above-the-clouds-frame",
    "Trên Tầng Mây",
    "mythic",
    "Xong Tháp",
    "sunbara",
    `${round(16, (x, y, d, i) => (Math.sin((d * Math.PI) / 180) > 0.2 ? "" : `<path transform="translate(${(x * 1.1).toFixed(1)} ${(y * 1.1).toFixed(1)}) rotate(${d})" d="M-2-6 ${i % 2 ? 9 : 15} 0-2 6Z" fill="#ffb52b" ${line}/>`))}${ring("#ffe08a", "#fffbe0", "#e08a1c", 12)}${arc(R, -180, 0, "#ffd9f0", 3)}${cloud(-52, 30, 1.25)}${cloud(52, 30, 1.25)}${cloud(-28, 54, 1.45)}${cloud(28, 54, 1.45)}${cloud(0, 60, 1.35)}`,
  ),
];
export function framesSheet() {
  const cell = (s: FrameSketch, px: number) => {
    const ring =
      s.id === "trophy-shelf-frame"
        ? shelfFrame()
        : `<svg class="gf-frame" viewBox="-70 -70 140 140" aria-hidden="true">${s.draw}</svg>`;
    const face = px / 1.4;
    return `<span style="position:relative;display:grid;place-items:center;width:${px}px;height:${px}px"><i style="width:${face}px;height:${face}px;border-radius:50%;overflow:hidden;background:#40434f;display:block">${fighterPortrait(s.wearer)}</i><span style="position:absolute;inset:0">${ring}</span></span>`;
  };
  return FRAMES.map(
    (s) =>
      `<div style="display:grid;justify-items:center;align-content:center;gap:12px;padding:16px 0 12px;box-shadow:inset 0 3px 0 var(--r-${s.tier});background:#222329"><div style="display:flex;align-items:end;gap:12px">${cell(s, 168)}${cell(s, 54)}</div><b style="font:800 17px/1.3 var(--font-body);color:var(--r-${s.tier})">${s.vi}</b><small style="font:600 14px/1 var(--font-body);color:#f6ecd9">${s.from}</small></div>`,
  ).join("");
}
