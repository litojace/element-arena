/** How a film's lines are spoken. The picture, but for the mouths, is one. */
import type { SceneScript } from "./scene";
import type { Take } from "./speech";

export const VOICE_STYLES = ["babble", "words", "blend"] as const;
/** Babble alone, real words alone, or words with babble under their ends. */
export type VoiceStyle = (typeof VOICE_STYLES)[number];

export function voiceStyleFrom(name = "words"): VoiceStyle {
  const style = VOICE_STYLES.find((s) => s === name);
  if (!style)
    throw new Error(`No voice style "${name}": say ${VOICE_STYLES.join(", ")}`);
  return style;
}

/** The scene as that style speaks it. */
export function spokenIn(
  style: VoiceStyle,
  scene: SceneScript,
  takes: Readonly<Record<string, Take>>,
): SceneScript {
  if (style === "babble") {
    const mute = scene.lines.find((line) => !line.syllables);
    if (mute) throw new Error(`${scene.name}: "${mute.id}" has no babble`);
    return scene;
  }
  const withTake = <L extends { id: string }>(line: L) => {
    const take = takes[line.id];
    if (!take) throw new Error(`${scene.name}: no take of "${line.id}"`);
    return { ...line, take };
  };
  return {
    ...scene,
    lines: scene.lines.map(withTake),
    screams: scene.screams.map(withTake),
  };
}
