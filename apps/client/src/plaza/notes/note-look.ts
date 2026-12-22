/**
 * PROTOTYPE ONLY (the owner chooses one, the other goes): which of the two
 * new looks of the Keepers' notes is drawn. `?` never reaches a player:
 * story mode is off and this branch is not merged.
 */
export type NoteStyle = "chimes" | "glass";
export const noteStyle = (): NoteStyle =>
  localStorage.getItem("ea-note-style") === "glass" ? "glass" : "chimes";
