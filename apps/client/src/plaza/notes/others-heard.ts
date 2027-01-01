/**
 * Settings → Sound → Other players' notes: whether the notes others play at
 * the Plaza's fountain sound on this device (docs/keeper-notes.md, "Who
 * hears them"). Yours always do. On by default.
 */
const KEY = "ea-others-notes";
let heard = true;
try {
  heard = localStorage.getItem(KEY) !== "off";
} catch {
  // No storage: heard.
}
export const othersHeard = () => heard;
export function setOthersHeard(on: boolean) {
  heard = on;
  try {
    if (on) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Private mode: the switch lasts this visit.
  }
}
