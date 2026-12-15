/**
 * v8b, "Podium": the moment after a match. Three champions on the winners'
 * blocks, the first with its arms up, confetti falling over a warm field.
 * No numbers on the blocks (the art carries no words): a star marks first.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import { EL, GOLD, INK, PAPER, fig, mix, px, rays, star } from "../v7/kit";
import type { Fig, Format } from "../v7/kit";
import { token } from "../../app-store/compose";
import { frame, svgLayer, type Frame } from "./kit";

type Place = {
  id: CharacterId;
  /** Which side of the winner (-1, 0, 1), how far its block's top sits under the safe base, its height: in safe heights. */
  x: number;
  drop: number;
  h: number;
  mood: Fig["mood"];
  pose?: Fig["pose"];
  rot: number;
  fill: string;
};
const PLACES: Place[] = [
  {
    id: "auralynx",
    x: -1,
    drop: 0.07,
    h: 0.86,
    mood: "normal",
    rot: -3,
    fill: PAPER,
  },
  {
    id: "coilemur",
    x: 1,
    drop: 0.14,
    h: 0.86,
    mood: "normal",
    rot: 3,
    fill: PAPER,
  },
  {
    id: "astrabun",
    x: 0,
    drop: 0,
    h: 1.0,
    mood: "happy",
    rot: 0,
    fill: GOLD,
  },
];
const WARM = token("mode-teams");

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
  for (let i = 0; i < 60; i++) {
    const a = i * 2.399963;
    const r = S * (1.05 + 0.07 * i);
    const x = cx + Math.cos(a) * r * 1.3;
    const y = mid + Math.sin(a) * r * 0.6;
    const sr = S * (0.04 + 0.028 * (i % 3));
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
  // The blocks, the two lower ones first; a star on the winner's.
  // The blocks touch; the outer two reach as far as the safe area lets
  // their champions stand, and those run smaller where it is narrow.
  const bw = S * Math.min(0.86, fr.half - 0.36);
  const sideScale = Math.min(1, bw / (S * 0.8));
  const blocks = PLACES.map((p) =>
    block(fr, cx + p.x * bw, base + p.drop * S, bw, p.fill),
  );
  const starY = base + Math.min(S * 0.32, (H - base) * 0.5);
  parts.push(
    svgLayer(
      fr,
      4,
      blocks.join("") +
        (H - base > S * 0.3 ? star(cx, starY, S * 0.13, PAPER, "star") : ""),
    ),
  );
  PLACES.forEach((p, i) =>
    parts.push(
      fig(p.id, {
        x: cx + p.x * bw,
        y: base + p.drop * S - S * 0.035,
        h: p.h * S * (p.x ? sideScale : 1),
        mood: p.mood,
        pose: p.pose,
        rot: p.rot,
        edge: "ink",
        weight: 0.011,
        z: 6 + i,
      }),
    ),
  );
  return parts.join("");
}
