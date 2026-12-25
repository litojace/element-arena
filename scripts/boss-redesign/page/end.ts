// In the harness page: a redesigned boss as a raid's results show it, beaten
// or still standing, sharp at the size a large phone shows it.
import {
  bossRedesignOf,
  useBossRedesign,
  type BossDesigns,
} from "../../../apps/client/src/boss-redesign/registry";
import type { PieceSpec } from "../../../apps/client/src/boss-redesign/kit/atlas";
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

/** One picture as WebP (base64), trimmed so its foot is the bottom edge; every boss at one scale. */
export async function paintEnd(
  boss: keyof BossDesigns,
  design: string,
  { gilded, beaten }: { gilded: boolean; beaten: boolean },
  quality: number,
) {
  poseDesign(design);
  drawnFiner(boss);
  const { board } = await drawBoss(boss, {
      gilded,
      ...(beaten
        ? { dead: true, deathAge: DOWN, deadAge: DOWN }
        : POSED[boss].calm),
    }),
    { x, y, width, height } = seenOn(board),
    canvas = blank(width, height);
  context(canvas).drawImage(board, -x, -y);
  const start = "data:image/webp;base64,",
    data = canvas.toDataURL("image/webp", quality);
  if (!data.startsWith(start))
    throw Error(`${boss}: this browser can't write WebP`);
  return { data: data.slice(start.length), width, height };
}
