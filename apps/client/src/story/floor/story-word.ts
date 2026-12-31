/**
 * A word lettered over a story's fight ("bonk.", "DO!"): bare, no box,
 * HTML in the ultimate callout's layer and placed as it is
 * (battle/ult-callout.ts), so it reads over the name plates and stays
 * under the touch controls. Its look, size and fade are
 * themes/poster/story-notes.css; the callout board ends it.
 */
import type { CalloutBoard } from "../../battle/ult-callout-board";
import { toPage, type CalloutStage } from "../../battle/ult-callout";
import type { CameraView } from "../../follow-camera";
import { setHudStyle } from "../../hud-dom";
import { calloutX } from "../../ultimate-moment";
import { letter } from "../lettering";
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
  bark: { lifeMs: 3400, line: true },
} as const satisfies Record<string, { lifeMs: number; line?: boolean }>;
export type StoryWordLook = keyof typeof STORY_WORDS;

/** Kept this far inside the view, each side of its middle (world px). */
const HALF_WIDTH = 88;
/** The same for a line (screen px): half its widest (story-notes.css). */
const LINE_HALF_WIDTH = 72;
/** A line's room to the view's edge beside that (world px). */
const LINE_EDGE = 28;

export interface StoryWord {
  look: StoryWordLook;
  text: string;
  /** Whose note it is, 0 to 6: it takes that colour (--note, story-notes.css). */
  note?: number;
  /** Shown this long instead of its look's own time (ms). */
  lifeMs?: number;
  /** Its middle, in the world. */
  x: number;
  y: number;
}

/** What it needs of the battle scene. */
export interface WordScene {
  callouts: CalloutBoard;
  aimView?: CameraView;
  scale: CalloutStage;
}

/** Where a point of the fight is on the screen (px), and its scale there. */
export function wordPlace(
  scene: Omit<WordScene, "callouts">,
  x: number,
  y: number,
  halfWidth = HALF_WIDTH,
) {
  const { aimView: view, scale: stage } = scene;
  if (!view) return undefined;
  const width = stage.width / view.zoomX;
  const inView = calloutX(x, halfWidth, { x: view.x - width / 2, width });
  return {
    ...toPage(inView, y, view, stage),
    scale: view.zoomY * stage.zoom,
  };
}

/**
 * Where a word goes, as CSS. A line is read, not only seen: it keeps one
 * size on the screen however far the camera is, and grows upwards from its
 * point, so a second row never covers the face under it.
 */
function wordTransform(scene: WordScene, { look, x, y }: StoryWord) {
  const line = "line" in STORY_WORDS[look];
  const zoom = scene.aimView ? scene.aimView.zoomX * scene.scale.zoom : 1;
  const at = wordPlace(
    scene,
    x,
    y,
    line ? LINE_HALF_WIDTH / zoom + LINE_EDGE : HALF_WIDTH,
  );
  if (!at) return;
  const to = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0px)`;
  return line
    ? `${to} translate(-50%, -100%)`
    : `${to} translate(-50%, -50%) scale(${at.scale.toFixed(3)})`;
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
  const lifeMs = word.lifeMs ?? STORY_WORDS[word.look].lifeMs;
  element.style.setProperty("--life", `${lifeMs}ms`);
  const text = document.createElement("b");
  // A line to read wraps by itself: its thin edge is a stroke (the CSS).
  if ("line" in STORY_WORDS[word.look]) text.textContent = word.text;
  else letter(text, word.text);
  element.append(text);
  host.append(element);
  scene.callouts.show(`story-word-${word.look}-${word.note ?? ""}`, {
    lifeMs,
    place() {
      const to = wordTransform(scene, word);
      if (to) setHudStyle(element, "transform", to);
    },
    remove: () => element.remove(),
  });
}
