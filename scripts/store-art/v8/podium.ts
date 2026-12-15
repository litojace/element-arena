/**
 * v8b, "Slow and steady": the tortoise and the hare, on the winners'
 * blocks. A Shellkin in a top hat has first place and the cup, Mossloth
 * the sloth is second, and Astrabun the rabbit is third and can't work out
 * how. Two Sproutlings hold the bunting; the crowd has opinions.
 * No numbers on the blocks (the art carries no words): a star marks first.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, fig, mix, px, rays, star } from "../v7/kit";
import type { Fig, Format } from "../v7/kit";
import { token } from "../../app-store/compose";
import {
  at,
  cutBySides,
  frame,
  groundShadow,
  pet,
  svgLayer,
  type Frame,
} from "./kit";
import { bunting, drop, trophy, whoosh } from "./props";
import { chequers, raceFlag } from "./scenery";

const WARM = token("mode-teams");
/** The winner's block is wide enough for a tortoise. */
const WINNER_BLOCK = 0.98;
/** The crowd on the floor: [id, x, height, mood, facing the blocks from the left?]. */
type Fan = [CharacterId, number, number, Fig["mood"], Fig["pose"]];
const CROWD: Fan[] = [
  ["coilemur", 1.5, 0.6, "happy", { armL: 100 }],
  ["pyranda", -1.5, 0.6, "normal", undefined],
  ["voltkit", -2.12, 0.66, "happy", { armL: 60, armR: -60 }],
  ["tidefin", 2.14, 0.64, "happy", { armL: 110, armR: -110 }],
  ["cindrake", -2.74, 0.7, "focus", undefined],
  ["auralynx", 2.76, 0.7, "happy", undefined],
];

/** A winners' block: a lit top and an ink-edged front, its top at y. */
function block(fr: Frame, x: number, y: number, w: number, fill: string) {
  const { S, H } = fr;
  const lip = S * 0.07;
  const sw = S * 0.016;
  return `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${H - y + 40}" fill="${mix(fill, 78, EL("fire"))}" stroke="${INK}" stroke-width="${sw}"/>
    <path d="M${x - w / 2 + lip} ${y - lip} L${x + w / 2 - lip} ${y - lip} L${x + w / 2} ${y} L${x - w / 2} ${y}Z" fill="${mix(fill, 80, "#fff")}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>
    <rect x="${x - w / 2 + sw}" y="${y + sw / 2}" width="${w - 2 * sw}" height="${S * 0.035}" fill="#fff" fill-opacity=".35"/>`;
}

