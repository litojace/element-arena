/**
 * How many pieces a boss is drawn in. 2.0 cuts a large piece into cells, one
 * image each ("head_0", "head_0~1", …), so that a phone fills fewer empty
 * pixels: the images grow in number, what they cover shrinks
 * (docs/bosses-2-0-notes.md, "Cost").
 */
export const piecesOf = (frames: string[]) =>
  frames.filter((name) => !/~\d+$/.test(name)).length;
