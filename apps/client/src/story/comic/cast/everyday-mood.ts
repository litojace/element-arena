/**
 * A guest with only the five faces a fight has, asked for one of the
 * story's (art/story-faces.ts) or a loser's: the nearest it can make.
 */
import type { AnyMood, Mood } from "../../../creature-design";

export type EverydayMood = Exclude<Mood, "beaten">;

const NEAREST: Record<Exclude<AnyMood, EverydayMood>, EverydayMood> = {
  beaten: "hurt",
  sad: "hurt",
  worried: "hurt",
  gentle: "happy",
  surprised: "dizzy",
  ashamed: "hurt",
  listening: "normal",
  determined: "focus",
  proud: "happy",
  keen: "focus",
};

export const everydayMood = (mood: AnyMood = "normal"): EverydayMood =>
  mood in NEAREST
    ? NEAREST[mood as keyof typeof NEAREST]
    : (mood as EverydayMood);