export function podium(f: Format) {
  const fr = frame(f);
  const { W, H, S, cx, base } = fr;
  const mid = base - S * 0.55;
  // The flags fly outwards from their poles, whole inside the canvas.
  const flagX = Math.min(WINNER_BLOCK / 2 + 0.92, W / 2 / S - 0.5) * S;
  const parts: string[] = [];
  parts.push(`<div style="position:absolute;inset:0;z-index:0;background:
      radial-gradient(circle at ${px(cx)} ${px(mid)}, ${mix(GOLD, 45, PAPER)} 0, ${GOLD} ${px(S * 0.75)}, ${WARM} ${px(S * 1.9)}, ${mix(WARM, 55, EL("psychic"))} ${px(S * 3.2)}, ${mix(EL("psychic"), 60, INK)} ${px(S * 5)})"></div>`);
  parts.push(svgLayer(fr, 1, rays(W, H, cx, mid, 20, "#fff", 0.16)));
  // Confetti: the game's stars and sparkles in its own colours, clear of the
  // edges and of the faces in the middle.
  const palette = [
    PAPER,
    EL("water"),
    EL("psychic"),
    EL("nature"),
    token("hot"),
    GOLD,
  ];
  const confetti: string[] = [];
  for (let i = 0; i < 70; i++) {
    const a = i * 2.399963;
    const r = S * (1.15 + 0.06 * i);
    const x = cx + Math.cos(a) * r * 1.3;
    const y = mid + Math.sin(a) * r * 0.6;
    const sr = S * (0.035 + 0.024 * (i % 3));
    if (x < sr * 1.5 || x > W - sr * 1.5 || y < sr * 1.5 || y > base - S * 0.1)
      continue;
    confetti.push(
      star(
        x,
        y,
        sr,
        palette[i % palette.length],
        i % 2 ? "star" : "spark",
        i * 31,
      ),
    );
  }
  parts.push(svgLayer(fr, 2, confetti.join("")));
  // The floor the crowd stands on.
  const floor = base + S * 0.4;
  parts.push(
    svgLayer(
      fr,
      3,
      `<rect x="0" y="${floor}" width="${W}" height="${H - floor}" fill="${mix(PAPER, 70, WARM)}"/><line x1="0" y1="${floor}" x2="${W}" y2="${floor}" stroke="${INK}" stroke-width="${S * 0.016}"/>` +
        // The finish line the race ended on, and its flags.
        chequers(0, floor + S * 0.2, W, S * 0.1, S * 0.05) +
        raceFlag(cx - flagX, floor, S * 0.9, -1) +
        raceFlag(cx + flagX, floor, S * 0.9, 1),
    ),
  );
  // The blocks touch. The outer two reach as far as the safe area lets
  // their champions stand, and those run smaller where it is narrow.
  const sideH = Math.min(0.82, (fr.half - WINNER_BLOCK / 2) * 1.45);
  const sideW = Math.min(0.8, (fr.half - WINNER_BLOCK / 2 - sideH * 0.33) * 2);
  const sideX = WINNER_BLOCK / 2 + sideW / 2;
  const second = at(fr, -sideX, -0.08);
  const third = at(fr, sideX, -0.16);
  const starY = base + Math.min(S * 0.34, (H - base) * 0.5);
  parts.push(
    svgLayer(
      fr,
      4,
      block(fr, second.x, second.y, sideW * S, PAPER) +
        block(fr, third.x, third.y, sideW * S, PAPER) +
        block(fr, cx, base, WINNER_BLOCK * S, GOLD) +
        star(cx, starY, S * 0.13, PAPER, "star"),
    ),
  );
  // Second, the sloth, quite at ease; third, the hare, who is not.
  parts.push(
    fig("mossloth", {
      look: { skin: "mossloth-grand-prix" },
      x: second.x,
      y: second.y - S * 0.035,
      h: sideH * S,
      mood: "happy",
      rot: -3,
      edge: "ink",
      weight: 0.011,
      z: 6,
    }),
    fig("astrabun", {
      look: { skin: "astrabun-grand-prix" },
      x: third.x,
      y: third.y - S * 0.035,
      h: sideH * S,
      mood: "dizzy",
      rot: 7,
      edge: "ink",
      weight: 0.011,
      z: 6,
    }),
    svgLayer(
      fr,
      7,
      drop(
        third.x + sideH * S * 0.36,
        third.y - sideH * S * 0.74,
        S * 0.035,
        25,
      ) +
        drop(
          third.x - sideH * S * 0.34,
          third.y - sideH * S * 0.62,
          S * 0.028,
          -25,
        ) +
        whoosh(
          third.x + sideH * S * 0.42,
          third.y - sideH * S * 0.22,
          S * 0.16,
          3,
          1,
          INK,
        ),
    ),
  );
  // First: the tortoise, in a top hat, with the cup.
  parts.push(
    pet("pet-shellkin-gentleman", {
      x: cx - S * 0.05,
      y: base - S * 0.02,
      h: S * 0.98,
      z: 8,
    }),
    svgLayer(fr, 9, trophy(cx + S * 0.36, base - S * 0.02, S * 0.34)),
  );
  // The bunting, held up by two Sproutlings.
  const left = at(fr, -Math.min(1.25, fr.half + 0.1), 1.3);
  const right = at(fr, Math.min(1.25, fr.half + 0.1), 1.3);
  parts.push(
    svgLayer(
      fr,
      5,
      bunting(
        left.x + S * 0.08,
        left.y - S * 0.12,
        right.x - S * 0.08,
        right.y - S * 0.12,
        S * 0.1,
        11,
        S * 0.11,
        [EL("water"), PAPER, token("hot"), EL("nature"), EL("psychic")],
      ),
    ),
    pet("pet-sproutling-festival", { ...left, h: S * 0.3, z: 6 }),
    pet("pet-sproutling-honeybee", { ...right, h: S * 0.3, flip: true, z: 6 }),
  );
  // The crowd, whole or not at all: Coilemur finds it funny, Pyranda is
  // worried for the hare, Voltkit cheers anyway.
  const shadows: string[] = [];
  CROWD.forEach(([id, x, h, mood, pose]) => {
    const p = at(fr, x, -0.66);
    if (cutBySides(fr, p.x, h * S)) return;
    shadows.push(groundShadow(p.x, p.y, h * S, 0.22));
    parts.push(
      fig(id, {
        ...p,
        h: h * S,
        dir: "left",
        flip: x < 0,
        mood,
        pose,
        edge: "ink",
        weight: 0.011,
        shadow: false,
        z: 11,
      }),
    );
  });
  // The winner's family, down the front.
  [
    ["pet-shellkin-classic", -1.0, 0.36, false],
    ["pet-shellkin-lagoon", 1.04, 0.3, true],
  ].forEach(([skin, x, h, flip]) => {
    const p = at(fr, x as number, -0.7);
    if (Math.abs(x as number) + 0.3 > W / 2 / S) return;
    shadows.push(groundShadow(p.x, p.y, (h as number) * S * 1.3, 0.2));
    parts.push(
      pet(skin as string, {
        ...p,
        h: (h as number) * S,
        view: "front3q",
        flip: flip as boolean,
        z: 12,
      }),
    );
  });
  parts.push(svgLayer(fr, 10, shadows.join("")));
  return parts.join("");
}
