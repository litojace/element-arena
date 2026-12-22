/** What the Snow cabin gives its small Keepers (spots/cabin.ts). */
import type { Ctx } from "../../../lobby-dens/paint-kit";
import { HANG } from "../spots/hang";
import {
  chain,
  grain,
  inked,
  handle,
  lit,
  meltLeft,
  PEN,
  softShadow,
  strokes,
  sunlit,
  wallHook,
} from "./furniture-kit";

const IRON = "#5a5560",
  BRASS = "#e2b04a",
  CREAM = "#f6ecd6",
  RED = "#d4213f",
  PINE = "#3b8259",
  PLANK = "#a5683c",
  DARK = "#6b3f24";

export function lampCord(c: Ctx) {
  const top = -HANG["cabin-lamp-cord"];
  wallHook(c, 0, top, BRASS);
  chain(c, top, -105, BRASS);
  handle(c, BRASS);
}

/** Where the twins' stockings hang: [x, the cuff's top]. */
const STOCKINGS = [
  { x: -25, y: -35, col: RED, flip: -1 },
  { x: 29, y: -47, col: PINE, flip: 1 },
] as const;
const RAIL = { y: -118, h: 14, half: 64 };

/** A short rail with two brass hooks, a ribbon down to each stocking. */
export function pegs(c: Ctx) {
  const { y, h, half } = RAIL;
  softShadow(c, 6, y + h + 4, half + 8, 9, 0.4);
  for (const s of STOCKINGS)
    // the stocking's shade on the logs
    softShadow(c, s.x + 9, s.y + 40, 36, 52, 0.36);
  const rail = new Path2D(
    `M${-half} ${y + 3}Q${-half} ${y} ${-half + 3} ${y}H${half - 3}Q${half} ${y} ${half} ${y + 3}V${y + h - 3}Q${half} ${y + h} ${half - 3} ${y + h}H${-half + 3}Q${-half} ${y + h} ${-half} ${y + h - 3}Z`,
  );
  inked(c, rail, sunlit(c, PLANK, [-half, y - 6, half, y + h + 10]));
  grain(c, rail, [-half, y, half, y + h], 5);
  strokes(
    c,
    rail,
    `M${-half + 3} ${y + 2.4}H${half - 3}`,
    "rgba(255,248,226,.45)",
    1.8,
  );
  for (const s of STOCKINGS) {
    for (const [w, col] of [
      [5.6, PEN],
      [4, lit(s.col, 0.1)],
    ] as const) {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(s.x, y + h);
      c.lineTo(s.x, s.y + 6);
      c.stroke();
    }
    const hook = new Path2D();
    hook.arc(s.x, y + h * 0.55, 4.6, 0, 7);
    inked(c, hook, BRASS, 1.2);
    // the stocking's back edge, behind the twin
    const back = new Path2D();
    back.ellipse(s.x, s.y + 4, 27, 7, 0, 0, 7);
    inked(c, back, lit(s.col, -0.5));
  }
}
/** The stockings' fronts, over the twins: they peek out of the cuffs. */
export function stockings(c: Ctx) {
  for (const { x, y, col, flip } of [...STOCKINGS].reverse()) {
    c.save();
    c.translate(x, y);
    c.scale(flip, 1);
    const leg = new Path2D(
      "M-23 14H23V54C23 66 17 72 6 77L-26 88C-44 93 -52 70 -36 64L-23 57Z",
    );
    inked(
      c,
      leg,
      sunlit(c, col, flip > 0 ? [-30, 0, 34, 80] : [30, 0, -34, 80]),
    );
    strokes(c, leg, "M-52 78Q-38 94 -20 84M23 58Q12 58 4 78", CREAM, 7);
    let knit = "";
    for (let row = 24; row < 60; row += 11)
      for (let i = -20; i < 24; i += 8) knit += `M${i} ${row}l4 4 4 -4`;
    strokes(c, leg, knit, "rgba(255,250,235,.8)", 2);
    strokes(c, leg, "M-15 20V54", "rgba(255,252,240,.35)", 3);
    const cuff = new Path2D(
      "M-28 3Q0 13 28 3Q32 10 28 18Q0 27 -28 18Q-32 10 -28 3Z",
    );
    inked(
      c,
      cuff,
      sunlit(c, CREAM, flip > 0 ? [-26, -2, 28, 30] : [26, -2, -28, 30]),
    );
    let ribs = "";
    for (let i = -22; i <= 22; i += 6.2)
      ribs += `M${i} ${9 - Math.abs(i) * 0.12}v9`;
    strokes(c, cuff, ribs, "rgba(90,60,30,.35)", 1.5);
    c.restore();
  }
}

