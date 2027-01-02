/**
 * The pictures of the orbs' facts (orb-facts.ts): the orbs as the match
 * shows them, rounder, with light from above and a shadow on the ground, and
 * the two fighters' own art. All numbers in them come from orb-rules.ts.
 */
import type { CharacterId } from "@arena/shared";
import {
  TRAINING_FIGHTER,
  TRAINING_HURT_TO,
  TRAINING_RIVAL,
} from "../../../../packages/shared/src/training";
import { fighterArt, scopeIds } from "../fighter-art";
import type { Facing } from "../animation/controller";
import { t } from "../i18n";
import { FIRST_ORBS, ORB_WORDS } from "./orb-rules";

type Kind = (typeof FIRST_ORBS)[number]["kind"];
const INK = "#0d0d0f";
/** The match's own colors of an orb (battle/arena-scene.ts), lit. */
const ORB = {
  heal: { light: "#c4ffdc", mid: "#3ccf7a", deep: "#17824a", rim: "#d9ffe9" },
  energy: { light: "#fff0b8", mid: "#e0a020", deep: "#93600d", rim: "#fff1c2" },
};
/** The sign on it, at the match's size (radius 17). */
const SIGN = {
  heal: "M-3-10H3V-3H10V3H3V10H-3V3H-10V-3H-3Z",
  energy: "M3-12L-7 2H-1L-4 12L7-3H1Z",
};
const WIDTH = 240,
  HEIGHT = 190;

const defs = (scope: string) =>
  (Object.keys(ORB) as Kind[])
    .map((kind) => {
      const { light, mid, deep } = ORB[kind];
      return `<radialGradient id="${scope}-${kind}" cx=".38" cy=".28" r=".78"><stop stop-color="${light}"/><stop offset=".42" stop-color="${mid}"/><stop offset="1" stop-color="${deep}"/></radialGradient><radialGradient id="${scope}-${kind}-glow"><stop offset=".45" stop-color="${mid}" stop-opacity=".55"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></radialGradient>`;
    })
    .join("");

/** One orb at (x, y), its shadow on the ground `over` under it. */
function orb(
  scope: string,
  kind: Kind,
  x: number,
  y: number,
  r: number,
  over = 0,
) {
  const s = r / 17,
    shadow = over
      ? `<ellipse cx="${x}" cy="${y + over}" rx="${r * 0.9}" ry="${r * 0.24}" fill="${INK}" opacity=".38"/>`
      : "";
  return `${shadow}<g transform="translate(${x} ${y}) scale(${s})"><circle r="32" fill="url(#${scope}-${kind}-glow)"/><circle r="17" fill="url(#${scope}-${kind})" stroke="${INK}" stroke-width="5"/><circle r="17" fill="none" stroke="${ORB[kind].rim}" stroke-width="2.6"/><path d="${SIGN[kind]}" transform="translate(.5 1.6)" fill="${ORB[kind].deep}" opacity=".75"/><path d="${SIGN[kind]}" fill="#fff"/><path d="M-11.5-6.5A13.4 13.4 0 0 1-3.5-13" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".85"/></g>`;
}

/** A fighter's own drawing, its feet at (x, ground), `height` tall. */
function fighter(
  id: CharacterId,
  dir: Facing,
  x: number,
  ground: number,
  height: number,
) {
  const svg = scopeIds(fighterArt(id, undefined, null, false, dir), "facts");
  const size = `x="${x - height / 2}" y="${ground - height * 0.97}" width="${height}" height="${height}"`;
  return `<ellipse cx="${x}" cy="${ground}" rx="${height * 0.3}" ry="${height * 0.065}" fill="${INK}" opacity=".38"/>${svg.replace("<svg ", `<svg ${size} `)}`;
}

const picture = (scope: string, inside: string) =>
  `<svg viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true"><defs>${defs(scope)}</defs>${inside}</svg>`;

const word = (x: number, y: number, size: number, text: string, fill: string) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" fill="${fill}">${text}</text>`;

