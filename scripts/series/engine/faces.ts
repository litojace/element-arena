/**
 * Faces from moment to moment: a scene lists when each of its cast changes
 * its face, and the change comes behind a blink, so that no brow or mouth
 * jumps; where the picture cuts, it is simply there.
 *
 * Besides the game's everyday moods there are the story's own
 * (art/story-faces.ts), drawn from each champion's own parts. A champion
 * with a brow painted on its head (Terradon) would keep it under those while
 * it speaks: talking-heads.ts draws an everyday head.
 */
import type { CharacterId } from "@arena/shared";
import {
  facesOnce,
  type ToldFace,
} from "../../../apps/client/src/art/story-faces";
import { bump, clamp, mix } from "./time";

/** A story's face, as the film has it. */
export interface FilmFace extends ToldFace {
  /** How far the stars in its eyes are gone, 0 to 1 (engine/plain-eyes.ts). */
  plain?: number;
  /** Its heavy lids are up some way (engine/lifted-lids.ts). */
  lifted?: boolean;
}
export interface FaceMark extends ToldFace {
  /** From when it has this face, until its next one. */
  from: number;
  /** Its eyes don't sparkle. */
  plain?: boolean;
  /** Its stars go out, or come back, over so many seconds from there; else
   *  they are gone, or there, at once. */
  dims?: number;
  /** A shock: it is there at once, with no blink before it. */
  sudden?: boolean;
  /** Eyes that are half shut every day are open further: they look at
   *  something up there (engine/lifted-lids.ts). */
  lifted?: boolean;
}
export type FaceTable = Partial<Record<CharacterId, readonly FaceMark[]>>;

const EVERYDAY: FilmFace = { mood: "normal" };
/** The blink a face changes in, and how near a cut needs none. */
const BLINK = 0.18;
const AT_CUT = 0.05;

/** How far the stars of the mark `i` are gone at `t`. */
function starsGone(t: number, marks: readonly FaceMark[], i: number) {
  const { from, plain, dims = 0 } = marks[i],
    before = marks[i - 1]?.plain ? 1 : 0;
  return mix(before, plain ? 1 : 0, dims ? clamp((t - from) / dims) : 1);
}
/** The face `marks` give at `t`, and how shut its eyes are in changing. */
export function faceAt(
  t: number,
  marks: readonly FaceMark[] = [],
  cuts: readonly number[] = [],
): { face: FilmFace; shut: number } {
  const now = marks.findLastIndex((m) => m.from <= t + 1e-6);
  const { mood, gaze, lifted }: Omit<FilmFace, "plain"> =
    marks[now] ?? EVERYDAY;
  const face: FilmFace = {
    ...{ mood, gaze, lifted },
    plain: now < 0 ? 0 : starsGone(t, marks, now),
  };
  const shut = marks
    .filter((m) => m.from > 0 && !m.sudden)
    .filter((m) => !cuts.some((cut) => Math.abs(cut - m.from) < AT_CUT))
    .map((m) => bump(t, m.from - BLINK / 2, m.from + BLINK / 2));
  return { face, shut: Math.max(0, ...shut) };
}
/** Every face a champion has in a film, once: what its rig must load. */
export const facesOf = (table: FaceTable | undefined, id: CharacterId) =>
  facesOnce((table?.[id] ?? []).map(({ mood, gaze }) => ({ mood, gaze })));
/** Those of them whose eyes it has without their sparkle too. */
export const plainFacesOf = (table: FaceTable | undefined, id: CharacterId) =>
  facesOnce(
    (table?.[id] ?? [])
      .filter(({ plain, dims }) => plain || dims)
      .map(({ mood, gaze }) => ({ mood, gaze })),
  );
/** Those of them that lift its lids. */
export const liftedFacesOf = (table: FaceTable | undefined, id: CharacterId) =>
  facesOnce(
    (table?.[id] ?? [])
      .filter(({ lifted }) => lifted)
      .map(({ mood, gaze }) => ({ mood, gaze })),
  );