/** Half a log, its cut face up, on two iron straps screwed to the wall. */
export function halfLog(c: Ctx) {
  softShadow(c, 8, 28, 72, 14, 0.42);
  for (const x of [-38, 38]) {
    const strap = new Path2D(
      `M${x - 5} -34Q${x - 5} -39 ${x} -39Q${x + 5} -39 ${x + 5} -34V41Q${x + 5} 46 ${x} 46Q${x - 5} 46 ${x - 5} 41Z`,
    );
    inked(c, strap, sunlit(c, IRON, [x - 5, -36, x + 9, 44]), 1.2);
    screws(c, x, [-32, 39]);
  }
  const bark = new Path2D(
    "M-60 1H60Q63 10 52 18Q30 26 0 25Q-34 26 -52 18Q-63 10 -60 1Z",
  );
  inked(c, bark, sunlit(c, DARK, [-50, -6, 44, 34]));
  strokes(
    c,
    bark,
    "M-50 8q20 5 38 1M-6 6q22 6 40 1M-40 16q24 5 44 1M14 15q18 4 30 -1",
    "rgba(20,8,4,.5)",
    1.7,
  );
  const face = new Path2D("M-56 -8H54L62 2H-62Z");
  inked(c, face, sunlit(c, "#dba86a", [-50, -14, 44, 10]));
  grain(c, face, [-60, -8, 60, 2], 23);
  const end = new Path2D();
  end.ellipse(58, 9, 6, 9, 0.2, 0, 7);
  inked(c, end, "#e2b679", 1.2);
  strokes(
    c,
    end,
    "M55 9a3 4.6 0 1 0 6 0a3 4.6 0 1 0 -6 0",
    "rgba(80,40,14,.6)",
    1,
  );
  // the straps' feet, round under the log and up its front
  for (const x of [-38, 38]) {
    const foot = new Path2D(
      `M${x - 5} 4Q${x} 1 ${x + 5} 4V24Q${x} 28 ${x - 5} 24Z`,
    );
    inked(c, foot, sunlit(c, IRON, [x - 5, 2, x + 9, 28]), 1.2);
    screws(c, x, [10]);
  }
}

function screws(c: Ctx, x: number, ys: readonly number[]) {
  for (const y of ys) {
    const head = new Path2D();
    head.arc(x, y, 2, 0, 7);
    inked(c, head, lit(IRON, 0.5), 0.8);
  }
}

const WICKER = "#c98f4e";
/** The basket's back rim and its shade, behind the sleeper. */
export function basket(c: Ctx) {
  softShadow(c, 7, 16, 72, 8, 0.5);
  const inside = new Path2D();
  inside.ellipse(-2, -14, 59, 12, 0, 0, 7);
  inked(c, inside, lit(WICKER, -0.55));
  strokes(c, inside, "M-58 -18Q-2 -34 54 -18", lit(WICKER, -0.1), 6);
}
/** Its woven front, over the sleeper's foot and the blanket's. */
export function basketFront(c: Ctx) {
  const side = new Path2D(
    "M-61 -14Q-2 6 57 -14L50 10Q48 17 38 18H-42Q-52 17 -54 10Z",
  );
  inked(c, side, sunlit(c, WICKER, [-50, -20, 48, 26]));
  c.save();
  c.clip(side);
  // woven over and under
  for (let row = 0; row < 5; row++)
    for (let i = 0; i < 16; i++) {
      const x = -64 + i * 8.4 + (row % 2) * 4.2,
        bow = 9 * (1 - ((x + 2) / 60) ** 2),
        y = -11 + row * 6 + bow;
      strokes(c, null, `M${x} ${y}q3.4 -3 6.8 0`, "rgba(70,34,10,.6)", 4.6);
      strokes(c, null, `M${x} ${y - 0.6}q3.4 -3 6.8 0`, lit(WICKER, 0.2), 2.4);
    }
  c.restore();
  strokes(c, side, "M30 -6Q50 0 48 18H20", "rgba(40,16,8,.22)", 16);
  strokes(c, null, "M-61 -14Q-2 6 57 -14", PEN, 7.4);
  strokes(c, null, "M-61 -14Q-2 6 57 -14", lit(WICKER, 0.14), 5);
  let twist = "";
  for (let i = -56; i < 56; i += 7)
    twist += `M${i} ${-14 + 10 * (1 - ((i + 2) / 59) ** 2) + 1.6}l3.4 -3.4`;
  strokes(c, null, twist, "rgba(70,34,10,.6)", 1.3);
}

/** A plaid blanket tucked round the sleeper's back. */
export function blanket(c: Ctx) {
  const cloth = new Path2D(
    "M-50 -30C-44 -52 -18 -58 2 -44C10 -34 12 -16 9 2L12 9Q4 15 -5 10Q-14 16 -23 10Q-32 16 -41 10Q-49 14 -55 8C-57 -6 -56 -18 -50 -30Z",
  );
  inked(c, cloth, sunlit(c, RED, [-46, -50, 14, 20]));
  c.save();
  c.clip(cloth);
  let warp = "",
    weft = "";
  for (let i = -60; i < 24; i += 13)
    warp += `M${i} 16Q${i + 5} -24 ${i + 14} -62`;
  for (let y = -50; y < 16; y += 12)
    weft += `M-60 ${y + 8}Q-20 ${y - 8} 16 ${y + 4}`;
  strokes(c, null, warp + weft, "rgba(90,8,22,.55)", 4.4);
  strokes(c, null, warp + weft, "rgba(246,236,214,.75)", 1.2);
  c.restore();
  strokes(c, cloth, "M-54 3Q-22 11 11 3", CREAM, 4.4);
  let fringe = "";
  for (let x = -52; x < 11; x += 5) fringe += `M${x} 9v5`;
  strokes(c, null, fringe, PEN, 2.6);
  strokes(c, null, fringe, CREAM, 1.3);
}

/** The window sill's end, drawn again over the curtain: it hangs behind. */
export function sill(c: Ctx) {
  c.fillStyle = "#744d33";
  c.fill(new Path2D("M-10 14H45V28H-10Z"));
  strokes(c, null, "M-10 28H45V14", PEN, 1.3);
  const edge = "M-10 -2H58Q61 -2 61 1V11Q61 14 58 14H-10";
  c.fillStyle = "#a66f45";
  c.fill(new Path2D(edge));
  strokes(c, null, "M-10 10.6H59", "rgba(60,26,10,.18)", 3);
  strokes(c, null, edge, PEN, 1.3);
  strokes(c, null, "M-10 2.8H58", "rgba(255,236,214,.4)", 2.2);
  meltLeft(c, [-12, -4, 2, 31]);
}
