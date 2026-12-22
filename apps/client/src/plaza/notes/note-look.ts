/**
 * PROTOTYPE ONLY (the owner chooses, the rest goes): which of the two
 * new looks of the Keepers' notes is drawn. It never reaches a player:
 * story mode is off and this branch is not merged.
 */
export type NoteStyle = "chimes" | "glass";
/** `ea-note-style`: "chimes", "glass", or "pair" (chimes' notes with the
 * glass harp's keys). */
export function noteStyle(part: "notes" | "keys"): NoteStyle {
  const look = localStorage.getItem("ea-note-style");
  if (look === "pair") return part === "keys" ? "glass" : "chimes";
  return look === "glass" ? "glass" : "chimes";
}
