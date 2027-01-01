import type { BodyPaint, BodyView } from "../../../pets/pet-bodies";
import { mix } from "../../../pets/pet-colour";
import { deep, f, fill, form, lit, oval, stroke } from "../../kit";
import { QUIFF } from "../../quillpup-coat";
import { put, spotOn } from "../around";
import type { LookDraw, SkinLook } from "../look";

const WHITE = "#f7fdff";
/** One lock of the tail: its outline, and the light running down it. */
type Lock = readonly [outline: string, vein: string];
/** The coat streaming off it, far locks first: three depths of light. */
const TAIL: Record<BodyView, readonly (readonly Lock[])[]> = {
  front: [
    [
      [
        "M22 66C12 60 10 48 16 38C14 34 13 30 15 24C20 28 24 28 28 27C31 19 38 13 48 12C47 16 49 18 52 18C60 10 74 6 92 4C88 9 87 13 89 17C93 17 97 16 101 14C99 24 92 32 86 37C89 39 93 40 97 39C94 48 88 54 82 56C84 59 86 61 89 61C86 67 82 70 76 71L50 74Z",
        "M58 20Q70 12 84 9M80 34Q90 28 96 20M78 54Q86 50 92 43M19 58Q14 50 19 40M20 36Q18 32 18 28",
      ],
    ],
    [
      [
        "M25 64C17 56 18 45 24 39C23 36 23 33 24 30C28 32 31 31 34 30C39 23 48 20 58 21C68 19 76 15 82 12C80 18 80 22 82 25C80 32 78 35 76 38C80 41 84 42 88 42C84 50 80 55 74 62L50 72Z",
        "M40 28Q48 24 56 25M64 24Q74 20 79 16M75 40Q80 44 84 44M26 56Q22 48 27 42",
      ],
    ],
  ],
  front3q: [
    [
      [
        "M28 60C24 44 30 30 42 24C54 16 72 16 91 8C87.5 13 87.5 17 89.2 21C94.4 21 99.6 19 103.9 16C99.6 28 92.7 35 87.5 39C91.8 42 97 43 102.1 42C97 52 90.1 58 84.1 60C86.7 63 90.1 65 93.5 65C89.2 72 82.4 76 73.8 77L50 74Z",
        "M61.7 24Q75.5 20 85.8 13M80.6 36Q91 32 98.7 21M80.6 56Q90.1 53 97 45M78.9 73Q85.8 71 89.2 67",
      ],
    ],
    [
      [
        "M32 58C29 44 36 32 48 28C61.7 25 72 25 82.4 20C80.6 26 80.6 29 82.4 32C80.6 37 78.9 40 77.2 42C80.6 45 84.1 46 88.4 46C84.1 54 80.6 58 77.2 61C78.9 64 80.6 65 83.2 66C78.9 71 73.8 73 68.6 74L50 72Z",
        "M50 32Q65.2 30 77.2 25M75.5 45Q80.6 49 84.9 49M73.8 63Q77.2 67 79.8 67",
      ],
    ],
  ],
  side: [
    [
      [
        "M34 46C38 32 50 24 63 24C76.7 22 90.4 22 105.6 12C102.6 18 102.6 22 104.1 26C107.1 26 110.9 25 114 22C110.2 34 102.6 41 96.5 44C101 47 106.4 48 110.9 47C105.6 57 98 62 91.9 64C95 68 98.8 70 102.6 70C96.5 78 87.4 82 76.7 81L56 76Z",
        "M70.6 28Q87.4 27 100.3 18M87.4 42Q101 38 109.4 28M85.8 61Q98 58 105.6 51M82.8 77Q91.9 76 98 72",
      ],
    ],
    [
      [
        "M38 46C44 34 54 30 64.6 30C76.7 30 85.8 29 95 24C92.7 30 92.7 33 94.2 36C91.2 41 88.1 44 85.1 46C88.9 49 92.7 50 96.5 50C91.9 58 87.4 62 82.8 64C85.1 67 87.4 69 90.4 70C85.1 75 78.2 77 70.6 76L56 72Z",
        "M61.5 34Q78.2 35 88.9 29M79.8 47Q87.4 52 92.7 53M75.2 66Q81.3 70 85.8 71",
      ],
    ],
  ],
  back3q: [
    [
      [
        "M26 62C17 54 14 42 17 30C11 26 9 18 12 10C18 18 27 20 37 17C46 14 56 17 62 22C72.3 18 82.6 15 94.7 6C92.1 12 92.1 16 93.8 20C97.3 20 99.8 19 102.4 17C99 28 93 35 86.9 39C91.2 41 94.7 42 99 41C93 51 86.1 56 79.2 60C75.8 72 65.4 79 52 79C40 78 30 72 26 62Z",
        "M22 50Q18 40 20 31M22 26Q16 22 14 16M74 24Q86.1 20 92.1 11M82.6 36Q93 31 98.1 21",
      ],
    ],
    [
      [
        "M30 60C22 48 23 34 32 26C40 31 48 36 54 46C60 34 70.6 29 82.6 23C79.2 29 79.2 33 80.9 36C75.8 42 75.8 45 77.5 47C80.9 50 84.4 50 87.8 49C80.9 60 74 68 65.4 74Q54 78 42 73C35 70 32 66 30 60Z",
        "M34 33Q44 40 49 52M77.5 28Q63.7 36 58 52M80.9 52Q72.3 62 63.7 68M32 48Q34 62 44 69",
      ],
    ],
    [
      [
        "M38 58C34 48 34 42 37 36C46 44 51 54 54 66C57 52 63.7 42 72.3 35C72.3 42 72.3 48 70.6 54C66.3 64 62 70 54 74C46 70 41 65 38 58Z",
        "M40 42Q48 52 50 64M68.9 41Q61 51 58 64",
      ],
    ],
  ],
  back: [
    [
      [
        "M24 62C15 56 11 48 12 38C6 34 2 26 2 16C7 21 11 22 15 21C15 14 18 8 23 3C25 12 33 18 43 19Q50 14 57 19C67 18 75 12 77 3C82 8 85 14 85 21C89 22 93 21 98 16C98 26 94 34 88 38C89 48 85 56 76 62C73 73 63 79 50 79C37 79 27 73 24 62Z",
        "M16 50Q12 42 14 36M10 32Q6 27 5 22M24 18Q21 14 22 10M84 50Q88 42 86 36M90 32Q94 27 95 22M76 18Q79 14 78 10",
      ],
    ],
    [
      [
        "M29 60C20 50 18 36 26 22C36 26 46 34 50 46C54 34 64 26 74 22C82 36 80 50 71 60C67 69 60 74 50 75C40 74 33 69 29 60Z",
        "M28 30Q41 36 46 52M72 30Q59 36 54 52M26 46Q29 60 40 68M74 46Q71 60 60 68",
      ],
    ],
    [
      [
        "M36 57C31 48 31 41 34 34C43 42 48 52 50 65C52 52 57 42 66 34C69 41 69 48 64 57C60 65 56 69 50 73C44 69 40 65 36 57Z",
        "M37 41Q45 51 47 63M63 41Q55 51 53 63",
      ],
    ],
  ],
};
/** The tail's size, of the one drawn above: what a Mythical may cost. */
const TAIL_SIZE = 0.8;
function tail(p: BodyPaint, view: BodyView) {
  const c = p.c.body2 ?? p.c.accent;
  // Blue at its edge, star-white where it leaves the star.
  const tones = [c, lit(p.c.accent, 0.1), WHITE];
  const locks = TAIL[view]
    .map((depth, i) =>
      depth
        .map(
          ([d, vein]) =>
            fill(d, tones[i]!) +
            stroke(vein, i === 2 ? p.c.accent : lit(tones[i]!, 0.8), 1.9, 0.9) +
            stroke(d, i ? mix(c, deep(c), 0.7) : p.line, i ? 1.4 : 2.2),
        )
        .join(""),
    )
    .join("");
  return put(locks, 50 - 50 * TAIL_SIZE, 60 - 60 * TAIL_SIZE, {
    sx: TAIL_SIZE,
  });
}
/** A spark, four points, (0, 0) its middle. */
const spark = (r: number, color: string) =>
  fill(
    `M0 ${-r}Q${f(r * 0.16)} ${f(-r * 0.16)} ${r} 0Q${f(r * 0.16)} ${f(r * 0.16)} 0 ${r}Q${f(-r * 0.16)} ${f(r * 0.16)} ${-r} 0Q${f(-r * 0.16)} ${f(-r * 0.16)} 0 ${-r}Z`,
    color,
  );
