// In the harness page: a redesigned boss as a raid's results show it, beaten
// or still standing on its own shadow, sharp at the size a large phone shows
// it.
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
import type { CragmuffPose } from "../../../apps/client/src/boss-cragmuff";
import type { LotlPose } from "../../../apps/client/src/boss-tidelotl";
import { END_FLOOR } from "../end-floor";
import {
  POSED,
  blank,
  context,
  drawBoss,
  poseDesign,
  seenOn,
} from "./posed-boss";

/** The pieces are painted this many times finer than for a fight. */
const FINER = 2;
/** Seconds into its defeat: down, and past any last move. */
const DOWN = 9;

/** The boss's own design, each piece painted finer. */
function drawnFiner<Id extends keyof BossDesigns>(boss: Id) {
  const design = bossRedesignOf(boss)!,
    pieces = design.pieces as (...asked: unknown[]) => PieceSpec[];
  useBossRedesign(boss, {
    ...design,
    pieces: (...asked: unknown[]) =>
      pieces(...asked).map((p) => ({ ...p, q: p.q * FINER })),
  } as BossDesigns[Id]);
}

/**
 * Beaten, the one lies on his belly and the other flat on hers, legs out: the
 * fight leaves him half seated and her standing in the water.
 */
const LYING = {
  grumblecrag: { sit: 0, flop: 1, foldF: 1, foldB: 1 },
  tidewyrm: {
    h: 10,
    sy: 0.88,
    sx: 1.08,
    legF: "splay",
    legB: "splay",
    expr: "closed",
    mouth: "smile",
  },
} satisfies {
  grumblecrag: Partial<CragmuffPose>;
  tidewyrm: Partial<LotlPose>;
};
/** What a beaten one needs besides: Tidelotl rests on a dry floor. */
const RESTING: Partial<Record<keyof BossDesigns, object>> = {
  tidewyrm: { wet: () => false },
};
/** The boss's own design, lying down once it is beaten. */
function lyingDown<Id extends keyof typeof LYING>(boss: Id) {
  const design = bossRedesignOf(boss) as {
      build: {
        temper?: { settle(pose: object, cue: { dead?: boolean }): void };
      };
    },
    { build } = design,
    { temper } = build;
  if (!temper) throw Error(`${boss}: a design without a temper`);
  useBossRedesign(boss, {
    ...design,
    build: {
      ...build,
      temper: {
        ...temper,
        settle(pose: object, cue: { dead?: boolean }) {
          temper.settle(pose, cue);
          if (cue.dead) Object.assign(pose, LYING[boss]);
        },
      },
    },
  } as unknown as BossDesigns[Id]);
}

/** How far behind its nearest foot the middle of its shadow lies. */
const underOf = (boss: keyof BossDesigns, beaten: boolean) =>
  beaten && boss === "tidewyrm" ? END_FLOOR.underBelly : END_FLOOR.under;

/** Its lowest part, this share of its height, is what stands on the floor. */
const FOOT = 0.24;
/** In the air, its shadow is this much narrower than the body over it. */
const HOVER_SHADE = 0.7;
/** Two bodies stand further apart than this. */
const GAP = 24;
/** From the middle to the rim: its dark, then nothing. */
const SHADE: [at: number, strong: number][] = [
  [0, 0.5],
  [0.55, 0.42],
  [0.8, 0.16],
  [1, 0],
];
interface Span {
  left: number;
  right: number;
}
/** The spans seen between two heights of a board, one for each body there. */
function spansOf(board: HTMLCanvasElement, top: number, bottom: number) {
  const { width } = board,
    { data } = context(board).getImageData(0, top, width, bottom - top),
    seen = new Set<number>(),
    spans: Span[] = [];
  for (let i = 3; i < data.length; i += 4)
    if (data[i] > 128) seen.add((i >> 2) % width);
  for (const x of [...seen].sort((a, b) => a - b)) {
    const last = spans.at(-1);
    if (last && x - last.right <= GAP) last.right = x;
    else spans.push({ left: x, right: x });
  }
  if (!spans.length) throw Error("nothing stands on the floor");
  return spans;
}
/** From the first foot to the last: one body's. */
const across = (spans: Span[]): Span => ({
  left: spans[0].left,
  right: spans.at(-1)!.right,
});
/** The floor's shadow under it, as wide as what rests on it. */
function castShade(
  ctx: CanvasRenderingContext2D,
  { left, right }: Span,
  y: number,
  hovers: boolean,
) {
  const wide = (right - left) * (hovers ? HOVER_SHADE : 1.12),
    fade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [at, strong] of SHADE)
    fade.addColorStop(at, `rgba(8, 6, 12, ${strong})`);
  ctx.save();
  ctx.translate((left + right) / 2, y);
  ctx.scale(wide / 2, END_FLOOR.shade / 2);
  ctx.fillStyle = fade;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * One picture as WebP (base64), its foot and shadow whole and the floor as
 * far up in each; every boss at one scale.
 */
export async function paintEnd(
  boss: keyof BossDesigns,
  design: string,
  { gilded, beaten }: { gilded: boolean; beaten: boolean },
  quality: number,
) {
  poseDesign(design);
  if (boss in LYING) lyingDown(boss as keyof typeof LYING);
  drawnFiner(boss);
  const { board } = await drawBoss(boss, {
      gilded,
      ...(beaten
        ? { dead: true, deathAge: DOWN, deadAge: DOWN, ...RESTING[boss] }
        : POSED[boss].calm),
    }),
    seen = seenOn(board),
    foot = seen.y + seen.height,
    hovers = END_FLOOR.hovering.includes(boss),
    // Its far feet stand higher in the picture: the shadow's middle is there.
    middle = foot + (hovers ? END_FLOOR.hover : -underOf(boss, beaten)),
    spans = spansOf(
      board,
      hovers ? seen.y : Math.floor(foot - seen.height * FOOT),
      foot,
    ),
    // Each in the air has its own; one that stands has all its feet on it.
    rests = hovers ? spans : [across(spans)],
    // Room at each side for a shadow wider than what is seen.
    room = Math.ceil(seen.width * 0.08),
    // The floor is as far up in each, wherever the shadow lies.
    floor = hovers ? middle : foot - END_FLOOR.under,
    canvas = blank(seen.width + room * 2, floor - seen.y + END_FLOOR.shade / 2),
    ctx = context(canvas);
  ctx.translate(room - seen.x, -seen.y);
  for (const span of rests) castShade(ctx, span, middle, hovers);
  ctx.drawImage(board, 0, 0);
  const { width, height } = canvas;
  const start = "data:image/webp;base64,",
    data = canvas.toDataURL("image/webp", quality);
  if (!data.startsWith(start))
    throw Error(`${boss}: this browser can't write WebP`);
  return { data: data.slice(start.length), width, height };
}
