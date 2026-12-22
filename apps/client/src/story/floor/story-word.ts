/**
 * A word lettered over a story's fight ("bonk.", "DO!"): bare, no box,
 * HTML in the ultimate callout's layer and placed as it is
 * (battle/ult-callout.ts), so it reads over the name plates and stays
 * under the touch controls. Its look, size and fade are
 * themes/poster/story-notes.css; the callout board ends it.
 */
import type { CalloutBoard } from "../../battle/ult-callout-board";
import { calloutPlace, type CalloutStage } from "../../battle/ult-callout";
import type { CameraView } from "../../follow-camera";
import { setHudStyle } from "../../hud-dom";
import { noteTone } from "../octave/note-colours";

/** How long each shows (ms), its fades included (story-notes.css). */
export const STORY_WORDS = {
  /** Small, lower case, with its full stop; never translated. */
  bonk: { lifeMs: 1500 },
  /** The eighth note's name: up in 0.4 s, and a long fade. */
  note: { lifeMs: 1400 },
  /** One of the seven, as it is sounded in the Octave. */
  sung: { lifeMs: 1200 },
  /** What a Keeper says over its head as it plays. */
  bark: { lifeMs: 2400 },
} as const;
export type StoryWordLook = keyof typeof STORY_WORDS;

/** Kept this far inside the view, each side of its middle (world px). */
const HALF_WIDTH = 60;

export interface StoryWord {
  look: StoryWordLook;
  text: string;
  /** Whose note it is, 0 to 6: it takes that colour (--note, story-notes.css). */
  note?: number;
  /** Its middle, in the world. */
  x: number;
  y: number;
}

/** What it needs of the battle scene. */
interface WordScene {
  callouts: CalloutBoard;
  aimView?: CameraView;
  scale: CalloutStage;
}

/** Where a point of the fight is on the screen (px), and its scale there. */
export function wordPlace(
  scene: Omit<WordScene, "callouts">,
  x: number,
  y: number,
) {
  return scene.aimView
    ? calloutPlace(x, y, HALF_WIDTH, scene.aimView, scene.scale)
    : undefined;
}

export function showStoryWord(
  scene: WordScene,
  word: StoryWord,
  reduced: boolean,
) {
  const host = document.getElementById("game")?.parentElement;
  if (!host) return;
  const element = document.createElement("div");
  element.className = `story-word is-${word.look}${reduced ? " is-still" : ""}`;
  element.setAttribute("aria-hidden", "true");
  if (word.note !== undefined)
    element.style.setProperty("--note", noteTone(word.note));
  const text = document.createElement("b");
  text.textContent = word.text;
  element.append(text);
  host.append(element);
  scene.callouts.show(`story-word-${word.look}-${word.note ?? ""}`, {
    lifeMs: STORY_WORDS[word.look].lifeMs,
    place() {
      const at = wordPlace(scene, word.x, word.y);
      if (!at) return;
      setHudStyle(
        element,
        "transform",
        `translate3d(${at.left.toFixed(1)}px, ${at.top.toFixed(1)}px, 0px) translate(-50%, -50%) scale(${at.scale.toFixed(3)})`,
      );
    },
    remove: () => element.remove(),
  });
}