/** Stars on its night-blue coat: where round its head. */
const STARS = [
  [-62, 30, 2.6],
  [64, 26, 2.8],
  [-74, -4, 1.8],
  [78, -10, 2.2],
  [104, 24, 2.4],
  [-98, 28, 2],
] as const;
/** Its quiff: one bright lock thrown back off the brow. */
const CREST =
  "M29 47C27 38 34 31 44 31C54 28.4 64 29 73 26.6C72 29 73 31 75 32C74 39 72 43 70 47C64 43 60 43 57 45Q52 50 48 45Q42 50 39 45.4Q34 43 29 47Z";
const crest = (p: BodyPaint, view: "front" | "front3q" | "side") => {
  const { dx, k } = QUIFF[view];
  return put(
    form(
      p,
      `crest-${view}`,
      CREST,
      p.c.accent,
      fill(
        "M29 47C27 38 34 31 44 31C54 28.4 64 29 73 26.6L70 32C60 35 48 34 42 38Q34 40 29 47Z",
        WHITE,
        0.95,
      ) +
        stroke(
          "M42 42Q46 38 54 37M56 41Q62 37 69 36",
          p.c.body2 ?? WHITE,
          1.5,
          0.8,
        ),
      { w: 1.7 },
    ),
    50 + dx - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
};
/** The crown: shards of ice round its brow, a fallen star over the middle. */
function crown(p: BodyPaint, view: BodyView) {
  const ice = "#c9f3ff";
  const shard = (
    x: number,
    y: number,
    w: number,
    h: number,
    turn: number,
    i: number,
  ) =>
    put(
      `<path d="M${-w} 0L${f(-w * 0.8)} ${f(-h * 0.62)}L${f(w * 0.1)} ${-h}L${f(w * 0.9)} ${f(-h * 0.56)}L${w} 0Z" fill="${ice}" stroke="${p.line}" stroke-width="1.5" stroke-linejoin="round"/>` +
        fill(
          `M${f(w * 0.1)} ${-h}L${f(w * 0.9)} ${f(-h * 0.56)}L${w} 0H${f(w * 0.2)}Z`,
          "#6fc4e8",
          0.75,
        ) +
        stroke(
          `M${f(-w * 0.4)} ${f(-h * 0.2)}V${f(-h * 0.56)}`,
          "#fff",
          1.2,
          i % 2 ? 0.7 : 1,
        ),
      x,
      y,
      { turn },
    );
  const behind = view === "back" || view === "back3q";
  const { x, k } = {
    front: { x: 50, k: 0.84 },
    front3q: { x: 47, k: 0.82 },
    side: { x: 50.4, k: 0.74 },
    back3q: { x: 52, k: 0.8 },
    back: { x: 50, k: 0.86 },
  }[view];
  // From behind only what rises past its coat.
  const y = behind ? 30 : 35;
  const star = Array.from({ length: 10 }, (_, i) => {
    const a = (-90 + i * 36) * (Math.PI / 180),
      r = i % 2 ? 4.2 : 8.4;
    return `${f(50 + Math.cos(a) * r)} ${f(y - 15 + Math.sin(a) * r)}`;
  });
  return put(
    (behind
      ? ""
      : shard(30, y + 3.4, 3.4, 10, -26, 1) +
        shard(70, y + 3.4, 3.4, 10, 26, 0)) +
      shard(38.6, y - 0.4, 4, 13, -12, 0) +
      shard(61.4, y - 0.4, 4, 13, 12, 1) +
      shard(50, y - 1, 5, 12, 0, 0) +
      (behind
        ? ""
        : `<path d="M27 ${f(y + 4)}Q50 ${f(y - 5)} 73 ${f(y + 4)}L72 ${f(y + 8.4)}Q50 ${f(y)} 28 ${f(y + 8.4)}Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.6" stroke-linejoin="round"/>` +
          stroke(
            `M30 ${f(y + 4.6)}Q50 ${f(y - 2.6)} 70 ${f(y + 4.6)}`,
            lit(p.c.trim, 0.9),
            1.1,
            0.9,
          )) +
      `<path d="M${star.join("L")}Z" fill="${p.c.trim}" stroke="${p.line}" stroke-width="1.7" stroke-linejoin="round"/>` +
      fill(
        `M${star[0]}L${star[9]}L50 ${f(y - 15)}L${star[1]}Z`,
        "#fff6bd",
        0.95,
      ) +
      oval(47, y - 17, 1.4, 1, "#fff", 0.9),
    x - 50 * k,
    0,
    { sx: k, sy: 1 },
  );
}

/** Comet King: its whole coat is a comet's tail, streaming off behind it. */
const draw: LookDraw = (p, view) => {
  const behind = view === "back" || view === "back3q";
  const at = spotOn(view, { x: 50, y: 57, rx: 23, ry: 19 });
  return {
    body: {
      quills: tail(p, view),
      quiff: behind ? undefined : crest(p, view),
      marks: behind
        ? ""
        : STARS.map(([lon, lat, r]) => {
            const s = at(lon, lat);
            return s.z < 0.1 ? "" : put(spark(r, WHITE), s.x, s.y);
          }).join(""),
    },
    top: crown(p, view),
    topUnder: behind ? "quills" : undefined,
  };
};
export const cometKing: SkinLook = {
  draw,
  pivot: {
    front: [50, 36],
    front3q: [47, 36],
    side: [51, 36],
    back3q: [52, 26],
    back: [50, 26],
  },
};