/** The green orb gives health back: Pyranda's bar fills by its share. */
export function healPicture() {
  const scope = "tf-heal",
    bar = { x: 20, y: 156, w: 200, h: 20 },
    had = bar.w * TRAINING_HURT_TO,
    back = (bar.w * ORB_WORDS.heal) / 100;
  const plus = (x: number, y: number, s: number) =>
    `<path d="${SIGN.heal}" transform="translate(${x} ${y}) scale(${s})" fill="${ORB.heal.rim}" stroke="${ORB.heal.deep}" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"/>`;
  return picture(
    scope,
    `${fighter(TRAINING_FIGHTER, "down", 72, 140, 128)}${plus(124, 92, 0.62)}${plus(136, 62, 0.44)}${orb(scope, "heal", 184, 62, 31, 74)}
<linearGradient id="${scope}-bar" x2="0" y2="1"><stop stop-color="#7df0ab"/><stop offset=".5" stop-color="${ORB.heal.mid}"/><stop offset="1" stop-color="#23975a"/></linearGradient>
<rect x="${bar.x - 4}" y="${bar.y - 4}" width="${bar.w + 8}" height="${bar.h + 8}" fill="${INK}"/><rect x="${bar.x}" y="${bar.y}" width="${bar.w}" height="${bar.h}" fill="#2a2a30"/>
<rect x="${bar.x}" y="${bar.y}" width="${had}" height="${bar.h}" fill="url(#${scope}-bar)"/>
<rect class="tf-back" x="${bar.x + had}" y="${bar.y}" width="${back}" height="${bar.h}" fill="${ORB.heal.rim}"/>
${word(bar.x + had + back / 2, bar.y + 15.5, 15, `+${ORB_WORDS.heal}%`, "#0b4526")}`,
  );
}

/** One orb between the two: whoever is there first has it. */
export function onePicture() {
  const scope = "tf-one",
    ground = 152;
  const dash = (x: number, y: number, w: number) =>
    `<path d="M${x} ${y}h${w}" stroke="#f4ead5" stroke-width="4" stroke-linecap="round" opacity=".55"/>`;
  return picture(
    scope,
    `<g transform="translate(${WIDTH} 0) scale(-1 1)">${fighter(TRAINING_FIGHTER, "left", 190, ground, 92)}</g>${fighter(TRAINING_RIVAL, "left", 190, ground, 92)}
${dash(2, 96, 12)}${dash(0, 114, 9)}${dash(226, 96, 12)}${dash(231, 114, 9)}
${orb(scope, "heal", 120, 76, 24, 80)}`,
  );
}

/** When and where they come: the court three times, an orb on each. */
export function whenPicture() {
  const scope = "tf-when",
    w = 64,
    gap = 20,
    left = (WIDTH - 3 * w - 2 * gap) / 2,
    top = 8,
    h = 134;
  const court = (x: number) =>
    `<rect x="${x + 3}" y="${top + 5}" width="${w}" height="${h}" rx="5" fill="#000" opacity=".4"/><rect x="${x}" y="${top}" width="${w}" height="${h}" rx="5" fill="url(#${scope}-wall)" stroke="${INK}" stroke-width="2.4"/><rect x="${x + 6}" y="${top + 8}" width="${w - 12}" height="${h - 14}" rx="2" fill="url(#${scope}-floor)"/><path d="M${x + 6} ${top + 10}h${w - 12}" stroke="${INK}" stroke-width="4" opacity=".3"/><path d="M${x + 6} ${top + h / 2 + 1}h${w - 12}" stroke="#f4ead5" stroke-width="2" opacity=".35"/><circle cx="${x + w / 2}" cy="${top + h / 2 + 1}" r="10" fill="none" stroke="#f4ead5" stroke-width="2" opacity=".35"/>`;
  const courts = FIRST_ORBS.map(({ at, kind, up }, i) => {
    const x = left + i * (w + gap),
      y = up ? top + 32 : top + h - 32;
    return `${court(x)}${orb(scope, kind, x + w / 2, y, 14, 19)}${word(x + w / 2, HEIGHT - 22, 21, t("training.facts.seconds", { n: at }), "#f4ead5")}${i ? `<path d="M${x - gap + 5} ${top + h / 2 - 7}l8 8l-8 8" fill="none" stroke="#f4ead5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` : ""}`;
  }).join("");
  return picture(
    scope,
    `<linearGradient id="${scope}-wall" x2="0" y2="1"><stop stop-color="#6d7f78"/><stop offset="1" stop-color="#3c4a47"/></linearGradient><linearGradient id="${scope}-floor" x2="0" y2="1"><stop stop-color="#5d9a7c"/><stop offset="1" stop-color="#3d7460"/></linearGradient>${courts}`,
  );
}
